import chromadb
from sentence_transformers import SentenceTransformer


# 1. CONFIG

CHROMA_DB_DIR = "chroma_db"
COLLECTION_NAME = "mindease_kb"
EMBEDDING_MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

# 2. LOAD EMBEDDING MODEL


print("[INFO] Loading embedding model...")
embedding_model = SentenceTransformer(EMBEDDING_MODEL_NAME)


# 3. INIT CHROMADB CLIENT (PERSISTENT)


print("[INFO] Initializing ChromaDB with persistent storage...")
chroma_client = chromadb.PersistentClient(path=CHROMA_DB_DIR)

# Get or create collection (will load existing if present)
collection = chroma_client.get_or_create_collection(name=COLLECTION_NAME)

# Sanity check: print vector count
vector_count = collection.count()
print(f"[INFO] Collection '{COLLECTION_NAME}' loaded with {vector_count} vectors")

if vector_count == 0:
    print("[WARNING] Collection is empty! Run 'python vector.py' to populate it.")


# 4. RETRIEVER FUNCTION

def retrieve_context(
    query: str,
    top_k: int = 5,
    category: str | None = None
):
    """
    Retrieve top-K relevant knowledge chunks from ChromaDB.

    Args:
        query (str): User query (English, normalized)
        top_k (int): Number of chunks to retrieve
        category (str, optional): Filter by category (e.g., grounding, safety)

    Returns:
        List of relevant text chunks with metadata
    """
    
    # Check if collection has data
    if collection.count() == 0:
        print("[ERROR] Cannot retrieve from empty collection!")
        return []

    # Encode query using the same model used for vectorization
    query_embedding = embedding_model.encode(query).tolist()

    # Build filter if category specified
    where_filter = {"category": category} if category else None

    # Query ChromaDB
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        where=where_filter
    )

    # Extract results
    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    # Format retrieved chunks
    retrieved_chunks = []
    for doc, meta, dist in zip(documents, metadatas, distances):
        retrieved_chunks.append({
            "text": doc,
            "category": meta.get("category", "unknown"),
            "source": meta.get("source_file", "unknown"),
            "similarity_score": 1 - dist  # Convert distance to similarity
        })

    return retrieved_chunks


# 5. TEST BLOCK (OPTIONAL)


if __name__ == "__main__":
    print("\n" + "="*60)
    print("TESTING RETRIEVER")
    print("="*60)
    
    test_query = "I feel overwhelmed and need something calming"
    print(f"\nQuery: '{test_query}'")
    print(f"Retrieving top 3 chunks...\n")
    
    chunks = retrieve_context(test_query, top_k=3)

    if len(chunks) == 0:
        print("[NO RESULTS] Collection is empty or query returned no matches.")
    else:
        print(f"[RETRIEVED {len(chunks)} CHUNKS]\n")
        for i, chunk in enumerate(chunks, 1):
            print(f"{'='*60}")
            print(f"Chunk {i}")
            print(f"{'='*60}")
            print(f"Category: {chunk['category']}")
            print(f"Source: {chunk['source']}")
            print(f"Similarity: {chunk['similarity_score']:.4f}")
            print(f"\nContent:\n{chunk['text'][:300]}...")
            print()
