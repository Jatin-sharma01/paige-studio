import requests
import sys
import os

# Add parent directory to path so we can import config
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import OPENROUTER_API_KEY

class OpenRouterClient:
    """
    A reusable client for the OpenRouter API.
    Handles authentication and standard completion requests.
    """
    BASE_URL = "https://openrouter.ai/api/v1/chat/completions"

    def __init__(self, api_key: str = OPENROUTER_API_KEY):
        if not api_key:
            raise ValueError("OpenRouter API Key is missing. Please set it in the .env file.")
        
        self.api_key = api_key
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://github.com/AIChanner", # Required by OpenRouter
            "X-Title": "AI Video Workflow Tool"
        }

    def generate_completion(self, system_prompt: str, user_prompt: str, model: str, temperature: float = 0.7) -> str:
        """
        Sends a request to OpenRouter and returns the text response.
        """
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "temperature": temperature
        }
        
        try:
            response = requests.post(self.BASE_URL, headers=self.headers, json=payload)
            response.raise_for_status() # Raise an exception for HTTP errors
            return response.json()["choices"][0]["message"]["content"]
        except requests.exceptions.RequestException as e:
            print(f"API Request Failed: {e}")
            if response is not None:
                print(f"Response Content: {response.text}")
            raise
