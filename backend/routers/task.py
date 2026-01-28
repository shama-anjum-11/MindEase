from fastapi import APIRouter
import sys
import os

# Ensure backend root is in path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import randomtask

router = APIRouter()

@router.get("/random-task")
async def get_random_task():
    task = randomtask.generate_random_task(randomtask.tasks)
    return task
