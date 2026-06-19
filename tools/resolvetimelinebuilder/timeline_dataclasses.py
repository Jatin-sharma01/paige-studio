"""
[CREATED: 2026-06-01]
[LAYER: Dataclass Definition]
[OWNS: Dataclasses for DaVinci Resolve timeline FCPXML structure]
"""
from dataclasses import dataclass, field
from typing import List, Optional, Union

@dataclass
class Rate:
    timebase: int = 24
    ntsc: bool = False

@dataclass
class Timecode:
    string: str = "00:00:00:00"
    rate: Rate = field(default_factory=Rate)
    frame: int = 0
    displayformat: str = "NDF"

@dataclass
class SampleCharacteristics:
    width: int = 1920
    height: int = 1080
    pixelaspect: str = "square"

@dataclass
class Codec:
    appname: str = "Final Cut Pro"
    appmanufacturer: str = "Apple Inc."

@dataclass
class ResolveProjectMetadata:
    duration: int
    timecode: Timecode
    rate: Rate
    sample_characteristics: SampleCharacteristics
    codec: Codec
    name: str = "ProjectTemplate"
    In: int = -1
    Out: int = -1

@dataclass
class Video:
    duration: int
    samplecharacteristics: SampleCharacteristics

@dataclass
class Audio:
    channelcount: int = 2

@dataclass
class Media:
    media_type: str  # "video" or "audio"
    video: Video
    audio: Audio

@dataclass
class SourceTrack:
    mediatype: str
    trackindex: int

@dataclass
class VideoFile:
    id: str
    duration: int
    rate: Rate
    sourcetrack: SourceTrack
    name: str
    pathurl: str
    timecode: Timecode
    media: Media

@dataclass
class AudioFile:
    id: str
    duration: int
    rate: Rate
    name: str
    pathurl: str
    timecode: Timecode
    media: Media

@dataclass
class Keyframe:
    when: int
    value: Union[int, float, str]

@dataclass
class ParameterValueType:
    horiz: int = 0
    vert: int = 0

@dataclass
class ColorValueType:
    alpha: int = 255
    red: int = 255
    green: int = 255
    blue: int = 0

@dataclass
class Parameter:
    name: str
    parameterid: str
    value: Union[int, float, ParameterValueType, ColorValueType, str] = 0
    valuemin: Union[int, float] = 0
    valuemax: Union[int, float] = 100
    keyframe: Optional[List[Keyframe]] = None

@dataclass
class Effect:
    parameter: List[Parameter]
    name: str
    effectid: str
    effecttype: str
    effectcategory: str
    mediatype: str

@dataclass
class Generator:
    id: str
    name: str
    duration: int
    rate: Rate
    effect: Effect

@dataclass
class Filter:
    effect: Effect
    enabled: bool = True
    start: int = 0
    end: int = 0

@dataclass
class Link:
    video_file_name_with_id: str
    audio_file_name_with_id: str
    mediatype: str = "video"

@dataclass
class ClipItem:
    comments: str
    id: str
    name: str
    duration: int
    filter: List[Filter]
    link: List[Link]
    rate: Rate
    file: Union[VideoFile, AudioFile]
    start: int = 0
    end: int = 0
    enabled: bool = True
    In: int = 0
    Out: int = 0
    compositemode: str = "normal"
    sourcetrack: Optional[SourceTrack] = None

@dataclass
class ResolveTrack:
    clipitem: List[ClipItem]
    enabled: bool = True
    locked: bool = False

@dataclass
class XMLTimeline:
    resolve_project_metadata: ResolveProjectMetadata
    resolve_video_tracks: List[ResolveTrack]
    resolve_audio_tracks: List[ResolveTrack]

    @property
    def name(self) -> str:
        return self.resolve_project_metadata.name
