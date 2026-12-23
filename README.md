# EduTrust — Reliable RAG-Based Study Assistant

> **"Learn from your material. Verify every answer."**

EduTrust is an AI-powered, document-grounded research and study platform designed for university students and educators. Students upload course syllabus PDFs, lecture slides, and textbook chapters. EduTrust indexes documents page-by-page into local vector storage (ChromaDB), retrieves relevant source passages, and generates verified answers with exact page citations using Google Gemini API.

---

## Architecture Overview

```
edutrust/
├── app/                        # Next.js 16 Frontend (Turbopack, Tailwind CSS v4)
│   ├── chat/page.tsx           # 3-column Study Chat with evidence telemetry
│   ├── documents/page.tsx      # Course notes repository, reader modal, delete actions
│   ├── verification/page.tsx   # Verification Laboratory with proof inspection
│   ├── login/page.tsx          # Student sign-in
│   ├── signup/page.tsx         # Account registration
│   ├── layout.tsx              # ThemeProvider & AuthShell wrapper
│   └── page.tsx                # Overview dashboard & RAG telemetry
├── backend/                    # FastAPI Backend
│   ├── main.py                 # API routes & lifespan setup
│   ├── config.py               # Pydantic environment configuration
│   ├── database.py             # SQLite ORM models (Users, Documents, Sessions, Messages)
│   ├── auth.py                 # JWT token issuance & native bcrypt hashing
│   ├── rag.py                  # PyMuPDF page-wise extraction, chunking, SentenceTransformers & ChromaDB
│   ├── llm.py                  # Gemini 1.5 Flash grounded prompt orchestration & verification
│   ├── requirements.txt        # Python backend dependencies
│   ├── .env.example            # Environment variables template
│   └── test_pipeline.py        # Automated end-to-end integration test
├── components/                 # Reusable UI components
├── context/AuthContext.tsx     # Session management & route protection
└── lib/api.ts                  # Typed client for backend communication
```

---

## Key Features

1. **Authentication & Multi-Tenant Security:**
   - Secure sign-up, sign-in, JWT token bearer authentication.
   - User-isolated ChromaDB collections (`user_{user_id}`) ensuring students can only access and query their own notes.

2. **Page-by-Page PDF Extraction & Vector Indexing:**
   - PyMuPDF extracts text page-by-page with page-number tracking.
   - Text chunked into semantic passages with overlap.
   - `all-MiniLM-L6-v2` dense embeddings with cosine similarity in ChromaDB.

3. **Strict Grounding & Answer Verification:**
   - **Confirmed:** Supported by strong retrieval matches with exact page citations and excerpts.
   - **Partially Confirmed:** Supported by partial context; notes limitations.
   - **Not Confirmed:** Questions outside syllabus context are flagged to avoid hallucinations.
   - **Unable to Answer:** When insufficient evidence exists.

4. **Persistent Chat History:**
   - Multi-session chat conversations saved in SQLite with timestamps and citations.

5. **Student Dashboard:**
   - Real-time document count, question count, and grounding percentage.
   - Recent activity feed showing confirmation statuses.

---

## Setup & Running

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- (Optional) Google Gemini API Key (if omitted, falls back to direct evidence chunk retrieval)

---

### Step 1: Backend Setup

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. (Optional) Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # Linux/macOS:
   source venv/bin/activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and add your `GEMINI_API_KEY`:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   SECRET_KEY=generate_a_random_32_char_secret_key
   ```

5. Run the FastAPI backend server:
   ```bash
   python -m uvicorn main:app --port 8000 --host 0.0.0.0 --reload
   ```
   The backend API will be available at: `http://localhost:8000`  
   API documentation (Swagger UI): `http://localhost:8000/docs`

---

### Step 2: Frontend Setup

1. In the project root (`edutrust`):
   ```bash
   npm install
   ```

2. Start the Next.js production build or dev server:
   ```bash
   npm run dev
   # OR for production build:
   npm run build
   npm run start
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

## Running Automated Integration Tests

To test the complete authentication, PDF upload, ChromaDB vector indexing, and Gemini retrieval workflow:

```bash
cd backend
python test_pipeline.py
```

Expected output:
```
[1] Login OK
[2] Uploaded doc ID: ...
[3] Document status: ready, pages: 1, chunks: 1
[4] Answer Received:
    Groundedness: confirmed
    Citation Doc: test_course_notes.pdf
    Citation Page: 1
[5] Ungrounded Question Check:
    Groundedness: unconfirmed
    Note: No sufficiently relevant passages found in your uploaded notes.
>>> ALL BACKEND TESTS PASSED SUCCESSFULLY! <<<
```

---

## Production Security Notes
- Passwords hashed using standard `bcrypt` with salt.
- JWT tokens signed with `HS256` and expired per `ACCESS_TOKEN_EXPIRE_MINUTES`.
- Upload directory and ChromaDB vectors segregated per `user_id`.
- Scanned PDF detection: image-only PDFs without extractable text are rejected with clear user error messages.
