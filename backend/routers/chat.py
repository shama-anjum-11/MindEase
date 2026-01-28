from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os

# Ensure backend root is in path so we can import modules from parent directory
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from rag_llm import generate_response

router = APIRouter()

class ChatRequest(BaseModel):
    text: str

@router.post("/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        response = generate_response(request.text)
        return {"response": response}
    except Exception as e:
        # Log the error for debugging
        print(f"Error in chat endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))
