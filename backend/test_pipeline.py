import requests
import time

BASE = "http://127.0.0.1:8000"

def test_full_flow():
    # 1. Login
    res = requests.post(f"{BASE}/api/auth/login", data={"username": "bhumika@test.edu", "password": "password123"})
    assert res.status_code == 200, res.text
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("[1] Login OK")

    # 2. Upload PDF
    with open("test_course_notes.pdf", "rb") as f:
        res = requests.post(
            f"{BASE}/api/documents/upload",
            headers=headers,
            files={"file": ("test_course_notes.pdf", f, "application/pdf")},
            data={"subject": "Data Mining"}
        )
    assert res.status_code == 200, res.text
    doc = res.json()
    doc_id = doc["id"]
    print(f"[2] Uploaded doc ID: {doc_id}")

    # Wait for embedding & ChromaDB indexing
    for _ in range(30):
        time.sleep(1)
        res = requests.get(f"{BASE}/api/documents/{doc_id}", headers=headers)
        doc = res.json()
        if doc["status"] in ("ready", "error"):
            break

    print(f"[3] Document status: {doc['status']}, pages: {doc['pages']}, chunks: {doc['chunk_count']}")
    assert doc["status"] == "ready", doc.get("error_message")

    # 4. Ask grounded question
    res = requests.post(
        f"{BASE}/api/ask",
        headers=headers,
        json={"document_id": doc_id, "question": "What is normalization and why is it used?"}
    )
    assert res.status_code == 200, res.text
    ans = res.json()
    msg = ans["message"]
    print(f"[4] Answer Received:")
    print(f"    Groundedness: {msg.get('groundedness')}")
    print(f"    Content: {msg.get('content')[:140]}...")
    if msg.get("citation"):
        print(f"    Citation Doc: {msg['citation'].get('documentName')}")
        print(f"    Citation Page: {msg['citation'].get('page')}")
        print(f"    Citation Excerpt: {msg['citation'].get('excerpt')[:120]}...")

    # 5. Ask ungrounded question (not in notes)
    res = requests.post(
        f"{BASE}/api/ask",
        headers=headers,
        json={"document_id": doc_id, "question": "How to make a chocolate cake?"}
    )
    assert res.status_code == 200, res.text
    unconfirmed_msg = res.json()["message"]
    print(f"[5] Ungrounded Question Check:")
    print(f"    Groundedness: {unconfirmed_msg.get('groundedness')}")
    print(f"    Note: {unconfirmed_msg.get('groundedness_note')}")
    print(f"    Content: {unconfirmed_msg.get('content')}")

    print("\n>>> ALL BACKEND TESTS PASSED SUCCESSFULLY! <<<")

if __name__ == "__main__":
    test_full_flow()
