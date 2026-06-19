"""
[CREATED: 2026-06-01]
[LAYER: FCPXML Builder]
[OWNS: Emits DaVinci Resolve compatible FCPXML using lxml, mirroring ResolveTimelineBuilderCopy style]
"""
from typing import List, Union
import importlib
etree = importlib.import_module("lxml.etree")
from timeline_enums import (
    XMLRateEnums, XMLTimecodeEnums, XMLFormatEnums, XMLProjectMetadataEnums,
    XMLAudioEnums, XMLLinkEnums, XMLClipItemEnums, XMLRootEnums,
    XMLMediaEnums, XMLFileEnums, XMLSampleEnums, XMLTrackEnums,
    XMLFilterEnums, XMLEffectEnums, XMLParameterEnums,
)
from timeline_dataclasses import (
    Rate, Timecode, SampleCharacteristics, Codec, ResolveProjectMetadata,
    Video, Audio, Media, SourceTrack, VideoFile, AudioFile, Parameter,
    ParameterValueType, Effect, Filter, Link, ClipItem, ResolveTrack,
    XMLTimeline, Generator, ColorValueType,
)

def _enum_text(x) -> str:
    """Turn enum or list of one enum into .value string for XML text."""
    if x is None:
        return ""
    if hasattr(x, "value"):
        return str(x.value)
    if isinstance(x, list) and x and hasattr(x[0], "value"):
        return str(x[0].value)
    return str(x)

def _path_for_xml(s: str) -> str:
    """Use forward slashes in XML (xmeml/Resolve convention)."""
    if not s:
        return s
    return s.replace("\\", "/")

class ResolveTimelineBuilder:
    """Builds xmeml XML from XMLTimeline data model."""

    def __init__(self, timeline: XMLTimeline):
        self._timeline = timeline
        self._emitted_file_ids = set()

    def xml_rate(self, data: Rate) -> etree._Element:
        el = etree.Element(XMLRateEnums.XML_RATE_ELEMENT.value)
        etree.SubElement(el, XMLRateEnums.XML_TIMEBASE_ELEMENT.value).text = str(data.timebase)
        etree.SubElement(el, XMLRateEnums.XML_NTSC_ELEMENT.value).text = "TRUE" if data.ntsc else "FALSE"
        return el

    def xml_timecode(self, data: Timecode, include_frame: bool = True) -> etree._Element:
        el = etree.Element(XMLTimecodeEnums.XML_TIMECODE_ELEMENT.value)
        etree.SubElement(el, XMLTimecodeEnums.XML_STRING_ELEMENT.value).text = _enum_text(data.string)
        if include_frame:
            etree.SubElement(el, XMLTimecodeEnums.XML_FRAME_ELEMENT.value).text = str(data.frame)
        etree.SubElement(el, XMLTimecodeEnums.XML_DISPLAYFORMAT_ELEMENT.value).text = str(data.displayformat)
        el.append(self.xml_rate(data.rate))
        return el

    def xml_sample_characteristics(self, data: SampleCharacteristics) -> etree._Element:
        el = etree.Element(XMLSampleEnums.XML_SAMPLE_ELEMENT.value)
        etree.SubElement(el, XMLSampleEnums.XML_WIDTH_ELEMENT.value).text = str(data.width)
        etree.SubElement(el, XMLSampleEnums.XML_HEIGHT_ELEMENT.value).text = str(data.height)
        return el

    def xml_format(self, rate: Rate, sample: SampleCharacteristics, codec: Codec) -> etree._Element:
        el = etree.Element(XMLFormatEnums.XML_FORMAT_ELEMENT.value)
        sc_el = etree.SubElement(el, XMLSampleEnums.XML_SAMPLE_ELEMENT.value)
        etree.SubElement(sc_el, XMLSampleEnums.XML_WIDTH_ELEMENT.value).text = str(sample.width)
        etree.SubElement(sc_el, XMLSampleEnums.XML_HEIGHT_ELEMENT.value).text = str(sample.height)
        etree.SubElement(sc_el, XMLFormatEnums.XML_PIXELASPECT_ELEMENT.value).text = str(sample.pixelaspect)
        sc_el.append(self.xml_rate(rate))
        codec_el = etree.SubElement(sc_el, XMLFormatEnums.XML_CODEC_ELEMENT.value)
        app_el = etree.SubElement(codec_el, XMLFormatEnums.XML_APPSPECIFIC_ELEMENT.value)
        etree.SubElement(app_el, XMLFormatEnums.XML_APPNAME_ELEMENT.value).text = str(codec.appname)
        etree.SubElement(app_el, XMLFormatEnums.XML_APP_MAN_ELEMENT.value).text = str(codec.appmanufacturer)
        data_el = etree.SubElement(app_el, XMLFormatEnums.XML_DATA_ELEMENT.value)
        etree.SubElement(data_el, XMLFormatEnums.XML_QTCODEC_ELEMENT.value)
        return el

    def xml_video(self, data: Video) -> etree._Element:
        el = etree.Element(XMLMediaEnums.XML_VIDEO_ELEMENT.value)
        etree.SubElement(el, XMLFileEnums.XML_DURATION_ELEMENT.value).text = str(data.duration)
        el.append(self.xml_sample_characteristics(data.samplecharacteristics))
        return el

    def xml_audio(self, data: Audio) -> etree._Element:
        el = etree.Element(XMLMediaEnums.XML_AUDIO_ELEMENT.value)
        etree.SubElement(el, XMLMediaEnums.XML_CHANNELCOUNT_ELEMENT.value).text = str(data.channelcount)
        return el

    def xml_media_container(self, data: Media) -> etree._Element:
        el = etree.Element(XMLMediaEnums.XML_MEDIA_ELEMENT.value)
        if data.video is not None:
            el.append(self.xml_video(data.video))
        if data.audio is not None:
            el.append(self.xml_audio(data.audio))
        return el

    def xml_file(self, data: Union[VideoFile, AudioFile]) -> etree._Element:
        file_id = str(data.id)
        if isinstance(data, AudioFile):
            # If AudioFile only needs an ID ref
            if file_id in self._emitted_file_ids:
                return etree.Element(XMLFileEnums.XML_FILE_ELEMENT.value, id=file_id)
            self._emitted_file_ids.add(file_id)
            el = etree.Element(XMLFileEnums.XML_FILE_ELEMENT.value, id=file_id)
            etree.SubElement(el, XMLFileEnums.XML_DURATION_ELEMENT.value).text = str(data.duration)
            el.append(self.xml_rate(data.rate))
            etree.SubElement(el, XMLFileEnums.XML_NAME_ELEMENT.value).text = _path_for_xml(data.name)
            etree.SubElement(el, XMLFileEnums.XML_PATHURL_ELEMENT.value).text = _path_for_xml(data.pathurl)
            tc_el = self.xml_timecode(data.timecode, include_frame=False)
            el.append(tc_el)
            el.append(self.xml_media_container(data.media))
            return el

        # VideoFile: full content on first occurrence; later ref-only
        if file_id in self._emitted_file_ids:
            return etree.Element(XMLFileEnums.XML_FILE_ELEMENT.value, id=file_id)
        self._emitted_file_ids.add(file_id)
        
        el = etree.Element(XMLFileEnums.XML_FILE_ELEMENT.value, id=file_id)
        etree.SubElement(el, XMLFileEnums.XML_DURATION_ELEMENT.value).text = str(data.duration)
        el.append(self.xml_rate(data.rate))
        etree.SubElement(el, XMLFileEnums.XML_NAME_ELEMENT.value).text = _path_for_xml(data.name)
        etree.SubElement(el, XMLFileEnums.XML_PATHURL_ELEMENT.value).text = _path_for_xml(data.pathurl)
        tc_el = self.xml_timecode(data.timecode, include_frame=False)
        el.append(tc_el)
        el.append(self.xml_media_container(data.media))
        return el

    def xml_parameter(self, data: Parameter) -> etree._Element:
        el = etree.Element(XMLParameterEnums.XML_PARAMETER_ELEMENT.value)
        etree.SubElement(el, XMLParameterEnums.XML_NAME_ELEMENT.value).text = _enum_text(data.name)
        etree.SubElement(el, XMLParameterEnums.XML_PARAMETERID_ELEMENT.value).text = _enum_text(data.parameterid)
        
        # If there are keyframes, serialize them
        if data.keyframe:
            for k in data.keyframe:
                kf_el = etree.SubElement(el, "keyframe")
                etree.SubElement(kf_el, "when").text = str(k.when)
                etree.SubElement(kf_el, "value").text = str(k.value)
        else:
            val_el = etree.SubElement(el, XMLParameterEnums.XML_VALUE_ELEMENT.value)
            is_compound = isinstance(data.value, ParameterValueType)
            is_color = isinstance(data.value, ColorValueType)
            if is_compound:
                etree.SubElement(val_el, XMLParameterEnums.XML_HORIZ_ELEMENT.value).text = str(data.value.horiz)
                etree.SubElement(val_el, XMLParameterEnums.XML_VERT_ELEMENT.value).text = str(data.value.vert)
            elif is_color:
                etree.SubElement(val_el, "alpha").text = str(data.value.alpha)
                etree.SubElement(val_el, "red").text = str(data.value.red)
                etree.SubElement(val_el, "green").text = str(data.value.green)
                etree.SubElement(val_el, "blue").text = str(data.value.blue)
            else:
                val_el.text = str(data.value)
                
        is_compound = isinstance(data.value, ParameterValueType)
        is_color = isinstance(data.value, ColorValueType)
        if not is_compound and not is_color and not data.keyframe:
            etree.SubElement(el, XMLParameterEnums.XML_VALUEMIN_ELEMENT.value).text = str(data.valuemin)
            etree.SubElement(el, XMLParameterEnums.XML_VALUEMAX_ELEMENT.value).text = str(data.valuemax)
        return el

    def xml_effect(self, data: Effect) -> etree._Element:
        el = etree.Element(XMLFilterEnums.XML_EFFECT_ELEMENT.value)
        etree.SubElement(el, XMLEffectEnums.XML_NAME_ELEMENT.value).text = _enum_text(data.name)
        etree.SubElement(el, XMLEffectEnums.XML_EFFECTID_ELEMENT.value).text = _enum_text(data.effectid)
        etree.SubElement(el, XMLEffectEnums.XML_EFFECTTYPE_ELEMENT.value).text = _enum_text(data.effecttype)
        etree.SubElement(el, XMLEffectEnums.XML_MEDIATYPE_ELEMENT.value).text = _enum_text(data.mediatype)
        etree.SubElement(el, XMLEffectEnums.XML_EFFECTCATEGORY_ELEMENT.value).text = _enum_text(data.effectcategory)
        for p in data.parameter:
            el.append(self.xml_parameter(p))
        return el

    def xml_filter(self, data: Filter) -> etree._Element:
        el = etree.Element(XMLFilterEnums.XML_FILTER_ELEMENT.value)
        etree.SubElement(el, XMLFilterEnums.XML_ENABLED_ELEMENT.value).text = "TRUE" if data.enabled else "FALSE"
        etree.SubElement(el, XMLFilterEnums.XML_START_ELEMENT.value).text = str(data.start)
        etree.SubElement(el, XMLFilterEnums.XML_END_ELEMENT.value).text = str(data.end)
        el.append(self.xml_effect(data.effect))
        return el

    def _xml_links_for_clip_item(self, link: Link) -> List[etree._Element]:
        return [
            self._xml_link_single_ref(link.video_file_name_with_id, "video"),
            self._xml_link_single_ref(link.audio_file_name_with_id, "audio"),
        ]

    def _xml_link_single_ref(self, clip_ref: str, mediatype: str) -> etree._Element:
        el = etree.Element(XMLLinkEnums.XML_LINK_ELEMENT.value)
        etree.SubElement(el, XMLLinkEnums.XML_LINKCLIPREF_ELEMENT.value).text = _path_for_xml(clip_ref)
        etree.SubElement(el, XMLEffectEnums.XML_MEDIATYPE_ELEMENT.value).text = mediatype
        return el

    def xml_clip_item(self, data: ClipItem) -> etree._Element:
        is_gen = isinstance(data.file, Generator)
        tag_name = XMLClipItemEnums.XML_CLIPITEM_ELEMENT.value
        
        el = etree.Element(tag_name, id=_path_for_xml(data.id))
        etree.SubElement(el, XMLClipItemEnums.XML_NAME_ELEMENT.value).text = _path_for_xml(data.name)
        etree.SubElement(el, XMLClipItemEnums.XML_DURATION_ELEMENT.value).text = str(data.duration)
        el.append(self.xml_rate(data.rate))
        etree.SubElement(el, XMLClipItemEnums.XML_START_ELEMENT.value).text = str(data.start)
        etree.SubElement(el, XMLClipItemEnums.XML_END_ELEMENT.value).text = str(data.end)
        etree.SubElement(el, XMLClipItemEnums.XML_ENABLED_ELEMENT.value).text = "TRUE" if data.enabled else "FALSE"
        etree.SubElement(el, XMLClipItemEnums.XML_IN_ELEMENT.value).text = str(data.In)
        etree.SubElement(el, XMLClipItemEnums.XML_OUT_ELEMENT.value).text = str(data.Out)
        
        if is_gen:
            el.append(self.xml_effect(data.file.effect))
        else:
            el.append(self.xml_file(data.file))
            
        if data.sourcetrack is not None:
            st_el = etree.SubElement(el, XMLAudioEnums.XML_SOURCETRACK_ELEMENT.value)
            etree.SubElement(st_el, XMLEffectEnums.XML_MEDIATYPE_ELEMENT.value).text = _enum_text(data.sourcetrack.mediatype)
            etree.SubElement(st_el, XMLAudioEnums.XML_TRACKINDEX_ELEMENT.value).text = str(data.sourcetrack.trackindex)
        etree.SubElement(el, XMLClipItemEnums.XML_COMPOSITEMODE_ELEMENT.value).text = data.compositemode
        for f in data.filter:
            el.append(self.xml_filter(f))
        for link in data.link:
            for link_el in self._xml_links_for_clip_item(link):
                el.append(link_el)
        etree.SubElement(el, XMLClipItemEnums.XML_COMMENTS_ELEMENT.value)
        return el

    def xml_track(self, data: ResolveTrack) -> etree._Element:
        el = etree.Element(XMLMediaEnums.XML_TRACK_ELEMENT.value)
        for clip in data.clipitem:
            el.append(self.xml_clip_item(clip))
        etree.SubElement(el, XMLTrackEnums.XML_ENABLED_ELEMENT.value).text = "TRUE" if data.enabled else "FALSE"
        etree.SubElement(el, XMLTrackEnums.XML_LOCKED_ELEMENT.value).text = "TRUE" if data.locked else "FALSE"
        return el

    def xml_project_metadata(self, metadata: ResolveProjectMetadata) -> etree._Element:
        seq = etree.Element(XMLProjectMetadataEnums.XML_SEQUENCE_ELEMENT.value)
        etree.SubElement(seq, XMLProjectMetadataEnums.XML_NAME_ELEMENT.value).text = metadata.name
        etree.SubElement(seq, XMLProjectMetadataEnums.XML_DURATION_ELEMENT.value).text = str(metadata.duration)
        seq.append(self.xml_rate(metadata.rate))
        etree.SubElement(seq, XMLProjectMetadataEnums.XML_IN_ELEMENT.value).text = str(metadata.In)
        etree.SubElement(seq, XMLProjectMetadataEnums.XML_OUT_ELEMENT.value).text = str(metadata.Out)
        seq.append(self.xml_timecode(metadata.timecode))
        
        media_node = etree.SubElement(seq, XMLMediaEnums.XML_MEDIA_ELEMENT.value)
        
        # Video Track node
        video_node = etree.SubElement(media_node, XMLMediaEnums.XML_VIDEO_ELEMENT.value)
        for t in self._timeline.resolve_video_tracks:
            video_node.append(self.xml_track(t))
        
        rate = metadata.rate
        sample = metadata.sample_characteristics
        codec = metadata.codec
        video_node.append(self.xml_format(rate, sample, codec))
        
        # Audio Track node
        if self._timeline.resolve_audio_tracks:
            audio_node = etree.SubElement(media_node, XMLMediaEnums.XML_AUDIO_ELEMENT.value)
            for t in self._timeline.resolve_audio_tracks:
                audio_node.append(self.xml_track(t))
                
        return seq

    def build_xml_bytes(self) -> bytes:
        self._emitted_file_ids.clear()
        metadata = self._timeline.resolve_project_metadata
        root = self.xml_project_metadata(metadata)
        xmeml = etree.Element(
            XMLRootEnums.XML_XMEML_ELEMENT.value,
            **{XMLRootEnums.XML_VERSION_ATTRIBUTE.value: XMLRootEnums.XML_VERSION_5.value},
        )
        xmeml.append(root)
        return etree.tostring(
            xmeml, encoding="UTF-8", xml_declaration=True, pretty_print=True,
            doctype="<!DOCTYPE xmeml>",
        )
