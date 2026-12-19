"""Refresh dated updates and Android build tags from official archives.

Usage: python update_platforms.py [--cache /path/to/new-cache]
The build only uses the saved JSON. Review new parent releases in platforms.json
before accepting an update. Do not infer a release date from a patch level.
"""
from argparse import ArgumentParser
from datetime import date, datetime
import json
from pathlib import Path
import re

from bs4 import BeautifulSoup
import requests

DATA = Path(__file__).resolve().parent / "data"
MS = "https://learn.microsoft.com/en-us/windows/release-health/"
APPLE = "https://support.apple.com/en-us/"
ANDROID = "https://source.android.com/docs/setup/reference/build-numbers"


def get_html(url, cache, name):
    path = cache / name if cache else None
    if path and path.exists():
        return BeautifulSoup(path.read_bytes(), "html.parser")
    resp = requests.get(url, timeout=35)
    resp.raise_for_status()
    if path:
        path.write_bytes(resp.content)
    return BeautifulSoup(resp.content, "html.parser")


def rows(table):
    for tr in table.select("tr"):
        yield [" ".join(td.get_text(" ", strip=True).split()) for td in tr.select("td")]


def windows(cache, out, catalog):
    for name, endpoint, prefix in [
        ("win", "windows11-release-information", "11 "),
        ("win10", "release-information", "10 "),
        ("server", "windows-server-release-info", "Server "),
    ]:
        url = MS + endpoint
        page = get_html(url, cache, name)
        for table in page.select("table"):
            heading = table.find_previous(["strong", "b", "h3", "h4"])
            if not heading:
                continue
            title = heading.get_text(" ", strip=True)
            match = re.match(r"(?:Windows Server|Version) (\w+).*?OS build (\d+)", title, re.I)
            if not match:
                continue
            parent = prefix + match[1]
            if parent not in catalog:
                raise ValueError("Add release first: " + parent)
            for cells in rows(table):
                if len(cells) < 5:
                    continue
                _, _, day, build, kb = cells[:5]
                if not re.fullmatch(r"KB\d+", kb) or not re.fullmatch(match[2] + r"\.\d+", build):
                    continue
                if not re.fullmatch(r"\d{4}-\d\d-\d\d", day):
                    continue
                key = parent + " · " + build
                out[key] = dict(base=parent, date=day, build=build, kb=kb,
                                url="https://support.microsoft.com/help/" + kb[2:])


def apple(cache, out, catalog):
    for name in ["apple", "121012", "120989", "103179", "103178", "103813", "101445", "100502", "101444", "104188", "104189"]:
        url = APPLE + ("100100" if name == "apple" else name)
        page = get_html(url, cache, name)
        for table in page.select("table"):
            for cells in rows(table):
                if len(cells) != 3:
                    continue
                title, _, day = cells
                found = re.match(r"(iOS|iPhone OS|macOS|OS X|Mac OS X)(?: [A-Za-z]+){0,3} (\d+(?:\.\d+){1,3})\b", title)
                if not found:
                    continue
                system = "ios" if found[1] in ("iOS", "iPhone OS") else "mac"
                key = found[2]
                parent = ".".join(key.split(".")[:2]) if system == "mac" and key.startswith("10.") else key.split(".")[0]
                if parent not in catalog[system] or key == parent or key == parent + ".0":
                    continue
                try:
                    when = datetime.strptime(day, "%d %b %Y").date().isoformat()
                except ValueError:
                    continue
                if when >= catalog[system][parent]["date"]:
                    out[system][key] = dict(base=parent, date=when, url=url)


def android(cache, out):
    page = get_html(ANDROID, cache, "droid")
    releases = json.loads((DATA / "release-index.json").read_text())["systems"]["android"]
    for table in page.select("table"):
        if "Build ID" not in table.get_text(" ", strip=True)[:60]:
            continue
        for row in rows(table):
            if len(row) != 5:
                continue
            build, tag, _, _, patch = row
            match = re.fullmatch(r"android-(\d+)\.(\d+)(?:\.\d+)?_r[\d.]+", tag)
            if not match or not re.fullmatch(r"[A-Za-z0-9.-]+", build):
                continue
            major, minor = match.groups()
            base = major + "." + minor if int(major) < 9 else major
            if (major, minor) == ("12", "1"):
                base = "12L"
            if base not in releases:
                continue
            key = tag.removeprefix("android-") + " · " + build
            record = dict(base=base, build=build, url=ANDROID)
            if re.fullmatch(r"\d{4}-\d\d-\d\d", patch):
                record["patch"] = patch
            out[key] = record


def main():
    parser = ArgumentParser()
    parser.add_argument("--cache", type=Path)
    cache = parser.parse_args().cache
    if cache:
        cache.mkdir(parents=True, exist_ok=True)
    catalog = json.loads((DATA / "platforms.json").read_text())
    updates = {k: {} for k in catalog}
    windows(cache, updates["windows"], catalog["windows"])
    apple(cache, updates, catalog)
    android(cache, updates["android"])
    for system, entries in updates.items():
        print(system, len(entries))
        if not entries:
            raise ValueError("No updates found: " + system)
        for record in entries.values():
            if "date" in record:
                date.fromisoformat(record["date"])
    (DATA / "platform-updates.json").write_text(json.dumps(updates, sort_keys=True, ensure_ascii=False, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    main()
