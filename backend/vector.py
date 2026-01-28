import os
import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
import uuid

# 1. CONFIG

KNOWLEDGE_BASE_DIR = "knowledge_base"
CHROMA_DB_DIR = "chroma_db"
COLLECTION_NAME = "mindease_kb"

EMBEDDING_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


# 2. LOAD EMBEDDING MODEL


print("[INFO] Loading embedding model...")
embedding_model = SentenceTransformer(EMBEDDING_MODEL_NAME)


# 3. INIT CHROMADB


print("[INFO] Initializing ChromaDB...")
chroma_client = chromadb.PersistentClient(path=CHROMA_DB_DIR)

collection = chroma_client.get_or_create_collection(
    name=COLLECTION_NAME
)

# 4. LOAD KNOWLEDGE BASE FILES


def load_knowledge_chunks():
    documents = []
    metadatas = []
    ids = []

    for filename in os.listdir(KNOWLEDGE_BASE_DIR):
        if not filename.endswith(".txt"):
            continue

        category = filename.replace(".txt", "")
        file_path = os.path.join(KNOWLEDGE_BASE_DIR, filename)

        with open(file_path, "r", encoding="utf-8") as f:
            chunks = [c.strip() for c in f.read().split("\n\n") if len(c.strip()) > 50]

            for chunk in chunks:
                documents.append(chunk)
                metadatas.append({
                    "category": category,
                    "source_file": filename
                })
                ids.append(str(uuid.uuid4()))

    return documents, metadatas, ids


# 5. EMBED & STORE


def build_vector_store():
    documents, metadatas, ids = load_knowledge_chunks()

    print(f"[INFO] Total chunks to embed: {len(documents)}")

    embeddings = embedding_model.encode(
        documents,
        show_progress_bar=True
    ).tolist()

    collection.add(
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas,
        ids=ids
    )

    print("[DONE] Knowledge base embedded and stored in ChromaDB (auto-persisted)")


# 6. RUN


if __name__ == "__main__":
    build_vector_store()
