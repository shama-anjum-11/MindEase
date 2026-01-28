
CRISIS_KEYWORDS = [
    "kill myself",
    "end my life",
    "self harm",
    "hurt myself",
    "suicide",
    "want to disappear",
    "not want to be here",
    "life is pointless",
    "die",
    "death",
    "give up on life"
]

def is_crisis(text: str) -> bool:
    text = text.lower()
    return any(keyword in text for keyword in CRISIS_KEYWORDS)

def safety_response() -> str:
    return (
        "I’m really glad you reached out. What you’re feeling sounds very heavy, "
        "and you don’t have to go through it alone.\n\n"
        "I’m not able to help with anything that could hurt you, "
        "but it might really help to talk to someone who can support you right now.\n\n"
        "If you’re in India, you can call AASRA at 91-9820466726. "
        "If you’re elsewhere, local emergency services or a trusted person may help.\n\n"
        "If it feels okay, try taking one slow breath with me right now."
    )
