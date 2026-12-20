"""Record release metadata from public archives and project media indexes."""
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from hashlib import sha256
from pathlib import Path
from string import ascii_lowercase
from urllib.parse import unquote, urljoin, urlsplit
import argparse
import json
import re

from bs4 import BeautifulSoup
import requests

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
ARCHIVE_OS = "https://archiveos.org/"
ARCHIVE_FILES = "https://sourceforge.net/projects/archiveos/files/"
OS_WATCH = "https://os.watch/"
IBIBLIO = "https://distro.ibiblio.org/"
HISTORIC = "https://www.ibiblio.org/pub/historic-linux/distributions/"
VERSION = r"\d{1,4}(?:\.\d{1,4}){0,4}[a-z]?"
PUBLISHED_VERSION = re.compile(
    rf"(?:[vr])?(?:{VERSION}|\d{{1,8}})(?:[ -]?(?:LTS|Live|Lite|SP\d+|R\d+|RC\d*|a\d+|b\d+|beta\s*\d*|alpha\s*\d*|preview\s*\d+)|\+)?", re.I
)
MEDIA = re.compile(r"\.(iso|img|qcow2|vdi)(?:\.(?:gz|bz2|xz|zip|zst))?$", re.I)
# These archive directories use an abbreviated project name.
ALIASES = {
    "a35": ["vector", "vl", "vectorlinux"],
    "a446": ["qubesos"], "a301": ["proxmox-ve"], "a625": ["openwrt"],
    "lmde": ["linux mint debian edition"], "pi": ["raspbian"],
    "rhel": ["red hat enterprise linux"], "slack": ["slackware64"],
    "linux": [], "sls": ["softlanding linux system"],
    "fedora": ["fedora core"], "chrome": ["google chrome os"],
    "a140": ["antiX Linux"], "a152": ["Clonezilla"], "a240": ["Bodhi Linux"],
    "a264": ["UbuntuKylin"], "a284": ["Finnix"], "a297": ["BOSS GNU/Linux"],
    "a339": ["Pardus GNU/Linux"], "a470": ["Scientific Linux"],
    "a515": ["Calculate Linux"], "a523": ["Flatcar"], "a599": ["T2 SDE"],
    "a665": ["Ophcrack LiveCD"], "a671": ["SliTaz GNU/Linux"],
    "a576": ["MCC Interim"], "a84": ["Slackel Linux"],
    "a52": ["Austrumi Linux"], "a102": ["DVL"], "a705": ["Clear Linux", "Clear Linux OS"],
}
DESKTOPS = {
    "cinnamon": "Cinnamon", "gnome": "GNOME", "kde": "KDE", "plasma": "KDE Plasma",
    "lxde": "LXDE", "lxqt": "LXQt", "mate": "MATE", "xfce": "Xfce",
    "budgie": "Budgie", "i3": "i3", "sway": "Sway", "openbox": "Openbox", "kde6": "KDE Plasma 6",
}
ARCHITECTURES = {
    "x86_64": "x86-64", "amd64": "x86-64", "aarch64": "ARM64",
    "arm64": "ARM64", "armhf": "ARMhf", "i386": "i386", "i486": "i486",
    "i586": "i586", "i686": "i686", "ppc64le": "ppc64le", "riscv64": "riscv64",
}
PI_IMAGES = {
    "raspbian": ("desktop", "ARMhf"), "raspbian_lite": ("other", "ARMhf"),
    "raspios_armhf": ("desktop", "ARMhf"), "raspios_full_armhf": ("desktop", "ARMhf"),
    "raspios_lite_armhf": ("other", "ARMhf"), "raspios_arm64": ("desktop", "ARM64"),
    "raspios_full_arm64": ("desktop", "ARM64"), "raspios_lite_arm64": ("other", "ARM64"),
}


def normalized(value):
    return re.sub(r"[^a-z0-9]", "", value.casefold())


def name_forms(value):
    name = normalized(value)
    base = re.sub(r"(?:gnulinux|linux)$", "", name)
    return [name, base] if len(base) >= 5 else [name]


def catalog():
    names = {}
    for line in (ROOT.parent / "src/systems.txt").read_text().splitlines():
        cells = line.split("|")
        if len(cells) >= 12:
            names[cells[0]] = [cells[1]]
    for key, row in json.loads((DATA / "archive.json").read_text()).items():
        names[key] = [row[0], *row[6]]
    for key, aliases in ALIASES.items():
        if key in names:
            names[key].extend(aliases)
    by_name = defaultdict(set)
    for key, aliases in names.items():
        for name in aliases:
            for slug in name_forms(name):
                if len(slug) >= 3:
                    by_name[slug].add(key)
    return names, {name: next(iter(keys)) for name, keys in by_name.items() if len(keys) == 1}


def fetch(cache, url):
    path = cache / sha256(url.encode()).hexdigest() if cache else None
    if path and path.is_file():
        return BeautifulSoup(path.read_text(), "html.parser")
    try:
        res = requests.get(url, timeout=(6, 14), headers={"User-Agent": "LinuxAtlas/1.0"})
        res.raise_for_status()
    except requests.RequestException:
        return BeautifulSoup("", "html.parser")
    if path:
        path.write_text(res.text)
    return BeautifulSoup(res.text, "html.parser")


def display(tag):
    return tag.get_text(" ", strip=True) if tag else ""


def urls(document, source):
    for link in document.select("a[href]"):
        yield urljoin(source, link["href"]), link


def valid_day(raw):
    try:
        return raw if date.fromisoformat(raw) <= date.today() else None
    except ValueError:
        return None


def media_version(name):
    ext = MEDIA.search(name)
    if not ext:
        return None
    # ISO filenames sometimes start with dates or architecture numbers. A
    # dotted version or a complete date must be unambiguously delimited.
    stem = name[:ext.start()]
    stamp = re.search(r"(?<!\d)(20\d{2})[-.]?(0[1-9]|1[0-2])[-.]?(0[1-9]|[12]\d|3[01])(?!\d)", stem)
    version = re.search(rf"(?<![\d.])v?({VERSION})(?=$|[-_. +])", stem, re.I)
    dotted = re.search(r"(?<![\d.])[vV]?(\d{1,4}(?:\.\d{1,4}){1,4}[a-z]?)(?=$|DVD|CD|[-_. +])", stem)
    if dotted and re.match(r"\d+\.\d+(?:GB?|MB)", stem[dotted.start():], re.I):
        dotted = re.search(r"(?<![\d.])[vV]?(\d{1,4}(?:\.\d{1,4}){1,4})(?=$|[-_. +])", stem[dotted.end():])
    if stamp and (not dotted or stamp.start() <= dotted.start()):
        day = valid_day("-".join(stamp.groups()))
        if day:
            return day, day
    if dotted and re.match(r"\d+(?:\.\d+)+", dotted[1]):
        return dotted[1], valid_day("-".join(stamp.groups())) if stamp else None
    if version and version[1].isdigit() and int(version[1]) not in (32, 64, 86, 386, 486, 586, 686):
        if re.search(rf"[-_ ](?:v)?{version[1]}$", stem, re.I) or re.match(r"^v\d", stem, re.I):
            return version[1], None
    return None


def media_details(name):
    tokens = f"-{name.casefold().replace('.', '-').replace('_','-')}-"
    desktops = sorted({label for word, label in DESKTOPS.items() if f"-{word}-" in tokens})
    architectures = sorted({
        label for word, label in ARCHITECTURES.items()
        if f"-{word.replace('_','-')}-" in tokens
    })
    types = []
    if desktops or "-desktop-" in tokens:
        types.append("desktop")
    if "-server-" in tokens:
        types.append("server")
    if any(f"-{word}-" in tokens for word in ("rescue", "netboot", "router", "minimal", "cloud")):
        types.append("other")
    return {"desktops": desktops, "architectures": architectures, "types": types}


class Snapshot:
    def __init__(self, previous):
        self.systems = previous.get("systems", {})
        self.indexes = previous.get("indexes", {})
        self.projects = previous.get("projects", {})

    def index(self, system, source, kind="supplement"):
        self.indexes.setdefault(system, {})[source] = kind

    def record(self, system, version, source, *, kind="release", date=None, year=None, imageDate=None, codename=None,
               kernel=None,
               types=(), architectures=(), desktops=(), media=(), official=False):
        current = self.systems.setdefault(system, {}).setdefault(version, {
            "label": version, "kind": kind, "url": source,
        })
        if official:
            current.update(kind=kind, url=source)
        for key, value in (("date", date), ("year", year), ("imageDate", imageDate),
                           ("codename", codename), ("kernel", kernel)):
            if value and (official or key not in current):
                current[key] = value
        for key, items in (("types", types), ("architectures", architectures), ("desktops", desktops), ("media", media)):
            values = sorted(set(items) | set(current.get(key, [])))
            if values:
                current[key] = values

    def image(self, system, source, name, *, official=False):
        info = media_version(name)
        if not info:
            return
        # Preserve stable release identifiers. Filter preview images and
        # common build artifacts that have no independent release identity.
        tokens = re.split(r"[-_. ]+", name.casefold())
        if any(re.fullmatch(r"(?:alpha|beta|rc|test|preview|nightly|daily)\d*", t) for t in tokens):
            return
        # A kernel tarball or a rootfs archive is not an installation image.
        version, day = info
        self.record(system, version, source, kind="snapshot" if version == day else "release", imageDate=day,
                    media=[name], official=official, **media_details(name))


def archivers(fetch, pool, snapshot, by_name):
    pages = [ARCHIVE_OS + "linux" + n + "/" for n in ("", "2", "3", "4")]
    aliases, catalog_pages = dict(by_name), {}
    for page, document in zip(pages, pool.map(fetch, pages)):
        for url, a in urls(document, page):
            slug = re.fullmatch(r"https://archiveos\.org/([a-z\d-]+)/?", url)
            system = by_name.get(normalized(display(a)))
            if slug and system:
                catalog_pages[url] = system
                snapshot.index(system, url)
                aliases.setdefault(normalized(slug[1]), system)
    for url, document in zip(catalog_pages, pool.map(fetch, catalog_pages)):
        archive_profile(snapshot, catalog_pages[url], url, document)

    lists = [ARCHIVE_FILES + letter + "/" for letter in ascii_lowercase + "0"]
    folders = {}
    for page, document in zip(lists, pool.map(fetch, lists)):
        for url, a in urls(document, page):
            if not url.startswith(page) or not re.fullmatch(r"[\w.+ -]+/", unquote(url[len(page):])):
                continue
            system = aliases.get(normalized(display(a))) or aliases.get(normalized(unquote(url[len(page):])))
            if system and system != "linux":
                folders[url] = system

    for page, document in zip(folders, pool.map(fetch, folders)):
        system = folders[page]
        if not display(document.h1):
            continue
        snapshot.index(system, page)
        for url, a in urls(document, page):
            name = unquote(url[len(page):].removesuffix("/download")) if url.startswith(page) else ""
            if "/" not in name and MEDIA.search(name):
                snapshot.image(system, page, name)

    mirrors = {}
    for url, a in urls(fetch(IBIBLIO), IBIBLIO):
        name = url.removeprefix(IBIBLIO).removesuffix("/")
        system = by_name.get(normalized(name))
        if re.fullmatch(r"[a-z\d-]+", name) and system and system != "linux":
            mirrors[url] = system
    for page, document in zip(mirrors, pool.map(fetch, mirrors)):
        system = mirrors[page]
        if not display(document.title):
            continue
        snapshot.index(system, page)
        for url, a in urls(document, page):
            name = unquote(url.removeprefix(page))
            if "/" not in name and MEDIA.search(name):
                snapshot.image(system, page, name)


def notices(fetch, pool, snapshot, by_name):
    choices = {}
    for card in fetch(OS_WATCH + "systems").select("a.owx-syscard[href]"):
        name = re.sub(r"\s+[\d.]+[KMB]? views$", "", display(card))
        system = by_name.get(normalized(name))
        if system and system != "linux" and re.fullmatch(r"/[a-z\d-]+", card["href"]):
            choices[urljoin(OS_WATCH, card["href"])] = system

    for page, document in zip(choices, pool.map(fetch, choices)):
        system = choices[page]
        for a in document.select("a.owx-histrow[href]"):
            version = display(a.select_one(".ver strong"))
            day = valid_day(display(a.select_one(".date")))
            dest = urljoin(page, a["href"])
            if not day or not dest.startswith(page + "/") or not re.fullmatch(r"[\w][\w.+ -]{0,44}", version):
                continue
            if system in {"a226", "a294", "a415", "a643"}:
                # These names also identify unrelated projects or later forks.
                continue
            if not re.search(r"\d", version) or re.search(r"\b(?:preview|nightly|alpha|beta|rc)\d*\b", version, re.I):
                continue
            # OS.Watch also lists Debian-based editions under Linux Mint.
            # The main series reached 6 and 7 in 2008–09. Later numbers belong to LMDE.
            if system == "mint" and re.fullmatch(r"[1-9]", version) and day >= "2014-01-01":
                continue
            if version.endswith(" LTS"):
                version = version.removesuffix(" LTS")
            compact = re.fullmatch(r"20\d{6}", version)
            if compact:
                image_day = valid_day(version[:4] + "-" + version[4:6] + "-" + version[6:])
                if image_day:
                    snapshot.index(system, page)
                    snapshot.record(system, image_day, dest, kind="snapshot", date=day, imageDate=image_day)
                    continue
            snapshot.index(system, page)
            snapshot.record(system, version, dest, date=day)


def archive_field(element, label):
    for item in element.select("span, strong, b"):
        if display(item).casefold() == label:
            values = []
            for sibling in item.next_siblings:
                if getattr(sibling, "name", None) in ("br", "p", "div"):
                    break
                values.append(display(sibling) if getattr(sibling, "name", None) else str(sibling).strip())
            return re.sub(r"\s+", " ", " ".join(values)).strip()
    return ""


def written_date(text):
    for pattern, fmt in ((r"[A-Za-z]+ \d{1,2}, \d{4}", "%B %d, %Y"),
                         (r"\d{1,2} [A-Za-z]+ \d{4}", "%d %B %Y"),
                         (r"\d{4}-\d{2}-\d{2}", "%Y-%m-%d")):
        match = re.search(pattern, text)
        if match:
            try:
                return valid_day(datetime.strptime(match[0], fmt).date().isoformat())
            except ValueError:
                continue
    return None


def archive_profile(snapshot, system, source, document):
    element = document.select_one(".entry-content")
    if not element:
        return
    detail = {"source": source}
    for field, label in (("desktops", "desktop environment:"), ("architectures", "architecture:")):
        items = re.split(r"\s*,\s*", archive_field(element, label))
        values = [value for value in items if re.fullmatch(r"[\w][\w .+()-]{0,34}", value)]
        if values:
            detail[field] = values[:10]
    if len(detail)>1:
        snapshot.projects.setdefault(system, detail)
    value = archive_field(element, "the last version | released:")
    version, separator, when = value.partition("|")
    version = version.strip()
    if not separator or not PUBLISHED_VERSION.fullmatch(version) or system in {"a250", "a294"}:
        return
    year = when.strip() if re.fullmatch(r"(?:19|20)\d{2}", when.strip()) else None
    categories = {value.strip().casefold() for value in archive_field(element, "category:").split(",")}
    types = sorted(categories & {"desktop", "server"})
    if categories & {"firewall", "router", "rescue", "multimedia", "education", "embedded"}:
        types.append("other")
    snapshot.record(system, version.removesuffix(" LTS"), source, date=written_date(when),
                    year=int(year) if year else None, types=types)


def encyclopedia(fetch, pool, snapshot):
    historical = json.loads((DATA / "archive.json").read_text())
    pages = {}
    for system, row in historical.items():
        if not snapshot.systems.get(system) and re.fullmatch(r"(?:en|es)\.wikipedia\.org/wiki/[^#]+", row[5]):
            pages["https://" + row[5]] = system
    for url, document in zip(pages, pool.map(fetch, pages)):
        system = pages[url]
        title = display(document.h1)
        names = [historical[system][0], *historical[system][6]]
        names.extend(ALIASES.get(system, []))
        if not any(set(name_forms(name)) & set(name_forms(title.split(" (")[0])) for name in names):
            continue
        for tr in document.select(".infobox tr"):
            header, cell = tr.find("th"), tr.find("td")
            if not cell or display(header).casefold() not in {
                "latest release", "stable release", "final release", "última versión estable", "última versión"
            }:
                continue
            for ref in cell.select(".reference, .noprint"):
                ref.decompose()
            value = display(cell).split(" / ", 1)[0]
            version = re.match(rf"(?:[vr])?({VERSION})(?=\s|/|$)", value, re.I)
            if version:
                snapshot.index(system, url)
                snapshot.record(system, version[1], url, date=written_date(display(cell)))
            break


def project_media(fetch, pool, snapshot):
    for url, _ in urls(fetch(HISTORIC), HISTORIC):
        match = re.fullmatch(re.escape(HISTORIC) + rf"(sls|debian|redhat|slackware)-({VERSION})/", url)
        if match:
            system = "slack" if match[1] == "slackware" else match[1]
            snapshot.index(system, HISTORIC)
            snapshot.record(system, match[2], url)

    variants = {f"https://downloads.raspberrypi.com/{name}/images/": (name, kind, arch)
                for name, (kind, arch) in PI_IMAGES.items()}
    for source, page in zip(variants, pool.map(fetch, variants)):
        name, kind, architecture = variants[source]
        for url, _ in urls(page, source):
            stamp = re.fullmatch(re.escape(source + name + "-") + r"(\d{4}-\d{2}-\d{2})/", url)
            if not stamp or not valid_day(stamp[1]):
                continue
            snapshot.index("pi", source, "official")
            snapshot.record("pi", stamp[1], url, kind="snapshot", imageDate=stamp[1], types=[kind],
                            architectures=[architecture], official=True)

    dated = {
        "void": ("https://repo-default.voidlinux.org/live/", r"(20\d{6})/"),
        "gentoo": ("https://distfiles.gentoo.org/releases/amd64/autobuilds/", r"(20\d{6})T\d{6}Z/"),
    }
    for system, (source, pattern) in dated.items():
        for url, _ in urls(fetch(source), source):
            stamp = re.fullmatch(pattern, url.removeprefix(source))
            if stamp:
                try:
                    day = datetime.strptime(stamp[1], "%Y%m%d").date().isoformat()
                except ValueError:
                    continue
                if valid_day(day):
                    snapshot.index(system, source, "official")
                    snapshot.record(system, day, url, kind="snapshot", imageDate=day, types=["other"], official=True)

    funtoo = "https://www.funtoo.org/Release_Notes"
    for url, a in urls(fetch(funtoo), funtoo):
        version = re.fullmatch(r"Funtoo Linux (\d+\.\d+) Release Notes", display(a))
        if version and url.startswith(funtoo + "/"):
            snapshot.index("funtoo", funtoo, "official")
            snapshot.record("funtoo", version[1], url, official=True)


def upstream_archives(fetch, pool, snapshot):
    indexes = [
        ("a140", "https://sourceforge.net/projects/antix-linux/files/Final/", rf"({VERSION})/", ("desktop",)),
        ("a152", "https://sourceforge.net/projects/clonezilla/files/clonezilla_live_stable/", r"(\d+\.\d+\.\d+-\d+)/", ("other",)),
        ("a470", "https://ftp.gwdg.de/pub/linux/scientificlinux/scientific/", r"(\d+\.\d+)/", ()),
        ("a523", "https://stable.release.flatcar-linux.net/amd64-usr/", rf"({VERSION})/", ("server", "other")),
        ("a70", "https://sourceforge.net/projects/absolute-linux/files/", r"Absolute_(\d+(?:\.\d+)+)/", ("desktop",)),
        ("a665", "https://sourceforge.net/projects/ophcrack/files/ophcrack-livecd/", rf"({VERSION})/", ("other",)),
        ("a671", "https://mirror.slitaz.org/iso/", r"(\d+\.\d+)/", ("desktop",)),
        ("a599", "https://t2sde.org/releases/", r"/download/(\d+\.\d+)", ("other",)),
    ]
    for (system, source, pattern, types), page in zip(indexes, pool.map(fetch, [v[1] for v in indexes])):
        for url, _ in urls(page, source):
            value = urlsplit(url).path if pattern.startswith("/") else url.removeprefix(source)
            version = re.fullmatch(pattern, value)
            if version:
                snapshot.index(system, source, "official")
                snapshot.record(system, version[1], url, types=types, official=True)
    listings = {
        "a284": "https://www.finnix.org/Download",
        "a339": "https://www.pardus.org.tr/surumler/",
        "a84": "https://sourceforge.net/projects/slackel/files/mate/",
        "a568": "https://mirror.clarkson.edu/archlinux32/archisos/",
        "a702": "https://sourceforge.net/projects/pisilinux/files/2.4/",
    }
    for system, page in zip(listings, pool.map(fetch, listings.values())):
        source = listings[system]
        for url, a in urls(page, source):
            name = unquote(urlsplit(url).path.removesuffix("/download").split("/")[-1])
            if MEDIA.search(name):
                snapshot.index(system, source, "official")
                snapshot.image(system, source, name, official=True)
    repositories = {
        "coreos": ("https://github.com/coreos/manifest/releases", ["server", "other"]),
        "a629": ("https://github.com/Thinstation/thinstation/releases", ["other"]),
        "a697": ("https://github.com/bedrocklinux/bedrocklinux-userland/releases", ["other"]),
    }
    for system, page in zip(repositories, pool.map(fetch, [v[0] for v in repositories.values()])):
        source, types = repositories[system]
        for url, a in urls(page, source):
            version = re.fullmatch(re.escape(source) + r"/tag/v?(\d+(?:\.\d+){1,3})", url)
            if version:
                snapshot.index(system, source, "official")
                relative = a.find_parent("section")
                stamp = relative.select_one("relative-time[datetime]") if relative else None
                day = valid_day(stamp["datetime"][:10]) if stamp else None
                snapshot.record(system, version[1], url, date=day, types=types, official=True)
    historic_yggdrasil = HISTORIC + "yggdrasil/"
    for url, a in urls(fetch(historic_yggdrasil), historic_yggdrasil):
        if display(a) == "Yggdrasil-1994.tar.bz2":
            snapshot.index("a578", historic_yggdrasil)
            snapshot.record("a578", "1994", historic_yggdrasil, year=1994, media=[display(a)])
    mcc = HISTORIC + "MCC-1.0/"
    if any(url == mcc + "1.0/" for url, _ in urls(fetch(mcc), mcc)):
        snapshot.index("a576", mcc)
        snapshot.record("a576", "1.0", mcc + "1.0/")


def structured_notices(fetch, pool, snapshot):
    official = {
        "a712": "https://www.batocera.org/changelog",
        "a726": "https://grapheneos.org/releases",
        "a491": "https://www.suse.com/lifecycle/",
        "a532": "https://porteus-kiosk.org/changelog-releases.html",
        "a265": "https://devices.ubuntu-touch.io/installer/",
        "a626": "https://downloads.openwrt.org/releases/17.01.7/",
        "a322": "https://www.turnkeylinux.org/",
        "arch": "https://archlinux.org/releng/releases/",
        "a397": "https://www.vinelinux.org/download.html",
        "a565": "https://wiki.hyperbola.info/doku.php?id=en%3Aproject%3Areleases",
        "a687": "https://webos-ports.org/",
    }
    sites = dict(zip(official, pool.map(fetch, official.values())))
    for item in sites["a712"].select("details.release[id]"):
        title = re.fullmatch(r"Batocera (\d+(?:\.\d+)*)", display(item.select_one(".rel-h")))
        time = item.select_one("time[datetime]")
        if title and time and (day := valid_day(time["datetime"])):
            snapshot.record("a712", title[1], official["a712"] + "#" + item["id"], date=day,
                            codename=display(item.select_one(".rel-code")), types=["other"], official=True)
    for item in sites["a726"].select("#changelog article[id]"):
        version = item["id"]
        number = version.replace(".", "")
        if re.fullmatch(r"20\d{8}", number) and display(item.find("h3")) == version:
            day = valid_day(number[:4] + "-" + number[4:6] + "-" + number[6:8])
            if day:
                snapshot.record("a726", version, official["a726"] + "#" + version, kind="snapshot",
                                imageDate=day, types=["other"], official=True)
    for a in sites["a491"].select("a[href]"):
        title = re.fullmatch(r"SUSE Linux Enterprise Desktop (\d+(?: SP\d+)?)", display(a))
        if title:
            snapshot.record("a491", title[1], official["a491"], types=["desktop"], official=True)
    for h in sites["a532"].select("h3"):
        title = re.fullmatch(r"Changes implemented in Porteus Kiosk (\d+\.\d+\.\d+):", display(h))
        if title:
            snapshot.record("a532", title[1], official["a532"], types=["other"], official=True)
    for label in sites["a265"].select("label"):
        title = re.match(r"(\d{2}\.\d{2})\s*-\s*([a-z]+)", display(label), re.I)
        if title and label.select_one("input"):
            snapshot.record("a265", title[1], official["a265"], kind="series", codename=title[2],
                            types=["other"], official=True)
    if re.search(r"17\.01\.7", display(sites["a626"].title)):
        snapshot.record("a626", "17.01.7", official["a626"], types=["other"], official=True)
    for url, a in urls(sites["a322"], official["a322"]):
        title = re.match(r"TurnKey(?: Linux)? v?(\d+\.\d+)\b", display(a))
        if title and url.startswith(official["a322"] + "blog/"):
            snapshot.record("a322", title[1], url, types=["server", "other"], official=True)
    for tr in sites["arch"].select("tr"):
        cells = tr.select("td")
        if len(cells) < 4:
            continue
        day, version, kernel = map(display, cells[1:4])
        if not valid_day(day) or not re.fullmatch(r"20\d{2}\.\d{2}\.\d{2}", version):
            continue
        a = cells[2].select_one("a[href]")
        if a and a["href"] == "/releng/releases/" + version + "/":
            snapshot.record("arch", version, urljoin(official["arch"], a["href"]), date=day,
                            kind="snapshot", kernel=kernel, types=["other"], official=True)
    for _, a in urls(sites["a397"], official["a397"]):
        info = re.fullmatch(r"Vine Linux (\d+\.\d+)/(i686|x86_64)/DVD/USB", display(a))
        if info:
            snapshot.record("a397", info[1], official["a397"], types=["desktop"],
                            architectures=[ARCHITECTURES[info[2]]], official=True)
    for tr in sites["a565"].select("tr"):
        cells = list(map(display, tr.select("td")))
        if len(cells) < 6 or cells[0] != "GNU/Linux-libre":
            continue
        if valid_day(cells[5]) and re.fullmatch(r"v\d+\.\d+\.\d+", cells[1]):
            snapshot.record("a565", cells[1][1:], official["a565"], date=cells[5],
                            codename=cells[2], official=True)
        for day, version in re.findall(r"(\d{4}-\d{2}-\d{2}), (\d+(?:\.\d+)+)", cells[5]):
            if valid_day(day):
                snapshot.record("a565", version, official["a565"], date=day, codename=cells[2], official=True)
    for item in sites["a687"].select("div:has(> .nm):has(> .yr)"):
        name = display(item.select_one(".nm"))
        when = display(item.select_one(".yr"))
        if name and re.fullmatch(r"[A-Z][a-z]{2} (?:19|20)\d{2}", when):
            snapshot.record("a687", name, official["a687"] + "#releases", year=int(when[-4:]),
                            types=["other"], official=True)
    for system, source in official.items():
        if snapshot.systems.get(system):
            snapshot.index(system, source, "official")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, help="Reuse successful HTML downloads")
    args = parser.parse_args()
    if args.cache:
        args.cache.mkdir(parents=True, exist_ok=True)
    path = DATA / "release-archive.json"
    snapshot = Snapshot(json.loads(path.read_text()) if path.exists() else {})
    _, by_name = catalog()

    def cached(url):
        return fetch(args.cache, url)

    with ThreadPoolExecutor(max_workers=8) as pool:
        for collect in (notices, archivers):
            collect(cached, pool, snapshot, by_name)
            print(collect.__name__, sum(map(len, snapshot.systems.values())), "records", flush=True)
        project_media(cached, pool, snapshot)
        upstream_archives(cached, pool, snapshot)
        structured_notices(cached, pool, snapshot)
        encyclopedia(cached, pool, snapshot)
    result = {"checked": date.today().isoformat(), "systems": snapshot.systems, "indexes": snapshot.indexes, "projects": snapshot.projects}
    path.write_text(json.dumps(result, ensure_ascii=False, sort_keys=True, separators=(",", ":")) + "\n")
    print(sum(map(len, snapshot.systems.values())), "records across", len(snapshot.systems), "systems", flush=True)


if __name__ == "__main__":
    main()
