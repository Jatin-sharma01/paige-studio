from search_candidates import get_json
import urllib.parse

def info(title):
    params = {'action': 'query', 'format': 'json', 'titles': title, 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata'}
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    d = get_json(url)
    p = list(d['query']['pages'].values())[0]
    ii = p['imageinfo'][0]
    print(title)
    print("URL:", ii['url'])
    print("Desc:", ii.get('extmetadata', {}).get('ImageDescription', {}).get('value', ''))

info('File:Barack Obama Rally in Grant Park November 4, 2008 (3005069399).jpg')
info('File:Barack Obama Rally in Grant Park November 4, 2008 (3005904934).jpg')
info('File:Barack and the fam on stage (3004079329).jpg')
info('File:Barack Obama victory speech (3004120003).jpg')

