from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import sys

# Ensure backend logic is importable
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from routers import chat, voice, task, translate

app = FastAPI(title="MindEase API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for development/Expo
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
static_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
if not os.path.exists(static_dir):
    os.makedirs(static_dir)
    
app.mount("/static", StaticFiles(directory=static_dir), name="static")

# Include routers
app.include_router(chat.router)
app.include_router(voice.router)
app.include_router(task.router)
app.include_router(translate.router)

@app.get("/")
def read_root():
    return {"message": "MindEase API is running"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
