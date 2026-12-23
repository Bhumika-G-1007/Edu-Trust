import os
os.environ.setdefault("DISABLE_SQLALCHEMY_CEXT_RUNTIME", "1")
import uuid
import logging
import asyncio
import shutil
from datetime import datetime
from typing import List, Optional
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form, BackgroundTasks, Header
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, field_validator
from sqlalchemy.orm import Session

from config import get_settings
from database import init_db, get_db, User, Document, ChatSession, ChatMessage
from auth import (
    create_access_token, authenticate_user, create_user, get_current_user, verify_password, decode_token
)
from rag import process_pdf, delete_document_vectors, retrieve_chunks
from llm import generate_answer

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    os.makedirs(settings.upload_dir, exist_ok=True)
    os.makedirs(settings.chroma_dir, exist_ok=True)
    logger.info("EduTrust backend started")
    yield
    logger.info("EduTrust backend shutting down")


app = FastAPI(title="EduTrust API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://edutrust-peach.vercel.app",
    ],
    allow_origin_regex=r"https://edutrust.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Pydantic Schemas ──────────────────────────────────────────

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()

    @field_validator("password")
    @classmethod
    def password_length(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict


class UserProfile(BaseModel):
    id: str
    name: str
    email: str


class DocumentOut(BaseModel):
    id: str
    name: str
    pages: int
    size: str
    subject: str
    status: str
    error_message: Optional[str]
    uploadedAt: str
    chunk_count: int


class ChatSessionOut(BaseModel):
    id: str
    title: str
    document_id: str
    document_name: str
    updated_at: str


class MessageOut(BaseModel):
    id: str
    role: str
    content: str
    timestamp: str
    groundedness: Optional[str]
    groundedness_note: Optional[str]
    citation: Optional[dict]
    similarity_score: Optional[float]


class AskRequest(BaseModel):
    session_id: Optional[str] = None
    document_id: str
    question: str


class AskResponse(BaseModel):
    session_id: str
    message: MessageOut


class StatsOut(BaseModel):
    documents_count: int
    questions_asked: int
    verified_answers: int
    grounding_rate: float


class RecentActivity(BaseModel):
    id: str
    query: str
    doc: str
    status: str
    time: str


# ─── Helper ────────────────────────────────────────────────────

def doc_to_out(doc: Document) -> DocumentOut:
    return DocumentOut(
        id=doc.id,
        name=doc.name,
        pages=doc.pages,
        size=doc.size,
        subject=doc.subject,
        status=doc.status,
        error_message=doc.error_message,
        uploadedAt=doc.uploaded_at.strftime("%Y-%m-%d"),
        chunk_count=doc.chunk_count,
    )


def msg_to_out(msg: ChatMessage) -> MessageOut:
    citation = None
    if msg.citation_document_name:
        citation = {
            "documentId": msg.session.document_id if msg.session else "",
            "documentName": msg.citation_document_name,
            "page": msg.citation_page,
            "excerpt": msg.citation_excerpt,
        }
    return MessageOut(
        id=msg.id,
        role=msg.role,
        content=msg.content,
        timestamp=msg.created_at.strftime("%I:%M %p"),
        groundedness=msg.groundedness,
        groundedness_note=msg.groundedness_note,
        citation=citation,
        similarity_score=msg.similarity_score,
    )


# ─── Auth Routes ───────────────────────────────────────────────

@app.post("/api/auth/signup", response_model=TokenResponse)
def signup(req: SignupRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")
    user = create_user(db, req.name, req.email, req.password)
    token = create_access_token({"sub": user.id})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user={"id": user.id, "name": user.name, "email": user.email},
    )


@app.post("/api/auth/login", response_model=TokenResponse)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    email_clean = form_data.username.lower().strip()
    user = db.query(User).filter(User.email == email_clean).first()
    if not user:
        raise HTTPException(
            status_code=401,
            detail="No account found with this email. Please create an account first."
        )
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=401,
            detail="Incorrect password. Please check your password and try again."
        )
    token = create_access_token({"sub": user.id})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user={"id": user.id, "name": user.name, "email": user.email},
    )


@app.get("/api/auth/me", response_model=UserProfile)
def me(current_user: User = Depends(get_current_user)):
    return UserProfile(id=current_user.id, name=current_user.name, email=current_user.email)


# ─── Document Routes ───────────────────────────────────────────

def _run_pdf_processing(doc_id: str, user_id: str, pdf_path: str):
    """Sync worker for background PDF processing."""
    from database import SessionLocal, Document as DocModel
    db = SessionLocal()
    try:
        page_count, chunk_count, error = process_pdf(pdf_path, doc_id, user_id)
        doc = db.query(DocModel).filter(DocModel.id == doc_id).first()
        if doc:
            if error:
                doc.status = "error"
                doc.error_message = error
            else:
                doc.status = "ready"
                doc.pages = page_count
                doc.chunk_count = chunk_count
                doc.error_message = None
            db.commit()
    except Exception as e:
        logger.exception("Background processing failed")
        doc = db.query(DocModel).filter(DocModel.id == doc_id).first()
        if doc:
            doc.status = "error"
            doc.error_message = str(e)
            db.commit()
    finally:
        db.close()


@app.post("/api/documents/upload", response_model=DocumentOut)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    subject: str = Form(default="General"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Validate file type
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    # Size limit: 50MB
    contents = await file.read()
    if len(contents) > 50 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 50MB limit.")

    doc_id = str(uuid.uuid4())
    user_upload_dir = os.path.join(settings.upload_dir, current_user.id)
    os.makedirs(user_upload_dir, exist_ok=True)
    file_path = os.path.join(user_upload_dir, f"{doc_id}.pdf")

    with open(file_path, "wb") as f:
        f.write(contents)

    size_mb = len(contents) / (1024 * 1024)
    size_str = f"{size_mb:.1f} MB" if size_mb >= 1 else f"{len(contents)//1024} KB"

    doc = Document(
        id=doc_id,
        user_id=current_user.id,
        name=file.filename,
        original_filename=file.filename,
        file_path=file_path,
        size=size_str,
        subject=subject.strip() or "General",
        status="processing",
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Process PDF in background thread
    background_tasks.add_task(_run_pdf_processing, doc_id, current_user.id, file_path)

    return doc_to_out(doc)


@app.get("/api/documents", response_model=List[DocumentOut])
def list_documents(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    docs = db.query(Document).filter(Document.user_id == current_user.id).order_by(Document.uploaded_at.desc()).all()
    return [doc_to_out(d) for d in docs]


@app.get("/api/documents/{doc_id}", response_model=DocumentOut)
def get_document(doc_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    return doc_to_out(doc)


@app.delete("/api/documents/{doc_id}")
def delete_document(doc_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    # Delete file
    if os.path.exists(doc.file_path):
        os.remove(doc.file_path)

    # Delete vectors
    delete_document_vectors(doc_id, current_user.id)

    db.delete(doc)
    db.commit()
    return {"detail": "Document deleted."}


@app.get("/api/documents/{doc_id}/pages")
def get_document_pages(doc_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    if not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="Document file not found on disk.")

    import fitz
    try:
        pdf = fitz.open(doc.file_path)
        pages_data = []
        for i, page in enumerate(pdf):
            raw_text = page.get_text() or ""
            text = raw_text.strip()
            pages_data.append({
                "page": i + 1,
                "text": text if text else "(No selectable text on this page — may be a scanned or image page.)",
            })
        pdf.close()
        return {
            "id": doc.id,
            "name": doc.name,
            "total_pages": len(pages_data),
            "pages": pages_data,
        }
    except Exception as e:
        logger.error(f"Error reading PDF pages for {doc_id}: {e}")
        raise HTTPException(status_code=500, detail=f"Could not read PDF pages: {str(e)}")


@app.get("/api/documents/{doc_id}/file")
def get_document_file(
    doc_id: str,
    token: Optional[str] = None,
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    # Extract token from header or query param (useful for <iframe> or direct new-tab PDF view)
    auth_token = None
    if authorization and authorization.startswith("Bearer "):
        auth_token = authorization.split(" ")[1]
    elif token:
        auth_token = token

    if not auth_token:
        raise HTTPException(status_code=401, detail="Authentication token required.")

    user_id = decode_token(auth_token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")

    doc = db.query(Document).filter(Document.id == doc_id, Document.user_id == user_id).first()
    if not doc or not os.path.exists(doc.file_path):
        raise HTTPException(status_code=404, detail="Document not found on disk.")

    filename = doc.original_filename or doc.name
    if not filename.lower().endswith(".pdf"):
        filename += ".pdf"

    return FileResponse(
        doc.file_path,
        media_type="application/pdf",
        filename=filename,
        headers={"Content-Disposition": f'inline; filename="{filename}"'}
    )


# ─── Stats Route ───────────────────────────────────────────────

@app.get("/api/stats", response_model=StatsOut)
def get_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    doc_count = db.query(Document).filter(
        Document.user_id == current_user.id,
        Document.status == "ready"
    ).count()

    # Count all user messages (= questions asked)
    session_ids = [s.id for s in db.query(ChatSession).filter(ChatSession.user_id == current_user.id).all()]
    questions = db.query(ChatMessage).filter(
        ChatMessage.session_id.in_(session_ids),
        ChatMessage.role == "user"
    ).count() if session_ids else 0

    verified = db.query(ChatMessage).filter(
        ChatMessage.session_id.in_(session_ids),
        ChatMessage.role == "assistant",
        ChatMessage.groundedness == "confirmed"
    ).count() if session_ids else 0

    grounding_rate = round((verified / questions * 100), 1) if questions > 0 else 0.0

    return StatsOut(
        documents_count=doc_count,
        questions_asked=questions,
        verified_answers=verified,
        grounding_rate=grounding_rate,
    )


@app.get("/api/activity", response_model=List[RecentActivity])
def get_recent_activity(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    session_ids = [s.id for s in db.query(ChatSession).filter(ChatSession.user_id == current_user.id).all()]
    if not session_ids:
        return []

    # Get last 8 user messages with their corresponding assistant responses
    user_msgs = db.query(ChatMessage).filter(
        ChatMessage.session_id.in_(session_ids),
        ChatMessage.role == "user",
    ).order_by(ChatMessage.created_at.desc()).limit(8).all()

    results = []
    for umsg in user_msgs:
        # Find the next assistant message in the same session
        asst_msg = db.query(ChatMessage).filter(
            ChatMessage.session_id == umsg.session_id,
            ChatMessage.role == "assistant",
            ChatMessage.created_at > umsg.created_at,
        ).order_by(ChatMessage.created_at.asc()).first()

        doc = db.query(Document).filter(
            Document.id == db.query(ChatSession).filter(ChatSession.id == umsg.session_id).first().document_id
        ).first()

        results.append(RecentActivity(
            id=umsg.id,
            query=umsg.content[:80],
            doc=doc.name if doc else "Unknown",
            status=asst_msg.groundedness if asst_msg else "unconfirmed",
            time=umsg.created_at.strftime("%I:%M %p"),
        ))

    return results


# ─── Chat Routes ───────────────────────────────────────────────

@app.get("/api/sessions", response_model=List[ChatSessionOut])
def list_sessions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sessions = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id
    ).order_by(ChatSession.updated_at.desc()).limit(20).all()

    result = []
    for s in sessions:
        doc = db.query(Document).filter(Document.id == s.document_id).first()
        result.append(ChatSessionOut(
            id=s.id,
            title=s.title,
            document_id=s.document_id,
            document_name=doc.name if doc else "Unknown",
            updated_at=s.updated_at.strftime("%b %d, %I:%M %p"),
        ))
    return result


@app.get("/api/sessions/{session_id}/messages", response_model=List[MessageOut])
def get_messages(session_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    session = db.query(ChatSession).filter(
        ChatSession.id == session_id,
        ChatSession.user_id == current_user.id,
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")

    messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session_id
    ).order_by(ChatMessage.created_at.asc()).all()
    return [msg_to_out(m) for m in messages]


@app.post("/api/ask", response_model=AskResponse)
def ask_question(
    req: AskRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Validate document ownership
    doc = db.query(Document).filter(
        Document.id == req.document_id,
        Document.user_id == current_user.id,
    ).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if doc.status != "ready":
        raise HTTPException(status_code=400, detail=f"Document is not ready yet (status: {doc.status}).")

    # Get or create session
    recent_msgs = []
    if req.session_id:
        session = db.query(ChatSession).filter(
            ChatSession.id == req.session_id,
            ChatSession.user_id == current_user.id,
        ).first()
        if not session:
            raise HTTPException(status_code=404, detail="Chat session not found.")
        recent_msgs = db.query(ChatMessage).filter(
            ChatMessage.session_id == session.id
        ).order_by(ChatMessage.created_at.asc()).all()
    else:
        # Create new session; title = first 50 chars of question
        session = ChatSession(
            id=str(uuid.uuid4()),
            user_id=current_user.id,
            document_id=req.document_id,
            title=req.question[:50] + ("…" if len(req.question) > 50 else ""),
        )
        db.add(session)
        db.commit()
        db.refresh(session)

    # Save user message
    user_msg = ChatMessage(
        id=str(uuid.uuid4()),
        session_id=session.id,
        role="user",
        content=req.question,
    )
    db.add(user_msg)
    db.commit()

    # Determine conversational context & history
    history_dicts = [{"role": m.role, "content": m.content} for m in recent_msgs[-6:]]
    last_user_msg = next((m for m in reversed(recent_msgs) if m.role == "user"), None)

    # Retrieve relevant chunks
    primary_chunks = retrieve_chunks(req.question, req.document_id, current_user.id, top_k=5)

    # If this is part of an ongoing session, enrich retrieval with context from previous question
    if last_user_msg:
        context_queries = [f"{last_user_msg.content.strip()} {req.question.strip()}"]
        if session.title and session.title.strip() and session.title != last_user_msg.content:
            context_queries.append(f"{session.title.strip()} {req.question.strip()}")

        context_chunks = []
        for cq in context_queries:
            context_chunks.extend(retrieve_chunks(cq, req.document_id, current_user.id, top_k=5))

        chunk_map = {}
        for c in primary_chunks + context_chunks:
            ckey = (c["page"], c["text"][:80].strip())
            if ckey not in chunk_map or c["score"] > chunk_map[ckey]["score"]:
                chunk_map[ckey] = c
        chunks = sorted(chunk_map.values(), key=lambda x: x["score"], reverse=True)[:5]
    else:
        chunks = primary_chunks

    # Generate answer with conversation history
    result = generate_answer(req.question, chunks, doc.name, history=history_dicts)

    # Save assistant message
    citation = result.get("citation")
    asst_msg = ChatMessage(
        id=str(uuid.uuid4()),
        session_id=session.id,
        role="assistant",
        content=result["content"],
        groundedness=result.get("groundedness"),
        groundedness_note=result.get("groundedness_note"),
        citation_document_name=citation["document_name"] if citation else None,
        citation_page=citation["page"] if citation else None,
        citation_excerpt=citation["excerpt"] if citation else None,
        similarity_score=result.get("similarity_score"),
    )
    db.add(asst_msg)

    # Update session timestamp & title
    session.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(asst_msg)
    db.refresh(session)

    # Build citation for response
    response_citation = None
    if citation:
        response_citation = {
            "documentId": doc.id,
            "documentName": citation["document_name"],
            "page": citation["page"],
            "excerpt": citation["excerpt"],
        }

    message_out = MessageOut(
        id=asst_msg.id,
        role="assistant",
        content=asst_msg.content,
        timestamp=asst_msg.created_at.strftime("%I:%M %p"),
        groundedness=asst_msg.groundedness,
        groundedness_note=asst_msg.groundedness_note,
        citation=response_citation,
        similarity_score=asst_msg.similarity_score,
    )

    return AskResponse(session_id=session.id, message=message_out)


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "1.0.0"}
