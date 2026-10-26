import urllib.request
import urllib.parse
import hashlib
from PIL import Image
import io

def get_commons_url(filename, size=1920):
    clean = filename.strip().replace(" ", "_")
    m = hashlib.md5(clean.encode('utf-8')).hexdigest()
    encoded = urllib.parse.quote(clean)
    if size:
        return f"https://upload.wikimedia.org/wikipedia/commons/thumb/{m[0]}/{m[0:2]}/{encoded}/{size}px-{encoded}"
    else:
        return f"https://upload.wikimedia.org/wikipedia/commons/{m[0]}/{m[0:2]}/{encoded}"

test_items = {
    'r047': ("12_Abu'l_Hasan_Jahangir_Welcoming_Shah_'Abbas,_ca._1618,_Freer_Gallery_of_Art,_Washington_DC.jpg", 1920),
    'r048': ("Bichitr_-_Jahangir_Preferring_a_Sufi_Shaikh_to_Kings,_from_the_St._Petersburg_album_-_Google_Art_Project.jpg", 1920),
    'r049': ("Sir_Thomas_Roe_by_Michiel_Jansz._van_Miereveldt.jpg", 1920),
    'r050': ("Jahangir_investing_a_courtier_with_a_robe_of_honour_watched_by_Sir_Thomas_Roe,_English_ambassador_to_the_court_of_Jahangir_at_Agra_from_1615-18,_and_others.jpg", None),
    'r050_alt': ("Mural_in_St_Stephen's_Hall_-_Sir_Thomas_Roe_at_the_court_of_Ajmer,_1614.jpg", 1920),
    'r051': ("King_James_I_of_England_and_VI_of_Scotland_by_Arnold_van_Brounckhorst.jpg", 1920),
    'r052': ("A_Fight_for_three_Days_between_two_English_East-India-Ships,_&_four_Portugueze-Gallions_&_24_Frigats.jpg", 1920),
    'r053': ("The_capture_of_the_Portuguese_carrack_of_St._Thomé.jpg", None),
    'r053_alt': ("Battle_of_Swally.jpg", None),
    'r054': ("AMH-6840-KB_View_of_Suratte.jpg", 1920),
    'r055': ("Old_English_Factory,_Surat.jpg", 1920),
    'r056': ("Le_fort_St_George_sur_la_côte_de_Coromandel_appartenant_à_la_compagnie_anglaise_des_Indes_orientales_-_gravé_par_Jan_van_Ryne_-_btv1b532526042_(2_of_2).jpg", 1920),
    'r057': ("Plan_of_Fort_St_George_and_the_City_of_Madras_1726.jpg", None),
    'r058': ("Portrait_of_Catherine_of_Braganza._Wellcome_M0010292.jpg", 1920),
    'r059': ("King_Charles_II_by_John_Michael_Wright_or_studio.jpg", 1920),
    'r060': ("A_new_mapp_of_the_Island_of_BOMBAY_and_SALLSET_NYPL1640648.tiff", 1920),
    'r061': ("Ships_in_Bombay_Harbour,_1731.jpg", None),
    'r061_alt': ("Bombay_Green,_1767.jpg", None),
    'r062': ('"A_Perspective_View_of_Fort_William"_by_Jan_Van_Ryne,_1754.jpg', None),
    'r063': ("The_Mausoleum_of_Job_Charnak_within_the_compound_of_St._John's_Church.jpg", None),
    'r064': ("WLA_vanda_Quilted_bedcover_Coromandel_Coast_for_the_Western_market.jpg", 1920),
    'r064_alt': ("Palampore_LACMA_M.2012.73.jpg", None),
    'r065': ("Renaldis_muslin_woman.jpg", 1920),
    'r066': ("Child's_Dress_(England),_early_18th_century_(CH_18562161).jpg", 1920),
    'r066_alt': ("Morning_gown_for_a_man,_mid_1750s,_calico_print_from_abroad,_view_1_-_Nordiska_museet_-_Stockholm,_Sweden_-_DSC09705.JPG", 1920),
    'r067': ("An_Indian_weaver_and_his_wife.jpg", 1920)
}

for k, (fn, sz) in test_items.items():
    u = get_commons_url(fn, sz)
    req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"[{k}] OK ({img.width}x{img.height}) | {fn}")
    except Exception as e:
        print(f"[{k}] ERR: {e} | {u}")
