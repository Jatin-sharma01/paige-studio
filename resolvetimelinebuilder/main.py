"""
[CREATED: 2026-06-01]
[LAYER: CLI Entrypoint]
[OWNS: Orchestrates the ResolveTimelineFactory and ResolveTimelineBuilder pipelines]
"""
import sys
import argparse
from pathlib import Path

from timeline_factory import ResolveTimelineFactory
from timeline_builder import ResolveTimelineBuilder

def main():
    parser = argparse.ArgumentParser(
        description="Automated DaVinci Resolve FCPXML Timeline Builder. Places images sequentially synchronized with narration."
    )
    parser.add_argument(
        "--video", "-v",
        type=int,
        required=True,
        help="The numeric ID of the video directory to build (e.g., 2, 3)."
    )
    parser.add_argument(
        "--base-dir", "-b",
        type=str,
        default="d:/WORKFLOW",
        help="The absolute path to the main channel workspace directory. Defaults to 'd:/WORKFLOW'."
    )
    parser.add_argument(
        "--downloads-dir", "-d",
        type=str,
        default="C:/Users/user/Downloads",
        help="The absolute path to your downloads folder. Defaults to 'C:/Users/user/Downloads'."
    )
    
    args = parser.parse_args()
    
    video_id = args.video
    base_dir = args.base_dir
    downloads_dir = args.downloads_dir
    
    print("=" * 60)
    print(f"STARTING RESOLVE TIMELINE BUILDER FOR VIDEO {video_id}")
    print("=" * 60)
    
    try:
        # Initialize factory & parse inputs
        factory = ResolveTimelineFactory(
            video_id=video_id,
            base_dir=base_dir,
            downloads_dir=downloads_dir
        )
        
        print(f"Workflow Directory: {factory.base_dir}")
        print(f"Video Directory:    {factory.video_dir}")
        print(f"Audio Path:         {factory.audio_path}")
        print(f"Images Directory:   {factory.images_dir}")
        print("-" * 60)
        
        # Build XML timeline dataclasses
        timeline = factory.build_timeline()
        
        print("-" * 60)
        print("Building FCPXML timeline bytes...")
        # Initialize FCPXML serializer
        builder = ResolveTimelineBuilder(timeline)
        xml_bytes = builder.build_xml_bytes()
        
        # Write output file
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
        print("   5. DaVinci Resolve will automatically import your voiceover audio and images, placing them in perfect sync!")
        print("=" * 60)
        
    except Exception as e:
        print("\nERROR: Timeline generation failed!")
        print(str(e))
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()
