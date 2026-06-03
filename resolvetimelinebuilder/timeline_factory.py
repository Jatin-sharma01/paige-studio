"""
[CREATED: 2026-06-01]
[LAYER: Timeline Factory]
[OWNS: Orchestrates voiceover transcription, scene alignment, and building the XMLTimeline dataclass structure]
"""
import os
import re
import glob
from pathlib import Path
from typing import List, Tuple
# External imports like faster_whisper and torch are lazy-loaded inside methods to prevent IDE import errors.

from timeline_dataclasses import (
    Rate, Timecode, SampleCharacteristics, Codec, ResolveProjectMetadata,
    Video, Audio, Media, SourceTrack, VideoFile, AudioFile, ClipItem,
    ResolveTrack, XMLTimeline, Parameter, ParameterValueType, Effect, Filter, Link,
    Keyframe, Generator, ColorValueType,
)

def clean_word(word: str) -> str:
    """Strip punctuation and convert to lowercase for robust alignment."""
    return re.sub(r"[^\w]", "", word).lower()

class ResolveTimelineFactory:
    """Parses project assets and generates an XMLTimeline data model."""

    def __init__(self, video_id: int, base_dir: str = "d:/WORKFLOW", downloads_dir: str = "C:/Users/user/Downloads", audio_path_override: str = None, images_dir_override: str = None, video_dir_override: str = None, script_path_override: str = None):
        self.video_id = video_id
        self.base_dir = Path(base_dir).resolve()
        self.downloads_dir = Path(downloads_dir).resolve()
        
        # Directories & File Paths
        if video_dir_override:
            self.video_dir = Path(video_dir_override).resolve()
        else:
            self.video_dir = self.base_dir / "Videos" / f"video_{video_id}"
            
        if script_path_override:
            self.with_scenes_path = Path(script_path_override).resolve()
        else:
            self.with_scenes_path = self.video_dir / "with_scenes.md"
            if not self.with_scenes_path.exists():
                possible_scripts = list(self.video_dir.glob("*with_scenes*"))
                if possible_scripts:
                    self.with_scenes_path = possible_scripts[0]
                
        self.srt_path = self.video_dir / f"video_{video_id}.srt"
        
        if images_dir_override:
            self.images_dir = Path(images_dir_override).resolve()
        else:
            self.images_dir = self.downloads_dir / f"video-{video_id}"
        
        # Audio Path (Support multiple formats, prioritizing .wav)
        self.audio_path = None
        if audio_path_override:
            self.audio_path = Path(audio_path_override).resolve()
        else:
            for ext in [".wav", ".m4a", ".mp3", ".mov", ".mp4"]:
                potential_path = self.video_dir / f"video_{video_id}{ext}"
                if potential_path.exists():
                    self.audio_path = potential_path
                    break
            if not self.audio_path:
                self.audio_path = self.video_dir / f"video_{video_id}.wav"  # Default fallback
        
        # Frame Rate Settings
        self.fps = 24
        
    def transcribe_audio_if_needed(self) -> List[dict]:
        """Transcribe narration audio using faster-whisper and write the SRT file."""
        if not self.audio_path.exists():
            raise FileNotFoundError(f"Narration audio file not found at: {self.audio_path}")

        # Check if SRT already exists, if so parse it
        if self.srt_path.exists():
            print(f"SRT file already exists at: {self.srt_path}. Skipping transcription.")
            return self._parse_existing_srt()

        import importlib
        try:
            faster_whisper = importlib.import_module("faster_whisper")
            WhisperModel = faster_whisper.WhisperModel
        except ImportError:
            raise ImportError("faster-whisper is not installed. Please install it using pip.")

        try:
            torch = importlib.import_module("torch")
            has_torch = True
        except ImportError:
            has_torch = False

        print(f"Transcribing audio {self.audio_path.name} with faster-whisper...")
        
        # Determine device & compute type dynamically for safety
        device = "cuda" if (has_torch and torch.cuda.is_available()) else "cpu"
        compute_type = "float16" if device == "cuda" else "int8"
        
        print(f"Loading Whisper model on device: {device.upper()} ({compute_type})...")
        model = WhisperModel("base", device=device, compute_type=compute_type)
        
        # Transcribe with word timestamps
        segments, info = model.transcribe(str(self.audio_path), word_timestamps=True)
        
        all_words = []
        srt_segments = []
        srt_index = 1
        
        # Open SRT file for writing
        with open(self.srt_path, "w", encoding="utf-8") as srt_file:
            for segment in segments:
                # Segment-level SRT writing
                start_time = self._format_timestamp(segment.start)
                end_time = self._format_timestamp(segment.end)
                text = segment.text.strip()
                srt_file.write(f"{srt_index}\n{start_time} --> {end_time}\n{text}\n\n")
                srt_index += 1
                
                # Collect word-level timestamps for precise alignment
                if segment.words:
                    for w in segment.words:
                        all_words.append({
                            "word": clean_word(w.word),
                            "start": w.start,
                            "end": w.end
                        })
                        
        print(f"Transcription finished! Saved subtitles to: {self.srt_path}")
        return all_words

    def _format_timestamp(self, seconds: float) -> str:
        """Helper to format seconds into SRT timestamp style (HH:MM:SS,mmm)."""
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = int(seconds % 60)
        millis = int((seconds - int(seconds)) * 1000)
        return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

    def _parse_existing_srt(self) -> List[dict]:
        """Parser for pre-existing SRT file to rebuild word list or segment timestamps."""
        all_words = []
        with open(self.srt_path, "r", encoding="utf-8") as f:
            content = f.read()
            
        blocks = content.strip().split("\n\n")
        for block in blocks:
            lines = block.split("\n")
            if len(lines) >= 3:
                # Parse timestamp line: 00:00:00,000 --> 00:00:03,200
                ts_match = re.match(r"(\d+):(\d+):(\d+),(\d+)\s+-->\s+(\d+):(\d+):(\d+),(\d+)", lines[1])
                if ts_match:
                    h1, m1, s1, ms1, h2, m2, s2, ms2 = map(int, ts_match.groups())
                    start = h1 * 3600 + m1 * 60 + s1 + ms1 / 1000.0
                    end = h2 * 3600 + m2 * 60 + s2 + ms2 / 1000.0
                    text = " ".join(lines[2:])
                    # For existing SRTs, we can mock the word timing by dividing segment duration equally among words
                    words = text.split()
                    if words:
                        duration = end - start
                        word_dur = duration / len(words)
                        for idx, w in enumerate(words):
                            all_words.append({
                                "word": clean_word(w),
                                "start": start + idx * word_dur,
                                "end": start + (idx + 1) * word_dur
                            })
        return all_words

    def parse_script_scenes(self) -> List[dict]:
        """Extract scene and narration blocks from with_scenes.md."""
        if not self.with_scenes_path.exists():
            raise FileNotFoundError(f"with_scenes.md not found at: {self.with_scenes_path}")
            
        with open(self.with_scenes_path, "r", encoding="utf-8") as f:
            content = f.read()

        scenes = []
        current_scene = None
        current_narration = []

        lines = content.splitlines()
        for line in lines:
            line_str = line.strip()
            if line_str.startswith("🎨 **Scene:**"):
                if current_scene is not None:
                    scenes.append({
                        "scene": current_scene,
                        "narration": " ".join(current_narration).strip()
                    })
                current_scene = line_str.replace("🎨 **Scene:**", "").strip()
                current_narration = []
            elif line_str.startswith("🗣️ **Narration:**"):
                narr = line_str.replace("🗣️ **Narration:**", "").strip()
                current_narration.append(narr)
            elif current_scene is not None and line_str and not line_str.startswith("***"):
                if current_narration:
                    current_narration.append(line_str)
                else:
                    current_scene += " " + line_str

        if current_scene is not None:
            scenes.append({
                "scene": current_scene.strip(),
                "narration": " ".join(current_narration).strip()
            })
            
        return scenes

    def get_sorted_images(self) -> List[Path]:
        """Scan the Downloads/video-x folder and sort image assets numerically by prefix."""
        if not self.images_dir.exists():
            raise FileNotFoundError(f"Downloads images directory not found at: {self.images_dir}")
            
        image_patterns = ["*.jpg", "*.jpeg", "*.png"]
        image_paths = []
        for pat in image_patterns:
            image_paths.extend(self.images_dir.glob(pat))
            
        def get_numeric_prefix(path: Path) -> int:
            match = re.match(r"^(\d+)", path.name)
            if match:
                return int(match.group(1))
            return 9999
            
        image_paths.sort(key=get_numeric_prefix)
        return image_paths

    def build_timeline(self) -> XMLTimeline:
        """Assembles all data models into a single XMLTimeline object using SequenceMatcher for robust alignment."""
        # 1. Transcribe & get word timestamps
        all_words = self.transcribe_audio_if_needed()
        
        # 2. Parse script scenes
        scenes = self.parse_script_scenes()
        
        # 3. Scan & sort downloads images
        images = self.get_sorted_images()
        
        if not scenes:
            raise ValueError("No scenes found in script file.")
        if not images:
            raise ValueError(f"No image assets found in directory: {self.images_dir}")
            
        print(f"Found {len(scenes)} script scenes and {len(images)} downloaded images.")
        
        # Determine number of matching clips
        num_clips = min(len(scenes), len(images))
        if len(scenes) != len(images):
            print(f"Warning: Scene count ({len(scenes)}) and Image count ({len(images)}) do not match! Matching first {num_clips} clips.")

        # Cap audio duration
        audio_dur_seconds = all_words[-1]["end"] if all_words else 10.0
        total_audio_frames = int(round(audio_dur_seconds * self.fps))

        # 4. Robust word-level SequenceMatcher & Dynamic Linear Interpolation alignment
        import difflib
        
        # Reconstruct flat list of all cleaned words from the transcription
        transcribed_words = [w["word"] for w in all_words]
        
        # Reconstruct flat list of all script words with scene mappings
        script_word_details = []
        for scene_idx in range(num_clips):
            narr_text = scenes[scene_idx]["narration"].strip()
            words = [clean_word(w) for w in narr_text.split() if clean_word(w)]
            for w in words:
                script_word_details.append({
                    "word": w,
                    "scene_idx": scene_idx
                })
                
        script_words = [d["word"] for d in script_word_details]
        
        # Match script word sequence with transcription word sequence
        matcher = difflib.SequenceMatcher(None, script_words, transcribed_words)
        matching_blocks = matcher.get_matching_blocks()
        
        # Record matched timestamps
        matched_timestamps = {}
        for a, b, size in matching_blocks:
            for offset in range(size):
                script_idx = a + offset
                trans_idx = b + offset
                if trans_idx < len(all_words):
                    matched_timestamps[script_idx] = all_words[trans_idx]["start"]
                    
        # Monotonic linear interpolation helper for word timestamps
        def get_script_word_timestamp(i: int) -> float:
            if i in matched_timestamps:
                return matched_timestamps[i]
                
            # Find nearest matched word before i
            prev_idx = None
            for k in sorted(matched_timestamps.keys()):
                if k < i:
                    prev_idx = k
                else:
                    break
                    
            # Find nearest matched word after i
            next_idx = None
            for k in sorted(matched_timestamps.keys()):
                if k > i:
                    next_idx = k
                    break
                    
            # Interpolate or extrapolate safely
            if prev_idx is None and next_idx is None:
                ratio = audio_dur_seconds / max(1, len(script_words))
                return i * ratio
                
            if prev_idx is None:
                next_t = matched_timestamps[next_idx]
                return (i / next_idx) * next_t
                
            if next_idx is None:
                prev_t = matched_timestamps[prev_idx]
                remaining_ratio = (i - prev_idx) / max(1, len(script_words) - 1 - prev_idx)
                return prev_t + remaining_ratio * (audio_dur_seconds - prev_t)
                
            prev_t = matched_timestamps[prev_idx]
            next_t = matched_timestamps[next_idx]
            fraction = (i - prev_idx) / (next_idx - prev_idx)
            return prev_t + fraction * (next_t - prev_t)

        # Compute raw scene start timestamps
        scene_start_times = []
        for idx in range(num_clips):
            word_indices = [i for i, d in enumerate(script_word_details) if d["scene_idx"] == idx]
            if word_indices:
                t = get_script_word_timestamp(word_indices[0])
            else:
                if idx == 0:
                    t = 0.0
                elif idx == num_clips - 1:
                    t = audio_dur_seconds
                else:
                    t = scene_start_times[-1] if scene_start_times else 0.0
            scene_start_times.append(t)
            
        # Guarantee non-decreasing start times
        for idx in range(1, len(scene_start_times)):
            if scene_start_times[idx] < scene_start_times[idx - 1]:
                scene_start_times[idx] = scene_start_times[idx - 1]

        # Convert start times directly to frames (no pre-roll offset, keeping it normal)
        start_frames = [0] * num_clips
        for idx in range(num_clips):
            start_frames[idx] = int(round(scene_start_times[idx] * self.fps))
            if idx > 0 and start_frames[idx] < start_frames[idx - 1]:
                start_frames[idx] = start_frames[idx - 1]
                    
        # 5. Build Video Track contiguous Clip Items
        rate = Rate(timebase=self.fps)
        video_clips = []
        
        for idx in range(num_clips):
            img_path = images[idx]
            start_frame = start_frames[idx]
            
            # Contiguous frame allocation (no physical track gaps)
            if idx < num_clips - 1:
                end_frame = start_frames[idx + 1]
            else:
                end_frame = total_audio_frames
                
            clip_dur = max(1, end_frame - start_frame)
            
            # Format XML pathurl
            formatted_url = "file://localhost/" + str(img_path.resolve()).replace("\\", "/")
            
            # Create video asset/file definition
            sc = SampleCharacteristics(width=1920, height=1080)
            media = Media(
                media_type="video",
                video=Video(duration=1, samplecharacteristics=sc),
                audio=Audio(channelcount=0)
            )
            
            v_file = VideoFile(
                id=f"{img_path.name} 2",
                duration=1,
                rate=rate,
                sourcetrack=SourceTrack(mediatype="video", trackindex=1),
                name=img_path.name,
                pathurl=formatted_url,
                timecode=Timecode(string="00:00:00:00", rate=rate, frame=0),
                media=media
            )
            
            clip_item = ClipItem(
                comments="",
                id=f"{img_path.name} 0",
                name=img_path.name,
                duration=1440001,
                filter=[],
                link=[],
                rate=rate,
                file=v_file,
                start=start_frame,
                end=start_frame + clip_dur,
                In=86400,
                Out=86400 + clip_dur
            )
            video_clips.append(clip_item)

        # 6. Build Audio Track Clip Item
        audio_url = "file://localhost/" + str(self.audio_path.resolve()).replace("\\", "/")
        a_media = Media(
            media_type="audio",
            video=None,
            audio=Audio(channelcount=2)
        )
        a_file = AudioFile(
            id=f"{self.audio_path.name} 2",
            duration=total_audio_frames,
            rate=rate,
            name=self.audio_path.name,
            pathurl=audio_url,
            timecode=Timecode(string="00:00:00:00", rate=rate, frame=0),
            media=a_media
        )
        
        audio_clip = ClipItem(
            comments="",
            id=f"{self.audio_path.name} audio_1",
            name=self.audio_path.name,
            duration=total_audio_frames,
            filter=[],
            link=[],
            rate=rate,
            file=a_file,
            start=0,
            end=total_audio_frames,
            In=0,
            Out=total_audio_frames,
            sourcetrack=SourceTrack(mediatype="audio", trackindex=1)
        )
        
        # 7. Parse SRT Subtitle Segments & Generate Video Track 2
        subtitle_clips = []
        srt_segments = self._parse_srt_segments()
        for idx, seg in enumerate(srt_segments):
            start_f = int(round(seg["start"] * self.fps))
            end_f = int(round(seg["end"] * self.fps))
            dur = end_f - start_f
            if dur <= 0:
                continue
                
            text_param = Parameter(name="Text", parameterid="str", value=seg["text"])
            font_param = Parameter(name="Font", parameterid="font", value="Montserrat")
            style_param = Parameter(name="Style", parameterid="style", value="Bold")
            size_param = Parameter(name="Size", parameterid="size", value=48)
            color_param = Parameter(
                name="Color",
                parameterid="color",
                value=ColorValueType(alpha=255, red=255, green=255, blue=0)  # Pure Yellow!
            )
            
            text_effect = Effect(
                parameter=[text_param, font_param, style_param, size_param, color_param],
                name="Text",
                effectid="Text",
                effecttype="generator",
                mediatype="video",
                effectcategory="generator"
            )
            
            text_gen = Generator(
                id=f"Subtitle_{idx} file",
                name="Text",
                duration=1440001,
                rate=rate,
                effect=text_effect
            )
            
            sub_clip = ClipItem(
                comments="",
                id=f"Subtitle_{idx} clip",
                name=f"Subtitle: {seg['text'][:20]}...",
                duration=1440001,
                filter=[],
                link=[],
                rate=rate,
                file=text_gen,
                start=start_f,
                end=end_f,
                In=0,
                Out=dur
            )
            subtitle_clips.append(sub_clip)
            
        # Assemble track containers
        video_track = ResolveTrack(clipitem=video_clips)
        audio_track = ResolveTrack(clipitem=[audio_clip])
        
        video_tracks = [video_track]
        if subtitle_clips:
            video_tracks.append(ResolveTrack(clipitem=subtitle_clips))
            
        # Assemble sequence project metadata starting at 00:00:00:00 (0 hour)
        codec = Codec()
        project_tc = Timecode(string="00:00:00:00", rate=rate, frame=0)
        proj_meta = ResolveProjectMetadata(
            duration=total_audio_frames,
            timecode=project_tc,
            rate=rate,
            sample_characteristics=SampleCharacteristics(),
            codec=codec,
            name=f"Video_{self.video_id}_Timeline"
        )
        
        return XMLTimeline(
            resolve_project_metadata=proj_meta,
            resolve_video_tracks=video_tracks,
            resolve_audio_tracks=[audio_track]
        )

    def _parse_srt_segments(self) -> List[dict]:
        """Parse SRT file into full segment blocks with start, end, and styled text."""
        segments = []
        if not self.srt_path.exists():
            return segments
            
        with open(self.srt_path, "r", encoding="utf-8") as f:
            content = f.read()
            
        blocks = content.strip().split("\n\n")
        for block in blocks:
            lines = block.split("\n")
            if len(lines) >= 3:
                ts_match = re.match(r"(\d+):(\d+):(\d+),(\d+)\s+-->\s+(\d+):(\d+):(\d+),(\d+)", lines[1])
                if ts_match:
                    h1, m1, s1, ms1, h2, m2, s2, ms2 = map(int, ts_match.groups())
                    start = h1 * 3600 + m1 * 60 + s1 + ms1 / 1000.0
                    end = h2 * 3600 + m2 * 60 + s2 + ms2 / 1000.0
                    text = " ".join(lines[2:]).strip()
                    if text:
                        segments.append({
                            "start": start,
                            "end": end,
                            "text": text
                        })
        return segments
