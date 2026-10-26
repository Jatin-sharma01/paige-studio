import requests

UA = "EastIndiaCompanyDocProject/4.0 (academic_doc@historymedia.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

for img_id in ["V0045532", "V0045306", "V0045300", "V0045309"]:
    info_url = f"https://iiif.wellcomecollection.org/image/{img_id}/info.json"
    r = session.get(info_url, timeout=10)
    if r.status_code == 200:
        data = r.json()
        print(f"ID: {img_id}")
        print(f"  Width x Height: {data.get('width')} x {data.get('height')}")
        print(f"  Full URL: https://iiif.wellcomecollection.org/image/{img_id}/full/full/0/default.jpg")
