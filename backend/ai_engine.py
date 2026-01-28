import os
import torch
from faster_whisper import WhisperModel
import ollama
from gtts import gTTS
import uuid
import sys
from safety_guard import is_crisis, safety_response

# ---------------------------------------------------------
# 1. INITIALIZATION
# ---------------------------------------------------------
print("[INIT] Loading AI Engine...")

device = "cuda" if torch.cuda.is_available() else "cpu"
compute_type = "float16" if device == "cuda" else "int8"
# 'base' model is faster; 'small' is good balance
stt_model = WhisperModel("small", device=device, compute_type=compute_type)

# STRICT SYSTEM PROMPT: Close Friend Persona (Qwen 2.5 Optimized)
SYSTEM_PROMPT = """You are MindEase, a close trusted friend.
- You understand psychology and neurodivergence (ADHD/Autism) but you are NOT a therapist.
- NEVER give advice, tips, or solutions.
- If the user repeats themselves, acknowledge it calmly.
- Speak casually and warmly.
- Keep responses short (1-3 sentences).
- Accept silence and pauses naturally.
- Be present, non-judgmental, and calm.
"""

chat_history = []

# ---------------------------------------------------------
# 2. HELPER FUNCTIONS
# ---------------------------------------------------------

from deep_translator import GoogleTranslator

# Initialize Translator is not strictly needed as static method, but we can instantiate
translator = GoogleTranslator(source='auto', target='en')

def call_gemma(text, target_lang_name):
    """
    Replaced with Deep Translator (Google) for Speed + Stability.
    target_lang_name: 'English' or 'Tamil'
    """
    try:
        # Map full names to codes
        lang_code = 'en' if target_lang_name.lower() == 'english' else 'ta'
        
        translated = GoogleTranslator(source='auto', target=lang_code).translate(text)
        return translated
        
    except Exception as e:
        print(f"[Translation Error]: {e}")
        return text

def get_llm_response(english_text):
    """
    The Brain: Using Qwen 2.5 3B (Balanced Speed/Smart).
    """
    global chat_history
    
    # SAFETY CHECK: BEFORE LLM
    if is_crisis(english_text):
        print(f"[SAFETY] Crisis detected in: '{english_text}'")
        return safety_response()

    chat_history.append({'role': 'user', 'content': english_text})
    
    # Qwen has a larger context window, but we keep it focused
    if len(chat_history) > 10:
        chat_history = chat_history[-10:]

    try:
        response = ollama.chat(
            model='qwen2.5:3b',
            messages=[{'role': 'system', 'content': SYSTEM_PROMPT}] + chat_history,
            options={
                "temperature": 0.7,   # Slightly higher for more natural, less robotic speech
                "num_predict": 50,    # Allow a bit more room for natural friend-like sentences
                "top_p": 0.9,
            }
        )
        
        reply_en = response['message']['content'].strip()
        
        chat_history.append({'role': 'assistant', 'content': reply_en})
        return reply_en
    except Exception as e:
        print(f"[LLM Error]: {e}")
        return "I'm here with you."

# ---------------------------------------------------------
# 3. MAIN PIPELINE
# ---------------------------------------------------------

def process_interaction(audio_file_path: str, output_dir: str) -> dict:
    try:
        # 1. STT (Faster-Whisper)
        # transcribe returns a generator, so we iterate to get full text
        segments, info = stt_model.transcribe(audio_file_path, language="ta")
        tamil_input = " ".join([segment.text for segment in segments]).strip()
        
        if not tamil_input: return None

        # 2. Translate Tamil -> English
        english_input = call_gemma(tamil_input, "English")

        # 3. LLM Response (Llama 3.2 1B with constraints)
        english_response = get_llm_response(english_input)

        # 4. Translate English -> Tamil
        tamil_response = call_gemma(english_response, "Tamil")

        # 5. TTS
        output_filename = f"response_{uuid.uuid4().hex}.mp3"
        output_path = os.path.join(output_dir, output_filename)
        
        tts = gTTS(text=tamil_response, lang='ta')
        tts.save(output_path)
        
        return {
            "user_text": tamil_input,
            "response_text": tamil_response,
            "audio_filename": output_filename
        }

    except Exception as e:
        print(f"[AI Pipeline Error] {e}")
        return None