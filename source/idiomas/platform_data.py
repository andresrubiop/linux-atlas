"""Merge platform histories into the viewers, independently of the Linux tree."""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent / 'data'
ALIASES = {'12.1': '12L', '8.0': '8.0.0', '8.1': '8.1.0'}
GUIDES = {
    'win11': dict(scope='product', cpu='x64 / ARM64 · ≥ 1 GHz × 2 · TPM 2.0 · UEFI · DirectX 12',
                  minRam='4 GB', minDisk='64 GB',
                  source='support.microsoft.com/en-us/windows/experience/compatibility/windows-11-system-requirements'),
    'server25': dict(scope='release', cpu='x64 · ≥ 1.4 GHz', minRam='2 GB', minDisk='32 GB',
                     source='learn.microsoft.com/en-us/windows-server/get-started/hardware-requirements?pivots=windows-server-2025'),
    'mac27': dict(scope='device', note='model', cpu='Apple silicon', source='support.apple.com/en-us/127255'),
    'mac26': dict(scope='device', note='model', source='support.apple.com/en-us/122867'),
    'ios27': dict(scope='device', note='model', source='support.apple.com/guide/iphone/iphone-models-compatible-with-ios-iphe3fa5df43/ios')
}


def integrate_platforms(index, data, photos):
    catalog = json.loads((DATA/'platforms.json').read_text())
    updates = json.loads((DATA/'platform-updates.json').read_text())
    android = index['systems']['android']
    for source, target in ALIASES.items():
        android[target] = {**android.pop(source), **android[target], 'label': target}
    android['2.0.1'].update(date='2009-12-03', url='https://en.wikipedia.org/wiki/Android_version_history')
    # Keep the existing AOSP 15 source and edition, avoiding a second entry.
    aosp = next(e for e in data['editions'] if e['system']=='android' and e['release']=='AOSP 15')
    data['requirements'].update(GUIDES)
    for system, additions in catalog.items():
        rows = index['systems'].setdefault(system, {})
        assert not rows.keys() & additions.keys()
        rows.update(additions)
        refs = index['indexes'].setdefault(system, {})
        for key, row in rows.items():
            if system == 'android':
                row.update(kernel='Linux', types=['mobile'], interface='Android UI')
                if row.get('codename') == '(no codename)':
                    del row['codename']
            refs.setdefault(row['url'], 'supplement')
            role, = row['types']
            view = 'mobile' if role == 'mobile' else system
            guide = {('windows','Server 2025'):'server25', ('mac','27'):'mac27',
                     ('mac','26'):'mac26', ('ios','27'):'ios27'}.get((system,key))
            if system=='windows' and key.startswith('11 '):
                guide = 'win11'
            if system=='android':
                guide = 'android'
            if system=='android' and key=='15':
                edition = aosp
                edition.update(type=role)
            else:
                edition = dict(system=system, release=key, type=role, view=view, kind='release',
                               edition=row.get('codename') or row['interface'],
                               environment=row['interface'], source=row['url'][8:])
                data['editions'].append(edition)
            if row.get('date'):
                edition['year'] = int(row['date'][:4])
            if guide:
                edition['requirements'] = guide
            if row.get('external'):
                assert row['external'].startswith('en.wikipedia.org/wiki/File:')
                edition['external'] = row.pop('external')
            if system+'-'+key in photos:
                edition['image'] = system+'-'+key
        for key, item in updates[system].items():
            if system=='android':
                version = key.split('_r')[0]
                item['base'] = version if version in rows else ALIASES.get(item['base'], item['base'])
            parent = rows[item['base']]
            assert key not in rows and 'base' not in parent, (system, key)
            rows[key] = dict(item, label=key, kind='point', types=parent['types'], kernel=parent['kernel'])
    return set(catalog)
