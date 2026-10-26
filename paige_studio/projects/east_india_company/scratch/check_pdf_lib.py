import pypdf
import urllib.request
import io
import sys

sys.stdout.reconfigure(encoding='utf-8')

# We can download just the TOC or read page text
# Let's inspect the first 20 pages or search
# Wait, pypdf is installed in python environment? Let's check
try:
    import pypdf
    print("pypdf available")
except:
    try:
        import pypdf2
        print("pypdf2 available")
    except:
        print("no pypdf")
