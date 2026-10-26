"""Round 2 of the picture download: reopen the requests whose file is wrong or unusable, with a REPLACE note.
Run from paige_studio/:  python projects/east_india_company/scratch/reopen_round2.py"""
import json
from pathlib import Path

p = Path(__file__).resolve().parents[1] / 'assets' / 'requests.json'
d = json.loads(p.read_text(encoding='utf8'))
notes = {
    'r015': "museum case photo with a visible label strip; find a clean photo of an East India Company silver rupee or gold mohur (Wikimedia Commons coin photos, obverse and reverse)",
    'r021': "messy scan of papers with two thin strips; find a clean painting or aquatint of the Red Fort or Lahore Gate, Delhi, c.1800-1850 (Daniell, Company School, Mazhar Ali Khan)",
    'r050': "549x859 and damaged; find a larger painting or print of Sir Thomas Roe being received by Jahangir (the 17th-century print in Terry or Purchas, or a Mughal painting of Jahangir receiving an English envoy)",
    'r051': "this is a portrait of James as a CHILD (about 1574); find the adult King James I, e.g. Paul van Somer 1620 or John de Critz c.1605",
    'r053': "the file shows ships fighting, not a portrait of Thomas Best; find a portrait or print of Captain Thomas Best (if none exists, say so in note and leave this request open; the ships picture is kept for the Swally scene)",
    'r056': "a blank envelope or cover sheet with handwriting; find an actual view of Fort St George, Madras in the 1700s (Jan van Ryne, Thomas Daniell, a Company School view)",
    'r091': "this is a plain portrait of Nadir Shah; find a painting or print of the sack of Delhi in 1739 (Persian troops in Delhi, the massacre, Mughal Delhi under attack)",
    'r096': "a rocky landscape with a dead tree, not paddy fields; find a Company School painting or aquatint of Bengal rice fields or a rice harvest, 1770-1830",
    'r098': "unclear who this is (a man in white with a sash, looks like a later photograph); find a verified portrait of Siraj ud-Daulah or a Mughal-style miniature labelled as him; if none exists, say so",
    'r107': "a text page from the middle of Holwell's narrative, not the title page; find the title page of 'A genuine narrative of the deplorable deaths of the English gentlemen ... in the Black Hole' (1758)",
    'r108': "1000x771 and a family conversation piece that may not show Roger Drake; find a verified portrait of Roger Drake, governor of Calcutta in 1756, or say none exists",
    'r127': "same museum-case photo with label strip as r015; find a clean photo of a gold mohur of Shah Alam II or an East India Company mohur",
    'r132': "a see-through back of a pamphlet page; find the title page of 'Lord Clive's Speech in the House of Commons, 30 March 1773' or a print of Clive before the Commons inquiry",
    'r135': "shows washermen beating cloth, not weavers or a gomastah; find a Company School painting of a Bengal weaver, a weaving village or a Company agent (gomastah) with weavers",
    'r139': "this is a map of Bengal, not Patna 1763; find a print or painting of the Patna fighting of 1763 or Mir Qasim's war, or a view of Patna in the 1760s",
    'r146': "poor grey scan, 943px wide; find a clearer image of the 1765 diwani grant (British Library) or a printed text of it; if none, leave open with a note",
    'r152': "a German 16th-century woodcut page, not Bengal; find a Company School painting or aquatint of Bengali peasants ploughing or farming, 1770-1830",
    'r153': "a very faint pencil sketch, unusable on screen; find a clear painting or aquatint of a Bengal village with grain stores",
    'r155': "a faint pencil strip of a riverfront, not Cartier; find a verified portrait of John Cartier, governor of Bengal 1769-72, or say none exists",
    'r157': "a page about Cooch Behar and the Bhootans, not the 1772 letter; find a manuscript or printed copy of Warren Hastings's 1772 letter to the Court of Directors (the one-third passage), or a page quoting it",
    'r158': "a blank page marked 'All Rights Reserved'; find the title page of W. W. Hunter's 'Annals of Rural Bengal' (1868)",
    'r161': "modern photo with power lines; find a Company School painting or aquatint of ripe paddy or a rice harvest in Bengal, before 1850",
    'r163': "a faint pencil sketch, unusable; find a clear print or painting of the Calcutta council chamber, Government House or the Writers' Building in the 1770s-80s",
    'r164': "a 1860s photo on an album page with a colour chart; find a Company School painting (1770-1830) of banias or grain merchants in Bengal",
    'r169': "a modern web printout of the Bank Notes (Scotland) Act 1765; find a real Ayr Bank (Douglas, Heron & Co.) banknote c.1769-1772 or an engraving of the bank's office; if none, say so",
    'r173': "a modern photo of an office courtyard; find an old print of the East India Company's warehouses (Cutler Street or Leadenhall Street), 1700s-1800s",
    'r174': "the same Rowlandson court-room picture as r004 and r172; find a print of tea at the East India Company's London sales, tea chests or a tea warehouse, 1700s-1800s",
    'r175': "a completely black image; find the first page of the Regulating Act 1773 (printed statute, e.g. Statutes at Large on archive.org)",
    'r176': "a page from a history book's introduction, not the Act; find the Tea Act 1773 text ('An Act to allow a drawback of the duties of customs on the exportation of tea') or its printed first page",
    'r193': "a faint pencil sketch, unusable; find a clear print or painting of the Begums of Awadh, Faizabad or Lucknow palaces (Zoffany, Daniell, Company School)",
    'r195': "a snapshot of a framed painting on a wall; find a clean image of John Hoppner's portrait of William Pitt the Younger, or Gainsborough's, from Wikimedia Commons",
    'r196': "a table of contents of an unrelated book; find the printed text of Pitt's India Act 1784 (24 Geo. III, c.25) or its first page",
    'r204': "faint, unreadable cover; find the printed title page or first page of 'Articles of Charge of High Crimes and Misdemeanors against Warren Hastings' (1786)",
    'r209': "a photo of a museum display panel with Chinese text; find a Chinese export painting of tea packing or of loading tea at Canton",
    'r212': "a drawing of a mosque and hut, not an opium factory; find a view of the opium factory at Ghazipur (print or lithograph) or another opium-factory interior",
    'r233': "a crop of a larger map, no annexation shown; find a map of Dalhousie's annexations (Satara, Jhansi, Nagpur, Awadh) or an India map of 1856 showing them",
    'r244': "a group photo of Sikh soldiers from decades later; find a photo or print of Sikh and Gurkha troops in 1857-58 (Beato, Bourne, an ILN print)",
    'r245': "a page of a modern book's introduction, not the Act; find the first page of the Government of India Act 1858 (21 & 22 Vict. c.106)",
    'r246': "the same book page as r245; find Queen Victoria's Proclamation of 1 November 1858 (printed text) or a print of it being read at Allahabad",
    'r249': "a book page about earlier charters, not 1874; find a newspaper page or document about the dissolution of the East India Company, 1 June 1874 (the East India Stock Dividend Redemption Act 1873)",
}
keep = {
    'r025': 'NOTE: duplicate of r123 (the same Hayman painting without the frame). Use r123.',
    'r008': 'NOTE: r008 and r009 are the same Imperial Gazetteer plate (1765 and 1805 side by side).',
    'r014': 'NOTE: a VOC (Middelburg chamber) receipt, not an East India Company share; use only where the VOC is mentioned.',
    'r095': 'NOTE: a river scene with a tomb, no ships; used as "the Hooghly".',
    'r168': 'NOTE: a "Macaroni dressing room" print of 1772, not Fordyce; used with r171 for the 1772 panic.',
    'r210': 'NOTE: "The Balling Room, Opium Factory at Patna", not a poppy field; used as the factory interior.',
    'r248': 'NOTE: The old East India House in 1803, not the demolition; used as East India House.',
    'r120': 'NOTE: a bronze relief of Clive in the mango tope (monument), not a painting; used for the mango-grove moment only.',
    'r177': 'NOTE: colour-chart patches at the edges; cropped by hand.',
    'r236': 'NOTE: a British Library sticker at the edge; cropped by hand.',
    'r063': 'NOTE: the photo was rotated 90 degrees; rotated back by hand.',
}
n = 0
for r in d['requests']:
    if r['id'] in notes:
        r['status'] = 'open'
        r['note'] = 'REPLACE: ' + notes[r['id']]
        n += 1
    elif r['id'] in keep:
        r['note'] = keep[r['id']]
p.write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding='utf8')
print(f'{n} requests reopened')
