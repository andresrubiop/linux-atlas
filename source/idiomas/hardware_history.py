"""Hardware from versioned release notes and installation manuals.

The chart and both edition viewers consume these same records. A profile is
attached only to the named release and configuration, never to its descendants.
"""


def integrate_history(index, archive, data):
    specs, editions = data['requirements'], data['editions']

    def profile(system, version, name, role, source, *, year=None, view=None,
                environment='', shared=False, scope='setup', **values):
        # Match existing artwork by its original edition key, including aliases.
        rows = [e for e in editions if e['system'] == system and e['release'] == version
                and e['type'] == role and (shared or e['edition'] == name)]
        record = (index['systems'].get(system, {}).get(version)
                  or archive['systems'].get(system, {}).get(version))
        key = f'history:{system}:{version}:{name}'
        assert key not in specs and not source.startswith('http'), key
        assert record or any(e['system'] == system and e['release'] == version for e in editions), key
        specs[key] = dict(scope=scope, source=source, **values)
        if not rows:
            record = record or {}
            date = record.get('date', '')
            year = record.get('year') or (int(date[:4]) if date else year)
            assert year, key
            rows = [dict(system=system, release=version, edition=name, kind='setup',
                         year=year, type=role, source=source, environment=environment,
                         view=view or ('x11' if role == 'desktop' else 'terminal'))]
            editions.extend(rows)
        for row in rows:
            assert not row.get('requirements'), (key, row['edition'])
            row['requirements'] = key
        return rows[0]

    # Slackware-HOWTO, section 2. Full installation estimates. Separate manuals
    # for each architecture, independent of the desktop used in a screenshot.
    for version, year, ram, disk in [
        ('8.1', 2002, 16, 3), ('9.0', 2003, 16, 3), ('9.1', 2003, 16, 3),
        ('10.0', 2004, 16, 4), ('10.1', 2005, 32, 4), ('10.2', 2005, 32, 5),
        ('11.0', 2006, 32, 5), ('12.0', 2007, 48, 5), ('12.1', 2008, 64, 6),
        ('12.2', 2008, 64, 6), ('13.0', 2009, 128, 6), ('13.1', 2010, 128, 10),
        ('13.37', 2011, 128, 10), ('14.0', 2012, 128, 10), ('14.1', 2013, 128, 10),
        ('14.2', 2016, 128, 10), ('15.0', 2022, 1024, 20)
    ]:
        for arch, suffix in [('x86', ''), ('x86-64', '64')]:
            if suffix and int(version.split('.')[0]) < 13:
                continue
            profile('slack', version, arch, 'desktop',
                    f'slackware.uk/slackware/slackware{suffix}-{version}/Slackware-HOWTO',
                    year=year, cpu=arch, note='fullInstall',
                    recRam='1 GB' if ram == 1024 else f'{ram} MB', recDisk=f'{disk} GB')

    # Upstream Fedora distinguishes the recommended minimum for a generic
    # installation from the separate Workstation recommendation since F30.
    upstream = 'gitlab.com/fedora/docs/fedora-linux-documentation/release-notes/-/blob/'
    for v in range(26, 45):
        page = 'welcome/Hardware_Overview' if v < 40 else 'hardware_overview'
        source = f'{upstream}f{v}/modules/release-notes/pages/{page}.adoc'
        profile('fedora', str(v), 'Default' if v >= 30 else 'GNOME', 'desktop', source,
                cpu='1 GHz' if v < 33 else '2 × 2 GHz', note='defaultInstall',
                recRam='1 GB' if v < 32 else '2 GB', recDisk='10 GB' if v < 33 else '15 GB')
        if v >= 30:
            profile('fedora', str(v), 'Workstation' if v == 42 else 'GNOME', 'desktop',
                    source, view='gnome', environment='GNOME', note='workstation',
                    cpu='x86-64 · ' + ('2 × 2 GHz' if v < 33 else '4 × 2 GHz'),
                    recRam='4 GB', recDisk='20 GB')

    def centos(major, build):
        return f'wiki.centos.org/Manuals(2f)ReleaseNotes(2f)CentOS{major}(2e){build}.html'

    for minor, year in enumerate([2011, 2011, 2011, 2012, 2013, 2013, 2014, 2015, 2016, 2017, 2018]):
        profile('centos', f'6.{minor}', 'Anaconda', 'other', centos(6, minor),
                year=year, note='installRam', minRam='392 MB' if minor < 4 else '406 MB')
    profile('centos', '7.0.1406', 'Anaconda', 'other', centos(7, 1406),
            year=2014, note='installRam', minRam='406 MB')
    # The notes for the last 7.x builds still refer to 1810. Do not reuse.
    for minor, build in enumerate(['1406', '1503', '1511', '1611', '1708', '1804', '1810']):
        version = '7.2 (1511)' if minor == 2 else f'7.{minor}.{build}'
        year = 2000 + int(build[:2])
        profile('centos', version, 'Minimal', 'server', centos(7, build), year=year,
                cpu='x86-64', minRam='512 MB' if not minor else '1024 MB' if minor < 5 else '1280 MB')
        if minor:
            live = profile('centos', version, 'LiveGNOME', 'desktop', centos(7, build),
                           view='gnome', environment='GNOME', year=year, cpu='x86-64',
                           recRam='1344 MB' if minor < 4 else '1536 MB', note='liveInstall')
            if minor == 2:
                kde = next(e for e in editions if e['system'] == 'centos'
                           and e['release'] == version and e['edition'] == 'LiveKDE')
                kde['requirements'] = live['requirements']
            else:
                editions.append(dict(live, edition='LiveKDE', view='kde', environment='KDE'))
    for minor, build in enumerate(['1905', '1911', '2004', '2011', '2105', '2111']):
        for role, name in [('server', 'Server'), ('desktop', 'GNOME')]:
            profile('centos', f'8.{minor}.{build}', name, role, centos(8, build),
                    year=2020 if build == '1911' else 2000 + int(build[:2]),
                    minRam='2 GB', recRam='4 GB', scope='release',
                    **(dict(environment='GNOME', view='gnome') if role == 'desktop' else {}))

    # openSUSE Start-Up, installation basics. Keep the archived 15.6 URL
    # even after the current edition of the manual changes.
    for version, year in [('42.2', 2016), ('42.3', 2017), ('15.0', 2018), ('15.1', 2019),
                          ('15.2', 2020), ('15.3', 2021), ('15.4', 2022), ('15.5', 2023), ('15.6', 2024)]:
        early = version.startswith('42.')
        book = ('book.opensuse.startup' if early or version in ('15.0', '15.1')
                else 'book-opensuse-startup' if version == '15.2' else 'book-startup')
        source = f'doc.opensuse.org/documentation/leap/archive/{version}/startup/single-html/{book}/index.html'
        if version == '15.6':
            for key in ('leap156d', 'leap156s'):
                specs[key]['source'] = source
            continue
        for role, disk in [('desktop', 5 if early else 16), ('server', 3 if early else 10)]:
            profile('leap', version, 'Desktop' if role == 'desktop' else 'Minimal', role,
                    source, shared=True, year=year, cpu='x86-64', minRam='1 GB', minDisk=f'{disk} GB',
                    recRam='2 GB' if early or version == '15.0' else '4 GB',
                    **({'note': 'leap'} if version in ('15.3', '15.4', '15.5') else {}))

    # SUSE Deployment Guide, x86-64. Older editions are in the official ZIP.
    # SP1 and SP2 give disk space for GNOME but no separate RAM figure.
    for major, packs in [(12, range(2, 6)), (15, range(1, 7))]:
        for sp in packs:
            release = f'{major}.{sp}'
            tag = f'{major}-SP{sp}'
            archived = sp < (5 if major == 12 else 4)
            page = f'sles-{tag}-en-us.zip' if archived else 'html/SLES-all/cha-x86.html'
            source = f'documentation.suse.com/sles/{tag}/{page}'
            if major == 12:
                profile('sles', release, 'SLES', 'server', source, note='local',
                        cpu='x86-64 · 1 CPU', minRam='512 MB', recRam='1024 MB')
                profile('sles', release, 'SLES · GNOME', 'server', source, cpu='x86-64',
                        environment='GNOME', view='gnome', minDisk='3.5 GB')
            else:
                for key, name in [('sles15', 'SLES'), ('sles15g', 'SLES · GNOME')]:
                    values = {k: v for k, v in specs[key].items() if k != 'source'}
                    if key == 'sles15g':
                        values.update(environment='GNOME', view='gnome')
                        if sp < 3:
                            del values['minRam'], values['recRam']
                    profile('sles', release, name, 'server', source, **values)

    rh = 'docs.redhat.com/en/documentation/red_hat_enterprise_linux/'
    for version, cpu, path in [
        ('7.0', 'x86-64', '7/html/installation_guide/sect-installation-planning-disk-space-memory-x86'),
        ('8', 'x86-64', '8/epub/system_design_guide/graphical-installation_graphical-installation'),
        ('10.0', 'x86-64-v3', '10/html/interactively_installing_rhel_from_installation_media/system-requirements-and-supported-architectures')
    ]:
        profile('rhel', version, 'Server', 'server', rh+path, note='local', cpu=cpu,
                minRam='768 MiB' if version == '7.0' else '1.5 GiB', minDisk='10 GiB')

    for version in ('6.4', '7.4', '8.4', '9.3'):
        suffix = '' if version == '9.3' else '-'+version[0]
        profile('a301', version, 'Virtual Environment', 'other',
                f'pve.proxmox.com/pve-docs{suffix}/pve-admin-guide.html', view='web',
                environment='Proxmox VE · Web UI', note='guests', cpu='x86-64 · Intel VT / AMD-V',
                recRam='2 GB')

    for version in ('4.2', '4.3'):
        source = f'doc.qubes-os.org/en/r{version}/user/hardware/system-requirements.html'
        if version == '4.3':
            specs['qubes'].update(scope='release', source=source)
        else:
            profile('a446', version, 'Qubes OS', 'desktop', source, view='xfce', environment='Xfce',
                    **{k: v for k, v in specs['qubes'].items() if k not in ('scope', 'source')}, scope='release')

    for version, ram in [('16', '2 GB'), ('17', '1.5 GB')]:
        profile('zorin', version, 'Core', 'desktop',
                'blog.zorin.com/2023/12/20/zorin-os-17-has-arrived/',
                environment='GNOME', view='gnome', minRam=ram, scope='release')

    # These manuals cover major branches. Give them series records rather
    # than applying a number to every point release (or just to the first).
    for version, year, arch in [('8', 2019, 'x86-64'), ('9', 2022, 'x86-64-v2'), ('10', 2025, 'x86-64-v3')]:
        source = f'docs.oracle.com/en/operating-systems/oracle-linux/{version}/install/install-SystemRequirements.html'
        index['systems'].setdefault('a474', {})[version] = dict(
            label=version, kind='series', year=year, url='https://'+source, types=['server'])
        profile('a474', version, 'Server', 'server', source, note='logicalCPU',
                cpu=arch, minRam='3 GB', minDisk='10 GB', recDisk='20 GB')

    for version, year in [('5.0', 2021), ('5.2', 2025)]:
        source = f'docs.software-univention.de/quickstart/{version}/en/'
        index['systems'].setdefault('a336', {})[version] = dict(
            label=version, kind='series', year=year, url='https://'+source, types=['server'])
        profile('a336', version, 'UCS', 'server', source, note='workload',
                minRam='1 GB', minDisk='8 GB')
