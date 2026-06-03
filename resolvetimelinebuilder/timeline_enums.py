"""
[CREATED: 2026-06-01]
[LAYER: Enum Definition]
[OWNS: XML element/attribute name enums for DaVinci Resolve timeline XML]
"""
from enum import Enum

class ValueBoolEnums(Enum):
    TRUE = "TRUE"
    FALSE = "FALSE"

class XMLRateEnums(Enum):
    XML_RATE_ELEMENT = "rate"
    XML_TIMEBASE_ELEMENT = "timebase"
    XML_NTSC_ELEMENT = "ntsc"

class XMLTimecodeEnums(Enum):
    XML_TIMECODE_ELEMENT = "timecode"
    XML_STRING_ELEMENT = "string"
    XML_FRAME_ELEMENT = "frame"
    XML_DISPLAYFORMAT_ELEMENT = "displayformat"

class XMLFormatEnums(Enum):
    XML_FORMAT_ELEMENT = "format"
    XML_PIXELASPECT_ELEMENT = "pixelaspectratio"
    XML_CODEC_ELEMENT = "codec"
    XML_APPSPECIFIC_ELEMENT = "appspecificdata"
    XML_APPNAME_ELEMENT = "appname"
    XML_APP_MAN_ELEMENT = "appmanufacturer"
    XML_DATA_ELEMENT = "data"
    XML_QTCODEC_ELEMENT = "qtcodec"

class XMLProjectMetadataEnums(Enum):
    XML_NAME_ELEMENT = "name"
    XML_DURATION_ELEMENT = "duration"
    XML_IN_ELEMENT = "in"
    XML_OUT_ELEMENT = "out"
    XML_SEQUENCE_ELEMENT = "sequence"

class XMLAudioEnums(Enum):
    XML_SOURCETRACK_ELEMENT = "sourcetrack"
    XML_TRACKINDEX_ELEMENT = "trackindex"

class XMLLinkEnums(Enum):
    XML_LINK_ELEMENT = "link"
    XML_LINKCLIPREF_ELEMENT = "linkclipref"

class XMLClipItemEnums(Enum):
    XML_CLIPITEM_ELEMENT = "clipitem"
    XML_ID_ATTRIBUTE = "id"
    XML_NAME_ELEMENT = "name"
    XML_DURATION_ELEMENT = "duration"
    XML_ENABLED_ELEMENT = "enabled"
    XML_START_ELEMENT = "start"
    XML_END_ELEMENT = "end"
    XML_IN_ELEMENT = "in"
    XML_OUT_ELEMENT = "out"
    XML_FILE_ELEMENT = "file"
    XML_COMPOSITEMODE_ELEMENT = "compositemode"
    XML_COMMENTS_ELEMENT = "comments"

class XMLRootEnums(Enum):
    XML_XMEML_ELEMENT = "xmeml"
    XML_VERSION_ATTRIBUTE = "version"
    XML_VERSION_5 = "5"

class XMLMediaEnums(Enum):
    XML_MEDIA_ELEMENT = "media"
    XML_VIDEO_ELEMENT = "video"
    XML_AUDIO_ELEMENT = "audio"
    XML_CHANNELCOUNT_ELEMENT = "channelcount"
    XML_TRACK_ELEMENT = "track"

class XMLFileEnums(Enum):
    XML_FILE_ELEMENT = "file"
    XML_PATHURL_ELEMENT = "pathurl"
    XML_NAME_ELEMENT = "name"
    XML_DURATION_ELEMENT = "duration"

class XMLSampleEnums(Enum):
    XML_SAMPLE_ELEMENT = "samplecharacteristics"
    XML_WIDTH_ELEMENT = "width"
    XML_HEIGHT_ELEMENT = "height"

class XMLTrackEnums(Enum):
    XML_ENABLED_ELEMENT = "enabled"
    XML_LOCKED_ELEMENT = "locked"

class XMLFilterEnums(Enum):
    XML_FILTER_ELEMENT = "filter"
    XML_ENABLED_ELEMENT = "enabled"
    XML_START_ELEMENT = "start"
    XML_END_ELEMENT = "end"
    XML_EFFECT_ELEMENT = "effect"

class XMLEffectEnums(Enum):
    XML_NAME_ELEMENT = "name"
    XML_EFFECTID_ELEMENT = "effectid"
    XML_EFFECTTYPE_ELEMENT = "effecttype"
    XML_MEDIATYPE_ELEMENT = "mediatype"
    XML_EFFECTCATEGORY_ELEMENT = "effectcategory"
    XML_PARAMETER_ELEMENT = "parameter"

class XMLParameterEnums(Enum):
    XML_PARAMETER_ELEMENT = "parameter"
    XML_NAME_ELEMENT = "name"
    XML_PARAMETERID_ELEMENT = "parameterid"
    XML_VALUE_ELEMENT = "value"
    XML_VALUEMIN_ELEMENT = "valuemin"
    XML_VALUEMAX_ELEMENT = "valuemax"
    XML_HORIZ_ELEMENT = "horiz"
    XML_VERT_ELEMENT = "vert"
