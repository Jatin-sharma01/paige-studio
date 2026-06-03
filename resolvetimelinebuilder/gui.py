import tkinter as tk
from tkinter import ttk, filedialog, messagebox
import threading
import sys
import traceback
from pathlib import Path

from timeline_factory import ResolveTimelineFactory
from timeline_builder import ResolveTimelineBuilder

class RedirectText:
    """A helper to redirect stdout/stderr to a Tkinter Text widget."""
    def __init__(self, text_ctrl):
        self.output = text_ctrl

    def write(self, string):
        self.output.insert(tk.END, string)
        self.output.see(tk.END)

    def flush(self):
        pass

class TimelineBuilderApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Resolve Timeline Builder")
        self.root.geometry("700x600")
        self.root.resizable(True, True)
        
        # Variables
        self.video_id_var = tk.StringVar()
        self.video_dir_var = tk.StringVar(value="E:/ai channer/script/video files/")
        self.images_dir_var = tk.StringVar()
        self.audio_file_var = tk.StringVar()
        self.script_file_var = tk.StringVar()
        
        self.create_widgets()
        
    def create_widgets(self):
        # Input Frame
        input_frame = ttk.LabelFrame(self.root, text="Configuration", padding="10")
        input_frame.pack(fill=tk.X, padx=10, pady=10)
        
        # Video ID
        ttk.Label(input_frame, text="Video ID:").grid(row=0, column=0, sticky=tk.W, pady=5)
        ttk.Entry(input_frame, textvariable=self.video_id_var, width=10).grid(row=0, column=1, sticky=tk.W, pady=5)
        
        # Video Project Folder
        ttk.Label(input_frame, text="Video Project Folder:").grid(row=1, column=0, sticky=tk.W, pady=5)
        ttk.Entry(input_frame, textvariable=self.video_dir_var, width=60).grid(row=1, column=1, pady=5, padx=5)
        ttk.Button(input_frame, text="Browse...", command=self.browse_video_dir).grid(row=1, column=2, pady=5)
        
        # Images Folder
        ttk.Label(input_frame, text="Images Folder:").grid(row=2, column=0, sticky=tk.W, pady=5)
        ttk.Entry(input_frame, textvariable=self.images_dir_var, width=60).grid(row=2, column=1, pady=5, padx=5)
        ttk.Button(input_frame, text="Browse...", command=self.browse_images_dir).grid(row=2, column=2, pady=5)
        
        # Audio File
        ttk.Label(input_frame, text="Audio File:").grid(row=3, column=0, sticky=tk.W, pady=5)
        ttk.Entry(input_frame, textvariable=self.audio_file_var, width=60).grid(row=3, column=1, pady=5, padx=5)
        ttk.Button(input_frame, text="Browse...", command=self.browse_audio_file).grid(row=3, column=2, pady=5)
        
        # Script File
        ttk.Label(input_frame, text="Script File:").grid(row=4, column=0, sticky=tk.W, pady=5)
        ttk.Entry(input_frame, textvariable=self.script_file_var, width=60).grid(row=4, column=1, pady=5, padx=5)
        ttk.Button(input_frame, text="Browse...", command=self.browse_script_file).grid(row=4, column=2, pady=5)
        
        # Build Button
        self.build_btn = ttk.Button(self.root, text="Build Timeline XML", command=self.start_build_thread)
        self.build_btn.pack(pady=10)
        
        # Output Log Frame
        log_frame = ttk.LabelFrame(self.root, text="Console Output", padding="10")
        log_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        self.log_text = tk.Text(log_frame, wrap=tk.WORD, state=tk.NORMAL)
        scrollbar = ttk.Scrollbar(log_frame, command=self.log_text.yview)
        self.log_text.configure(yscrollcommand=scrollbar.set)
        
        self.log_text.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        
        # Redirect stdout and stderr
        redir = RedirectText(self.log_text)
        sys.stdout = redir
        sys.stderr = redir

    def browse_video_dir(self):
        folder = filedialog.askdirectory(initialdir=self.video_dir_var.get())
        if folder:
            self.video_dir_var.set(folder)

    def browse_images_dir(self):
        folder = filedialog.askdirectory(initialdir=self.images_dir_var.get())
        if folder:
            self.images_dir_var.set(folder)

    def browse_audio_file(self):
        file_path = filedialog.askopenfilename(
            filetypes=[("Audio Files", "*.wav *.m4a *.mp3 *.mov *.mp4"), ("All Files", "*.*")]
        )
        if file_path:
            self.audio_file_var.set(file_path)

    def browse_script_file(self):
        file_path = filedialog.askopenfilename(
            filetypes=[("Markdown Files", "*.md"), ("Text Files", "*.txt"), ("All Files", "*.*")]
        )
        if file_path:
            self.script_file_var.set(file_path)

    def start_build_thread(self):
        # Validate Video ID
        try:
            video_id = int(self.video_id_var.get().strip())
        except ValueError:
            messagebox.showerror("Error", "Video ID must be a valid integer.")
            return
            
        self.build_btn.config(state=tk.DISABLED)
        self.log_text.delete(1.0, tk.END) # Clear log
        
        # Run process in separate thread to prevent UI freezing
        thread = threading.Thread(target=self.run_builder, args=(video_id,))
        thread.daemon = True
        thread.start()

    def run_builder(self, video_id):
        video_dir = self.video_dir_var.get().strip()
        images_dir = self.images_dir_var.get().strip()
        audio_file = self.audio_file_var.get().strip()
        script_file = self.script_file_var.get().strip()
        
        try:
            print("=" * 60)
            print(f"STARTING RESOLVE TIMELINE BUILDER FOR VIDEO {video_id}")
            print("=" * 60)
            
            factory = ResolveTimelineFactory(
                video_id=video_id,
                base_dir="d:/WORKFLOW", # Dummy since it's overridden
                downloads_dir="C:/Users/user/Downloads", # Dummy since it's overridden
                audio_path_override=audio_file if audio_file else None,
                images_dir_override=images_dir if images_dir else None,
                video_dir_override=video_dir if video_dir else None,
                script_path_override=script_file if script_file else None
            )
            
            print(f"Workflow Directory: {factory.base_dir}")
            print(f"Video Directory:    {factory.video_dir}")
            print(f"Audio Path:         {factory.audio_path}")
            print(f"Images Directory:   {factory.images_dir}")
            print("-" * 60)
            
            timeline = factory.build_timeline()
            
            print("-" * 60)
            print("Building FCPXML timeline bytes...")
            builder = ResolveTimelineBuilder(timeline)
            xml_bytes = builder.build_xml_bytes()
            
            output_xml_path = factory.video_dir / f"video_{video_id}_timeline.xml"
            with open(output_xml_path, "wb") as f:
                f.write(xml_bytes)
                
            print("=" * 60)
            print("SUCCESS! RESOLVE TIMELINE CREATED SUCCESSFULLY!")
            print("=" * 60)
            print(f"FCPXML File Saved to: {output_xml_path}")
            print("\nHow to import in DaVinci Resolve Studio:")
            print("   1. Open DaVinci Resolve and your active project.")
            print("   2. Go to: File > Import > Timeline...")
            print(f"   3. Navigate to: {output_xml_path}")
            print("   4. Select the XML file and click 'Open'.")
            print("=" * 60)
            
            messagebox.showinfo("Success", f"Timeline XML successfully generated!\nSaved at:\n{output_xml_path}")
            
        except Exception as e:
            print("\nERROR: Timeline generation failed!")
            print(str(e))
            traceback.print_exc()
            messagebox.showerror("Error", f"Timeline generation failed.\n\n{str(e)}\n\nCheck console output for details.")
        finally:
            # Re-enable the build button
            self.root.after(0, lambda: self.build_btn.config(state=tk.NORMAL))

if __name__ == "__main__":
    root = tk.Tk()
    app = TimelineBuilderApp(root)
    
    # Graceful exit restore stdout/stderr
    def on_closing():
        sys.stdout = sys.__stdout__
        sys.stderr = sys.__stderr__
        root.destroy()
        
    root.protocol("WM_DELETE_WINDOW", on_closing)
    root.mainloop()
