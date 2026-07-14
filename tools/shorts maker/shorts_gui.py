import sys
import threading
import customtkinter as ctk
from tkinter import filedialog
from pathlib import Path
import time

import shorts_generator

# ─── Theme ────────────────────────────────────────────────────────────────────
BG_BASE    = "#0F0F0F"
BG_SURFACE = "#1A1A1A"
BG_CARD    = "#222222"
BORDER     = "#2E2E2E"
ACCENT     = "#E8C547"
ACCENT_DIM = "#A8883A"
TEXT_PRI   = "#F0F0F0"
TEXT_SEC   = "#888888"
TEXT_DIM   = "#555555"
RED_STOP   = "#C0392B"
GREEN_GO   = "#27AE60"
GREEN_DARK = "#1D7A45"

ctk.set_appearance_mode("Dark")
ctk.set_default_color_theme("blue")


# ─── Stdout Redirect ──────────────────────────────────────────────────────────
class RedirectText:
    def __init__(self, app, textbox):
        self.app = app
        self.textbox = textbox

    def write(self, string):
        self.app.after(0, self._write, string)

    def _write(self, string):
        self.textbox.configure(state="normal")
        self.textbox.insert(ctk.END, string)
        self.textbox.see(ctk.END)

    def flush(self):
        pass


# ─── Pipeline Stage Bar ───────────────────────────────────────────────────────
class PipelineBar(ctk.CTkFrame):
    STAGES = ["① Transcribe", "② Analyze", "③ Render"]

    def __init__(self, parent, **kwargs):
        super().__init__(parent, fg_color=BG_SURFACE, corner_radius=10, **kwargs)
        self._labels = []
        self._dots   = []
        self._active = -1

        for i, name in enumerate(self.STAGES):
            col = i * 2

            dot = ctk.CTkLabel(self, text="●", font=("Segoe UI", 18),
                               text_color=TEXT_DIM, fg_color="transparent", width=24)
            dot.grid(row=0, column=col, padx=(18 if i == 0 else 4, 2), pady=14)
            self._dots.append(dot)

            lbl = ctk.CTkLabel(self, text=name, font=("Segoe UI", 12, "bold"),
                               text_color=TEXT_DIM, fg_color="transparent")
            lbl.grid(row=0, column=col + 1, padx=(0, 6), pady=14, sticky="w")
            self._labels.append(lbl)

            if i < len(self.STAGES) - 1:
                sep = ctk.CTkLabel(self, text="────────", font=("Consolas", 10),
                                   text_color=TEXT_DIM, fg_color="transparent")
                sep.grid(row=0, column=col + 2, padx=4, pady=14)

        self.columnconfigure(list(range(len(self.STAGES) * 2)), weight=1)

    def set_stage(self, index):
        """Highlight stage 0–2; pass -1 to reset all."""
        self._active = index
        for i, (dot, lbl) in enumerate(zip(self._dots, self._labels)):
            if i < index:
                dot.configure(text_color="#4CAF50")
                lbl.configure(text_color=TEXT_SEC)
            elif i == index:
                dot.configure(text_color=ACCENT)
                lbl.configure(text_color=ACCENT)
            else:
                dot.configure(text_color=TEXT_DIM)
                lbl.configure(text_color=TEXT_DIM)

    def reset(self):
        self.set_stage(-1)

    def complete(self):
        for dot, lbl in zip(self._dots, self._labels):
            dot.configure(text_color="#4CAF50")
            lbl.configure(text_color="#4CAF50")


# ─── Labeled Entry Row ────────────────────────────────────────────────────────
def labeled_row(parent, row, label_text, textvariable, browse_cmd):
    lbl = ctk.CTkLabel(parent, text=label_text, font=("Segoe UI", 11),
                       text_color=TEXT_SEC, anchor="w")
    lbl.grid(row=row, column=0, padx=(0, 12), pady=6, sticky="w")

    ent = ctk.CTkEntry(parent, textvariable=textvariable,
                       fg_color=BG_CARD, border_color=BORDER,
                       text_color=TEXT_PRI, font=("Segoe UI", 11),
                       height=34, corner_radius=6)
    ent.grid(row=row, column=1, pady=6, sticky="ew")

    btn = ctk.CTkButton(parent, text="Browse", width=74, height=34,
                        font=("Segoe UI", 11), corner_radius=6,
                        fg_color=BG_CARD, hover_color=BORDER,
                        border_color=BORDER, border_width=1,
                        text_color=TEXT_PRI, command=browse_cmd)
    btn.grid(row=row, column=2, padx=(8, 0), pady=6)
    return lbl


# ─── Main App ─────────────────────────────────────────────────────────────────
class ShortsGeneratorGUI(ctk.CTk):
    def __init__(self):
        super().__init__()
        self.title("Shorts Generator")
        self.geometry("860x700")
        self.configure(fg_color=BG_BASE)
        self.resizable(True, True)
        self.grid_columnconfigure(0, weight=1)
        self.grid_rowconfigure(4, weight=1)

        self.input_mode = ctk.StringVar(value="folder")
        self.input_path = ctk.StringVar(value=str(shorts_generator.INPUT_PATH))
        self.output_dir = ctk.StringVar(value=str(shorts_generator.OUTPUT_DIR))
        self.srt_path   = ctk.StringVar(value="")
        self.content_type = ctk.StringVar(value="video")
        self.subtitle_style = ctk.StringVar(value="karaoke")
        self.bar_color  = ctk.StringVar(value="white")
        self.add_text   = ctk.BooleanVar(value=True)
        self.is_running = False

        self._build_header()
        self._build_pipeline_bar()
        self._build_settings()
        self._build_controls()
        self._build_log()

        self.redirect_obj = RedirectText(self, self.log_box)
        sys.stdout = self.redirect_obj
        sys.stderr = self.redirect_obj
        print("Ready.  FFmpeg and faster-whisper must be on your PATH.")

    # ── Header ────────────────────────────────────────────────────────────────
    def _build_header(self):
        hdr = ctk.CTkFrame(self, fg_color=BG_SURFACE, corner_radius=0, height=56)
        hdr.grid(row=0, column=0, sticky="ew")
        hdr.grid_propagate(False)
        hdr.grid_columnconfigure(1, weight=1)

        accent_bar = ctk.CTkFrame(hdr, fg_color=ACCENT, width=4, corner_radius=0)
        accent_bar.grid(row=0, column=0, sticky="ns", padx=(0, 14))

        title = ctk.CTkLabel(hdr, text="SHORTS GENERATOR",
                             font=("Segoe UI", 15, "bold"), text_color=TEXT_PRI)
        title.grid(row=0, column=1, sticky="w")

        sub = ctk.CTkLabel(hdr, text="Whisper  ·  LLM  ·  FFmpeg",
                           font=("Segoe UI", 11), text_color=TEXT_DIM)
        sub.grid(row=0, column=2, padx=18, sticky="e")

    # ── Pipeline bar ──────────────────────────────────────────────────────────
    def _build_pipeline_bar(self):
        self.pipeline = PipelineBar(self)
        self.pipeline.grid(row=1, column=0, sticky="ew", padx=16, pady=(12, 0))

    # ── Settings panel ────────────────────────────────────────────────────────
    def _build_settings(self):
        outer = ctk.CTkFrame(self, fg_color=BG_SURFACE, corner_radius=10)
        outer.grid(row=2, column=0, sticky="ew", padx=16, pady=12)
        outer.grid_columnconfigure(0, weight=1)
        outer.grid_columnconfigure(1, weight=1)

        # Left column: paths
        left = ctk.CTkFrame(outer, fg_color="transparent")
        left.grid(row=0, column=0, sticky="nsew", padx=(16, 8), pady=14)
        left.grid_columnconfigure(1, weight=1)

        ctk.CTkLabel(left, text="PATHS", font=("Segoe UI", 10, "bold"),
                     text_color=ACCENT).grid(row=0, column=0, columnspan=3,
                     sticky="w", pady=(0, 8))

        self.lbl_in = labeled_row(left, 1, "Input Folder", self.input_path, self.browse_in)
        labeled_row(left, 2, "Output Folder", self.output_dir, self.browse_out)

        # Mode toggle under the input path
        mode_row = ctk.CTkFrame(left, fg_color="transparent")
        mode_row.grid(row=3, column=0, columnspan=3, sticky="w", pady=(4, 0))
        ctk.CTkLabel(mode_row, text="Mode:", font=("Segoe UI", 11),
                     text_color=TEXT_SEC).pack(side="left", padx=(0, 10))
        ctk.CTkRadioButton(mode_row, text="Folder", variable=self.input_mode,
                           value="folder", font=("Segoe UI", 11),
                           fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI,
                           command=self.update_input_label).pack(side="left", padx=(0, 12))
        ctk.CTkRadioButton(mode_row, text="Single File", variable=self.input_mode,
                           value="single", font=("Segoe UI", 11),
                           fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI,
                           command=self.update_input_label).pack(side="left")

        self.lbl_srt = labeled_row(left, 4, "SRT File (Opt)", self.srt_path, self.browse_srt)

        # Divider
        div = ctk.CTkFrame(outer, fg_color=BORDER, width=1)
        div.grid(row=0, column=0, sticky="nse", padx=0, pady=14)

        # Right column: style options
        right = ctk.CTkFrame(outer, fg_color="transparent")
        right.grid(row=0, column=1, sticky="nsew", padx=(8, 16), pady=14)

        ctk.CTkLabel(right, text="STYLE", font=("Segoe UI", 10, "bold"),
                     text_color=ACCENT).grid(row=0, column=0, columnspan=2,
                     sticky="w", pady=(0, 12))

        ctk.CTkLabel(right, text="Bar Color", font=("Segoe UI", 11),
                     text_color=TEXT_SEC).grid(row=1, column=0, sticky="w", pady=4)

        bar_row = ctk.CTkFrame(right, fg_color="transparent")
        bar_row.grid(row=1, column=1, sticky="w", padx=(8, 0))
        ctk.CTkRadioButton(bar_row, text="White", variable=self.bar_color, value="white",
                           font=("Segoe UI", 11), fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI).pack(side="left", padx=(0, 14))
        ctk.CTkRadioButton(bar_row, text="Black", variable=self.bar_color, value="black",
                           font=("Segoe UI", 11), fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI).pack(side="left")

        ctk.CTkLabel(right, text="Text Hook", font=("Segoe UI", 11),
                     text_color=TEXT_SEC).grid(row=2, column=0, sticky="w", pady=(12, 4))

        ctk.CTkSwitch(right, text="Burn into video", variable=self.add_text,
                      font=("Segoe UI", 11), text_color=TEXT_PRI,
                      progress_color=ACCENT, button_color=TEXT_PRI,
                      button_hover_color=ACCENT).grid(row=2, column=1,
                      sticky="w", padx=(8, 0), pady=(12, 4))

        ctk.CTkLabel(right, text="Content Type", font=("Segoe UI", 11),
                     text_color=TEXT_SEC).grid(row=3, column=0, sticky="w", pady=(12, 4))
        
        type_row = ctk.CTkFrame(right, fg_color="transparent")
        type_row.grid(row=3, column=1, sticky="w", padx=(8, 0))
        ctk.CTkRadioButton(type_row, text="Video", variable=self.content_type, value="video",
                           font=("Segoe UI", 11), fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI).pack(side="left", padx=(0, 14))
        ctk.CTkRadioButton(type_row, text="VOD", variable=self.content_type, value="vod",
                           font=("Segoe UI", 11), fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI).pack(side="left")

        ctk.CTkLabel(right, text="Subtitles", font=("Segoe UI", 11),
                     text_color=TEXT_SEC).grid(row=4, column=0, sticky="w", pady=(12, 4))
        
        sub_row = ctk.CTkFrame(right, fg_color="transparent")
        sub_row.grid(row=4, column=1, sticky="w", padx=(8, 0))
        ctk.CTkRadioButton(sub_row, text="None", variable=self.subtitle_style, value="none",
                           font=("Segoe UI", 11), fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI).pack(side="left", padx=(0, 10))
        ctk.CTkRadioButton(sub_row, text="1-Line", variable=self.subtitle_style, value="sentence",
                           font=("Segoe UI", 11), fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI).pack(side="left", padx=(0, 10))
        ctk.CTkRadioButton(sub_row, text="Karaoke", variable=self.subtitle_style, value="karaoke",
                           font=("Segoe UI", 11), fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI).pack(side="left", padx=(0, 10))
        ctk.CTkRadioButton(sub_row, text="MrBeast", variable=self.subtitle_style, value="mrbeast",
                           font=("Segoe UI", 11), fg_color=ACCENT, hover_color=ACCENT_DIM,
                           text_color=TEXT_PRI).pack(side="left")

    # ── Start / Stop ──────────────────────────────────────────────────────────
    def _build_controls(self):
        ctrl = ctk.CTkFrame(self, fg_color="transparent")
        ctrl.grid(row=3, column=0, sticky="ew", padx=16, pady=(0, 10))
        ctrl.grid_columnconfigure(0, weight=1)
        ctrl.grid_columnconfigure(1, weight=1)

        self.btn_start = ctk.CTkButton(
            ctrl, text="▶  Start Processing",
            font=("Segoe UI", 13, "bold"), height=42, corner_radius=8,
            fg_color=GREEN_GO, hover_color=GREEN_DARK, text_color="#FFFFFF",
            command=self.start_processing
        )
        self.btn_start.grid(row=0, column=0, sticky="ew", padx=(0, 8))
        
        self.btn_clear = ctk.CTkButton(
            ctrl, text="🗑  Clear Cache & Logs",
            font=("Segoe UI", 13, "bold"), height=42, corner_radius=8,
            fg_color=RED_STOP, hover_color="#922B21", text_color="#FFFFFF",
            command=self.clear_cache
        )
        self.btn_clear.grid(row=0, column=1, sticky="ew", padx=(8, 0))

    # ── Log terminal ──────────────────────────────────────────────────────────
    def _build_log(self):
        log_frame = ctk.CTkFrame(self, fg_color=BG_SURFACE, corner_radius=10)
        log_frame.grid(row=4, column=0, sticky="nsew", padx=16, pady=(0, 14))
        log_frame.grid_rowconfigure(1, weight=1)
        log_frame.grid_columnconfigure(0, weight=1)

        log_hdr = ctk.CTkFrame(log_frame, fg_color="transparent", height=32)
        log_hdr.grid(row=0, column=0, sticky="ew", padx=14, pady=(10, 0))
        ctk.CTkLabel(log_hdr, text="LOG", font=("Segoe UI", 10, "bold"),
                     text_color=ACCENT).pack(side="left")

        self.log_box = ctk.CTkTextbox(
            log_frame, font=("Consolas", 11),
            fg_color=BG_CARD, text_color="#A8D8A8",
            border_color=BORDER, border_width=1,
            corner_radius=6, wrap="word", state="normal"
        )
        self.log_box.grid(row=1, column=0, sticky="nsew", padx=10, pady=(6, 10))

    # ── Helpers ───────────────────────────────────────────────────────────────
    def update_input_label(self):
        if self.input_mode.get() == "single":
            self.lbl_in.configure(text="Input File")
        else:
            self.lbl_in.configure(text="Input Folder")

    def browse_in(self):
        if self.input_mode.get() == "single":
            f = filedialog.askopenfilename(
                title="Select a Video",
                filetypes=(("Video", "*.mkv *.mp4"), ("All", "*.*"))
            )
            if f:
                self.input_path.set(f)
        else:
            d = filedialog.askdirectory()
            if d:
                self.input_path.set(d)

    def browse_srt(self):
        file = filedialog.askopenfilename(
            title="Select SRT/VTT Subtitle File",
            filetypes=(("Subtitle Files", "*.srt *.vtt"), ("All Files", "*.*"))
        )
        if file:
            self.srt_path.set(file)

    def browse_out(self):
        d = filedialog.askdirectory(initialdir=self.output_dir.get())
        if d:
            self.output_dir.set(d)

    def _patch_generator_for_stages(self):
        """Monkey-patch process_video to update pipeline bar stages."""
        original_process = shorts_generator.process_video

        def patched_process(video_path, whisper_model, api_key):
            orig_transcribe = shorts_generator.transcribe_video
            orig_segments   = shorts_generator.get_story_segments
            orig_short      = shorts_generator.generate_short

            def _transcribe(*a, **kw):
                self.after(0, self.pipeline.set_stage, 0)
                return orig_transcribe(*a, **kw)

            def _segments(*a, **kw):
                self.after(0, self.pipeline.set_stage, 1)
                return orig_segments(*a, **kw)

            def _short(*a, **kw):
                self.after(0, self.pipeline.set_stage, 2)
                return orig_short(*a, **kw)

            shorts_generator.transcribe_video  = _transcribe
            shorts_generator.get_story_segments = _segments
            shorts_generator.generate_short     = _short

            result = original_process(video_path, whisper_model, api_key)

            shorts_generator.transcribe_video   = orig_transcribe
            shorts_generator.get_story_segments = orig_segments
            shorts_generator.generate_short     = orig_short

            return result

        shorts_generator.process_video = patched_process

    def start_processing(self):
        if self.is_running:
            return
        self.is_running = True
        self.btn_start.configure(state="disabled", text="⏳  Processing…",
                                 fg_color="#555555")
        self.pipeline.reset()
        self.log_box.configure(state="normal")
        self.log_box.delete("1.0", ctk.END)
        print("Starting…\n" + "─" * 52)

        shorts_generator.INPUT_PATH    = Path(self.input_path.get())
        shorts_generator.OUTPUT_DIR    = Path(self.output_dir.get())
        shorts_generator.SRT_PATH      = self.srt_path.get()
        shorts_generator.CONTENT_TYPE  = self.content_type.get()
        shorts_generator.SUBTITLE_STYLE= self.subtitle_style.get()
        shorts_generator.BAR_COLOR     = self.bar_color.get()
        shorts_generator.ADD_TEXT_HOOK = self.add_text.get()

        self._patch_generator_for_stages()

        t = threading.Thread(target=self.run_pipeline, daemon=True)
        t.start()

    def run_pipeline(self):
        try:
            shorts_generator.main()
            self.after(0, self.pipeline.complete)
        except Exception as e:
            print(f"\n[ERROR] {e}")
            self.after(0, self.pipeline.reset)
        finally:
            self.is_running = False
            self.after(0, lambda: self.btn_start.configure(
                state="normal", 
                text="▶  Start Processing",
                fg_color=GREEN_GO
            ))

    def clear_cache(self):
        if self.is_running:
            return
        
        self.log_box.configure(state="normal")
        self.log_box.delete("1.0", ctk.END)
        print("Clearing cache...")
        
        out_dir = Path(self.output_dir.get())
        if out_dir.exists():
            import shutil
            try:
                # Remove and recreate to clear everything inside
                shutil.rmtree(out_dir)
                out_dir.mkdir(parents=True, exist_ok=True)
                print(f"[OK] Cache cleared: {out_dir}")
            except Exception as e:
                print(f"[ERROR] Failed to clear cache: {e}")
        else:
            print("[INFO] No cache to clear (output directory is empty/missing).")

if __name__ == "__main__":
    app = ShortsGeneratorGUI()
    app.mainloop()