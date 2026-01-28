from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os

# Ensure backend root is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from translator import translate, detect_language

router = APIRouter()

class TranslateRequest(BaseModel):
    text: str
    target_lang: str = "en"  # Default to English

class TranslateResponse(BaseModel):
    translated_text: str
    source_lang: str

@router.post("/translate")
async def translate_endpoint(request: TranslateRequest):
    try:
        # Detect source language automatically
        source_lang = detect_language(request.text)
        
        # Perform translation
        translated = translate(request.text, source_lang, request.target_lang)
        
        return {
            "translated_text": translated,
            "source_lang": source_lang
        }
    except Exception as e:
        print(f"[ERROR] Translation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
