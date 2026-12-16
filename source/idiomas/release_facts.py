"""Extract technical values explicitly tied to individual releases."""
import re


def release_facts(soup, systems):
    result = {}

    def add(system, version, url, **values):
        if version in systems.get(system, {}) and values:
            result.setdefault(system, {})[version] = {"source": url, "values": values}

    for system, url, column in (
        ("rhel", "https://access.redhat.com/articles/red-hat-enterprise-linux-release-dates", -1),
        ("rocky", "https://docs.rockylinux.org/releases/", 2),
        ("alma", "https://wiki.almalinux.org/release-notes/", 4),
    ):
        for row in soup(url).select("tr"):
            cells = [td.get_text(" ", strip=True) for td in row.select("td")]
            if len(cells) <= max(column, 1):
                continue
            number = re.fullmatch(r"(?:RHEL )?(\d+\.\d+)", cells[0])
            kernel = re.match(r"^\d+\.\d+\.\d+(?:[-.][A-Za-z0-9_+]+)*", cells[column])
            if number and kernel:
                add(system, number[1], url, kernel=kernel[0])

    android = "https://source.android.com/docs/setup/reference/build-numbers"
    for row in soup(android).select("tr"):
        cells = [td.get_text(" ", strip=True) for td in row.select("td")]
        if len(cells) < 3 or not re.fullmatch(r"\d+(?:\.\d+){0,2}", cells[1]):
            continue
        api = re.search(r"API level (\d+(?:\.\d+)?)", cells[2])
        if not api:
            continue
        code, version = cells[:2]
        quarterly = re.search(r"QPR\s*(\d+)", code)
        if quarterly:
            version += f" QPR{quarterly[1]}"
        if re.fullmatch(r"Android\s*12L", code):
            version = "12L"
        add("android", version, android, api=api[1])

    kali = "https://www.kali.org/releases/"
    for row in soup(kali).select("li"):
        text = row.get_text(" ", strip=True)
        number = re.match(r"Kali (\d{1,4}\.\d+(?:\.\d+)?[a-z]?) - ", text)
        if not number:
            continue
        kernel = re.search(r"\bKernel (\d+\.\d+(?:\.\d+)?)", text)
        desktop = re.search(r"\b(Xfce \d+\.\d+(?:\.\d+)?)", text)
        values = {}
        if kernel:
            values["kernel"] = kernel[1]
        if desktop:
            values["desktop"] = desktop[1]
        add("kali", number[1], kali, **values)
    return result
