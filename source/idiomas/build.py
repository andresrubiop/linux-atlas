import argparse
from pathlib import Path as P
import base64, json, re
root=P(__file__).resolve().parent
base=root.parent/'src'
parser = argparse.ArgumentParser(description='Build the standalone Linux Atlas HTML')
parser.add_argument('stage', type=int, choices=(2, 3, 4))
parser.add_argument('--output', type=P, default=root/'index.html')
args = parser.parse_args()
stage = args.stage
def extra(f):return (root/f).read_text()
scripts='\n'.join(extra(f'v{i}.js') for i in range(2,stage+1))
styles=extra('base.css')+'\n'+'\n'.join(extra(f'v{i}.css') for i in range(2,stage+1))
N=base.parent/'node_modules'
def data(p,mime):
    v=p.read_bytes() if isinstance(p,P) else p.encode()
    return 'data:'+mime+';base64,'+base64.b64encode(v).decode()
def read(p):return (base/p).read_text()
def rows(p):
    return [x.split('|') for x in read(p).strip().splitlines() if x.strip()]
systems=rows('systems.txt')
names=json.loads(extra('data/ids.json'))
for x in systems:
    if x[0]=='lineage':x[3]=names['CyanogenMod']

assert all(len(r)==12 for r in systems)
logos={}
custom=dict(linux='linux-tux',mint='linux-mint',rhel='redhat-icon',redhat='redhat-icon',centos='centos-icon',stream='centos-icon',rocky='rocky-linux-icon',pi='raspberry-pi',arch='archlinux',steam1='steam',zorin='zorin-os',windows='microsoft-windows-icon')
simple=dict(pop='popos',neon='kdeneon',kali='kalilinux',lmde='linuxmint',mx='mxlinux',alma='almalinux',nobara='nobaralinux',asahi='asahilinux',slack='slackware',sles='suse',leap='opensuse',endeavour='endeavouros',tumble='opensuse',artix='artixlinux',garuda='garudalinux',chromium='googlechrome',nix='nixos',alpine='alpinelinux',void='voidlinux',lineage='lineageos',mac='apple')
colors=dict(pop='42B5B9',neon='29A0B9',kali='2360A4',tails='59318A',lmde='7AAD36',mx='202932',alma='20A6B5',nobara='443B98',asahi='DF3261',slack='222C47',sles='16AB63',leap='329F65',endeavour='734AAB',tumble='26A58A',opensuse='55A620',artix='1D95BE',garuda='9B3AB5',chromium='4885CA',nix='5277C3',alpine='136085',void='467143',lineage='198780',android='25BD79',gentoo='7362A6',xubuntu='145A99',lubuntu='1481D7',kubuntu='1379C6',devuan='544A83',mac='8196BE',ios='9274EB')
for id in [r[0] for r in systems]+['windows','mac','ios']:
    p=base/'assets'/(custom.get(id,id)+'.svg')
    if p.is_file():
        svg=p.read_text().replace('#DD4814','#F4511E').replace('#A80030','#D70A53')
    else:
        p=N/'simple-icons/icons'/(simple.get(id,id)+'.svg')
        c='#'+colors.get(id,'345499')
        if p.is_file():
            svg=p.read_text().replace('<svg ',f'<svg fill="{c}" ')
            if id=='slack':
                svg=svg.replace('viewBox="0 0 24 24"', 'viewBox="-4 -4 32 32"').replace('<path ',f'<circle cx="12" cy="12" r="16" fill="{c}"/><path fill="white" ')
        else:
            print("Monogram:",id)
            txt=dict(coreos='C',mandrake='M',sls='SLS',mageia='M',slax='S',porteus='P',knoppix='K',funtoo='F')[id]
            c=dict(coreos='#276dc7',mandrake='#f79c1d',sls='#6564bb',mageia='#2388c4',slax='#316db3',porteus='#277fa9',knoppix='#40406c',funtoo='#5f4c9d')[id]
            svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="24" fill="{c}"/><text x="24" y="{30 if len(txt)>1 else 34}" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="{18 if len(txt)>1 else 28}" fill="white">{txt}</text></svg>'
    logos[id]=data(svg,'image/svg+xml')
ico={}
for key in "activity palette grid-3x3 git-compare square-terminal terminal pause play skip-forward skip-back circle-arrow-right arrow-down-to-line download chevron-left chevron-right chevrons-right list-tree chart-column chart-bar-big earth map-pin graduation-cap route sparkles network printer book flag merge unplug calendar-range git-merge git-fork git-branch history cpu columns-3 panels-top-left network clock-3 search globe globe-2 chevron-down moon sun book-open info layers-3 layout-grid list-filter arrow-up-right arrow-right arrow-left x calendar calendar-days code-xml package boxes circle-check building-2 user-round users round display circle-dot circle-help minus plus maximize minimize scan focus mouse-pointer-2 hand move check link-2 external-link binary workflow calendar-range panel-right-open panel-right-close list chevron-right tablet-smartphone server monitor book-open-text puzzle command share-2 refresh-ccw icons chart-no-axes-gantt file-text waypoints scale columns-2 images arrow-left-right split-square-horizontal circuit-board".split():
    p=N/'lucide-static/icons'/(key+'.svg')
    if p.exists(): ico[key]=re.sub(r'\s+',' ',p.read_text().split('<svg')[1].split('>',1)[1].split('</svg>')[0])
dumps=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
mono_font = N/'@fontsource-variable/cascadia-mono'
i18n={}
for key,pairs in json.loads(extra('pairs.json')).items():
    trans=extra(key+'.txt').splitlines()
    assert len(trans)==len(pairs),(key,len(trans),len(pairs))
    for idx,((es,en),line) in enumerate(zip(pairs,trans),1):
        if line=='=':line='|'.join([es]*4)
        if line=='@':
            assert es in i18n,es
            continue
        values=line.split('|')
        assert len(values)==4 and all(values),(key,idx,line)
        if es in i18n:assert values==i18n[es],es
        i18n[es]=values
styles += '\n' + extra('locale.css') + '\n' + extra('atlas.css')
edition_script = ''
if stage >= 4:
    edition_data = json.loads(extra('data/editions.json'))
    photos = json.loads(extra('data/edition-images.json'))
    known_ids = {row[0] for row in systems} | set(json.loads(extra('data/archive.json')))
    from platform_data import integrate_platforms
    releases = json.loads(extra('data/release-index.json'))
    # First-party release announcements take precedence over support calendars.
    for system, history in json.loads(extra('data/mint-releases.json')).items():
        target = releases['systems'].setdefault(system, {})
        for version, record in history.items():
            assert record['label'] == version and record['date'] and record['codename']
            assert not record.get('kernel') or record['components'].startswith('https://www.linuxmint.com/')
            target[version] = record
    known_ids.update(integrate_platforms(releases,edition_data,photos))
    from hardware import integrate_hardware
    from hardware_history import integrate_history
    archive = json.loads(extra('data/release-archive.json'))
    integrate_hardware(releases, edition_data)
    integrate_history(releases, archive, edition_data)
    keys = set()
    gallery = json.loads(extra('data/gallery.json'))
    for row in edition_data['editions']:
        key = (row['system'], row['release'], row['edition'])
        assert key not in keys, key
        keys.add(key)
        assert row['system'] in known_ids, row
        assert row['type'] in ('desktop', 'server', 'mobile', 'other'), row
        assert not row.get('requirements') or row['requirements'] in edition_data['requirements'], row
        photo = row.get('image')
        assert not photo or photo in photos or (photo.startswith('gallery:') and photo[8:] in gallery), row
    from desktop_review import filter_desktops
    photos = filter_desktops(root, json.loads(extra('data/desktop-review.json')),
                             edition_data['editions'], gallery, photos)
    for photo in photos.values():
        photo['src'] = data(root/photo.pop('file'), 'image/webp')
    edition_script = 'const EDITIONS='+dumps(edition_data)+', EDITION_IMAGES='+dumps(photos).replace('<',r'\u003c')+';\n'
    assert set(releases['systems']) <= known_ids
    for versions in releases['systems'].values():
        for release in versions.values():
            assert release['url'].startswith('https://'), release
            assert release['kind'] in ('release', 'series', 'snapshot', 'point'), release
            assert set(release.get('types', [])) <= {'desktop', 'server', 'mobile', 'other'}, release
    edition_script += 'const RELEASE_INDEX=' + dumps(releases).replace('<', r'\u003c') + ';\n'
    assert (set(archive['systems']) | set(archive['indexes']) | set(archive['projects'])) <= known_ids
    for versions in archive['systems'].values():
        for release in versions.values():
            assert release['url'].startswith('https://') and release['kind'] in ('release', 'snapshot', 'series'), release
            assert set(release.get('types', [])) <= {'desktop', 'server', 'mobile', 'other'}, release
    assert all(url.startswith('https://') for refs in archive['indexes'].values() for url in refs)
    assert all(info['source'].startswith('https://') for info in archive['projects'].values())
    edition_script += 'const RELEASE_ARCHIVE=' + dumps(archive).replace('<', r'\u003c') + ';\n'
    for filename, constant in (('release-notes.json', 'RELEASE_NOTES'), ('release-facts.json', 'RELEASE_FACTS')):
        details = json.loads(extra('data/' + filename))
        for system, versions in details.items():
            assert system in known_ids, system
            for version, entry in versions.items():
                # A curated note may refer to an edition already published in the museum.
                assert version in releases['systems'].get(system, {}) or any(
                    edition['system']==system and edition['release'].removesuffix(' LTS')==version
                    for edition in edition_data['editions']
                ), (system, version)
                assert entry['source'].startswith('https://'), entry
                if 'summary' in entry:
                    assert len(entry['summary']) == 6 and all(entry['summary']), entry
        edition_script += 'const ' + constant + '=' + dumps(details).replace('<', r'\u003c') + ';\n'
    updates = json.loads(extra('data/release-updates.json'))
    update_areas = {
        'debian': {'packages', 'advisories', 'added', 'removed'},
        'ubuntu': {'installer', 'upgrade', 'desktop', 'server', 'platform', 'hardware', 'otherChanges'}
    }
    for system, versions in updates.items():
        for version, entry in versions.items():
            assert version in releases['systems'][system], (system, version)
            for field in ('source', 'announcement'):
                assert field not in entry or entry[field].startswith('https://'), entry
            assert 'source' in entry, entry
            counts = entry.get('counts', {})
            assert counts.keys() <= update_areas[system], entry
            assert all(type(value) is int and value > 0 for value in counts.values()), entry
    edition_script += 'const RELEASE_UPDATES=' + dumps(updates).replace('<', r'\u003c') + ';\n'
    for module in ('explore', 'globe', 'museum', 'insights', 'ecosystems', 'editions', 'releases', 'screens', 'requirements'):
        scripts += '\n' + extra(module + '.js')
        styles += '\n' + extra(module + '.css')
    layer_art={key:extra('figure/'+key+'.svg') for key in ('hardware','kernel','libraries','services','interface','apps')}
    scripts += '\nconst LAYER_ART='+dumps(layer_art)+';\n'+extra('layers.js')
    for module in ('projection', 'gene-data', 'gene-scene', 'studio'):
        scripts += '\n' + extra(module+'.js')
styles += '\n' + extra('observatory.css').replace('DISPLAY_FONT',data(root/'assets/space-grotesk.woff2','font/woff2'))
styles += '\n' + extra('hologram.css').replace('ORBIT_FONT',data(root/'assets/orbitron.woff2','font/woff2')).replace('OX_FONT',data(root/'assets/oxanium.woff2','font/woff2'))
if stage >= 4:
    styles += '\n'+extra('projection.css')+'\n'+extra('studio.css')+'\n'+extra('figure/iso.css')+'\n'+extra('layers.css')
styles = styles.replace('ORBIT_IMAGE', data(root/'assets/orbit.webp', 'image/webp'))
japanese_font = data(root/'assets/atlas-japanese.woff2', 'font/woff2')
japanese_style = '@font-face{font-family:AtlasJapanese;src:url('+japanese_font+') format("woff2");font-display:swap}'
mono_data = data(mono_font/'files/cascadia-mono-latin-wght-normal.woff2', 'font/woff2')
mono_style = '@font-face{font-family:AtlasMono;src:url('+mono_data+') format("woff2");font-weight:200 700;font-display:swap}'
print('Translated keys',len(i18n))
html="""<!DOCTYPE html>
<html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Linux Atlas</title>
<link rel="icon" href=\""""+logos['linux']+"""">
<style id="mono-font">"""+mono_style+"""</style>
<style id="japanese-font">"""+japanese_style+"""</style>
<style>"""+styles+"""</style></head>
<body>
<header></header>
<main></main>
<footer></footer>
<dialog id="modal"></dialog>
<script>
"""+'const PHASE='+str(stage)+', ARCHIVE='+dumps(json.loads(extra('data/archive.json')))+', IDS='+dumps(names)+', FDL='+dumps(extra('data/fdl.txt'))+', WORLD='+(extra('data/world.json') if stage>=4 else '{}')+', GALLERY='+(extra('data/gallery.json') if (root/'data/gallery.json').exists() else '{}')+', RECORDS='+dumps(systems)+', LOGOS='+dumps(logos)+', ICONS='+dumps(ico)+', KERNELS='+dumps(rows('kernel.txt'))+', EVENTS='+dumps(rows('events.txt'))+';\n'+ 'const I18N='+dumps(i18n)+';\n'+edition_script+extra('base.js')+'\n'+scripts+'\nrender();startHologram();'+\
"""
</script>
<!--
"""+'\n'.join([read_license.replace('--','—') for read_license in (
    (mono_font/'LICENSE').read_text(), (N/'lucide-static/LICENSE').read_text(),
    extra('assets/noto-ofl.txt'), extra('assets/space-ofl.txt'),
    extra('figure/anatomy-license.txt'), extra('assets/apache.txt'), extra('assets/orbitron-ofl.txt'), extra('assets/oxanium-ofl.txt'),
)])+"""
-->
</body></html>"""
args.output.write_text(html, encoding='utf-8')
print('Bytes:',len(html.encode()))
