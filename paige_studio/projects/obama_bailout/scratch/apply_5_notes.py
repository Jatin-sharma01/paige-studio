import json

path = 'paige_studio/projects/obama_bailout/assets/requests.json'
with open(path, 'r', encoding='utf-8') as f:
    data = json.load(f)

notes_update = {
    "r012": "Searched Wikimedia Commons, Library of Congress (Highsmith collection), and SEC archives. The NYSE trading floor is private property and 2008 crash coverage was shot exclusively by wire services (AP, Reuters, Bloomberg, Getty). Carol M. Highsmith's LOC documentation of the NYSE interior dates from 2011 (LCCN 2011631580), and neither NYSE Euronext nor the SEC released open CC/PD floor photography from the September-October 2008 crash. Left open per AGENT.md for production team card/template treatment.",
    "r025": "Searched Wikimedia Commons, Library of Congress, and National Archives. Trinity United Church of Christ is a private institution; official church portraits are under church/photographer copyright with no Creative Commons or public domain release. Commons only holds Wright's 1966 US Marine Corps photo and an unrelated 1998 White House prayer breakfast photo. Left open per AGENT.md for production team card/template treatment.",
    "r051": "Searched Wikimedia Commons, Library of Congress, and C-SPAN archives. McCain's September 24, 2008 press conference suspending his campaign was covered by commercial network pool cameras and wire services. Per AGENT.md, C-SPAN's original press conference coverage is copyrighted by NCSC (all rights reserved; only federal floor proceedings are PD). No Creative Commons campaign-released stills exist on Flickr or Commons. Left open per AGENT.md for production team card/template treatment.",
    "r074": "Searched Florida DOT, Federal Highway Administration (FHWA), and Wikimedia Commons. The Lake Jackson Ecopassage on US 27 was documented and photographed by the Lake Jackson Ecopassage Alliance (lakejacksonturtles.org), which retains full copyright ('© Lake Jackson Ecopassage Alliance'). Florida DOT does not release project photos under an open Creative Commons or public domain license, and FHWA has no public domain gallery photos of this specific stimulus underpass. Left open per AGENT.md for production team card/template treatment.",
    "r086": "Searched Wikimedia Commons and Library of Congress. The iconic photograph of Jesse Jackson weeping in Grant Park was taken by Damon Winter for The New York Times (2009 Pulitzer Prize winner, copyrighted by NYT/Winter); Oprah Winfrey weeping was captured by commercial wire agencies (Reuters, AP). Open crowd uploads from Grant Park on Commons and Flickr CC show general stage/crowd views but no verified CC stills of Jackson or Winfrey weeping. Left open per AGENT.md for production team card/template treatment."
}

updated = 0
for r in data['requests']:
    if r['id'] in notes_update:
        r['note'] = notes_update[r['id']]
        # ensure status remains open
        r['status'] = 'open'
        updated += 1

print(f"Updated {updated} requests in requests.json")

with open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

