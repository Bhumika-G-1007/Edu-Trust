"""
Gemini-powered answer generation with strict grounding.
"""
import logging
from typing import List, Optional, Tuple
from config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

_genai_client = None

def get_genai_client():
    global _genai_client
    if _genai_client is None and settings.gemini_api_key:
        from google import genai
        _genai_client = genai.Client(
            api_key=settings.gemini_api_key,
            http_options={"api_version": "v1beta"}
        )
    return _genai_client

CONFIRMED_THRESHOLD = 0.52
PARTIAL_THRESHOLD = 0.35
UNCONFIRMED_THRESHOLD = 0.22

SYSTEM_PROMPT = """You are EduTrust, a document-grounded academic study assistant.

YOUR GOAL:
Answer strictly and precisely what the student asks, based ONLY on the provided context passages from their course notes.

RULES:
1. PRECISION: Answer ONLY what was specifically asked. Do NOT add unrequested extra information, unasked background history, or unprompted extra topics.
   - If asked for a definition: Give ONLY the clear, concise definition.
   - If asked for examples: Give ONLY the examples.
   - If asked for differences: Compare ONLY the requested items.
   - If asked for a list or steps: Provide ONLY the requested list or steps.
2. NO CONVERSATIONAL FLUFF: Do NOT include greetings, pleasantries, or closing filler (e.g. avoid "Hello!", "I'd be happy to help", "In short...", "I hope this helps!"). Start directly with the answer.
3. STRICT GROUNDING: Use ONLY the information present in the retrieved passages. Do NOT introduce external facts or invent details not stated in the document.
4. INSUFFICIENT EVIDENCE: If the passages do not contain enough information to answer the question, state: "I cannot find this information in your uploaded notes."
"""


def determine_groundedness(top_score: float, chunks: List[dict]) -> Tuple[str, str]:
    """Return (status, note) based on retrieval scores across 4 states."""
    if not chunks or top_score < UNCONFIRMED_THRESHOLD:
        return "unable_to_answer", "No relevant passages were found in your uploaded notes."
    elif top_score < PARTIAL_THRESHOLD:
        return "unconfirmed", "This answer cannot be definitively verified from the uploaded material."
    elif top_score < CONFIRMED_THRESHOLD:
        return "partial", "Partially supported by course material. Some details may not be fully covered."
    else:
        return "confirmed", ""


def generate_answer(
    question: str,
    chunks: List[dict],
    document_name: str,
    history: Optional[List[dict]] = None,
) -> dict:
    """
    Generate a grounded answer using Gemini.
    Returns dict with: content, groundedness, groundedness_note, citation (or None), similarity_score
    """
    if not chunks:
        return {
            "content": "I am unable to answer this question because no relevant passages were found in your uploaded notes. Please verify your selected document.",
            "groundedness": "unable_to_answer",
            "groundedness_note": "No relevant passages were retrieved from your document.",
            "citation": None,
            "similarity_score": 0.0,
        }

    top_score = chunks[0]["score"] if chunks else 0.0
    groundedness, groundedness_note = determine_groundedness(top_score, chunks)

    # Build context from top chunks
    context_parts = []
    for i, chunk in enumerate(chunks[:4], 1):
        context_parts.append(f"[Passage {i} | Page {chunk['page']} | Score {chunk['score']:.2f}]\n{chunk['text']}")
    context_text = "\n\n".join(context_parts)

    # If completely unable to answer (no chunks or similarity is too low)
    if groundedness == "unable_to_answer":
        return {
            "content": "I am unable to answer this question because no relevant information was found in your uploaded course notes. Please check your course material or ask your instructor.",
            "groundedness": "unable_to_answer",
            "groundedness_note": groundedness_note,
            "citation": None,
            "similarity_score": top_score,
        }

    if not settings.gemini_api_key:
        # Fallback when Gemini API key is not yet set
        excerpts = []
        for c in chunks[:3]:
            excerpts.append(f"**From Page {c['page']}:**\n{c['text']}")
        answer_text = (
            f"*(Note: Add your GEMINI_API_KEY in backend/.env for AI synthesis)*\n\n"
            f"Based on your course material ({document_name}):\n\n"
            + "\n\n".join(excerpts)
        )
        citation = {
            "document_name": document_name,
            "page": chunks[0]["page"],
            "excerpt": chunks[0]["text"][:400],
        }
        return {
            "content": answer_text,
            "groundedness": groundedness,
            "groundedness_note": groundedness_note,
            "citation": citation,
            "similarity_score": top_score,
        }

    try:
        client = get_genai_client()

        history_context = ""
        if history:
            turns = []
            for h in history[-4:]:
                r = "Student" if h.get("role") == "user" else "Assistant"
                turns.append(f"{r}: {h.get('content')}")
            if turns:
                history_context = "Conversation Context (for reference):\n" + "\n".join(turns) + "\n\n"

        prompt = f"""Document: {document_name}
Retrieved Context Passages:
{context_text}

{history_context}Current Question:
{question}

Instructions:
- Answer ONLY what is specifically asked in the Current Question using facts from the Retrieved Context Passages.
- If the Current Question is a follow-up (such as 'explain the steps', 'why', 'give examples'), use the Conversation Context to identify which concept is being discussed.
- Be direct, exact, and concise. Do NOT add extra unasked details.
- No conversational filler or greetings."""

        response = None
        for model_name in ["gemini-3.1-flash-lite", "gemini-3.1-flash-lite-preview", "gemini-3.5-flash", "gemini-3.8-flash"]:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                    config={"system_instruction": SYSTEM_PROMPT}
                )
                if response and response.text:
                    break
            except Exception as model_err:
                logger.warning(f"Model {model_name} failed: {model_err}")
                continue

        if response and response.text:
            answer_text = response.text.strip()
            if "cannot find this information in your uploaded notes" in answer_text.lower():
                groundedness = "unable_to_answer"
                groundedness_note = "Information not found in your uploaded course notes."
            elif groundedness == "unconfirmed":
                groundedness = "partial"
                groundedness_note = "Identified through contextual search in course notes."
        else:
            raise RuntimeError("All Gemini models failed to generate response.")

    except Exception as e:
        logger.error(f"Gemini API error: {e}")
        err_str = str(e).lower()
        if "quota" in err_str or "rate" in err_str or "429" in err_str:
            answer_text = "The AI service is temporarily unavailable due to quota limits. Please try again in a moment."
            groundedness = "unconfirmed"
        elif "api_key" in err_str or "invalid" in err_str or "401" in err_str or "403" in err_str:
            answer_text = "The Gemini API key is not configured correctly. Please check backend/.env."
            groundedness = "unconfirmed"
        else:
            combined = "\n\n".join([f"(Page {c['page']}): {c['text']}" for c in chunks[:2]])
            answer_text = f"Based on your notes:\n\n{combined}"

    # Best citation = top-scoring chunk
    best_chunk = chunks[0]
    citation = {
        "document_name": document_name,
        "page": best_chunk["page"],
        "excerpt": best_chunk["text"][:500],
    } if groundedness in ("confirmed", "partial") else None

    return {
        "content": answer_text,
        "groundedness": groundedness,
        "groundedness_note": groundedness_note,
        "citation": citation,
        "similarity_score": top_score,
    }
