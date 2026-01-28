import sys
import os

# Add current directory to path so we can import ai_engine
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    print("Loading AI Engine... (This may take a few seconds for warmup)")
    from ai_engine import get_llm_response, call_gemma
    print("AI Engine Loaded Successfully!")
except ImportError as e:
    print(f"Error importing ai_engine: {e}")
    sys.exit(1)

def main():
    print("\n" + "="*50)
    print("MindEase AI Console Test")
    print("Type 'exit' or 'quit' to stop.")
    print("="*50 + "\n")

    while True:
        try:
            user_input = input("You: ").strip()
            if user_input.lower() in ["exit", "quit"]:
                break
            
            if not user_input:
                continue

            # Optional: Test Translation too? 
            # Let's simple test the LLM response first as requested.
            # But the user might be typing inside the 'voice' context which assumes English input 
            # (since STT does Tamil->English). 
            # Let's assume the user speaks English here mainly to test the Persona.
            
            print("MindEase (Thinking...)", end="\r")
            response = get_llm_response(user_input)
            print(" " * 20, end="\r") # Clear "Thinking..."
            print(f"MindEase: {response}\n")

        except KeyboardInterrupt:
            print("\nExiting...")
            break
        except Exception as e:
            print(f"\nError: {e}")

if __name__ == "__main__":
    main()
