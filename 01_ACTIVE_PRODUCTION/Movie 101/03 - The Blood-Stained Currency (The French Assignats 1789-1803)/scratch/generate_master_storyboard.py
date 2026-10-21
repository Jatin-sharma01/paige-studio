import json
import os
import re

audio_dir = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\03 - The Blood-Stained Currency (The French Assignats 1789-1803)\audio"
json_path = os.path.join(audio_dir, "precise_word_transcriptions.json")

with open(json_path, "r", encoding="utf-8") as f:
    data = json.load(f)

tracks = [
    ("1.wav", "Cold Hook", "COLD HOOK (0:00 - 1:30)"),
    ("2.wav", "Act 1", "ACT 1: THE BANKRUPT REVOLUTION & THE LAND MIRAGE (1789 - 1790)"),
    ("act 2.wav", "Act 2", "ACT 2: THE PRINTING PRESS (1790 - 1792)"),
    ("3.wav", "Act 3", "ACT 3: THE GUILLOTINE ECONOMY & THE LAW OF THE MAXIMUM (1793 - 1794)"),
    ("4.wav", "Act 4", "ACT 4: THE PLACE VENDÔME BONFIRE & NAPOLEON'S GOLD (1794 - 1803)"),
    ("5.wav", "Closing", "CLOSING & RESOLUTION (20:00 - 22:00)")
]

raw_shots = []
running_offset = 0

for track_file, section_key, section_title in tracks:
    tdata = data[track_file]
    segs = tdata["segments"]
    
    i = 0
    while i < len(segs):
        cur = segs[i]
        start = cur["start"]
        end = cur["end"]
        text = cur["text"]
        
        # Merge very short (<2.2s)
        if (end - start) < 2.2 and (i + 1) < len(segs):
            nxt = segs[i+1]
            end = nxt["end"]
            text = text + " " + nxt["text"]
            i += 1
            
        raw_shots.append({
            "track": track_file,
            "section": section_key,
            "section_title": section_title,
            "local_start": start,
            "local_end": end,
            "tl_start": running_offset + start,
            "tl_end": running_offset + end,
            "duration": end - start,
            "text": text.strip()
        })
        i += 1
    running_offset += tdata["duration"]

def fmt_short(s):
    m = int(s // 60)
    sec = int(s % 60)
    return f"{m:02d}:{sec:02d}"

MS_PAINT_TEMPLATE = "A crude, MS Paint style drawing. {desc}. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene."

storyboard_shots = []

for idx, shot in enumerate(raw_shots, 1):
    num_str = f"Shot {idx:03d}"
    text = shot["text"]
    section = shot["section"]
    dur = shot["duration"]
    tl_s = shot["tl_start"]
    tl_e = shot["tl_end"]
    time_header = f"[{fmt_short(tl_s)} - {fmt_short(tl_e)}] ({dur:.2f}s)"
    t = text.lower()
    
    layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
    desc = ""
    query = ""
    
    # -------------------------------------------------------------
    # 1. COLD HOOK (Shots 1 to 14)
    # -------------------------------------------------------------
    if section == "Cold Hook":
        if idx == 1:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Establishing cinematic archival footage of a cold, foggy Paris winter street in 1793. A large crowd of working-class women marching with aprons, breath misting in the cold air, cobblestones slick with rain."
            query = "Destockd / Archive.org: 'french revolution crowd street protest winter 18th century'"
        elif idx == 2:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival clip pushing into a dark 18th-century storefront. An anxious male grocer peering through dusty glass panes as angry faces press against the door."
            query = "Destockd / Archive.org: '18th century shopkeeper behind counter crowd outside'"
        elif idx == 3:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A terrified stickman grocer clutching his wooden ledger behind a counter as three angry stickwomen in blue aprons push past him and begin grabbing flour sacks"
            desc = f"Satirical stickman vignette: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif idx == 4:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox-style paper cutout: Cutout hands in rough wool coat sleeves stuffing thick stacks of oversized paper banknotes into deep pockets, bills overflowing onto a textured parchment background."
            query = "Vox paper-collage: layered cutout coat, animated paper banknote insertion, floating currency particles."
        elif idx == 5:
            layer = "📜 **[DOCUMENT]**"
            desc = "High-resolution macro camera push-in on an authentic 1793 Assignat de 50 Livres. The red stamped seal of the Republic and ornate engraved typography glow under soft lighting."
            query = "BnF Archives / Wikimedia: 'Assignat 1793 République Française 50 livres high-res scan'"
        elif idx == 6:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox-style balance scale: On the left, a tiny cutout baguette. On the right, a massive, teetering cardboard tower of paper notes slamming down and tilting the balance completely off screen."
            query = "Vox paper-collage: mechanical paper scale animation, loaf of bread vs giant stack of paper bills."
        elif idx == 7:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Cutout pair of merchant hands holding a crisp paper assignat. The bill curls, edges turn brown and brittle, and disintegrates into animated gray paper ash blowing across the screen."
            query = "Vox paper-collage: burning/decaying paper bill particle animation, vintage woodcut hands."
        elif idx == 8:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Fast dramatic visual callback to Episode 02: Archival chaotic trading scene in Rue Quincampoix (1720), frantic hand gestures, men climbing on wooden barrels in a frenzy."
            query = "Episode 02 Callback / Destockd: '18th century street crowd financial panic exchange'"
        elif idx == 9:
            layer = "📜 **[DOCUMENT]**"
            desc = "Split document comparison: John Law's 1720 Banque Royale banknote on the left, next to a faded contemporary engraving of weeping families in front of locked bank gates."
            query = "British Museum / BnF: 'Banque Royale 1720 banknote scan with crisis engraving'"
        elif idx == 10:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "[noesis] as an 18th-century father in a tri-corner hat, crouching down and shaking a small stickman child by the shoulders, pointing sternly at a crumpled paper note on the ground"
            desc = f"Character comedic gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif idx == 11:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper collage: A dramatic date stamp '1789' slams onto dark parchment. Cutout portraits of revolutionary figures (Robespierre, Danton, Mirabeau) slide onto the screen like cards."
            query = "Vox paper-collage: 1789 title card, card-shuffle portrait entry, ink splatter and paper tear."
        elif idx == 12:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Cutout illustration of open financial history books. A giant red paper stamp marked 'JOHN LAW (1720)' gets crossed out with two thick black ink brushstrokes."
            query = "Vox paper-collage: historic ledger book, red wax stamp, dynamic ink cross-out animation."
        elif idx == 13:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Mechanical paper-cut printing press gears spinning smoothly. Fresh green paper sheets shoot out in a rhythmic stream, landing across an illustrated 18th-century map of French farmland."
            query = "Vox paper-collage: mechanical gear assembly, banknote conveyor, antique map background."
        elif idx == 14:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Chilling slow push-in on an authentic historical guillotine standing stark against a misty gray sky in the Place de la Révolution, crowds gathered in silence in the background."
            query = "Destockd / Wikimedia: 'historic guillotine silhouette Paris revolution overcast'"

    # -------------------------------------------------------------
    # 2. ACT 1: THE BANKRUPT REVOLUTION & THE LAND MIRAGE (Shots 15 to 61)
    # -------------------------------------------------------------
    elif section == "Act 1":
        if "bastille has fallen" in t or "summer of 1789" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival depiction of the Storming of the Bastille: dense black powder smoke rising, cannons firing, revolutionary mob with torches and pikes surrounding the stone fortress."
            query = "Musée Carnavalet: 'Storming of the Bastille July 1789 archival footage/painting'"
        elif "king louis xvi is still on his throne" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Formal royal portrait scan of King Louis XVI in white ermine robes and gold fleur-de-lis collar, slow Ken Burns zoom toward his anxious, uncertain eyes."
            query = "Versailles Museum: 'Portrait of Louis XVI in coronation robes Callet 1789'"
        elif "empty vault" in t or "clerks are staring" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman government clerk opening a colossal iron bank vault door, looking inside with sad dot eyes as a single tiny moth flutters out of the completely empty interior"
            desc = f"Satirical gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "expensive naval war" in t or "american revolution" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival footage: 18th-century tall ships firing broadside cannons into sea smoke during the American Revolutionary naval campaign."
            query = "Destockd: '18th century naval battle cannon broadside smoke'"
        elif "swallowed about half" in t or "four to five billion" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper-cut ledger: A tall vertical bar labeled 'Total Debt: 4.5 Billion Livres' towers over a tiny stack of coins labeled 'Annual Revenue'. A red saw blade paper cut slices the revenue bar in half."
            query = "Vox paper-collage: comparative debt meter, sliding ledger receipts, red deficit indicator."
        elif "estates-general met" in t or "needed tax money" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Archival scan of the official royal proclamation calling the Estates-General of 1789, ornate royal calligraphy and Versailles stamp."
            query = "Archives Nationales: 'Convocation des États Généraux 1789 document officiel'"
        elif "thirty million" in t or "eighty million" in t or "necker, appealed" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper collage: Jacques Necker holding an ornate paper loan charter. Two horizontal progress bars ('30M Loan' and '80M Loan') slowly crawl forward only 5% before freezing and flickering red."
            query = "Vox paper-collage: failed government loan meters, animated progress bars, red rejection stamp."
        elif "couldn't collect taxes" in t or "stopped paying them" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman tax collector in a fancy royal uniform holding a bowl, while three French peasant stickmen turn their backs and laugh, throwing empty pockets into the air"
            desc = f"Satirical vignette: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "ghost of john law" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A spooky transparent stickman ghost of John Law with a white bedsheet over his wig floating above the French National Assembly, holding a paper banknote and wiggling his fingers"
            desc = f"Satirical callback gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "talleyrand" in t and ("bishop" in t or "october 10th" in t):
            layer = "📜 **[DOCUMENT]**"
            desc = "Slow cinematic push-in on an authentic contemporary portrait of Charles-Maurice de Talleyrand in his violet episcopal robes, eyes cold and calculating."
            query = "Versailles / Wikimedia: 'Charles-Maurice de Talleyrand-Périgord portrait 1789'"
        elif "bishop, proposing to seize the wealth of his own institution" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman Bishop Talleyrand in a tall pointy bishop hat sneaking into a church and tiptoeing away carrying two golden candlesticks and a golden chalice under his robes"
            desc = f"Satirical gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "roughly a tenth" in t or "wheat fields, vineyards" in t or "two to three billion" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper map of France: Cutout cathedral spires, wheat sheaves, and vineyard clusters pop up across 10% of the territory, shaded in deep gold. A giant paper pair of scissors cuts them out."
            query = "Vox paper-collage: 3D pop-up map of France, church property territory highlights, paper scissors."
        elif "disposal of the nation" in t or "november 2nd" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Macro framing of the National Assembly Decree of November 2nd, 1789. Yellowed parchment with official wax seal, tracking across the exact words 'à la disposition de la Nation'."
            query = "Archives Nationales de France: 'Décret du 2 novembre 1789 biens du clergé scan'"
        elif "land can't pay an artillery" in t or "tuesday morning" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman French soldier in a blue coat demanding pay from a government clerk. The clerk offers him a clump of grass and dirt; the soldier frowns with arms crossed"
            desc = f"Satirical gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "caisse de l'extraordinaire" in t or "400 million" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper animation: A wooden filing cabinet labeled 'Caisse de l'Extraordinaire' slides open. Out flies a freshly minted Assignat bond with a '5% Interest' gold seal attached."
            query = "Vox paper-collage: sliding archives cabinet, bond unfolds, floating interest calculation tags."
        elif "first assignats were bonds" in t or "not currency" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "High-resolution archival scan of an early 1790 Assignat of 1,000 Livres. The formal French mortgage bond wording and promissory coupons displayed with delicate lighting."
            query = "BnF / British Museum: 'Assignat 1000 livres 1790 original bond high-res scan'"
        elif "mirabeau" in t and ("orator" in t or "mountain of a man" in t or "heavy debts" in t):
            layer = "📜 **[DOCUMENT]**"
            desc = "Dramatic historical painting of Honoré Gabriel Riqueti, Count of Mirabeau, leaning over the National Assembly tribune with fierce oratorical energy, crowds watching transfixed."
            query = "Musée Carnavalet: 'Mirabeau à la tribune Assemblée nationale 1790 painting'"
        elif "john law's notes" in t or "distant colonies" in t or "farm in normandy" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox split screen paper collage: Left side shows a paper sailing ship sinking into blue paper waves ('Mississippi 1720'). Right side shows a solid stone farmhouse anchored into green cardstock dirt ('Assignats 1790')."
            query = "Vox paper-collage: side-by-side comparison, sinking ship vs rooted farmhouse, floating labels."
        elif "du pont de nemours" in t or "hidden it inside higher prices" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper animation: Cutout silhouette of Du Pont de Nemours at a chalkboard. He writes 'Money x2 = Prices x2'. An Assembly bell paper-cut swings and dings, dismissing him into shadow."
            query = "Vox paper-collage: chalkboard equation, animated price multiplier, dismissal bell icon."
        elif "lost the argument" in t or "assembly wanted badly" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "Stickman deputies in the Assembly waving their powdered wigs in the air cheerily voting YES on paper money while Du Pont de Nemours facepalms in the corner"
            desc = f"Satirical vignette: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        else:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = f"Vox-style paper cut collage: {text[:65]}... Hand-cut vintage paper textures, parchment shadows, and dynamic typographic callouts."
            query = "Vox paper-collage: antique paper layers, subtle camera push, archival textures."

    # -------------------------------------------------------------
    # 3. ACT 2: THE PRINTING PRESS (Shots 62 to 105)
    # -------------------------------------------------------------
    elif section == "Act 2":
        if "april 1790" in t or "lowered the interest" in t or "circulate as payment" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper collage: A gold wax seal labeled '5% Interest' cracks in half and falls away from an assignat. The note slides out of a velvet strongbox and into an open market stall basket."
            query = "Vox paper-collage: cracking wax seal, sliding banknote, transition from vault to street."
        elif "necker" in t and ("alarm" in t or "resigned" in t or "switzerland" in t):
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A sad stickman Jacques Necker carrying a suitcase labeled 'TOLD YOU SO' walking across a little wooden border bridge towards mountains labeled Switzerland while politicians wave him goodbye"
            desc = f"Satirical gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "end of september 1790" in t or "stripped the interest" in t or "legal tender" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Macro push-in on the Decree of September 29th, 1790. Camera glides over bold printed French text declaring assignats 'cours forcé' (forced legal tender)."
            query = "Archives Nationales de France: 'Décret du 29 septembre 1790 cours forcé des assignats'"
        elif "tripled" in t or "1.2 billion" in t or "800 million" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper money counter: An antique paper rolling odometer spins wildly from 400M to 800M, then slams into 1.2 Billion Livres with red warning lights and fluttering paper strips."
            query = "Vox paper-collage: rolling mechanical counter, paper odometer, expanding bar graph."
        elif "may 1791" in t or "authorized 600 million more" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper animation: The 1.2 Billion meter shatters. A new bar shoots up to 1.8 Billion, overlaid with animated red rubber stamp 'BROKEN PROMISE'."
            query = "Vox paper-collage: shattered limit bar, animated rubber stamp, flying document scrap."
        elif "excuses multiplied" in t or "army contract" in t or "print run" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman politician cranking a giant printing press like crazy with sweat flying off his forehead, while paper bills shoot out of the rollers directly into soldiers' hands"
            desc = f"Satirical vignette: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "small notes, down to five livres" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Archival scan of an authentic small-denomination 5-Livre Assignat of 1791, showing the smaller hand-held format and woodcut vignettes."
            query = "BnF Archives: 'Assignat de 5 livres 1791 billetscan'"
        elif "mirabeau never saw it" in t or "died in april 1791" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Historical funeral print of Mirabeau being carried to the Panthéon in April 1791, surrounded by tens of thousands of mourning citizens holding black flags."
            query = "Musée Carnavalet: 'Funérailles de Mirabeau avril 1791 panthéon engraving'"
        elif "gresham's law" in t or "bad money drives out good" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper-cut typography: The words 'GRESHAM'S LAW' in bold antique Caslon type. Beneath it, a golden coin paper cutout leaps into a hiding drawer while paper bills multiply and flood the surface."
            query = "Vox paper-collage: kinetic typography, coin diving into wooden box, paper tide animation."
        elif "buried gold" in t or "barn floors" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A sneaky stickman French farmer digging a hole in his barn at night by moonlight, burying a clay jar full of shining yellow gold coins under a pitchfork"
            desc = f"Satirical vignette: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "church bells" in t or "melted down" in t or "small coins" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper collage: A brass church bell silhouette descends into an animated paper furnace. From the bottom of the furnace, dozens of crude small copper coins roll across the table."
            query = "Vox paper-collage: bell melting transformation, furnace smoke cutout, copper coin shower."
        elif "two sets of prices" in t or "discount against hard coin" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Archival scan of an authentic 1792 Parisian merchant price list. Two distinct printed columns: 'Prix en Argent' (Price in Silver) and 'Prix en Assignats' (Price in Paper, 40% higher)."
            query = "Carnavalet Museum: '1792 French merchant double-pricing ledger scan'"
        elif "varennes" in t or "king himself tried to flee" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival depiction of the Arrest of Louis XVI at Varennes in June 1791: The royal carriage surrounded by national guardsmen holding lanterns in the dark, citizens shouting."
            query = "Destockd / Wikimedia: 'Flight to Varennes Louis XVI arrest night painting/footage'"
        elif "war came" in t or "declared war on austria" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival clip: Revolutionary French volunteer regiments marching through streets with bayonets fixed, drums beating, tricolor banners waving in the wind."
            query = "Destockd: 'french revolutionary army marching war drums 1792'"
        elif "hungry" in t and "angry" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Cinematic archival tracking shot of impoverished Parisian crowds gathering in dawn mist, staring grimly toward government buildings."
            query = "Destockd: '18th century hungry crowd gathering mist Paris'"
        else:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = f"Vox-style paper cut collage: {text[:65]}... Hand-cut document fragments, paper sliders, and vintage monetary engravings."
            query = "Vox paper-collage: historical paper collage, kinetic textures, camera tracking."

    # -------------------------------------------------------------
    # 4. ACT 3: THE GUILLOTINE ECONOMY & THE LAW OF THE MAXIMUM (Shots 106 to 146)
    # -------------------------------------------------------------
    elif section == "Act 3":
        if "january 21st, 1793" in t or "scaffold in the center of paris" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival cinematic painting of the Execution of Louis XVI on January 21, 1793. Drumrolls, thousands of soldiers surrounding the tall scaffold, the blade at the top of the frame."
            query = "Musée Carnavalet: 'Execution of Louis XVI 21 January 1793 painting archival scan'"
        elif "blade dropped" in t or "severed head up to the crowd" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival depiction: The executioner Samson holding up the severed head of Louis XVI to the cheering crowd of thousands in the Place de la Révolution."
            query = "Bibliothèque nationale de France: 'Louis XVI guillotine executioner holding head engraving'"
        elif "war with britain and holland" in t or "armies pressed on its borders" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper map of Europe: France in blue cardstock surrounded by red paper arrows surging inward from Britain, Spain, Austria, and Holland. Red cannon smoke cutouts pop up along borders."
            query = "Vox paper-collage: tactical war map, animated encroaching arrows, border flash alerts."
        elif "five weeks after the king died the women of paris" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival reenactment/painting: Fast dynamic montage of the February 1793 Parisian grocers' riots, sacks of sugar being hoisted out of storefronts."
            query = "Destockd / Carnavalet: 'émeutes des épiciers paris 1793 crowd looting'"
        elif "sixty percent" in t or "five billion livres" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper gauge: A circular pressure gauge labeled 'Assignat Purchasing Power'. The needle violently swings from 100% down to 40% with warning sparks and paper fracture lines."
            query = "Vox paper-collage: analog pressure gauge, needle drop animation, paper stress cracks."
        elif "blame people" in t or "committee of public safety" in t or "monopolists" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "Stickman Robespierre wearing green glasses standing on a wooden podium, pointing an angry stick finger at three stickman bakers, with angry speech bubbles full of squiggly lines"
            desc = f"Satirical character gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "make high prices a crime" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox bold typography animation: The words 'HIGH PRICES = TREASON' stamp down in jagged black ink letters across a crumbling price ledger."
            query = "Vox paper-collage: bold kinetic typography, red revolutionary stamp, paper screen shake."
        elif "law of the general maximum" in t or "september 29th, 1793" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Archival scan of the original printed broadsheet 'Loi du Maximum Général, 29 Septembre 1793'. Close-up of the official 39 commodity price caps."
            query = "Archives Nationales de France: 'Loi du Maximum général affiche officielle 1793 scan'"
        elif "law ignored arithmetic" in t or "selling at a loss" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper-cut math breakdown: A baker's cost breakdown: Flour card (10 Livres) + Firewood card (5 Livres) = 15 Livres. Legal ceiling paper stamp slams down: 'CAP: 8 LIVRES'. Big red negative indicator '-7 Livres'."
            query = "Vox paper-collage: financial math breakdown, sliding cost cards, red deficit stamp."
        elif "answered that resistance with the blade" in t or "law of suspects" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival depiction: The Revolutionary Tribunal chamber. Judges in plumed black hats pointing accusatory fingers as armed guards drag away a defendant."
            query = "Musée Carnavalet: 'Tribunal révolutionnaire 1793 archival print'"
        elif "trading gold or silver" in t or "six years in irons" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman merchant looking terrified in iron chains around his ankles, while a revolutionary stickman in a red Phrygian cap reads a decree labeled DEATH with a tiny skull"
            desc = f"Satirical vignette: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "neighbors informed on shopkeepers" in t or "grudges" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A sneaky stickman neighbor peeking through a wooden window with binoculars, scribbling in a notebook labeled SINS to denounce the stickman shopkeeper next door"
            desc = f"Satirical gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "forged notes made things worse" in t or "counterfeit" in t or "britain" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper collage: Two assignats sliding side-by-side with magnifying glasses. Left is authentic French; right is British forgery from Hertfordshire paper mills with glowing watermarks."
            query = "Vox paper-collage: dual banknote comparison, animated magnifying glass, UV watermark highlight."
        elif "farmers stopped bringing grain" in t or "butchers closed" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper-cut street: A row of Parisian market stalls. Wooden shutters slam shut one by one with heavy thuds. Signs marked 'FERMÉ' (CLOSED) swing on paper hinges."
            query = "Vox paper-collage: market stall silhouettes, slamming paper shutters, dust particles."
        elif "bread was low, and the bread was gone" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman baker standing behind an empty bakery window with his hands up, holding an empty bread tray with a tiny price tag of 1 sou and a sad frown"
            desc = f"Satirical gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "illicit black market" in t or "behind shuttered windows" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival candlelit interior: Two men in 18th-century attire secretly weighing silver coins on a hand-scale in exchange for a burlap bag of grain behind drawn velvet curtains."
            query = "Destockd: '18th century clandestine exchange candlelight coins grain'"
        elif "rooms full of newly printed cash" in t or "paris went hungry" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman Paris citizen sitting at an empty dining table holding an empty fork, looking at a towering mountain of printed banknotes covering his plate with a sad face"
            desc = f"Satirical vignette: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        else:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = f"Vox-style paper cut motion design: {text[:65]}... Stark shadows, guillotine motifs, and bold revolutionary broadsheet clippings."
            query = "Vox paper-collage: dark atmospheric paper layers, parchment textures, high contrast."

    # -------------------------------------------------------------
    # 5. ACT 4: THE PLACE VENDÔME BONFIRE & NAPOLEON'S GOLD (Shots 147 to 201)
    # -------------------------------------------------------------
    elif section == "Act 4":
        if "9th of thermidor" in t or "turned on robespierre" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival painting: The Fall of Robespierre in the National Convention on 9 Thermidor. Deputies standing on benches waving papers, shouting, chaos at the president's desk."
            query = "Musée Carnavalet: 'Chute de Robespierre 9 thermidor an II painting'"
        elif "guillotine he'd used" in t or "carried in a cart" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival engraving: Robespierre with a bandage around his shattered jaw being loaded onto the execution cart amidst a jeering crowd on July 28, 1794."
            query = "Bibliothèque nationale de France: 'Robespierre blessé conduit à l'échafaud gravure'"
        elif "repealed the law of the general maximum" in t or "december 1794" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Decree of the National Convention of 4 Nivôse An III (December 1794) abolishing the General Maximum. Camera sweeps across the text repealing price controls."
            query = "Archives Nationales de France: 'Abolition de la loi du Maximum 1794 décret original'"
        elif "went vertical" in t or "hyperinflation" in t or "forty-five billion" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper-cut hyperinflation chart: A jagged red paper line crawls across 1791, 1792, 1793, then turns 90 degrees straight up toward the ceiling, bursting through the top frame into '45 BILLION LIVRES'."
            query = "Vox paper-collage: vertical hyperinflation rocket chart, paper explosion, floating currency debris."
        elif "wages the moment they were paid" in t or "less than half of one percent" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox paper clock animation: A clock face spinning rapidly from 8:00 AM to 12:00 PM. A basket of bread next to it shrinks by half with every tick of the hands."
            query = "Vox paper-collage: spinning mechanical clock, shrinking loaf of bread, purchasing power gauge."
        elif "wheelbarrow" in t or "ordinary purchases needed piles" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman customer pushing a giant wheelbarrow overflowing with paper money towards a stickman baker. The baker shakes his head and holds up one tiny silver coin"
            desc = f"Signature satirical gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "buyers of church land" in t or "speculators" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A fat stickman speculator in a monocle handing a tiny envelope of paper cash to a clerk and receiving a giant deed to an entire cathedral with three stickman cows on the lawn"
            desc = f"Satirical gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "place vendôme" in t or "funeral for its own currency" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival establishing view: Place Vendôme in Paris, February 1796. Heavy wooden carts unloading large copper printing plates and wooden presses onto the cobblestones."
            query = "Musée Carnavalet: 'Place Vendôme Paris 18th century historical engraving/footage'"
        elif "smashed the machinery" in t or "bonfire" in t or "burned" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Dramatic archival depiction of the February 19, 1796 bonfire: Workers swinging heavy iron sledgehammers onto engraving plates, flames roaring into the dusk sky, paper ash swirling."
            query = "Bibliothèque nationale de France: 'Brûlement des assignats Place Vendôme 1796 gravure'"
        elif "sat in drawers, worth almost nothing" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman peasant opening a wooden kitchen drawer entirely stuffed with 10,000-livre paper notes, using one to light a small clay smoking pipe"
            desc = f"Satirical vignette: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "mandat territorial" in t or "cancelled it" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Archival scan of an authentic 1796 Mandat Territorial banknote, stamped 'Nul' (Void) with black cancellation lines."
            query = "BnF Archives: 'Mandat Territorial 1796 billet annulé scan'"
        elif "napoleon bonaparte" in t and ("whiff of grapeshot" in t or "cannon" in t or "1795" in t):
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Archival depiction: Young Napoleon Bonaparte directing artillery fire in the streets of Paris during the royalist uprising of 13 Vendémiaire (October 1795)."
            query = "Versailles / Wikimedia: '13 Vendémiaire Bonaparte artillerie Paris painting'"
        elif "18 brumaire" in t or "first consul" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Painting of Napoleon Bonaparte as First Consul of the Republic by Ingres, hand inside his red velvet coat, looking commanding and resolute."
            query = "Musée d'Art Moderne Liège / Wikimedia: 'Bonaparte Premier Consul Ingres painting'"
        elif "distrusted irredeemable paper" in t or "weigh in your hand" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "A stickman Napoleon in a bicorne hat with arms folded, angrily kicking an ornate printing press into the ocean while holding a heavy sack of gold coins"
            desc = f"Satirical character gag: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "banque de france" in t or "january 18th, 1800" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Macro scan of the original founding statutes of the Banque de France, dated 28 Nivôse An VIII (January 18, 1800), signed with Napoleon's bold ink signature."
            query = "Banque de France Archives: 'Statuts constitutifs de la Banque de France 1800 document original'"
        elif "gaudin" in t or "tax system" in t or "rebuilding" in t:
            layer = "📜 **[DOCUMENT]**"
            desc = "Portrait of Martin-Michel-Charles Gaudin, Minister of Finance, alongside an authentic 1801 balanced budget ledger of the Consulate."
            query = "Versailles / Wikimedia: 'Martin-Michel-Charles Gaudin duc de Gaète portrait'"
        elif "franc germinal" in t or "march 28th, 1803" in t or "five grams of silver" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox 3D coin inspection: A photorealistic paper-cutout model of the Franc Germinal coin rotating on screen. Callout arrows highlight '5 Grams Pure Silver (9/10)' and '290.32 mg Gold', ratio fixed at 15.5:1."
            query = "Vox paper-collage: rotating coin 3D model, metallic shine effect, floating purity breakdown."
        elif "one hundred and eleven years" in t or "1914" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox timeline animation: A bold gold ruler representing the Franc Germinal stretches unbroken from 1803 to 1914. Below it, paper-cut icons of Napoleon, the 1848 Revolution, and the Franco-Prussian War pass beneath."
            query = "Vox paper-collage: century-long timeline ruler, passing historic event tags, stable gold line."
        else:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = f"Vox-style paper cut motion design: {text[:65]}... Napoleonic imperial paper textures, gold coin cutouts, smooth camera pan."
            query = "Vox paper-collage: Napoleonic paper aesthetic, gold coin animations, ease-in camera motion."

    # -------------------------------------------------------------
    # 6. CLOSING & RESOLUTION (Shots 202 to 211)
    # -------------------------------------------------------------
    elif section == "Closing":
        if "twice in seventy-five years" in t or "john law" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Vox split-screen paper collage: Left side shows John Law's 1720 Mississippi banknote crumbling; right side shows the 1790 Revolutionary Assignat bursting into ash. In the center, a large red mathematical equals sign."
            query = "Vox paper-collage: dual split-screen banknote decay, giant equals sign, vintage paper backdrop."
        elif "collateral changed" in t or "ending was identical" in t:
            layer = "🎨 **[NOESIS_MS_PAINT]**"
            ms_desc = "Two stickmen standing side-by-side: one from 1720 in a powdered wig, one from 1793 in a red revolutionary cap, both holding empty turned-out pockets and staring blankly forward"
            desc = f"Channel signature callback: {ms_desc}."
            query = MS_PAINT_TEMPLATE.format(desc=ms_desc)
        elif "channel exists" in t or "subscribe" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "The channel's signature Noesis paper-cut character standing beside an intricate animated clockwork safe and central bank vault door. Smooth subscribe banner slides onto the lower third."
            query = "Vox paper-collage: channel brand animation, rotating vault wheel, subscribe button slide."
        elif "calendar" in t or "guillotine in the public square" in t:
            layer = "🎞️ **[ARCHIVAL]**"
            desc = "Ominous archival dusk shot of Paris: The silhouettes of city spires and the sharp vertical frame of the guillotine glowing against orange embers."
            query = "Destockd: 'paris silhouette guillotine dusk orange glow dramatic'"
        elif "execute arithmetic" in t:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = "Closing knockout typography: The words 'GOVERNMENTS CAN EXECUTE SHOPKEEPERS.' in small cardstock type, followed by the massive bold wooden block letters: 'BUT THEY CANNOT EXECUTE ARITHMETIC.' The screen cuts sharply to black on the final syllable."
            query = "Vox paper-collage: closing typography punchline, letterpress wooden blocks, hard cut to black."
        else:
            layer = "📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]**"
            desc = f"Vox-style paper cut collage: {text[:65]}... Layered financial ledgers, currency particles."
            query = "Vox paper-collage: outro branding, ledger layers, smooth fade."
            
    storyboard_shots.append({
        "num": num_str,
        "text": text,
        "time": time_header,
        "layer": layer,
        "desc": desc,
        "query": query
    })

layer_counts = {}
for s in storyboard_shots:
    clean_l = s["layer"].split("**")[1] if "**" in s["layer"] else s["layer"]
    layer_counts[clean_l] = layer_counts.get(clean_l, 0) + 1

print("Updated Layer distribution:")
for k, v in layer_counts.items():
    pct = (v / len(storyboard_shots)) * 100
    print(f"  {k}: {v} shots ({pct:.1f}%)")

sb_lines = []
sb_lines.append("# Episode 03: The Blood-Stained Currency (The French Assignats & Napoleon, 1789–1803)")
sb_lines.append("## Production Storyboard & Mixed-Media Shot List — FINAL PRODUCTION MASTER\n")
sb_lines.append("> **Production Standard:** Mixed-Media Archival Standard (Documentary Master Pipeline)")
sb_lines.append("> **Target Format:** 1080p @ 24.000 fps (DaVinci Resolve Multi-Track)")
sb_lines.append(f"> **Master Audio Runtime:** 19:30 (1,170.77s | {len(storyboard_shots)} Shots | 3,110 Spoken Words)")
sb_dist = ", ".join([f"{v} {k} ({v/len(storyboard_shots)*100:.1f}%)" for k, v in layer_counts.items()])
sb_lines.append(f"> **Visual Layer Distribution:** {sb_dist}\n")
sb_lines.append("---\n")
sb_lines.append("### Visual Layer Legend")
sb_lines.append("* 📊 **[MOTION_GRAPHIC / VOX_PAPER_COLLAGE]** — Dominant Style: Programmatic Vox-style paper-cut collage animations (parchment layers, animated bar meters, sliding stamps, and price tickers).")
sb_lines.append("* 🎞️ **[ARCHIVAL]** — High-drama historical footage and cinematic paintings (riots, Bastille, guillotine, Napoleon's battles, Place Vendôme bonfire).")
sb_lines.append("* 📜 **[DOCUMENT]** — Authentic primary source scans (National Assembly decrees, assignats, Law of Maximum broadsheets, Banque de France statutes).")
sb_lines.append("* 🎨 **[NOESIS_MS_PAINT]** — Signature MS Paint character & comedic stickman vignettes (generated via Google Flow bulk prompts).\n")
sb_lines.append("---\n")

current_section = ""
for s in storyboard_shots:
    orig = raw_shots[int(s["num"].split()[1]) - 1]
    sec_title = orig["section_title"]
    if sec_title != current_section:
        current_section = sec_title
        sb_lines.append(f"## {current_section}\n")
        
    sb_lines.append(f"### {s['num']}")
    sb_lines.append(f"* **Narration:** {s['text']}")
    sb_lines.append(f"* **Timecode:** `{s['time']}`")
    sb_lines.append(f"* **Visual Layer:** {s['layer']}")
    sb_lines.append(f"* **Scene Description & Motion Plan:** {s['desc']}")
    if "MS_PAINT" in s["layer"]:
        sb_lines.append(f"* **Prompt:** {s['query']}")
    elif "MOTION_GRAPHIC" in s["layer"]:
        sb_lines.append(f"* **Motion Graphics Plan:** {s['query']}")
    else:
        sb_lines.append(f"* **Asset Query:** {s['query']}")
    sb_lines.append("\n---\n")

out_sb = r"e:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\03 - The Blood-Stained Currency (The French Assignats 1789-1803)\storyboard.md"
with open(out_sb, "w", encoding="utf-8") as f:
    f.write("\n".join(sb_lines))

print(f"Successfully generated master storyboard: {out_sb}")
