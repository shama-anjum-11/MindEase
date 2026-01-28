from fastapi import APIRouter, HTTPException, File, UploadFile
from fastapi.responses import FileResponse, JSONResponse
import shutil
import os
import uuid
import sys

# Ensure backend root is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from ai_engine import process_interaction

router = APIRouter()

UPLOAD_DIR = "temp_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/voice")
async def voice_endpoint(file: UploadFile = File(...)):
    try:
        # 1. Save uploaded audio file
        file_ext = file.filename.split(".")[-1]
        filename = f"{uuid.uuid4()}.{file_ext}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        print(f"[DEBUG] Received voice file: {file_path}")

        # 2. Process with AI Engine
        # Returns: {'user_text': ..., 'response_text': ..., 'audio_filename': ...}
        result = process_interaction(file_path, "static")
        
        # Cleanup input file
        os.remove(file_path)

        if not result:
            return JSONResponse(content={"error": "Could not process audio"}, status_code=400)

        # Construct full URL for frontend
        if "audio_filename" in result:
            result["audio_url"] = f"http://172.20.10.2:8000/static/{result['audio_filename']}"
            # Ideally use base_url but hardcoding or relative path is safer for now. 
            # Actually, frontend uses its own base URL. Let's send relative path matching previous working state.
            result["audio_url"] = f"/static/{result['audio_filename']}"

        print(f"[DEBUG] Voice Endpoint Returning: {result}")
        return JSONResponse(content=result)

    except Exception as e:
        print(f"[ERROR] Voice endpoint failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
