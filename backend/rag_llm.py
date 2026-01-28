import subprocess
import sys
import os

# Ensure backend root is in path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from translator import detect_language, translate

# ----------------------------
# 1. CONSTANTS & CONFIG
# ----------------------------

MAX_HISTORY = 10  # Remember last 10 messages

SYSTEM_PROMPT = """
You are MindEase, a close, trusted friend. You are NOT a therapist. You NEVER give advice, tips, or solutions.
Your goal is to simply BE PRESENT and VALIDATE the user's feelings.

RULES:
1. If they VENT/COMPLAIN: Say "Ugh, that sucks" or "I'm here."
2. If they just talk/greet: Be warm and normal. (e.g., "Hey, what's up?")
3. Do not analyze. Do not fix. Do not lecture.
4. Repetition is allowed. If they repeat, just say "I'm still listening."
5. Keep responses SHORT (1-2 sentences).
"""

# Global Chat History (In-Memory)
chat_history = []  # List of {"role": "user"|"assistant", "content": "..."}

# ----------------------------
# 2. OLLAMA CALL
# ----------------------------

def call_ollama(prompt: str, model: str = "llama3.2:1b") -> str:
    """Calls the local Ollama model with the given prompt."""
    try:
        # We assume the prompt is fully constructed with system instructions + history
        process = subprocess.run(
            ["ollama", "run", model],
            input=prompt,
            text=True,
            encoding="utf-8",
            capture_output=True,
            check=True
        )
        return process.stdout.strip()
    except subprocess.CalledProcessError as e:
        print(f"[ERROR] Ollama call failed: {e}")
        return "I'm having a little trouble thinking right now. Can we take a deep breath together?"

# ----------------------------
# 3. PROMPT BUILDER
# ----------------------------

def build_prompt_with_history(current_query: str) -> str:
    """Constructs the prompt using System Prompt + Recent History + Current Query"""
    
    # Format history
    history_text = ""
    for msg in chat_history[-MAX_HISTORY:]:
        role = "User" if msg["role"] == "user" else "MindEase"
        history_text += f"{role}: {msg['content']}\n"

    print(f"\n[DEBUG] Current History:\n{history_text}")  # DEBUG

    full_prompt = f"""
{SYSTEM_PROMPT}

**Conversation History:**
{history_text}
User: {current_query}

IMPORTANT REMINDER:
- You are a FRIEND, not a therapist.
- Do NOT give advice. Do NOT fix it.
- Just answer as a supportive friend would (short & reactive).

MindEase:
"""
    print(f"\n[DEBUG] Full Prompt sending to Ollama:\n{full_prompt}") # DEBUG
    return full_prompt.strip()

# ----------------------------
# 4. CORE PIPELINE
# ----------------------------

def generate_response(user_query: str):
    global chat_history
    
    # ---- STEP 1: LANGUAGE DETECTION ----
    input_lang = detect_language(user_query)

    # ---- STEP 2: TRANSLATE TO ENGLISH (IF NEEDED) ----
    normalized_query = translate(
        user_query,
        src_lang=input_lang,
        tgt_lang="en"
    )

    # ---- STEP 3: RETRIEVE  (Skipped - Pure LLM) ----

    # ---- STEP 4: GENERATE RESPONSE (PURE LLM) ----
    # User requested NO static responses. Everything goes to LLM.
    
    # Full LLM Generation
    prompt = build_prompt_with_history(normalized_query)
    response_en = call_ollama(prompt)

    # Clean up response (ensure no markdown slip-ups)
    response_en = response_en.replace("*", "").replace("#", "").strip()

    # ---- STEP 5: UPDATE HISTORY (BOTH USER AND AI) ----
    chat_history.append({"role": "user", "content": normalized_query})
    chat_history.append({"role": "assistant", "content": response_en})
    
    # Keep history bounded
    if len(chat_history) > MAX_HISTORY:
        chat_history = chat_history[-MAX_HISTORY:]

    # ---- STEP 6: TRANSLATE BACK TO ORIGINAL LANGUAGE ----
    final_response = translate(
        response_en,
        src_lang="en",
        tgt_lang=input_lang
    )

    return final_response

# ----------------------------
# 5. TESTING LOOP
# ----------------------------

if __name__ == "__main__":
    print("MindEase Friend Mode (No RAG)")
    print("Type 'exit' to quit.\n")
    
    while True:
        try:
            user_input = input("You: ")
            if user_input.lower() in ["exit", "quit"]:
                break
            
            response = generate_response(user_input)
            print(f"MindEase: {response}\n")
            
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"[Error] {e}")
