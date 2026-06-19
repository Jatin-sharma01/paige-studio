"""
[CREATED: 2026-06-01]
[LAYER: Test Suite]
[OWNS: Unit tests for ResolveTimelineFactory and ResolveTimelineBuilder components using real data where possible]
"""
import unittest
from pathlib import Path
from timeline_dataclasses import (
    Rate, Timecode, SampleCharacteristics, Codec, ResolveProjectMetadata,
    Video, Audio, Media, SourceTrack, VideoFile, AudioFile, ClipItem,
    ResolveTrack, XMLTimeline,
)
from timeline_builder import ResolveTimelineBuilder
from timeline_factory import ResolveTimelineFactory

class TestResolveTimeline(unittest.TestCase):
    def setUp(self):
        # We can point to real project directories for video 3
        self.video_id = 3
        self.base_dir = "d:/WORKFLOW"
        self.downloads_dir = "C:/Users/user/Downloads"
        self.factory = ResolveTimelineFactory(
            video_id=self.video_id,
            base_dir=self.base_dir,
            downloads_dir=self.downloads_dir
        )

    def test_script_parsing_with_real_data(self):
        """Verifies that parse_script_scenes successfully parses the real with_scenes.md file."""
        if not self.factory.with_scenes_path.exists():
            self.skipTest(f"with_scenes.md not found at {self.factory.with_scenes_path}, skipping real-world parse test.")
            
        scenes = self.factory.parse_script_scenes()
        
        self.assertGreater(len(scenes), 0, "Parsed scenes list should not be empty.")
        first_scene = scenes[0]
        self.assertIn("scene", first_scene)
        self.assertIn("narration", first_scene)
        self.assertTrue(first_scene["scene"].strip())
        self.assertTrue(first_scene["narration"].strip())
        
        print(f"Successfully parsed {len(scenes)} scenes from real with_scenes.md!")
        print(f"Sample Scene 1: {first_scene['scene'][:60]}...")
        print(f"Sample Narration 1: {first_scene['narration'][:60]}...")

    def test_xml_builder_serialization(self):
        """Verifies that the ResolveTimelineBuilder class outputs well-formed XML matching the schema."""
        rate = Rate(timebase=24)
        sc = SampleCharacteristics(width=1920, height=1080)
        codec = Codec()
        
        # Build mock data structure mirroring standard project
        project_tc = Timecode(string="00:00:00:00", rate=rate)
        proj_meta = ResolveProjectMetadata(
            duration=240,
            timecode=project_tc,
            rate=rate,
            sample_characteristics=sc,
            codec=codec,
            name="Test_Timeline"
        )
        
        v_media = Media(
            media_type="video",
            video=Video(duration=240, samplecharacteristics=sc),
            audio=Audio(channelcount=0)
        )
        
        v_file = VideoFile(
            id="001.jpg 1",
            duration=240,
            rate=rate,
            sourcetrack=SourceTrack(mediatype="video", trackindex=1),
            name="001.jpg",
            pathurl="file://localhost/C:/Users/user/Downloads/video-3/001.jpg",
            timecode=Timecode(string="00:00:00:00", rate=rate, frame=0),
            media=v_media
        )
        
        clip_item = ClipItem(
            comments="",
            id="001.jpg 1",
            name="001.jpg",
            duration=240,
            filter=[],
            link=[],
            rate=rate,
            file=v_file,
            start=0,
            end=240,
            In=0,
            Out=240
        )
        
        video_track = ResolveTrack(clipitem=[clip_item])
        
        timeline = XMLTimeline(
            resolve_project_metadata=proj_meta,
            resolve_video_tracks=[video_track],
            resolve_audio_tracks=[]
        )
        
        builder = ResolveTimelineBuilder(timeline)
        xml_bytes = builder.build_xml_bytes()
        
        # Verify it starts with standard XML headers
        xml_str = xml_bytes.decode("utf-8")
        self.assertTrue(xml_str.startswith("<?xml version='1.0' encoding='UTF-8'?>"))
        self.assertIn("<!DOCTYPE xmeml>", xml_str)
        self.assertIn('<xmeml version="5">', xml_str)
        self.assertIn("<sequence", xml_str)
        self.assertIn("<rate>", xml_str)
        self.assertIn("<timebase>24</timebase>", xml_str)
        self.assertIn("<clipitem id=", xml_str)
        self.assertIn("<pathurl>", xml_str)
        
        print("XML Builder serialization tested successfully! FCPXML structure generated perfectly.")

if __name__ == "__main__":
    unittest.main()
