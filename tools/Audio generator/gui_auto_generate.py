import os
import json
import urllib.request
import urllib.error
import threading
import tkinter as tk
from tkinter import filedialog, messagebox, scrolledtext
import wave

def create_multipart_payload(fields):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    body = []
    for key, value in fields.items():
        if value is None: continue
        body.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{key}\"\r\n\r\n{value}\r\n")
    body.append(f"--{boundary}--\r\n")
    return "".join(body).encode('utf-8'), boundary


class OmniVoiceApp:
    def __init__(self, root):
        self.root = root
        self.root.title("OmniVoice Auto Generator")
        self.root.geometry("650x500")
        
        # Title Label
        tk.Label(root, text="OmniVoice Direct-API Generator", font=("Arial", 14, "bold")).pack(pady=10)
        
        # UI Elements
        # 1. File Selection
        frame_file = tk.Frame(root)
        frame_file.pack(pady=10, padx=10, fill=tk.X)
        
        tk.Label(frame_file, text="Chunks File (*.txt):", width=15, anchor='e').pack(side=tk.LEFT, padx=5)
        self.file_entry = tk.Entry(frame_file)
        self.file_entry.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=5)
        tk.Button(frame_file, text="Browse", command=self.browse_file).pack(side=tk.LEFT, padx=5)
        
        # 2. Voice Profile
        frame_voice = tk.Frame(root)
        frame_voice.pack(pady=5, padx=10, fill=tk.X)
        
        tk.Label(frame_voice, text="Voice Profile Name:", width=15, anchor='e').pack(side=tk.LEFT, padx=5)
        self.voice_entry = tk.Entry(frame_voice)
        self.voice_entry.insert(0, "Lewis-elevenlab-voice-for-noesis_2")
        self.voice_entry.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=5)
        
        # Merge Checkbox
        self.merge_var = tk.BooleanVar(value=True)
        tk.Checkbutton(root, text="Merge all chunks into a single audio file when finished", variable=self.merge_var).pack(pady=5)
        
        # 3. Generate Button
        self.generate_btn = tk.Button(root, text="Start Generation", command=self.start_generation, bg="#4CAF50", fg="white", font=("Arial", 11, "bold"), pady=5)
        self.generate_btn.pack(pady=15)
        
        # 4. Log Box
        tk.Label(root, text="Generation Logs:", anchor='w').pack(fill=tk.X, padx=10)
        self.log_box = scrolledtext.ScrolledText(root, state='disabled', font=("Consolas", 9), bg="#f5f5f5")
        self.log_box.pack(pady=5, padx=10, fill=tk.BOTH, expand=True)

    def log(self, message):
        self.log_box.config(state='normal')
        self.log_box.insert(tk.END, message + "\n")
        self.log_box.see(tk.END)
        self.log_box.config(state='disabled')
        self.root.update()
        
    def browse_file(self):
        filename = filedialog.askopenfilename(
            title="Select chunks file",
            filetypes=(("Text files", "*.txt"), ("All files", "*.*"))
        )
        if filename:
            self.file_entry.delete(0, tk.END)
            self.file_entry.insert(0, os.path.normpath(filename))
            
    def start_generation(self):
        chunks_file = self.file_entry.get().strip()
        voice_profile = self.voice_entry.get().strip()
        
        if not os.path.exists(chunks_file):
            messagebox.showerror("Error", "Please select a valid chunks file.")
            return
            
        if not voice_profile:
            voice_profile = "default"
            
        # Disable button and clear logs
        self.generate_btn.config(state=tk.DISABLED, bg="#cccccc")
        self.log_box.config(state='normal')
        self.log_box.delete('1.0', tk.END)
        self.log_box.config(state='disabled')
        
        # Run in thread so GUI stays perfectly responsive
        thread = threading.Thread(target=self.generate_process, args=(chunks_file, voice_profile))
        thread.daemon = True
        thread.start()
        
    def generate_process(self, chunks_file, voice_profile):
        try:
            self.log("--- Starting OmniVoice Direct-API Generation ---")
            
            base_dir = os.path.dirname(chunks_file)
            output_dir = os.path.join(base_dir, "Generated_Audio")
            os.makedirs(output_dir, exist_ok=True)
            
            with open(chunks_file, 'r', encoding='utf-8') as f:
                lines = f.readlines()
                
            chunks = [line.strip() for line in lines if line.strip() and not line.startswith("===")]
            self.log(f"Found {len(chunks)} chunks to process.")
            self.log(f"Audio will save to: {output_dir}\n")
            
            self.log("Fetching available voices from OmniVoice...")
            API_URL = "http://127.0.0.1:3900/generate"
            VOICES_URL = "http://127.0.0.1:3900/v1/audio/voices"
            
            try:
                req = urllib.request.Request(VOICES_URL, headers={'User-Agent': 'Mozilla/5.0'})
                with urllib.request.urlopen(req) as response:
                    voices_data = json.loads(response.read().decode('utf-8'))
                    voices = voices_data.get('voices', [])
            except Exception as e:
                self.log(f"Failed to fetch voices: {e}")
                voices = []

            actual_voice_id = voice_profile
            if voice_profile != "default":
                for v in voices:
                    if v.get('name') == voice_profile or v.get('voice_id') == voice_profile:
                        actual_voice_id = v.get('voice_id')
                        self.log(f"Matched Voice Profile: {v.get('name')} (ID: {actual_voice_id})")
                        break
                        
            self.log("Connecting to OmniVoice Studio Backend (Port 3900)...\n")
            
            for i, chunk in enumerate(chunks):
                chunk_num = i + 1
                file_path = os.path.join(output_dir, f"{chunk_num:03d}_chunk.wav")
                
                # Auto-resume feature
                if os.path.exists(file_path):
                    self.log(f"--- Skipping Chunk {chunk_num}/{len(chunks)} (Already exists) ---")
                    continue
                    
                self.log(f"--- Processing Chunk {chunk_num}/{len(chunks)} ---")
                preview = chunk[:50] + "..." if len(chunk) > 50 else chunk
                self.log(f"Text: {preview}")
                
                # Fields mirroring your exact UI Production Overrides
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
                    self.log(f"Success! Saved: {chunk_num:03d}_chunk.wav\n")
                except urllib.error.URLError as e:
                    self.log(f"ERROR connecting to API: {e}")
                    if hasattr(e, 'read'):
                        error_msg = e.read().decode('utf-8')
                        self.log(error_msg)
                        if "Unable to allocate" in error_msg or "out of memory" in error_msg.lower():
                            self.log("\n[CRASH DETECTED]: The OmniVoice AI ran out of memory (OOM).")
                            self.log("Please restart the OmniVoice Server and click Generate again.")
                            self.log("The script will automatically skip the chunks it already finished!")
                    break
                except Exception as e:
                    self.log(f"Error on chunk {chunk_num}: {e}")
                    
            # Auto-Merge all chunks if selected
            if self.merge_var.get():
                self.log("\nMerging all audio chunks together...")
                try:
                    wav_files = [os.path.join(output_dir, f"{i+1:03d}_chunk.wav") for i in range(len(chunks))]
                    
                    # Verify all chunks were successfully generated
                    all_exist = all(os.path.exists(f) for f in wav_files)
                    if not all_exist:
                        self.log("ERROR: Cannot merge. Some chunks are missing (did it crash midway?).")
                    else:
                        combined_path = os.path.join(output_dir, "Final_Combined_Audio.wav")
                        data = []
                        for infile in wav_files:
                            with wave.open(infile, 'rb') as w:
                                data.append([w.getparams(), w.readframes(w.getnframes())])
                        
                        with wave.open(combined_path, 'wb') as output:
                            output.setparams(data[0][0])
                            for item in data:
                                output.writeframes(item[1])
                                
                        self.log(f"SUCCESS! All chunks perfectly merged into:\n{combined_path}")
                except Exception as e:
                    self.log(f"Failed to merge audio: {e}")

            self.log("\n=========================================")
            self.log("Generation process completely finished!")
            self.log("=========================================")
            
        finally:
            self.generate_btn.config(state=tk.NORMAL, bg="#4CAF50")

if __name__ == "__main__":
    root = tk.Tk()
    app = OmniVoiceApp(root)
    root.mainloop()
