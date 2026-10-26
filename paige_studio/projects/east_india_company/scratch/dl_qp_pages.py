import requests

headers = {'User-Agent': 'EastIndiaCompanyDocProject/5.0 (educational)'}

url = "https://archive.org/download/queens-proclamation/page/n2_w1400.jpg"
r = requests.get(url, headers=headers)
print("queens-proclamation n2 status:", r.status_code, len(r.content))
with open('projects/east_india_company/scratch/r246_proc_text_n2.jpg', 'wb') as f:
    f.write(r.content)

url3 = "https://archive.org/download/queens-proclamation/page/n1_w1400.jpg"
r3 = requests.get(url3, headers=headers)
print("queens-proclamation n1 status:", r3.status_code, len(r3.content))
with open('projects/east_india_company/scratch/r246_proc_text_n1.jpg', 'wb') as f:
    f.write(r3.content)
