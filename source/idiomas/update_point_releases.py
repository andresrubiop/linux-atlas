"""Build an offline snapshot of point release notices, using official sources."""
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from email.utils import parsedate_to_datetime
from hashlib import sha256
from pathlib import Path
from urllib.parse import urljoin
from bs4 import BeautifulSoup
import argparse
import json
import re
import requests

ROOT = Path(__file__).resolve().parent
DEBIAN = "https://www.debian.org/News/"
ANNOUNCE = "https://lists.ubuntu.com/archives/ubuntu-announce/"
UBUNTU_DOCS = "https://documentation.ubuntu.com/release-notes/"
PKG = re.compile(r"[a-z0-9][a-z0-9+.-]{1,54}")
HEADLINE = re.compile(r"Updated Debian(?: GNU/Linux)?\s+\d+(?:\.\d+)?:\s*([\d.]+(?:r\d+)?)\s+released", re.I)
SUBJECT = re.compile(r"Ubuntu\s+(\d+\.\d+\.\d+(?:\.\d+)?)\s+LTS\s+released[!.]?", re.I)

def fetcher(cache):
    if cache:
        cache.mkdir(parents=True, exist_ok=True)
    def fetch(url):
        path = cache / sha256(url.encode()).hexdigest() if cache else None
        if path and path.is_file():
            return BeautifulSoup(path.read_text(), 'html.parser')
        try:
            response = requests.get(url, timeout=(6, 12), headers={
                "User-Agent": "LinuxAtlas/1.0 (https://github.com/andresrubiop/linux-atlas)"
            })
            response.raise_for_status()
        except requests.RequestException as error:
            print(url, error, flush=True)
            return BeautifulSoup("", "html.parser")
        if path:
            path.write_text(response.text)
        return BeautifulSoup(response.text, "html.parser")
    return fetch

def text(tag):
    return tag.get_text(' ', strip=True) if tag else ''

def localized_date(parts):
    try:
        d = date(*map(int, parts))
        return d.isoformat() if d <= date.today() else None
    except ValueError:
        return None

def debian_announcement(version, url, soup):
    match = HEADLINE.fullmatch(text(soup.h1))
    if not match or match[1] != version:
        return None
    stamp = re.search(r"/(\d{4})(\d{2})(\d{2})\d{0,2}$", url)
    day = localized_date(stamp.groups()) if stamp else None
    if not day:
        return None
    counts, packages = {}, set()
    labels = {"miscellaneous bugfixes":"packages", "security updates":"advisories",
              "removed packages":"removed", "new packages":"added"}
    for table in soup.select("#content table"):
        heading = text(table.find_previous("h2")).lower().rstrip(":")
        key = labels.get(heading)
        if not key:
            continue
        rows = table.select("tr")
        first = [text(x).lower() for x in rows[0].find_all(["td","th"])] if rows else []
        if not first or first[0] not in ('package','advisory id'):
            continue
        items = []
        for row in rows[1:]:
            cells = row.find_all("td")
            if len(cells) >= 2 and PKG.fullmatch(text(cells[0]).lower()):
                items.append(text(cells[0]))
        if items:
            counts[key] = counts.get(key, 0) + len(items)
            if key == "packages":
                packages.update(items)
    selected = [p for p in ("base-files","apt","debian-installer","linux","systemd","mesa","openssl","firefox-esr")
                if p in packages]
    record = {"source":url, "date":day}
    if counts:
        record["counts"] = counts
    if selected:
        record["packages"] = selected
    return record

def debian_updates(systems, fetch, pool):
    years = [f"{DEBIAN}{year}/" for year in range(2004, date.today().year + 1)]
    versions = systems["debian"]
    sources = {}
    for issue_index, page in zip(years, pool.map(fetch, years)):
        for a in page.select("a[href]"):
            match = HEADLINE.fullmatch(text(a))
            url = urljoin(issue_index, a["href"])
            if match and match[1] in versions and re.fullmatch(r"https://www\.debian\.org/News/\d{4}/\d{8,10}",url):
                sources[match[1]] = url
    result = {}
    for (version, url), page in zip(sources.items(), pool.map(fetch, sources.values())):
        record = debian_announcement(version,url,page)
        if record:
            result[version] = record
    return result

def ubuntu_changes(version, soup):
    if text(soup.h1).removesuffix(" ¶") != "Changes in Ubuntu " + version:
        return {}
    headings = {"installation bug fixes":"installer", "upgrade bug fixes":"upgrade", "desktop fixes":"desktop",
                "server and cloud related fixes":"server", "base platform fixes":"platform",
                "kernel and hardware support updates":"hardware", "unsorted changes":"otherChanges"}
    counts = {}
    for table in soup.select("table"):
        tag = table.find_previous("h2")
        area = headings.get(text(tag).lower().removesuffix(" ¶"))
        head = [text(el) for el in table.select("tr:first-child th")]
        if not area or not any("Bug" in s for s in head):
            continue
        # Count unique tracker IDs per heading, even when the notes repeat an issue.
        bugs = counts.setdefault(area, set())
        for anchor in table.select("a[href]"):
            match = re.fullmatch(r"https://bugs\.launchpad\.net/bugs/(\d+)",anchor["href"])
            if match:
                bugs.add(match[1])
    return {area:len(ids) for area,ids in counts.items() if ids}

def ubuntu_stamp(version, page):
    match=SUBJECT.fullmatch(text(page.h1))
    if not match or match[1]!=version:
        return None
    for tag in page.select('i, time'):
        try:
            stamp=parsedate_to_datetime(text(tag)).date()
        except (ValueError,TypeError):
            continue
        if stamp <= date.today():
            return stamp.isoformat()
    return None

def ubuntu_updates(systems, fetch, pool):
    versions = {
        v for v in systems["ubuntu"]
        if re.fullmatch(r"\d{1,2}\.\d{2}\.\d+(?:\.\d+)?",v) and int(v.split('.')[0])>=18
    }
    result, document_urls = {}, {}
    # Canonical's docs keep the point release number in the last URL segment.
    for v in sorted(versions):
        parts = v.split('.')
        if len(parts)==3:
            document_urls[v] = UBUNTU_DOCS+'.'.join(parts[:2])+'/'+parts[2]+'/'
    for (v,url), page in zip(document_urls.items(),pool.map(fetch,document_urls.values())):
        counts = ubuntu_changes(v,page)
        if counts:
            result[v] = {"source":url,"counts":counts}
    months = [urljoin(ANNOUNCE,a["href"]) for a in fetch(ANNOUNCE).select("a[href]")
              if re.fullmatch(r"20(?:1[8-9]|2\d)-[A-Z][a-z]+/date\.html",a["href"])]
    announcements = {}
    for month,page in zip(months,pool.map(fetch,months)):
        for a in page.select("a[href]"):
            m=SUBJECT.fullmatch(text(a))
            if m and m[1] in versions and re.fullmatch(r"\d+\.html",a["href"]):
                announcements[m[1]]=urljoin(month,a["href"])
    for (v,url),page in zip(announcements.items(),pool.map(fetch,announcements.values())):
        day=ubuntu_stamp(v,page)
        if day:
            entry=result.setdefault(v,{"source":url})
            entry.update(date=day,announcement=url)
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path,help='Reuse successful downloads in this directory')
    args = parser.parse_args()
    systems = json.loads((ROOT/'data/release-index.json').read_text())['systems']
    path = ROOT/'data/release-updates.json'
    existing = json.loads(path.read_text()) if path.exists() else {}
    fetch = fetcher(args.cache)
    with ThreadPoolExecutor(max_workers=7) as workers:
        for system, read in (('debian',debian_updates),('ubuntu',ubuntu_updates)):
            new = read(systems,fetch,workers)
            if not new and not existing.get(system):
                raise SystemExit("No official notices fetched for "+system)
            target = existing.setdefault(system,{})
            for version,record in new.items():
                # A missing secondary source during a refresh does not erase verified dates or counts.
                if version in target and target[version].get("counts") and not record.get("counts"):
                    record.pop("source", None)
                target[version] = {**target.get(version,{}),**record}
            print(system,len(target),"point release profiles",flush=True)
    path.write_text(json.dumps(existing,sort_keys=True,ensure_ascii=False,indent=2)+'\n')

if __name__ == '__main__':
    main()
