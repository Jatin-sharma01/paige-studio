import os
import json
import urllib.request
import urllib.error

def create_multipart_payload(fields):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    body = []
    for key, value in fields.items():
        if value is None: continue
        body.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{key}\"\r\n\r\n{value}\r\n")
    body.append(f"--{boundary}--\r\n")
    return "".join(body).encode('utf-8'), boundary

def main():
    print("=========================================")
    print("  OmniVoice Studio Direct-API Generator  ")
    print("=========================================")
    print("This script uses the raw backend on Port 3900, entirely bypassing UI and PINs.\n")
    
    # 1. Get user input
    chunks_file = input("Enter the full path to your 'chunks for Onio Studio.txt' file:\n> ").strip()
    
    # Remove quotes if the user drag-and-dropped the file into the terminal
    chunks_file = chunks_file.strip('"').strip("'")
    
    voice_profile = input("\nEnter your Voice Profile Name (e.g. Lewis-elevenlab-voice-for-noesis_2)\n[Press Enter to use 'default']: ").strip()
    if not voice_profile:
        voice_profile = "default"
        
    if not os.path.exists(chunks_file):
        print(f"Error: Could not find file at {chunks_file}")
        return

    # 2. Setup output directory next to the chunks file
    base_dir = os.path.dirname(chunks_file)
    output_dir = os.path.join(base_dir, "Generated_Audio")
    os.makedirs(output_dir, exist_ok=True)
    
    # 3. Parse chunks
    with open(chunks_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    # Filter out empty lines and headers (like ========== CHUNK 1 ==========)
    chunks = [line.strip() for line in lines if line.strip() and not line.startswith("===")]
    
    print(f"\nFound {len(chunks)} chunks to process.")
    print(f"Audio will be saved to: {output_dir}\n")
    
    print("Fetching available voices from OmniVoice...")
    API_URL = "http://127.0.0.1:3900/generate"
    VOICES_URL = "http://127.0.0.1:3900/v1/audio/voices"
    
    try:
        req = urllib.request.Request(VOICES_URL, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            voices_data = json.loads(response.read().decode('utf-8'))
            voices = voices_data.get('voices', [])
    except Exception as e:
        print(f"Failed to fetch voices: {e}")
        voices = []

    actual_voice_id = voice_profile
    if voice_profile != "default":
        for v in voices:
            if v.get('name') == voice_profile or v.get('voice_id') == voice_profile:
                actual_voice_id = v.get('voice_id')
                print(f"Matched Voice Profile: {v.get('name')} (ID: {actual_voice_id})")
                break
    
    print("\nConnecting to OmniVoice Studio Backend (Port 3900)...")
    
    for i, chunk in enumerate(chunks):
        chunk_num = i + 1
        
        file_path = os.path.join(output_dir, f"{chunk_num:03d}_chunk.wav")
        
        # Auto-Resume: Skip if file already exists
        if os.path.exists(file_path):
            print(f"\n--- Skipping Chunk {chunk_num}/{len(chunks)} (Already exists) ---")
            continue
            
        print(f"\n--- Processing Chunk {chunk_num}/{len(chunks)} ---")
        print(f"Text: {chunk[:60]}...")
        
        # Build multipart fields according to UI override settings
        fields = {
            "text": chunk,
            "profile_id": actual_voice_id,
            "speed": "0.9",
            "guidance_scale": "2",
            "t_shift": "0.1",
            "position_temperature": "5",
            "class_temperature": "0",
            "layer_penalty_factor": "5",
            "num_step": "32",
            "denoise": "true",
            "postprocess_output": "true",
            "language": "English"
        }
        
        data, boundary = create_multipart_payload(fields)
        req = urllib.request.Request(API_URL, data=data, headers={'Content-Type': f'multipart/form-data; boundary={boundary}'})
        
        try:
            with urllib.request.urlopen(req) as response:
                with open(file_path, 'wb') as f:
                    f.write(response.read())
            print(f"Success! Saved to: {file_path}")
        except urllib.error.URLError as e:
            print(f"Error connecting to OmniVoice API: {e}")
            if hasattr(e, 'read'):
                print(e.read().decode('utf-8'))
            break
        except Exception as e:
            print(f"Error processing chunk {chunk_num}: {e}")
            print("Skipping to next chunk...")
            
    print("\n=========================================")
    print("  All chunks processed successfully!  ")
    print("=========================================")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nGeneration stopped by user.")
