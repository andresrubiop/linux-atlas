"""First-party release histories that require project-specific parsing."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from urllib.parse import urljoin
import json
import re

def enrich(put, index, soup, get):
    # Versions, dates, and codenames are facts. Release descriptions stay at source.
    kali = 'https://www.kali.org/releases/'
    index('kali',kali)
    for li in soup(kali).select('li'):
        text=li.get_text(' ',strip=True)
        m=re.match(r'Kali (\d{1,4}\.\d+(?:\.\d+)?[a-z]?) - (\d+)(?:st|nd|rd|th) ([A-Za-z]+), (\d{4}) -',text)
        if m:
            v,d,month,y=m.groups()
            try:
                day=datetime.strptime(f'{y} {month} {d}','%Y %B %d').date().isoformat()
            except ValueError:
                continue
            types=('desktop','other') if re.search(r'\b(?:Xfce|GNOME|KDE)\b',text) else ('other',)
            anchor=li.select_one('a[href]')
            url=urljoin(kali,anchor['href']) if anchor else kali
            put('kali',v,url,day=day,types=types,kind='snapshot')

    nix='https://nixos.org/manual/nixos/stable/release-notes.html'
    index('nix',nix)
    for a in soup(nix).select('a[href*="#sec-release-"]'):
        m = re.match(r'Release (\d+\.\d+) \([“"](.+?)[”"], (\d{4})\.(\d{2})/(\d{2})\)',a.get_text(' ',strip=True))
        if m:
            v,code,y,month,d=m.groups()
            put('nix',v,urljoin(nix,a['href']),day=f'{y}-{month}-{d}',codename=code)

    android='https://source.android.com/docs/setup/reference/build-numbers'
    index('android',android)
    for tr in soup(android).select('tr'):
        cells=[td.get_text(' ',strip=True) for td in tr.select('td')]
        if len(cells)<3 or not re.fullmatch(r'\d+(?:\.\d+){0,2}',cells[1]) or 'API level' not in cells[2]:
            continue
        code,v=cells[:2]
        extra=re.search(r'QPR\s*(\d+)',code)
        if extra:
            v+=f' QPR{extra[1]}'
        if code=='Android12L':
            v='12L'
        if 'Android' in code:
            code=None
        year=int(cells[4][:2])+2000 if len(cells)>4 and re.fullmatch(r'\d{2}Q[1-4]',cells[4]) else None
        put('android',v,android,year=year,codename=code,types=('other',))


    qubes='https://doc.qubes-os.org/en/latest/user/downloading-installing-upgrading/supported-releases.html'
    index('a446',qubes)
    for row in soup(qubes).select('tr'):
        cells=[td.get_text(' ',strip=True) for td in row.select('td')]
        if len(cells)==4 and re.fullmatch(r'Release \d+(?:\.\d+)?',cells[0]):
            put('a446',cells[0].split()[1],qubes,day=cells[1],types=('desktop',),kind='series')

    garuda='https://wiki.garudalinux.org/en/changelogs/'
    index('garuda',garuda)
    for a in soup(garuda).select('a[href^="#"]'):
        if m:=re.fullmatch(r'(\d{6})(?: (.*?))? \(.*?\)',a.get_text(' ',strip=True)):
            digits,code=m.groups()
            day=f'20{digits[:2]}-{digits[2:4]}-{digits[4:6]}'
            put('garuda',digits,urljoin(garuda,a['href']),day=day,codename=code,types=('desktop',),kind='snapshot')

    opensuse='https://ftp.gwdg.de/pub/opensuse/discontinued/distribution/'
    index('opensuse',opensuse)
    for a in soup(opensuse).select('a[href]'):
        if m:=re.fullmatch(r'(1[0-3]\.\d+)/',a['href']):
            put('opensuse',m[1],urljoin(opensuse,a['href']))

    forum='https://forum.manjaro.org'
    base=forum+'/c/announcements/releases/19'
    index('manjaro',base)
    for page in range(4):
        try:
            topics=json.loads(get(base+'.json?page='+str(page)))['topic_list']['topics']
        except (ValueError,KeyError):
            break
        for topic in topics:
            m=re.fullmatch(r'Manjaro (\d+\.\d+(?:\.\d+)?)(?: (.*?))? (?:- )?released[!\.]?',topic['title'],re.I)
            if not m or re.search(r'alpha|beta|preview|testing|candidate',topic['title'],re.I):
                continue
            put('manjaro',m[1],f"{forum}/t/{topic['slug']}/{topic['id']}",
                day=topic['created_at'][:10],codename=(m[2] or '').strip(' -'),types=('desktop',),kind='snapshot')

    zorin='https://blog.zorin.com/'
    elementary='https://blog.elementary.io/'
    paths=[('zorin',zorin),('elementary',elementary)]
    paths += [('zorin',zorin+f'post/page/{n}/') for n in range(2,13)]
    paths += [('elementary',elementary+f'archive/{n}/') for n in range(2,14)]
    index('zorin',zorin)
    index('elementary',elementary)
    with ThreadPoolExecutor(max_workers=5) as pool:
        for (project,url),document in zip(paths,pool.map(soup,[page for _,page in paths])):
            for a in document.select('a[href]'):
                href=urljoin(url,a['href'])
                if project=='zorin':
                    m=re.fullmatch(r'https://blog.zorin.com/(\d{4})/(\d{2})/(\d{2})/zorin-os-(\d+(?:\.\d+)*?)-(?:is-released|has-landed|is-here|has-arrived|is-now-available)[^/]*/',href)
                    if m:
                        y,mo,day,v=m.groups()
                        put(project,v,href,day=f'{y}-{mo}-{day}',types=('desktop',))
                else:
                    m=re.fullmatch(r'https://blog.elementary.io/(?:elementary-)?os-(\d+(?:-\d+)*)-(?:available-now|released)/',href)
                    if m:
                        put(project,m[1].replace('-','.'),href,types=('desktop',))
