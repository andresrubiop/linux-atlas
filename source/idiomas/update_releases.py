"""Take an offline snapshot of public release indexes for the release browser."""
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from email.utils import parsedate_to_datetime
from hashlib import sha256
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import argparse
import json
import re
import sys

from bs4 import BeautifulSoup
import requests

from release_sources import enrich
from release_facts import release_facts

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--cache', type=Path, help='Reuse fetched documents from this directory')
args = parser.parse_args()
if args.cache:
    args.cache.mkdir(parents=True, exist_ok=True)

rows = defaultdict(dict)
indexes = defaultdict(dict)
TODAY = date.today().isoformat()
VERSION = r'\d+(?:\.\d+){0,3}'
app_args = {'timeout':15, 'headers':{'User-Agent':'LinuxAtlas/1.0 (https://github.com/andresrubiop/linux-atlas)'}}
messages = []

def get(url):
    cache = args.cache / sha256(url.encode()).hexdigest() if args.cache else None
    if cache and cache.is_file():
        return cache.read_text()
    try:
        reply = requests.get(url, **app_args)
        reply.raise_for_status()
    except requests.RequestException as error:
        messages.append(f'{url} · {error}')
        return ''
    if cache:
        cache.write_text(reply.text)
    return reply.text

def soup(url):
    return BeautifulSoup(get(url), 'html.parser')

def links(url):
    return [(a.get('href'), a.get_text(' ', strip=True)) for a in soup(url).select('a[href]')]

def index(system, url, kind='official'):
    indexes[system][url] = kind

def put(system, label, source, *, key=None, year=None, day=None, types=(), kind='release', codename=None, update=True):
    label = label.strip()
    key = key or label
    if day and (not re.fullmatch(r'\d{4}-\d{2}-\d{2}',day) or day > TODAY):
        return
    current = rows[system].setdefault(key, {})
    if not current or update:
        current.update(label=label, url=source)
        current['kind'] = kind
    if types:
        current['types'] = sorted(set(types) | set(current.get('types',[])))
    if day:
        current['date'] = day
    if year:
        current['year'] = int(year)
    if codename:
        current['codename'] = ' '.join(codename.split())

def find_dirs(url, regex):
    return sorted(set(m[1] for ref,_ in links(url) if (m:=re.fullmatch(regex,ref))))

ubuntu_old = 'https://old-releases.ubuntu.com/releases/'
ubuntu_now = 'https://releases.ubuntu.com/'
ubuntu_meta = 'https://changelogs.ubuntu.com/meta-release'
for key,u in [('ubuntu',ubuntu_meta),('ubuntu',ubuntu_old),('ubuntu',ubuntu_now)]:
    index(key,u)
for block in get(ubuntu_meta).split('\n\n'):
    fields = dict(line.split(': ',1) for line in block.splitlines() if ': ' in line)
    if not {'Version','Date','Dist','Name'} <= fields.keys():
        continue
    version = re.match(VERSION,fields['Version'])
    if not version:
        continue
    # meta-release keeps the original release date even when Version names a point update.
    v = '.'.join(version[0].removeprefix('0').split('.')[:2])
    try:
        day = parsedate_to_datetime(fields['Date']).date().isoformat()
    except ValueError:
        continue
    put('ubuntu',v,ubuntu_meta,day=day,codename=fields['Name'])

ubuntu_dirs = {}
for base_url in (ubuntu_old,ubuntu_now):
    for v in find_dirs(base_url,r'(\d{1,2}\.\d{2}(?:\.\d+){0,2})/'):
        ubuntu_dirs[v] = base_url+v+'/'

def ubuntu_media(item):
    v, url = item
    if urlsplit(url).path.endswith('.0/'):
        v = v[:-2]
    found = defaultdict(set)
    for href,_ in links(url):
        m = re.fullmatch(r'ubuntu-(\d{1,2}\.\d{2}(?:\.\d+){0,2})-(.+?)\.(?:iso|img)',href)
        if not m:
            continue
        build, edition = m.groups()
        if build != v and build != v+'.0':
            continue
        if re.search(r'(?:^|-)(?:desktop|livecd|install-i386|alternate)(?:-|$)', edition):
            found[v].add('desktop')
        if re.search(r'(?:^|-)(?:server)(?:-|$)', edition):
            found[v].add('server')
        if 'netbook' in edition or 'core' in edition:
            found[v].add('other')
    return v,url,found[v]

with ThreadPoolExecutor(max_workers=8) as workers:
    for v,url,types in workers.map(ubuntu_media,ubuntu_dirs.items()):
        put('ubuntu',v,url,year=2000+int(v.split('.')[0]) if v.count('.')==1 else None,
            types=types,update=bool(types))

# Classic Ubuntu flavours have dedicated archival directories. Current releases are
# inspected separately because cdimage sometimes serves a shared directory listing.
flavors = {'kubuntu':'kubuntu','xubuntu':'xubuntu','lubuntu':'lubuntu',
           'a267':'ubuntu-mate','a165':'edubuntu'}
def flavor_media(item):
    system,slug = item
    archived = ubuntu_old+slug+'/'
    maintained = f'https://cdimage.ubuntu.com/{slug}/releases/'
    release_dirs = find_dirs(archived,r'(\d{1,2}\.\d{2}(?:\.\d+)*)/')
    return system, slug, archived, maintained, release_dirs

with ThreadPoolExecutor(max_workers=5) as workers:
    for system,slug,archived,maintained,release_dirs in workers.map(flavor_media,flavors.items()):
        if release_dirs:
            index(system,archived)
        for v in release_dirs:
            normalized = v[:-2] if v.count('.') == 2 and v.endswith('.0') else v
            put(system,normalized,archived+v+'/',year=2000+int(v.split('.')[0]) if v.count('.')==1 else None,
                types=('other',) if slug=='edubuntu' else ('desktop',))

def flavor_iso(item):
    system,slug,v = item
    url = f'https://cdimage.ubuntu.com/{slug}/releases/{v}/release/'
    return system, slug, url, find_dirs(url,rf'{slug}-(\d{{1,2}}\.\d{{2}}(?:\.\d+)*)-desktop-.+\.iso')

targets = [(system,slug,v) for system,slug in flavors.items() for v in
           ('24.04','24.04.5','26.04','26.04.1','26.10')]
with ThreadPoolExecutor(max_workers=6) as workers:
    for system,slug,url,items in workers.map(flavor_iso,targets):
        for v in items:
            index(system,f'https://cdimage.ubuntu.com/{slug}/releases/')
            put(system,v,url,year=2000+int(v.split('.')[0]) if v.count('.')==1 else None,
                types=('other',) if slug=='edubuntu' else ('desktop',))

# Disk-image formats use different numbering than the release notes.
deb = 'https://cdimage.debian.org/mirror/cdimage/archive/'
history = 'https://www.debian.org/doc/manuals/project-history/releases.en.html'
index('debian',deb)
index('debian',history)
deb_old = [('1.1','Buzz',1996),('1.2','Rex',1996),('1.3','Bo',1997),
           ('2.0','Hamm',1998),('2.1','Slink',1999),('2.2','Potato',2000),
           ('3.0','Woody',2002),('3.1','Sarge',2005),('4.0','Etch',2007),
           ('5.0','Lenny',2009),('6.0','Squeeze',2011),('7.0','Wheezy',2013),
           ('8.0','Jessie',2015),('9.0','Stretch',2017),('10.0','Buster',2019),
           ('11.0','Bullseye',2021),('12.0','Bookworm',2023),('13.0','Trixie',2025)]
for v,n,y in deb_old:
    put('debian',v,history,year=y,codename=n)
for suffix in find_dirs(deb,r'(\d+\.\d+(?:\.\d+|_r\d+)?(?:-live)?)/'):
    raw = suffix.removesuffix('-live')
    v = re.sub(r'_r(\d+)',r'.\1',raw)
    if v.endswith('.0') and v.count('.')==2:
        v = v[:-2]
    elif v.count('.') == 2 and v.startswith(('3.','4.')) and '_r' in raw:
        v = raw.replace('_r','r')
    put('debian',v,deb+suffix+'/',types=('desktop',) if suffix.endswith('-live') else (),
        update=suffix.endswith('-live'))
news_urls = [f'https://www.debian.org/News/{y}/' for y in range(2001,int(TODAY[:4])+1)]
with ThreadPoolExecutor(max_workers=6) as workers:
    for url,items in zip(news_urls,workers.map(links,news_urls)):
        for href,label in items:
            match = re.search(r'(?:Debian(?: GNU/Linux)? (?:\d+:\s*)?)(\d+\.\d+(?:\.\d+)?)\s+released',label,re.I)
            date_match = re.search(r'(20\d{6})(?:[a-z])?$',href)
            if match and date_match:
                d = date_match[1]
                put('debian',match[1],urljoin(url,href),day=f'{d[:4]}-{d[4:6]}-{d[6:8]}')

fedora = ('https://archives.fedoraproject.org/pub/archive/fedora/linux/releases/',
          'https://dl.fedoraproject.org/pub/fedora/linux/releases/')
for base_url in (*fedora,'https://archives.fedoraproject.org/pub/archive/fedora/linux/core/'):
    index('fedora',base_url)
    for v in find_dirs(base_url,r'(\d{1,2})/'):
        n = int(v)
        is_core = base_url.endswith('/core/')
        if is_core or n >= 7:
            label = 'Core '+v if is_core else v
            put('fedora',label,base_url+v+'/',
                types=('desktop','server','other') if n>=21 and not is_core else (),
                update=base_url!=fedora[1])

# Stable Alpine archives retain individual ISO builds by series.
alp = 'https://cdn.alpinelinux.org/alpine/'
index('alpine',alp)
index('alpine','https://alpinelinux.org/releases/')
def alpine_series(branch):
    root = alp+branch+'/releases/'
    source = root+'x86_64/'
    result = []
    for href,_ in links(source):
        m = re.fullmatch(r'alpine-(standard|extended|virt|minirootfs|xen|netboot)-('+VERSION+r')-x86_64\.(?:iso|tar\.gz)',href)
        if m:
            result.append((m[2],source,('other',) if m[1] in ('virt','minirootfs','xen','netboot') else ()))
    return branch,result
with ThreadPoolExecutor(max_workers=7) as workers:
    for branch, items in workers.map(alpine_series,find_dirs(alp,r'(v\d+\.\d+)/')):
        if not items:
            continue
        put('alpine',branch[1:],alp+branch+'/',kind='series')
        for v,url,t in items:
            put('alpine',v,url,types=t)

arch_url = 'https://archive.archlinux.org/iso/'
index('arch',arch_url)
for v in find_dirs(arch_url,r'(\d{1,4}\.\d{1,2}(?:\.\d{1,2})?)/'):
    dated = len(v.split('.')[0])==4
    d = v.replace('.','-') if dated and len(v)==10 else None
    put('arch',v,arch_url+v+'/',kind='snapshot' if dated else 'release',day=d,
        year=v[:4] if dated else None,types=('other',) if dated else ())

rhel = 'https://access.redhat.com/articles/red-hat-enterprise-linux-release-dates'
index('rhel',rhel)
for tr in soup(rhel).select('tr'):
    cell = [td.get_text(' ',strip=True) for td in tr.select('td')]
    if len(cell)<2 or not (match:=re.search(r'\b(?:RHEL|Red Hat Enterprise Linux(?: AS| ES| WS)?)\s+(\d+(?:\.\d+)?(?: Update \d+)?)',cell[0])):
        continue
    if re.search(r'\b(?:Beta|RC)\b', cell[0], re.I):
        continue
    put('rhel',match[1],rhel,day=cell[1] if re.fullmatch(r'\d{4}-\d{2}-\d{2}',cell[1]) else None,types=('server',))

rocky = 'https://docs.rockylinux.org/releases/'
index('rocky',rocky)
for tr in soup(rocky).select('tr'):
    cell = [td.get_text(' ',strip=True) for td in tr.select('td')]
    if len(cell)>=2 and re.fullmatch(r'\d+\.\d+',cell[0]) and re.fullmatch(r'\d{4}-\d{2}-\d{2}',cell[1]):
        put('rocky',cell[0],rocky,day=cell[1],types=('server',))
alma = 'https://wiki.almalinux.org/release-notes/'
index('alma',alma)
for tr in soup(alma).select('tr'):
    cell = [td.get_text(' ',strip=True) for td in tr.select('td')]
    if len(cell)>=4 and re.fullmatch(r'\d+\.\d+',cell[0]):
        try:
            stamp = datetime.strptime(cell[3],'%d %b %Y').date().isoformat()
        except ValueError:
            continue
        put('alma',cell[0],alma+cell[0]+'.html',day=stamp,types=('server',),codename=cell[1])

archives = [
 ('centos','https://vault.centos.org/',r'('+VERSION+r')/',()),
 ('slack','https://mirrors.slackware.com/slackware/',r'slackware-('+VERSION+r')/',()),
 ('leap','https://download.opensuse.org/distribution/leap/',r'(?:\./)?('+VERSION+r')/',()),
 ('opensuse','https://download.opensuse.org/distribution/',r'(?:\./)?(1[0-3]\.\d+)/',()),
 ('mint','https://mirrors.edge.kernel.org/linuxmint/stable/',r'('+VERSION+r')/',('desktop',)),
 ('a625','https://downloads.openwrt.org/releases/',r'('+VERSION+r')/',('other',)),
 ('mageia','https://mirrors.kernel.org/mageia/iso/',r'('+VERSION+r')/',('desktop',)),
 ('devuan','https://files.devuan.org/',r'devuan_([a-z]+)/(?:iso/)?',()),
 ('redhat','https://legacy.redhat.com/pub/redhat/linux/',r'('+VERSION+r')/',()),
]
for system,url,pattern,types in archives:
    index(system,url)
    for href,_ in links(url):
        match = re.fullmatch(pattern,href)
        if match:
            put(system, match[1], urljoin(url,href),types=types)
mint = 'https://www.linuxmint.com/download_all.php'
for tr in soup(mint).select('tr'):
    cell = [td.get_text(' ',strip=True) for td in tr.select('td')]
    if len(cell)>=4 and re.fullmatch(VERSION,cell[0]):
        system='lmde' if cell[3].startswith('Debian') else 'mint'
        index(system,mint)
        put(system,cell[0],mint,types=('desktop',),codename=cell[1])

# Published Linux kernel tarballs are stable kernel versions, categorized separately
# from distribution releases. Directory timestamps are not release dates.
kernel = 'https://www.kernel.org/pub/linux/kernel/'
index('linux',kernel)
def kernel_series(folder):
    url = kernel+folder+'/'
    return url,find_dirs(url,r'linux-('+VERSION+r')\.tar\.(?:gz|bz2|xz)')
with ThreadPoolExecutor(max_workers=7) as workers:
    for url,versions in workers.map(kernel_series,['Historic',*find_dirs(kernel,r'(v\d+\.(?:\d+|x))/')]):
        for v in versions:
            put('linux',v,url,types=('other',))

def scrape_tails():
    url = 'https://tails.net/news/'
    index('tails',url)
    for page in (url,*[url+f'index.{i}.en.html' for i in range(1,25)]):
        found = False
        for href,_ in links(page):
            v = re.search(r'(?:^|/)version_('+VERSION+r')/?$',href)
            if v:
                put('tails',v[1],urljoin(page,href),types=('other',))
                found = True
        if not found:
            break
scrape_tails()

# Supplement first-party indexes with release cycles and their latest point
# release where the public lifecycle dataset is available. Keep its provenance.
lifecycle = {
 'mint':('linuxmint',('desktop',)), 'pop':('pop-os',('desktop',)),
 'nix':('nixos',()), 'sles':('sles',('server',)),
 'devuan':('devuan',()), 'mageia':('mageia',()),
 'android':('android',('other',)), 'a301':('proxmox-ve',('other',)),
 'a625':('openwrt',('other',)),
 'lineage':('lineageos',('other',)),
 'steam':('steamos',('other',)), 'centos':('centos',('server',)),
 'stream':('centos-stream',('server',)), 'fedora':('fedora',()),
 'alpine':('alpine-linux',()), 'tails':('tails',('other',))
}
def cycle_data(item):
    system,(product,types) = item
    url=f'https://endoflife.date/api/v1/products/{product}'
    try:
        return system, product, types, json.loads(get(url))['result']['releases']
    except (ValueError,KeyError):
        return system, product, types, []
with ThreadPoolExecutor(max_workers=7) as workers:
    for system,product,types,entries in workers.map(cycle_data,lifecycle.items()):
        if not entries:
            continue
        page='https://endoflife.date/'+product
        index(system,page,'supplement')
        for r in entries:
            name=r['name']
            if not re.fullmatch(VERSION,name):
                continue
            latest=r['latest'] or {}
            candidate=latest.get('name') or ''
            put(system,name,page,day=r['releaseDate'],codename=r['codename'],
                types=types,kind='series' if candidate!=name else 'release',update=False)
            if candidate and candidate!=name and re.fullmatch(VERSION,candidate):
                url=latest.get('link') or page
                if not url.startswith('https://'):
                    url=page
                put(system,candidate,url,day=latest.get('date'),types=types,update=False)

enrich(put,index,soup,get)

# The CentOS build number is not a publication date. Prefer the final release
# timeline (wiki.centos.org/About%282f%29Building_8%282e%29x.html) and the
# Proxmox launch announcement over dates from secondary indexes.
put('centos','8.1.1911','https://vault.centos.org/8.1.1911/',day='2020-01-15')
put('a301','6.4','https://www.proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-6-4-available',
    day='2021-04-28',types=('other',))

# Do not replace a usable snapshot with an empty one when an upstream is down.
for system in ('ubuntu','debian','linux','fedora','arch','rhel','alpine'):
    if not rows.get(system):
        sys.exit(f'Source coverage missing for {system}. The current snapshot was preserved.')
payload = {'checked':TODAY,'indexes':dict(indexes),'systems':{k:dict(v) for k,v in sorted(rows.items())}}
file = ROOT/'data/release-index.json'
file.write_text(json.dumps(payload,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n')
facts = release_facts(soup, payload['systems'])
(ROOT/'data/release-facts.json').write_text(json.dumps(facts, ensure_ascii=False, sort_keys=True, indent=2)+'\n')
print('Indexed',sum(map(len, rows.values())),'release records across',len(rows),'systems')
if messages:
    print('Unavailable secondary indexes or pages:',len(messages))
    for message in messages[:24]:
        print(message, file=sys.stderr)
