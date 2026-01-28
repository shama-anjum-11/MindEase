import os
import requests
from bs4 import BeautifulSoup


# 1. SOURCES


SOURCES = {
    "grounding": [
        "https://www.mindful.org/category/mindfulness/",
        "https://positivepsychology.com/grounding-techniques/"
    ],
    "validation": [
        "https://self-compassion.org/category/exercises/",
        "https://www.understood.org/en/articles"
    ],
    "gentle_actions": [
        "https://zenhabits.net/",
        "https://todoist.com/inspiration"
    ],
    "task_explanations": [
        "https://www.additudemag.com/category/manage-adhd-life/"
    ],
    "app_boundaries": [
        "https://www.mentalhealth.gov/basics"
    ],
    "safety": [
        "https://www.nimh.nih.gov/health/find-help"
    ]
}

OUTPUT_DIR = "knowledge_base"
os.makedirs(OUTPUT_DIR, exist_ok=True)


# 2. WEB SCRAPER


def scrape_url(url: str) -> str:
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()

        soup = BeautifulSoup(response.text, "html.parser")

        # Remove unwanted tags
        for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
            tag.decompose()

        text = soup.get_text(separator=" ")
        return " ".join(text.split())

    except Exception as e:
        print(f"[ERROR] {url} -> {e}")
        return ""

# 3. CONTENT SANITIZER


UNSAFE_KEYWORDS = [
    "diagnosis", "medication", "dose", "therapy",
    "psychiatrist", "prescription", "treatment",
    "suicide", "self-harm", "kill yourself"
]

def is_safe(sentence: str) -> bool:
    sentence = sentence.lower()
    return not any(word in sentence for word in UNSAFE_KEYWORDS)

def clean_text(text: str) -> str:
    sentences = text.split(".")
    safe_sentences = [
        s.strip()
        for s in sentences
        if len(s.strip()) > 30 and is_safe(s)
    ]
    return ". ".join(safe_sentences)


# 4. TEXT CHUNKER


def chunk_text(text: str, min_words=40, max_words=120):
    words = text.split()
    chunks = []

    start = 0
    while start < len(words):
        end = min(start + max_words, len(words))
        chunk = words[start:end]

        if len(chunk) >= min_words:
            chunks.append(" ".join(chunk))

        start = end

    return chunks


# 5. BUILD KNOWLEDGE BASE


def build_knowledge_base():
    for category, urls in SOURCES.items():
        file_path = os.path.join(OUTPUT_DIR, f"{category}.txt")

        with open(file_path, "w", encoding="utf-8") as f:
            for url in urls:
                print(f"[SCRAPING] {url}")
                raw_text = scrape_url(url)
                cleaned_text = clean_text(raw_text)
                chunks = chunk_text(cleaned_text)

                for chunk in chunks:
                    f.write(chunk + "\n\n")

        print(f"[DONE] knowledge_base/{category}.txt")



if __name__ == "__main__":
    build_knowledge_base()
