"""Erzeugt natürliche deutsche Sprachaufnahmen (Microsoft Neural Voice) für alle Sätze.

Aufruf (im Ordner Deutsch-Abenteuer):
    pip install edge-tts
    node tools/phrases.js
    python tools/generate_audio.py

Schreibt audio/<id>.mp3, audio/bundle-<n>.mp3 (alle Aufnahmen gebündelt) und
audio/manifest.js. Vorhandene Aufnahmen werden übersprungen.
"""
import asyncio
import hashlib
import json
import pathlib
import sys

import edge_tts

VOICE = "de-DE-KatjaNeural"
RATE = "-10%"
BUNDLES = 4
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "audio"


def file_id(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:12]


async def make(text: str, sem: asyncio.Semaphore, failed: list) -> None:
    target = OUT / (file_id(text) + ".mp3")
    if target.exists() and target.stat().st_size > 0:
        return
    async with sem:
        for attempt in range(3):
            try:
                await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(target))
                return
            except Exception as e:  # Netzwerkfehler: erneut versuchen
                if attempt == 2:
                    failed.append((text, str(e)))
                    if target.exists():
                        target.unlink()
                await asyncio.sleep(1.5)


async def main() -> None:
    phrases = json.loads((ROOT / "tools" / "phrases.json").read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True)
    sem = asyncio.Semaphore(6)
    failed: list = []
    await asyncio.gather(*(make(p, sem, failed) for p in phrases))
    manifest = {p: file_id(p) for p in phrases if (OUT / (file_id(p) + ".mp3")).exists()}

    # Alle Aufnahmen in wenige Bündel packen (Artifact-Seiten erlauben nur ~500 Dateien).
    ids = sorted(set(manifest.values()))
    per = -(-len(ids) // BUNDLES)
    index = {}
    for b in range(BUNDLES):
        data = bytearray()
        for i in ids[b * per:(b + 1) * per]:
            raw = (OUT / (i + ".mp3")).read_bytes()
            index[i] = [b, len(data), len(raw)]
            data += raw
        (OUT / f"bundle-{b}.mp3").write_bytes(bytes(data))

    (OUT / "manifest.js").write_text(
        "/* automatisch erzeugt von tools/generate_audio.py */\nwindow.AUDIO_FILES = "
        + json.dumps(manifest, ensure_ascii=False, indent=0) + ";\nwindow.AUDIO_BUNDLES = "
        + json.dumps(index, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print(f"{len(manifest)} von {len(phrases)} Aufnahmen bereit.")
    for text, err in failed[:10]:
        print("Fehler:", text, err, file=sys.stderr)


if __name__ == "__main__":
    asyncio.run(main())
