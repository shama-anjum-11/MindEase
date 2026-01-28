import os
import sys

# Add ffmpeg to PATH before any other imports
ffmpeg_path = r"C:\ffmpeg\bin"
if ffmpeg_path not in os.environ["PATH"]:
    os.environ["PATH"] = ffmpeg_path + os.pathsep + os.environ["PATH"]

import simpleaudio as sa
import speech_recognition as sr

from tts import speak
from rag_llm import generate_response
from translator import detect_language

"""
MindEase Live Assistant - Voice Service

IMPORTANT DESIGN:
- This is a VOICE ASSISTANT SERVICE (not a standalone app)
- NO greeting audio (handled by frontend using Expo Audio)
- NO auto-start on import
- Runs ONLY when main() is explicitly called
- User-initiated via mic button click in frontend
"""

# ============================================================
# CONFIGURATION
# ============================================================

# Set to True to enable audio playback (requires working audio device)
# Set to False to skip playback (useful for testing or headless environments)
ENABLE_AUDIO_PLAYBACK = True

# ============================================================
# AUDIO PLAYBACK
# ============================================================

def play_wav(path):
    """Play WAV file with optional playback"""
    if not ENABLE_AUDIO_PLAYBACK:
        print(f"[INFO] Audio playback disabled (file saved: {path})")
        return False
        
    try:
        if not os.path.exists(path):
            print(f"[WARNING] Audio file not found: {path}")
            return False
            
        wave_obj = sa.WaveObject.from_wave_file(path)
        play_obj = wave_obj.play()
        play_obj.wait_done()
        return True
        
    except Exception as e:
        print(f"[WARNING] Audio playback failed: {e}")
        print("[INFO] Continuing without audio playback...")
        return False

# ============================================================
# SPEECH RECOGNITION
# ============================================================

recognizer = sr.Recognizer()
microphone = sr.Microphone()

def listen(timeout=120):
    """
    Listen for audio input from microphone with timeout
    
    Args:
        timeout: Maximum seconds to wait for speech (default: 120 = 2 minutes)
    
    Returns:
        audio object or None if timeout
    """
    with microphone as source:
        recognizer.adjust_for_ambient_noise(source, duration=0.6)
        print("🎧 Listening...")
        try:
            audio = recognizer.listen(source, timeout=timeout)
            return audio
        except sr.WaitTimeoutError:
            return None

def speech_to_text(audio):
    """Convert audio to text using Google Speech Recognition"""
    if audio is None:
        return None
        
    try:
        text = recognizer.recognize_google(audio, language="ta-IN,en-IN")
        print("🗣️ You:", text)
        return text
    except sr.UnknownValueError:
        print("❌ Could not understand audio")
        return ""
    except sr.RequestError as e:
        print("❌ STT error:", e)
        return ""

# ============================================================
# MAIN LIVE ASSISTANT
# ============================================================

def main():
    """
    MindEase Live Assistant - User-Initiated Voice Service
    
    IMPORTANT: This is a voice assistant SERVICE, not a standalone app.
    - NO greeting audio (handled by frontend)
    - NO auto-start on import
    - Runs ONLY when explicitly called
    - Starts listening immediately when triggered
    """
    print("\n🎤 MindEase Live Assistant Started\n")
    print("🎧 Speak now. Say 'stop' to exit.\n")

    # ---------- LIVE LOOP ----------
    while True:
        # Listen for user input (2-minute timeout)
        audio = listen(timeout=120)
        user_text = speech_to_text(audio)

        # Handle timeout - user hasn't spoken for 2 minutes
        if user_text is None:
            print("\n⏰ You've been quiet for 2 minutes...")
            
            try:
                # Ask if they're thinking
                prompt = "நீங்கள் ஏதாவது யோசிக்கிறீர்களா?"  # "Are you thinking about something?"
                prompt_file = speak(prompt, "ta")
                play_wav(prompt_file)
                os.remove(prompt_file)
                
                print("🎧 Waiting for your response (30 seconds)...")
                
                # Give them 30 seconds to respond
                audio = listen(timeout=30)
                user_text = speech_to_text(audio)
                
                if user_text is None or not user_text:
                    print("\n👋 No response received. Exiting MindEase. Take care!")
                    break
                    
            except Exception as e:
                print(f"[ERROR] Timeout handling failed: {e}")
                break

        if not user_text:
            continue

        # Check for exit command
        if "stop" in user_text.lower():
            print("👋 Exiting MindEase")
            break

        # Detect language
        lang = detect_language(user_text)

        # Generate response using RAG + LLM
        response_text = generate_response(user_text)
        print("🤖 MindEase:", response_text)

        # Speak response
        try:
            response_file = speak(response_text, lang)
            play_wav(response_file)
            os.remove(response_file)
        except Exception as e:
            print(f"[ERROR] TTS failed: {e}")
            continue

# ============================================================
# ENTRY POINT
# ============================================================

if __name__ == "__main__":
    main()
