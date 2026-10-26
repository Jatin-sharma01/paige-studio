import requests

UA = "EastIndiaCompanyDocProject/5.0 (history_doc_project@library.org)"
session = requests.Session()
session.headers.update({"User-Agent": UA})

url = "https://upload.wikimedia.org/wikipedia/commons/b/be/Thomas_Daniell_-_Riverside_Village%2C_Bengal%2C_Upper_India_-_B2000.6.176_-_Yale_Center_for_British_Art.jpg"
r = session.get(url, timeout=20)
with open("projects/east_india_company/scratch/daniell_riverside.jpg", "wb") as f:
    f.write(r.content)
print("Saved daniell_riverside.jpg:", len(r.content))
