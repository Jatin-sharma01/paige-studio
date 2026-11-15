import json

notes = {
    "r004": "Sanctuary sermons were recorded on Trinity United church internal media and aired exclusively by ABC News; copyrighted broadcast material, no CC/PD photos exist.",
    "r005": "Obama's 'A More Perfect Union' speech at the National Constitution Center was covered only by wire photographers (Getty, AP, Reuters); no public domain or Creative Commons photos exist.",
    "r008": "McCain taking the microphone back from Gayle Quinnell in Lakeville, MN exists only on television network pool footage (CNN/MSNBC/Fox); copyrighted broadcast footage.",
    "r011": "Paulson's original 3-page TARP proposal memo scan is unhosted on public repositories; wire news scans only, text is in public record.",
    "r012": "NYSE trading floor big board showing the Dow down 777 points on September 29, 2008 was photographed exclusively by news wire services (AP, Reuters, Bloomberg, Getty); all under commercial copyright.",
    "r014": "Boehner slamming the stimulus bill on the House floor was captured exclusively by C-SPAN House chamber television cameras; copyrighted broadcast feed.",
    "r016": "Santelli's Chicago Mercantile Exchange floor rant was broadcast exclusively by CNBC; strictly copyrighted television footage owned by NBCUniversal.",
    "r022": "The late 2007/early 2008 Democratic primary debate stage with Edwards, Clinton, and Obama exists only as commercial television network debate broadcasts (CNN, ABC, MSNBC).",
    "r024": "Obama's late-night speech drafting on a laptop in a Philadelphia hotel room was a private drafting session with no photographers present.",
    "r025": "Jeremiah Wright's speech at the National Press Club on April 28, 2008 was covered exclusively by commercial news wires and C-SPAN; copyrighted media.",
    "r026": "Obama's April 29, 2008 press conference severing ties with Wright was covered only by accredited news wire photographers (AP, Reuters, Getty); copyrighted.",
    "r027": "The April 2008 San Francisco high-dollar fundraiser ('bitter clingers') was a closed-door event with press barred; only an audio recording by a citizen journalist exists.",
    "r030": "The April 16, 2008 Philadelphia debate between Obama and Clinton was an ABC News broadcast; copyrighted television network footage.",
    "r033": "Backstage and campaign plane photos of McCain strategists Steve Schmidt and Rick Davis were shot exclusively by news wire photographers (Stephen Crowley/NYT, AP, Getty); copyrighted.",
    "r038": "Sarah Palin's September 2008 interview with Katie Couric was a CBS News television broadcast; copyrighted network broadcast footage.",
    "r039": "The Palin-Biden Vice Presidential debate at Washington University was a Commission on Presidential Debates pool broadcast; copyrighted television feed.",
    "r040": "Paulson, Geithner, and Wall Street bank CEOs met behind closed doors at the Federal Reserve Bank of New York over Lehman weekend; press was barred and no photos exist.",
    "r041": "Paulson's phone call with UK Chancellor Alistair Darling was a private bilateral telephone call in his office; no photos exist.",
    "r042": "The Reserve Primary Fund breaking the buck on September 16, 2008 is recorded in proprietary SEC filings and Bloomberg financial reporting; no public domain graphic exists.",
    "r045": "Pence and Hensarling speaking to reporters against TARP outside the House chamber was covered exclusively by commercial news wires; copyrighted.",
    "r046": "The House electronic tally board showing TARP failing 205-228 on September 29, 2008 exists only on C-SPAN House floor television broadcast; copyrighted feed.",
    "r047": "The House electronic tally board showing TARP passing 263-171 on October 3, 2008 exists only on C-SPAN House floor television broadcast; copyrighted feed.",
    "r051": "John McCain's September 24, 2008 press conference suspending his campaign was covered exclusively by news wires (AP/Reuters/Getty); copyrighted.",
    "r052": "John McCain's September 2008 interview with Katie Couric in New York was a CBS Evening News broadcast; copyrighted network television footage.",
    "r055": "Rahm Emanuel's speech at the Wall Street Journal CEO Council on November 19, 2008 was a private Dow Jones / WSJ conference; copyrighted.",
    "r059": "The Caucus Room dinner on inauguration night, January 20, 2009, was a private, unpublicized dinner in a back room with no photographers present.",
    "r061": "Group promotional photos of the Young Guns (Cantor, Ryan, McCarthy) are copyrighted by Simon & Schuster and wire agencies; individual official portraits are used instead.",
    "r062": "Rush Limbaugh in his Palm Beach radio studio is proprietary photography owned by Premiere Networks / EIB Network; no CC/PD studio images available.",
    "r066": "John Boehner announcing the House Republican 'no' vote at Capitol microphones in January 2009 was covered exclusively by news wire services; copyrighted.",
    "r068": "Senate corridor hallway negotiations between moderate Republicans Specter, Collins, and Snowe in February 2009 were covered only by news wire photographers; copyrighted.",
    "r069": "Arlen Specter's April 2009 press conference announcing his party switch was covered by C-SPAN and wire news agencies; copyrighted.",
    "r070": "Authentic 2008 US Treasury economic stimulus checks mailed to individuals contain private PII; no sanitized scan is hosted on public domain repositories.",
    "r071": "IRS Publication 15-T and Notice 1036 withholding tables for Making Work Pay exist only within government PDF circulars; no standalone high-resolution document image on Commons.",
    "r074": "The Lake Jackson Ecopassage wildlife underpass construction near Tallahassee was a state/local highway project; no CC or public domain photo is available on Commons.",
    "r076": "The Chicago Mercantile Exchange trading floor is private property with strictly restricted photography; trading floor reactions were filmed only by CNBC and wire services.",
    "r078": "Henry Paulson kneeling to Nancy Pelosi was a private anecdote in a Capitol hallway; no photographers were present.",
    "r079": "Iowa 2008 state demographic racial breakdown graphic requires custom chart generation; no standalone public domain infographic on Commons.",
    "r081": "Internal operations of the US Capitol telephone switchboard during TARP were covered only by news wire photojournalists; copyrighted.",
    "r082": "The Senate chamber during the October 1, 2008 TARP vote was covered exclusively by the Senate television broadcast feed; copyrighted.",
    "r084": "The December 2008 Senate floor auto bailout filibuster was covered exclusively by the Senate television broadcast feed; copyrighted.",
    "r087": "Christina Romer's internal late-2008 economic transition memo on stimulus size was an internal planning document; no public domain high-resolution scan available.",
    "r088": "House Republicans holding up the Romer-Bernstein chart on the House floor was captured exclusively by C-SPAN House chamber television; copyrighted broadcast feed (the underlying Romer-Bernstein projection chart is downloaded as r072)."
}

req_path = 'paige_studio/projects/obama_bailout/assets/requests.json'
with open(req_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

updated = 0
for r in data['requests']:
    rid = r['id']
    if rid in notes and r.get('status') == 'pending':
        r['note'] = notes[rid]
        updated += 1

with open(req_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print(f"Updated {updated} requests with notes.")

