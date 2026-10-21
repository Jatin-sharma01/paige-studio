import os
import sys
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import re

# Add the current directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from config import MODELS
from core.actor_critic import ActorCriticLoop
from prompts.script_prompts import SCRIPT_GENERATOR_PROMPT, SCRIPT_CRITIC_PROMPT
from prompts.scene_prompts import SCENE_GENERATOR_PROMPT, SCENE_CRITIC_PROMPT
import urllib.request
import urllib.error
import json

app = FastAPI(title="AI Channer Workflow Tool")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
PROJECTS_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "projects"))

# Mount static files
os.makedirs(STATIC_DIR, exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

class SaveScriptRequest(BaseModel):
    script: str
    project_name: str

class Stage2Request(BaseModel):
    script: str
    project_name: str

class Stage3Request(BaseModel):
    pacing: str
    project_name: str

class LoadRequest(BaseModel):
    project_name: str

class CreateFolderRequest(BaseModel):
    project_name: str

class AudioGenerateRequest(BaseModel):
    project_name: str
    voice_id: str
    chunks_path: str = ""
    merge_audio: bool = False

def create_multipart_payload(fields):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    body = []
    for key, value in fields.items():
        if value is None: continue
        body.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{key}\"\r\n\r\n{value}\r\n")
    body.append(f"--{boundary}--\r\n")
    return "".join(body).encode('utf-8'), boundary

@app.get("/", response_class=HTMLResponse)
def read_root():
    index_path = os.path.join(STATIC_DIR, "index.html")
    with open(index_path, "r", encoding="utf-8") as f:
        return f.read()

@app.post("/api/load_script")
def load_script(req: LoadRequest):
    if not req.project_name:
        return {"status": "error", "message": "Project name is required."}
    
    script_path = os.path.join(PROJECTS_DIR, req.project_name, f"{req.project_name} script.md")
    if not os.path.exists(script_path):
        return {"status": "error", "message": f"Script not found at {script_path}"}
        
    with open(script_path, "r", encoding="utf-8") as f:
        return {"status": "success", "script": f.read()}

@app.get("/api/get_projects")
def get_projects():
    if not os.path.exists(PROJECTS_DIR):
        return {"status": "success", "projects": []}
    
    projects = [f for f in os.listdir(PROJECTS_DIR) if os.path.isdir(os.path.join(PROJECTS_DIR, f))]
    return {"status": "success", "projects": projects}

@app.post("/api/load_project")
def load_project(req: LoadRequest):
    if not req.project_name:
        return {"status": "error", "message": "Project name is required."}
        
    proj_dir = os.path.join(PROJECTS_DIR, req.project_name)
    if not os.path.exists(proj_dir):
        return {"status": "error", "message": "Project folder does not exist."}
        
    data = {"status": "success", "script": "", "pacing": "", "scenes": ""}
    
    script_path = os.path.join(proj_dir, f"{req.project_name} script.md")
    pacing_path = os.path.join(proj_dir, f"{req.project_name} line by line.md")
    scenes_path = os.path.join(proj_dir, f"{req.project_name} with scenes.md")
    
    if os.path.exists(script_path):
        with open(script_path, "r", encoding="utf-8") as f:
            data["script"] = f.read()
            
    if os.path.exists(pacing_path):
        with open(pacing_path, "r", encoding="utf-8") as f:
            data["pacing"] = f.read()
            
    if os.path.exists(scenes_path):
        with open(scenes_path, "r", encoding="utf-8") as f:
            data["scenes"] = f.read()
            
    return data

@app.post("/api/create_folder")
def create_folder(req: CreateFolderRequest):
    if not req.project_name:
        return {"status": "error", "message": "Project name is required."}
    
    proj_dir = os.path.join(PROJECTS_DIR, req.project_name)
    try:
        os.makedirs(proj_dir, exist_ok=True)
        return {"status": "success", "message": f"Folder 'projects/{req.project_name}' created successfully!"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/api/save_script")
def save_script(req: SaveScriptRequest):
    if not req.project_name or not req.script:
        return {"status": "error", "message": "Project name and script are required."}
        
    proj_dir = os.path.join(PROJECTS_DIR, req.project_name)
    os.makedirs(proj_dir, exist_ok=True)
    
    script_path = os.path.join(proj_dir, f"{req.project_name} script.md")
    with open(script_path, "w", encoding="utf-8") as f:
        f.write(req.script)
        
    return {"status": "success", "message": "Script saved successfully."}

@app.post("/api/stage2")
def run_stage2(req: Stage2Request):
    # PURE PYTHON NLP CHUNKER (Replaces the broken AI chunker)
    # The goal is 8-12 words per line, breaking on natural pauses if possible.
    text = req.script.replace("\n", " ")
    words = text.split()
    
    chunks = []
    current_chunk = []
    
    for word in words:
        current_chunk.append(word)
        # If we hit 8 words, check if it's a good place to break (comma, period)
        if len(current_chunk) >= 8 and len(current_chunk) <= 12:
            if word.endswith(",") or word.endswith(".") or word.endswith("?") or word.endswith("!") or len(current_chunk) == 12:
                chunks.append(" ".join(current_chunk))
                current_chunk = []
        elif len(current_chunk) > 12:
            # Force break
            chunks.append(" ".join(current_chunk))
            current_chunk = []
            
    if current_chunk:
        chunks.append(" ".join(current_chunk))
        
    final_pacing = "\n".join(chunks)
    
    # Save to project folder
    if req.project_name:
        proj_dir = os.path.join(PROJECTS_DIR, req.project_name)
        os.makedirs(proj_dir, exist_ok=True)
        with open(os.path.join(proj_dir, f"{req.project_name} line by line.md"), "w", encoding="utf-8") as f:
            f.write(final_pacing)
            
    return {"status": "success", "output": final_pacing}

@app.post("/api/stage3")
def run_stage3(req: Stage3Request):
    if not req.project_name:
        return {"status": "error", "message": "Project folder name is required."}

    scene_loop = ActorCriticLoop(
        generator_model=MODELS["scene_generator"],
        critic_model=MODELS["scene_critic"],
        max_iterations=2
    )
    scene_task = f"Map visual scenes for the following lines:\n\n<LINES>\n{req.pacing}\n</LINES>"
    final_scenes = scene_loop.run(
        task_prompt=scene_task,
        generator_system_prompt=SCENE_GENERATOR_PROMPT,
        critic_system_prompt=SCENE_CRITIC_PROMPT
    )
    
    # Save to project folder
    proj_dir = os.path.join(PROJECTS_DIR, req.project_name)
    os.makedirs(proj_dir, exist_ok=True)
    with open(os.path.join(proj_dir, f"{req.project_name} with scenes.md"), "w", encoding="utf-8") as f:
        f.write(final_scenes)
        
    return {"status": "success", "output": final_scenes}

@app.get("/api/audio/voices")
def get_voices():
    VOICES_URL = "http://127.0.0.1:3900/v1/audio/voices"
    try:
        req = urllib.request.Request(VOICES_URL, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            voices_data = json.loads(response.read().decode('utf-8'))
            return {"status": "success", "voices": voices_data.get('voices', [])}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/api/browse_file")
def browse_file():
    import tkinter as tk
    from tkinter import filedialog
    import threading

    result = {"file_path": ""}
    
    def open_dialog():
        root = tk.Tk()
        root.withdraw()
        root.attributes('-topmost', True)
        file_path = filedialog.askopenfilename(
            title="Select chunks file",
            filetypes=(("Text files", "*.txt"), ("All files", "*.*"))
        )
        root.destroy()
        result["file_path"] = file_path

    # Run tkinter in a thread so it doesn't block FastAPI unexpectedly
    t = threading.Thread(target=open_dialog)
    t.start()
    t.join()

    return {"status": "success", "file_path": result["file_path"]}

@app.post("/api/audio/generate")
def generate_audio(req: AudioGenerateRequest):
    if req.chunks_path and os.path.exists(req.chunks_path):
        chunks_file = req.chunks_path
        proj_dir = os.path.dirname(chunks_file)
        base_name = os.path.basename(proj_dir)
    else:
        if not req.project_name:
            return {"status": "error", "message": "Project name is required if chunks path is not provided."}
        proj_dir = os.path.join(PROJECTS_DIR, req.project_name)
        chunks_file = os.path.join(proj_dir, "chunks for Omni Studio.txt")
        base_name = req.project_name
    
    if not os.path.exists(chunks_file):
        return {"status": "error", "message": f"Chunks file not found at {chunks_file}"}
        
    output_dir = os.path.join(proj_dir, "Generated_Audio")
    os.makedirs(output_dir, exist_ok=True)
    
    with open(chunks_file, 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    chunks = [line.strip() for line in lines if line.strip() and not line.startswith("===")]
    
    API_URL = "http://127.0.0.1:3900/generate"
    results = []
    
    for i, chunk in enumerate(chunks):
        chunk_num = i + 1
        file_path = os.path.join(output_dir, f"{chunk_num:03d}_chunk.wav")
        
        if os.path.exists(file_path):
            results.append(f"Chunk {chunk_num}: Skipped (Already exists)")
            continue
            
        fields = {
            "text": chunk,
            "profile_id": req.voice_id,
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
        api_req = urllib.request.Request(API_URL, data=data, headers={'Content-Type': f'multipart/form-data; boundary={boundary}'})
        
        try:
            with urllib.request.urlopen(api_req) as response:
                with open(file_path, 'wb') as f:
                    f.write(response.read())
            results.append(f"Chunk {chunk_num}: Success")
        except urllib.error.URLError as e:
            msg = str(e)
            if hasattr(e, 'read'):
                try:
                    msg = e.read().decode('utf-8')
                except:
                    pass
            results.append(f"Chunk {chunk_num}: API ERROR - {msg}")
            break
        except Exception as e:
            results.append(f"Chunk {chunk_num}: Error - {str(e)}")
            
    merged_file = None
    if req.merge_audio and len(results) > 0 and not any("API ERROR" in r for r in results):
        import wave
        try:
            wav_files = [os.path.join(output_dir, f"{i+1:03d}_chunk.wav") for i in range(len(chunks))]
            if all(os.path.exists(f) for f in wav_files):
                combined_path = os.path.join(output_dir, f"{base_name}.wav")
                data = []
                for infile in wav_files:
                    with wave.open(infile, 'rb') as w:
                        data.append([w.getparams(), w.readframes(w.getnframes())])
                with wave.open(combined_path, 'wb') as output:
                    output.setparams(data[0][0])
                    for item in data:
                        output.writeframes(item[1])
                results.append(f"\\nSUCCESS: All chunks perfectly merged into {base_name}.wav")
                merged_file = combined_path
            else:
                results.append("\\nWARNING: Cannot merge, some chunks are missing.")
        except Exception as e:
            results.append(f"\\nMerge failed: {str(e)}")

    return {
        "status": "success", 
        "results": results, 
        "merged_file": merged_file,
        "chunks_dir": output_dir
    }

class CleanupRequest(BaseModel):
    chunks_dir: str
    keep_file: str

@app.post("/api/audio/cleanup")
def cleanup_chunks(req: CleanupRequest):
    if not os.path.exists(req.chunks_dir):
        return {"status": "error", "message": "Directory not found."}
    
    deleted = 0
    try:
        for f in os.listdir(req.chunks_dir):
            if f.endswith("_chunk.wav"):
                os.remove(os.path.join(req.chunks_dir, f))
                deleted += 1
        return {"status": "success", "message": f"Deleted {deleted} individual chunk files."}
    except Exception as e:
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
