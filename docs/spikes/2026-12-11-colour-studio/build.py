"""Exploration only (art-direction DIV-2): builds the colour-studio samples.

Each sample is drawn by the package's cover command from a real spec, then
recoloured for a direction by replacing hex values in the written SVG. The
recolouring is a sketch: it never enters a piece, a spec or the tokens.

Run from the repository root:  python3 -I docs/spikes/2026-12-11-colour-studio/build.py
Needs `npm ci` and Google Chrome (npm run png).
"""

import pathlib
import re
import subprocess

ROOT = pathlib.Path.cwd()
HERE = ROOT / "docs/spikes/2026-12-11-colour-studio"
SPECS = HERE / "specs"
OUT = HERE / "assets"
TMP = HERE / ".tmp"

ACCENT = "#E04E17"   # brand accent today: arrows, pipes, the moon
PLUM = "#5B2A86"     # direction C: the parent's new hue (a candidate)
WHITE = "#FFFFFF"

# sample -> (spec, lang or None)
BASE = {
    "cover": ("test/fixtures/covers/spec-driven-development.json", None),
    "banner": ("test/fixtures/covers/home-banner.json", None),
}

DIRECTIONS = {
    # direction: {sample: (spec, lang, hex map, labels whose text turns white)}
    "hoje": {
        "cover": (*BASE["cover"], {}, []),
        "banner": (*BASE["banner"], {}, []),
        "cb": (SPECS / "cb-today.json", "pt", {}, []),
        "dlq": (SPECS / "dlq-today.json", None, {}, []),
    },
    "a": {  # orange is a state; the parent has no colour of its own
        "cover": (*BASE["cover"], {ACCENT: WHITE}, []),
        "banner": (*BASE["banner"], {ACCENT: WHITE}, []),
        "cb": (SPECS / "cb-today.json", "pt", {}, []),
        "dlq": (SPECS / "dlq-a.json", None, {}, []),
    },
    "b": {  # orange is the brand; no state is orange, blocked is ink
        "cover": (*BASE["cover"], {}, []),
        "banner": (*BASE["banner"], {}, []),
        "cb": (SPECS / "cb-b.json", "pt", {}, ["OPEN"]),
        "dlq": (SPECS / "dlq-b.json", None, {}, ["DLQ"]),
    },
    "c": {  # orange is a state; the parent takes a hue no state uses
        "cover": (*BASE["cover"], {ACCENT: PLUM}, []),
        "banner": (*BASE["banner"], {ACCENT: PLUM}, []),
        "cb": (SPECS / "cb-today.json", "pt", {}, []),
        "dlq": (SPECS / "dlq-a.json", None, {}, []),
    },
}


def run(*args: str) -> None:
    subprocess.run(["npm", "run", "-s", *args], check=True, cwd=ROOT)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    TMP.mkdir(exist_ok=True)
    for direction, samples in DIRECTIONS.items():
        for sample, (spec, lang, hexmap, white_labels) in samples.items():
            raw = TMP / f"{direction}-{sample}.svg"
            cmd = ["cover", "--", str(spec), "--out", str(raw)]
            if lang:
                cmd += ["--lang", lang]
            run(*cmd)
            svg = raw.read_text()
            for old, new in hexmap.items():
                svg = re.sub(old, new, svg, flags=re.IGNORECASE)
            for label in white_labels:
                svg = re.sub(rf'(<text[^>]*?)fill="#121212"([^>]*>{re.escape(label)}</text>)', rf'\1fill="{WHITE}"\2', svg)
            raw.write_text(svg)
            run("png", "--", str(raw), "--out", str(OUT / f"{direction}-{sample}.png"), "--width", "800")
    for f in TMP.iterdir():
        f.unlink()
    TMP.rmdir()


if __name__ == "__main__":
    main()
