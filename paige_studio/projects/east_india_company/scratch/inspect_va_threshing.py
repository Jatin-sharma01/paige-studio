import requests

url = "https://api.vam.ac.uk/v2/objects/search"
params = {
    "q": "Threshing paddy",
}
r = requests.get(url, params=params, timeout=10).json()
for rec in r.get("records", []):
    print("=" * 40)
    print("Title:", rec.get("_primaryTitle"))
    print("Date:", rec.get("_primaryDate"))
    print("Place:", rec.get("_primaryPlace"))
    print("Maker:", rec.get("_primaryMaker", {}).get("name"))
    print("Object:", rec.get("systemNumber"))
    img_id = rec.get("_images", {}).get("_primary_thumbnail")
    print("Image ID:", img_id)

obj_id = r.get("records", [])[0].get("systemNumber")
if obj_id:
    obj_url = f"https://api.vam.ac.uk/v2/object/{obj_id}"
    r_obj = requests.get(obj_url, timeout=10).json()
    record = r_obj.get("record", {})
    print("Object summary:", record.get("summaryDescription"))
    print("Physical description:", record.get("physicalDescription"))
    print("Images:", [img.get("_id") for img in record.get("_images", {}).get("_iiif_image_base_url", [])])
    print("IIIF URLs:", record.get("_images", {}).get("_iiif_image_base_url"))
