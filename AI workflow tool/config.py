import os
from dotenv import load_dotenv

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")

if not OPENROUTER_API_KEY:
    print("WARNING: OPENROUTER_API_KEY not found in .env file.")

# Default Model Selections based on benchmark research
MODELS = {
    "script_generator": "deepseek/deepseek-v3.2",
    "script_critic": "openai/o4-mini",
    
    "pacer_generator": "openai/o4-mini",
    
    "scene_generator": "google/gemini-2.0-flash-001",
    "scene_critic": "openai/o4-mini",
}
