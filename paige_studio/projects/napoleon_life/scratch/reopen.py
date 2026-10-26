"""Reopens the requests whose downloaded picture was wrong (found on the contact sheets), with a note on what to do.
Run once: python projects/napoleon_life/scratch/reopen.py"""
import json
from pathlib import Path

P = Path(__file__).resolve().parents[1] / 'assets' / 'requests.json'
d = json.loads(P.read_text(encoding='utf8'))

FIX = {
    'corsica_map_1700s': ('the file is a broken black-and-white scan', 'Carte de la Corse 1769 (Bellin / Cassini / Jean-Baptiste Nolin), Gallica or Wikimedia, in colour or clean greyscale'),
    'napoleon_at_brienne_painting': ('the file is a 1900s book cover with text', 'Napoleon as a cadet at Brienne: painting or print (snowball fight at Brienne by Job, or Bonaparte à Brienne), no text on the picture'),
    'valence_1780s_view': ('shows a 19th-century suspension bridge', 'Valence or Auxonne in the 1780s: an engraving made before 1800, or the artillery school at Auxonne'),
    'lucien_bonaparte_portrait': ('a 19th-century photograph of an unnamed man, not Lucien', 'Lucien Bonaparte painted portrait: François-Xavier Fabre 1808, or Gros, or an engraving, from Wikimedia Commons category "Lucien Bonaparte"'),
    'martinique_old_print': ('the file is an Air France menu', 'Martinique or Fort-Royal in the 1780s: an 18th-century plantation or harbour engraving'),
    '13_vendemiaire_map_paris': ('the image file is truncated and cannot open', 'Plan de Paris 1790s (Verniquet 1791 or Turgot) with the Tuileries and rue Saint-Honoré; re-download the whole file'),
    'napoleon_josephine_wedding_marriage_document': ('a book cover, not a document', 'Marriage record of Napoleon and Joséphine 9 March 1796, or an engraving of their marriage'),
    'augereau_portrait': ('the file is a medal, not a portrait', 'Portrait of Marshal Pierre Augereau (François Gérard or lithograph) from Wikimedia Commons'),
    'montenotte_battle_painting': ('the file is a medal', 'Battle of Montenotte or Mondovì 1796: watercolour by Giuseppe Pietro Bagetti or a print'),
    'milan_entry_napoleon_1796': ('the file is a medal', 'Bonaparte entering Milan, 15 May 1796: painting or print (Appiani, Bagetti)'),
    'mantua_siege_map_1796': ('the file is a medal', 'Plan of the Siege of Mantua 1796-97'),
    'muiron_portrait': ('the file shows the Arcole bridge scene, not Muiron', 'Portrait of Jean-Baptiste Muiron (Versailles) or the death of Muiron at Arcole'),
    'cairo_entry_1798_painting': ('the file is a gold statuette of Napoleon on a horse', 'Bonaparte entering Cairo 1798: painting or print (Wikimedia, "Entrée de Bonaparte au Caire")'),
    'louisiana_purchase_treaty_1803': ('the file is a presentation box, not the treaty', 'Louisiana Purchase Treaty 1803, first page of the signed text (National Archives, on Wikimedia Commons)'),
    'duke_of_enghien_portrait': ('a 19th-century photograph, wrong period', 'Portrait of Louis Antoine Henri, duc d\'Enghien (painted portrait from Wikimedia Commons)'),
    'boulogne_camp_1805_print': ('the file is a medal', 'The camp at Boulogne 1803-05: painting or print, e.g. Napoleon distributing the Legion of Honour at Boulogne (Debret) or the invasion flotilla'),
    'ulm_surrender_painting_1805': ('the file is a medal', 'Reddition d\'Ulm: Charles Thévenin painting, Versailles, from Wikimedia Commons'),
    'ney_portrait': ('the file is a medal of someone', 'Portrait of Marshal Michel Ney (François Gérard 1805 or lithograph)'),
    'moscow_kremlin_1812_view': ('the file is a medal', 'The Moscow Kremlin around 1800-1812: painting or print (Fyodor Alekseyev, Benjamin Patersen)'),
    'birth_king_of_rome_celebration_print': ('the file is a medal', 'Birth of the King of Rome March 1811: print or painting (Menjaud "Naissance du roi de Rome", or fireworks in Paris)'),
    'invasion_of_russia_map_1812': ('the file does not open as an image', 'Napoleon\'s invasion of Russia 1812 map: take a PNG or JPEG (not SVG) from Wikimedia Commons, e.g. "Napoleon\'s Russian campaign map.jpg" or the West Point atlas map'),
    'berezina_map_1812': ('the file does not open as an image', 'Crossing of the Berezina map 1812: PNG or JPEG from Wikimedia Commons or the West Point atlas'),
    'belgium_1815_campaign_map': ('the file is a gravestone photo', 'Waterloo campaign map June 1815 (West Point atlas, Wikimedia)'),
    'desaix_portrait': ('a faint profile drawing; unsure it is Desaix', 'Portrait of General Louis Desaix (painting or lithograph, named in the file description)'),
    'death_of_desaix_marengo_painting': ('shows a general battle scene, not the death of Desaix', 'Death of Desaix at Marengo, painting or print (Jean-Baptiste Debret, or Théodore Géricault study)'),
    'invalides_dome_photo': ('the file is a statue of Louis IX, not the dome', 'Dôme des Invalides: exterior photo of the golden dome, Wikimedia Commons'),
    'saint_helena_jamestown_map': ('the file is a medal', 'Saint Helena: Jamestown harbour view 1815-21, or a map of the island showing Longwood'),
    'napoleon_france_flag_tricolor_still_life': ('the file is a Gillray caricature strip', 'LOW PRIORITY: a French imperial flag or standard of the Empire (museum photo or print)'),
    'martinique_old_print_fallback': None,
}

for r in d['requests']:
    f = FIX.get(r['name'])
    if f:
        r['status'] = 'open'
        r['note'] = f'REPLACE: {f[0]}. Find: {f[1]}. Keep the name "{r["name"]}"; delete the old file and its index entry when the new one is in.'
        r['search'] = [f[1]]
d['requests'] = d['requests']
P.write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding='utf8')
print(sum(1 for r in d['requests'] if r['status'] == 'open'), 'open')
