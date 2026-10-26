import requests

UA = "PaigeStudio/0.2 (faceless history channel research; educational/documentary)"
headers = {'User-Agent': UA}

for name, url in [
    ("ycba_leadenhall_anon.jpg", "https://upload.wikimedia.org/wikipedia/commons/b/b5/Anonymous_-_A_View_of_the_East-India_House%2C_Leadenhall_Street%2C_London_-_B1977.14.17469_-_Yale_Center_for_British_Art.jpg"),
    ("ycba_leadenhall_malton.jpg", "https://upload.wikimedia.org/wikipedia/commons/9/95/Thomas_Malton_-_East_India_House_-_B2001.2.1001_-_Yale_Center_for_British_Art.jpg"),
    ("r174_saleroom.jpg", "https://upload.wikimedia.org/wikipedia/commons/3/30/Microcosm_of_London_Plate_045_-_India_House%2C_the_Sale_Room.jpg")
]:
    r = requests.get(url, headers=headers, timeout=20)
    with open(f"projects/east_india_company/scratch/{name}", "wb") as f:
        f.write(r.content)
    print(f"Saved {name}: {len(r.content)} bytes")
