import os
import sys
import glob

sys.stdout.reconfigure(encoding='utf-8')

# Resolve API setup
sys.path.append(r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting\Modules')
os.environ['RESOLVE_SCRIPT_API'] = r'C:\ProgramData\Blackmagic Design\DaVinci Resolve\Support\Developer\Scripting'
os.environ['RESOLVE_SCRIPT_LIB'] = r'C:\Program Files\Blackmagic Design\DaVinci Resolve\fusionscript.dll'

import DaVinciResolveScript as dvr

resolve = dvr.scriptapp('Resolve')
proj = resolve.GetProjectManager().GetCurrentProject()
print(f"Connected to project: '{proj.GetName()}'")

media_pool = proj.GetMediaPool()
root_folder = media_pool.GetRootFolder()
subfolders = {f.GetName(): f for f in root_folder.GetSubFolderList()}

def get_or_create_folder(name):
    if name in subfolders:
        return subfolders[name]
    f = media_pool.AddSubFolder(root_folder, name)
    subfolders[name] = f
    return f

bin_mg = get_or_create_folder("02_Motion_Graphics")
bin_footage = get_or_create_folder("05_Archival_Footage")

# Import motion graphics padded files
media_pool.SetCurrentFolder(bin_mg)
mg_pads = glob.glob(os.path.abspath('motion_graphics/*/*_pad.mp4'))
print(f"Importing {len(mg_pads)} padded motion graphics into '02_Motion_Graphics'...")
imported_mg = media_pool.ImportMedia(mg_pads) or []
print(f"Imported {len(imported_mg)} clips.")

# Import footage padded files
media_pool.SetCurrentFolder(bin_footage)
ft_pads = glob.glob(os.path.abspath('footage/*_pad.mp4'))
print(f"Importing {len(ft_pads)} padded footage clips into '05_Archival_Footage'...")
imported_ft = media_pool.ImportMedia(ft_pads) or []
print(f"Imported {len(imported_ft)} clips.")

print("All padded media successfully imported into DaVinci Resolve!")
