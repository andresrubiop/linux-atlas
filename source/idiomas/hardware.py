"""Dated requirements for edition cards and charts. Never forward-fill later releases."""


def integrate_hardware(index, data):
    specs, editions = data['requirements'], data['editions']

    def assign(system, version, source, *, scope='release', **values):
        rows = [e for e in editions if e['system'] == system and e['release'] == version]
        assert len(rows) == 1, (system, version)
        key = system + ':' + version
        specs[key] = dict(scope=scope, source=source, **values)
        rows[0]['requirements'] = key

    # The comparison explicitly covers intervening LTS releases. Keep the Canonical
    # installation guide for the disk figure on 24.04 alongside the RAM source.
    history = 'www.omgubuntu.co.uk/2026/04/ubuntu-2604-system-requriments'
    for version, ram, disk in [('16.04 LTS', '1 GB', '5 GB'), ('20.04', '4 GB', '25 GB'),
                               ('22.04 LTS', '4 GB', '25 GB')]:
        assign('ubuntu', version, history, cpu='64-bit', recRam=ram, recDisk=disk)
    specs['u2404'].update(recRam='4 GB', ramSource='www.omgubuntu.co.uk/2026/04/ubuntu-26-04-lts-changes-since-24-04')

    # Debian Installation Guide §3.4, amd64, with and without a desktop.
    # Each archived package contains en/ch03s04.html. Release-specific guides
    # describe configurations shared by several tasks, not individual desktops.
    debian = [
        ('4.0 Etch', '20070319', ('64 MB', '512 MB', '5 GB'), ('64 MB', '256 MB', '1 GB')),
        ('5.0', '20081208lenny1', ('64 MB', '512 MB', '5 GB'), ('64 MB', '256 MB', '1 GB')),
        ('6.0', '20110122~squeeze1', ('128 MB', '512 MB', '5 GB'), ('64 MB', '256 MB', '1 GB')),
        ('7.0', '20130503', ('128 MB', '512 MB', '5 GB'), ('64 MB', '256 MB', '1 GB')),
        ('8.0', '20150423+deb8u3', ('256 MB', '1 GB', '10 GB'), ('128 MB', '512 MB', '2 GB')),
        ('9.0', '20170614', ('256 MB', '1 GB', '10 GB'), ('128 MB', '512 MB', '2 GB')),
        ('10.0', '20190622', ('512 MB', '2 GB', '10 GB'), ('256 MB', '512 MB', '2 GB')),
        ('11.0', '20220129~deb11u1', ('1 GB', '2 GB', '10 GB'), ('256 MB', '512 MB', '2 GB')),
    ]
    for version, package, graphical, console in debian:
        release = index['systems']['debian'][version.split()[0]]
        manual = 'archive.debian.org/debian/pool/main/i/installation-guide/installation-guide-amd64_' + package + '_all.deb'
        for role, values in [('desktop', graphical), ('server', console)]:
            key = 'deb' + version.split('.')[0] + role[0]
            specs[key] = dict(scope='setup', source=manual, cpu='amd64', note='debian',
                              minRam=values[0], recRam=values[1], minDisk=values[2])
            rows = [e for e in editions if e['system'] == 'debian' and e['release'] == version and e['type'] == role]
            if not rows:
                rows = [dict(system='debian', type=role, kind='setup', release=version,
                             year=release['year'], source=release['url'][8:],
                             edition='Desktop' if role == 'desktop' else 'Base · CLI',
                             view='x11' if role == 'desktop' else 'terminal')]
                editions.extend(rows)
            for row in rows:
                row.update(requirements=key, year=release['year'])
    for row in editions:
        if row['system'] == 'debian' and row['type'] == 'desktop' and row['release'] in ('12 Bookworm', '13 Trixie'):
            row['requirements'] = 'deb' + row['release'][:2] + 'd'

    wiki = 'en.wikipedia.org/wiki/'
    assign('windows', 'XP', wiki+'Windows_XP', cpu='x86 · 233 MHz', minRam='64 MB', recRam='128 MB', minDisk='1.5 GB')
    assign('windows', 'Vista', wiki+'Windows_Vista', cpu='Vista Capable · 800 MHz', minRam='512 MB', minDisk='20 GB')
    for version, source in [('7', wiki+'Windows_7'), ('8', wiki+'Windows_8'),
                            ('8.1', 'www.dell.com/community/en/conversations/windows-general/windows-81-minimum-requirments/647f3949f4ccf8a8de030f60')]:
        assign('windows', version, source, cpu='x64 · 1 GHz', minRam='2 GB', minDisk='20 GB')
    # The 1903 change applies to new installations. Do not mix in Windows Mobile.
    for version in '1507 1511 1607 1703 1709 1803 1809 1903 1909 2004 20H2 21H1 21H2 22H2'.split():
        assign('windows', '10 '+version, wiki+'Windows_10', cpu='x64 · 1 GHz', minRam='2 GB',
               minDisk='20 GB' if version < '1903' else '32 GB', note='clean')
    for year in ('2016', '2019', '2022', '2025'):
        assign('windows', 'Server '+year,
               'learn.microsoft.com/en-us/windows-server/get-started/hardware-requirements?pivots=windows-server-'+year,
               scope='setup', cpu='Server Core · x64 · ≥ 1.4 GHz', minRam='2 GB' if year=='2025' else '1 GB', minDisk='32 GB')

    apple = 'support.apple.com/en-us/'
    for version, ram, disk, ref in [
        ('10.6', 1, 5, wiki+'Mac_OS_X_Snow_Leopard'), ('10.7', 2, 7, wiki+'OS_X_Lion'),
        ('10.8', 2, 8, wiki+'OS_X_Mountain_Lion'), ('10.9', 2, 8, wiki+'OS_X_Mavericks'),
        ('10.10', 2, 8, apple+'112417'), ('10.11', 2, 8.8, apple+'111989'),
        ('10.12', 2, 8.8, apple+'111988'), ('10.13', 2, 14.3, apple+'111934'),
        ('10.14', 2, 12.5, apple+'111930'), ('10.15', 4, 12.5, apple+'118458'), ('11', 4, 35.5, apple+'111980')
    ]:
        assign('mac', version, ref, minRam=f'{ram} GB', minDisk=f'{disk} GB', note='upgrade',
               origin='10.11.5' if version in ('10.14','10.15') else '10.12' if version=='11' else '')

    assign('windows', '11 21H2',
           'blogs.windows.com/windows-insider/2021/06/28/update-on-windows-11-minimum-system-requirements/',
           cpu=specs['win11']['cpu'], minRam='4 GB', minDisk='64 GB', compat=specs['win11']['source'])

    for version, name in [('16.04','xenial'), ('16.10','yakkety'), ('17.04','zesty'), ('17.10','artful')]:
        assign('lubuntu', version, f'lubuntu.me/{name}-released/', minRam='512 MB', note='basic')
    for version in ('6.10', '7.10'):
        assign('xubuntu', version, wiki+'Xubuntu', minRam='64 MB', recRam='128 MB')
    assign('xubuntu', '10.04', wiki+'Xubuntu', cpu='x86 · 700 MHz', minRam='128 MB', recRam='256 MB', minDisk='3 GB')
    assign('xubuntu', '12.04', wiki+'Xubuntu', minRam='512 MiB', minDisk='5 GB')
    assign('xubuntu', '18.10', wiki+'Xubuntu', recRam='1 GB', recDisk='20 GB')

    # Fedora 15, §1.3.2 (graphical). 20/22/23 §1.3.1 give a recommended
    # minimum for a default installation, not a universal hard limit.
    specs['f15graph'] = dict(scope='setup', minRam='640 MiB', recRam='1152 MiB', cpu='x86_64',
                             source='studylib.net/doc/8709371/release-notes-for-fedora-15')
    for release, url in [
        ('20','manualzilla.com/doc/5779883/fedora-20-release-notes'),
        ('22','doczz.net/doc/6864079/release-notes---release-notes-for-fedora-22'),
        ('23','doczz.net/doc/8218045/release-notes---release-notes-for-fedora-23')
    ]:
        specs['f'+release+'default'] = dict(scope='setup', cpu='1 GHz', recRam='1 GB', recDisk='10 GB',
                                           source=url, note='defaultInstall')
    for row in editions:
        if row['system'] == 'fedora' and row['edition'] == 'GNOME':
            key = 'f15graph' if row['release']=='15' else 'f'+row['release']+'default'
            if key in specs:
                row['requirements'] = key

    # Android CDD 7.6.1, H-7-1 and H-10-1. A single fixed handheld profile.
    for version in ('8.1', '9', '10', '11', '12', '13', '14', '15', '16', '17'):
        key = {'8.1':'8.1.0', '15':'AOSP 15'}.get(version, version)
        assign('android', key, f'source.android.com/docs/compatibility/{version}/android-{version}-cdd',
               scope='setup', cpu='64-bit ABI · FHD · CDD §7.6.1', minRam='1280 MB', minDisk='4 GB', note='cdd')

    # Use a compatibility timeline instead of inferring phone RAM from a model.
    for versions, device in [('1 2 3', 'iPhone (2007)'), ('4', 'iPhone 3G'), ('5 6', 'iPhone 3GS'),
                             ('7', 'iPhone 4'), ('8 9', 'iPhone 4s'), ('10', 'iPhone 5'),
                             ('11 12', 'iPhone 5s'), ('13 14 15', 'iPhone 6s'), ('16', 'iPhone 8'),
                             ('17 18', 'iPhone XS / XR'), ('26 27', 'iPhone 11')]:
        for version in versions.split():
            assign('ios', version, 'iosref.com/ios', scope='device', model=device, note='model',
                   **({'compat': specs['ios27']['source']} if version=='27' else {}))
