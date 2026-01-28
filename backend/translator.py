from deep_translator import GoogleTranslator

# 1. LANGUAGE DETECTION

def detect_language(text: str) -> str:
    """
    Detect Tamil vs English using Unicode range.
    Returns:
        'ta' for Tamil
        'en' for English
    """
    for ch in text:
        if "\u0B80" <= ch <= "\u0BFF":  # Tamil Unicode block
            return "ta"
    return "en"


# 2. TRANSLATION USING DEEP TRANSLATOR (Stable & Clean)

def translate(text: str, src_lang: str, tgt_lang: str) -> str:
    """
    Translate text using Google Translate via deep-translator.
    Ensures clean, single-string output.
    """
    if src_lang == tgt_lang:
        return text

    try:
        # Use simple codes: 'en' or 'ta'
        # detect_language returns 'en'/'ta' matches google codes
        translated = GoogleTranslator(source='auto', target=tgt_lang).translate(text)
        return translated

    except Exception as e:
        print(f"[TRANSLATOR ERROR] {e}")
        return text  # fallback

