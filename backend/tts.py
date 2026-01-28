import os
import sys
import uuid
import re

# Add ffmpeg to PATH before pydub import
ffmpeg_path = r"C:\ffmpeg\bin"
if ffmpeg_path not in os.environ["PATH"]:
    os.environ["PATH"] = ffmpeg_path + os.pathsep + os.environ["PATH"]

from gtts import gTTS
from pydub import AudioSegment

# Configure ffmpeg path for pydub
AudioSegment.converter = r"C:\ffmpeg\bin\ffmpeg.exe"
AudioSegment.ffmpeg = r"C:\ffmpeg\bin\ffmpeg.exe"
AudioSegment.ffprobe = r"C:\ffmpeg\bin\ffprobe.exe"


def chunk_text(text: str, language: str) -> list[str]:
    """
    Split text into natural pauses/chunks for smoother TTS.
    """
    # Split by common sentence delimiters and pauses
    # This prevents the "runaway robot" effect
    if language == 'ta':
        chunks = re.split(r'[.|,!?।]\s*', text)
    else:
        chunks = re.split(r'[.|,!?]\s*', text)
    
    return [c.strip() for c in chunks if c.strip()]


def speak(text: str, language: str, output_path: str = None):
    """
    Convert text to speech using gTTS with enhancements:
    - Normal Speed (slow=False)
    - Chunking + Pauses (300ms) for natural conversational flow
    """
    # Generate output path if not provided
    if output_path is None:
        output_path = f"tts_{uuid.uuid4().hex}.wav"
    
    if not output_path.endswith(".wav"):
        output_path = output_path.replace(".mp3", ".wav")
    
    try:
        # Determine settings based on language
        # For Tamil, we force chunking + normal speed
        is_slow = False 
        chunks = chunk_text(text, language)
        
        combined_audio = AudioSegment.empty()
        # 300ms silence between chunks -> Natural "breath" pause
        silence = AudioSegment.silent(duration=300) 

        temp_files = []

        for idx, chunk in enumerate(chunks):
            chunk_mp3 = f"temp_chunk_{uuid.uuid4().hex}.mp3"
            temp_files.append(chunk_mp3)
            
            # Generate audio for chunk
            tts = gTTS(text=chunk, lang=language, slow=is_slow)
            tts.save(chunk_mp3)
            
            # Load into pydub
            segment = AudioSegment.from_mp3(chunk_mp3)
            combined_audio += segment
            
            # Add pause if not the last chunk
            if idx < len(chunks) - 1:
                combined_audio += silence
        
        # Export final WAV
        combined_audio.export(output_path, format="wav")
        
        # Cleanup temp chunks
        for f in temp_files:
            if os.path.exists(f): 
                try: os.remove(f)
                except: pass
                
        return output_path
        
    except Exception as e:
        print(f"[TTS Error] {e}")
        # Fallback to simple generation if chunking fails
        try:
             fallback_mp3 = output_path.replace(".wav", ".mp3")
             tts = gTTS(text=text, lang=language, slow=False)
             tts.save(fallback_mp3)
             AudioSegment.from_mp3(fallback_mp3).export(output_path, format="wav")
             return output_path
        except:
            raise RuntimeError(f"Critical TTS failure: {e}")
