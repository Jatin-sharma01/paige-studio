import customtkinter as ctk
from tkinter import filedialog, messagebox
import threading
import os
# pyrefly: ignore [missing-import]
from faster_whisper import WhisperModel

# Set Dark Theme
ctk.set_appearance_mode("Dark")
ctk.set_default_color_theme("blue")

class SubtitleCreatorApp(ctk.CTk):
    def __init__(self):
        super().__init__()
        
        self.title("Subtitle Creator Pro")
        self.geometry("600x600")
        
        self.input_file = None
        self.model = None
        
        # UI Layout
        self.grid_columnconfigure(0, weight=1)
        self.grid_columnconfigure(1, weight=1)
        
        # 1. File Selection Section
        self.frame_file = ctk.CTkFrame(self)
        self.frame_file.grid(row=0, column=0, columnspan=2, padx=20, pady=10, sticky="ew")
        
        self.lbl_file_header = ctk.CTkLabel(self.frame_file, text="1. Select Media", font=ctk.CTkFont(size=16, weight="bold"))
        self.lbl_file_header.pack(pady=(10, 5))
        
        self.btn_import = ctk.CTkButton(self.frame_file, text="Import Audio/Video", command=self.import_file)
        self.btn_import.pack(pady=5)
        
        self.lbl_file = ctk.CTkLabel(self.frame_file, text="No file selected", text_color="gray")
        self.lbl_file.pack(pady=(0, 10))
        
        # 2. Configuration Section
        self.frame_config = ctk.CTkFrame(self)
        self.frame_config.grid(row=1, column=0, columnspan=2, padx=20, pady=10, sticky="ew")
        self.frame_config.grid_columnconfigure(0, weight=1)
        self.frame_config.grid_columnconfigure(1, weight=1)
        
        self.lbl_config_header = ctk.CTkLabel(self.frame_config, text="2. Configuration", font=ctk.CTkFont(size=16, weight="bold"))
        self.lbl_config_header.grid(row=0, column=0, columnspan=2, pady=(10, 5))
        
        # Output Format
        ctk.CTkLabel(self.frame_config, text="Output Format:").grid(row=1, column=0, padx=10, pady=5, sticky="e")
        self.format_var = ctk.StringVar(value="Sentence")
        self.opt_format = ctk.CTkSegmentedButton(self.frame_config, values=["Sentence", "Word by Word"], variable=self.format_var)
        self.opt_format.grid(row=1, column=1, padx=10, pady=5, sticky="w")
        self.opt_format.set("Sentence")
        
        # Model Size
        ctk.CTkLabel(self.frame_config, text="Model Size:").grid(row=2, column=0, padx=10, pady=5, sticky="e")
        self.model_var = ctk.StringVar(value="base")
        self.opt_model = ctk.CTkOptionMenu(self.frame_config, values=["tiny", "base", "small", "medium", "large-v3"], variable=self.model_var)
        self.opt_model.grid(row=2, column=1, padx=10, pady=5, sticky="w")
        
        # Task
        ctk.CTkLabel(self.frame_config, text="Task:").grid(row=3, column=0, padx=10, pady=5, sticky="e")
        self.task_var = ctk.StringVar(value="transcribe (Original Language)")
        self.opt_task = ctk.CTkOptionMenu(self.frame_config, values=["transcribe (Original Language)", "translate (To English)"], variable=self.task_var)
        self.opt_task.grid(row=3, column=1, padx=10, pady=5, sticky="w")
        
        # Compute Device
        ctk.CTkLabel(self.frame_config, text="Device:").grid(row=4, column=0, padx=10, pady=5, sticky="e")
        self.device_var = ctk.StringVar(value="cpu")
        self.opt_device = ctk.CTkOptionMenu(self.frame_config, values=["cpu", "cuda (GPU)"], variable=self.device_var)
        self.opt_device.grid(row=4, column=1, padx=10, pady=5, sticky="w")
        
        # 3. Export Section
        self.frame_export = ctk.CTkFrame(self)
        self.frame_export.grid(row=2, column=0, columnspan=2, padx=20, pady=10, sticky="ew")
        
        self.btn_export = ctk.CTkButton(self.frame_export, text="Generate Subtitles", command=self.export_srt, fg_color="green", hover_color="darkgreen", height=40)
        self.btn_export.pack(pady=15)
        
        self.progress_bar = ctk.CTkProgressBar(self.frame_export)
        self.progress_bar.pack(padx=20, pady=5, fill="x")
        self.progress_bar.set(0)
        
        self.lbl_status = ctk.CTkLabel(self.frame_export, text="Status: Ready", text_color="gray")
        self.lbl_status.pack(pady=(0, 10))

    def import_file(self):
        file_path = filedialog.askopenfilename(
            title="Select Media File",
            filetypes=[("Media Files", "*.mp4 *.mkv *.avi *.mov *.webm *.flv *.mp3 *.wav *.m4a"), ("All Files", "*.*")]
        )
        if file_path:
            self.input_file = file_path
            self.lbl_file.configure(text=os.path.basename(file_path), text_color="white")
            self.lbl_status.configure(text="Status: File Loaded. Ready to export.")

    @staticmethod
    def format_timestamp(seconds):
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = int(seconds % 60)
        millis = int((seconds - int(seconds)) * 1000)
        return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

    def process_media(self):
        try:
            self.progress_bar.set(0.1)
            
            selected_model = self.model_var.get()
            selected_device = "cuda" if "cuda" in self.device_var.get() else "cpu"
            selected_task = "translate" if "translate" in self.task_var.get() else "transcribe"
            srt_format = self.format_var.get()
            
            self.lbl_status.configure(text=f"Status: Loading '{selected_model}' model on {selected_device.upper()} (takes time)...")
            
            # Use fp16 for CUDA, int8 for CPU
            compute_type = "float16" if selected_device == "cuda" else "int8"
            
            # Load model
            model = WhisperModel(selected_model, device=selected_device, compute_type=compute_type)
            
            self.progress_bar.set(0.3)
            self.lbl_status.configure(text="Status: Transcribing (please wait)...")
            
            segments, info = model.transcribe(self.input_file, word_timestamps=True, task=selected_task)
            
            self.progress_bar.set(0.6)
            
            srt_path = os.path.splitext(self.input_file)[0] + ".srt"
            
            with open(srt_path, "w", encoding="utf-8") as srt_file:
                srt_index = 1
                for segment in segments:
                    if srt_format == "Sentence":
                        start_time = self.format_timestamp(segment.start)
                        end_time = self.format_timestamp(segment.end)
                        text = segment.text.strip()
                        srt_file.write(f"{srt_index}\n{start_time} --> {end_time}\n{text}\n\n")
                        srt_index += 1
                    else:  # Word by Word
                        if not segment.words:
                            continue
                        for word in segment.words:
                            start_time = self.format_timestamp(word.start)
                            end_time = self.format_timestamp(word.end)
                            text = word.word.strip()
                            srt_file.write(f"{srt_index}\n{start_time} --> {end_time}\n{text}\n\n")
                            srt_index += 1
            
            self.progress_bar.set(1.0)
            self.lbl_status.configure(text=f"Status: Finished! Saved to {os.path.basename(srt_path)}")
            messagebox.showinfo("Success", f"SRT exported successfully!\nSaved to:\n{srt_path}")
            
        except Exception as e:
            self.progress_bar.set(0)
            self.lbl_status.configure(text="Status: Error occurred")
            messagebox.showerror("Error", f"An error occurred:\n{str(e)}\n\nMake sure your environment is configured correctly.")
        finally:
            self.btn_export.configure(state="normal")
            
    def export_srt(self):
        if not self.input_file:
            messagebox.showwarning("Warning", "Please import a media file first.")
            return
            
        self.btn_export.configure(state="disabled")
        
        # Run transcription in a background thread so the UI doesn't freeze
        thread = threading.Thread(target=self.process_media, daemon=True)
        thread.start()

if __name__ == "__main__":
    app = SubtitleCreatorApp()
    app.mainloop()
