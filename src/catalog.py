import json
from pathlib import Path


description = (
    "Every Spotify track gets its own vinyl. Watch the arm lift and a new record "
    "slide in. Match the turntable to the album art or your theme. github.com/Bauliere"
)
spanish = (
    "Cada canción de Spotify tiene su vinilo. La aguja se levanta y entra el "
    "siguiente disco. Combina el tocadiscos con la portada o tu tema. github.com/Bauliere"
)

_guide = """# Surco

A record player for Spotify on [OmaLauncher](https://github.com/SimonSchubert/omalauncher). Each track gets a record. The arm returns to its rest before the record lifts off the platter, and follows playback as the new record spins.

[Try the controls in your browser](https://bauliere.github.io/surco/) with silent sample tracks.

## On your home screen

Give Surco a 4 × 4 space, start a track in Spotify, then tap the record if prompted to grant notification access to OmaLauncher. Surco reads the Spotify session selected by Android. It needs OWL 23 or later. It runs locally without a Spotify login in the widget, a Linux environment or a separate service.

- Tap the record or center key to pause and resume. The adjacent keys switch records. If a song changes outside Surco, the outgoing disc has a printed title label.
- Tap the display to open Spotify. Tap the clock to switch between elapsed and remaining time. Tap the scale to seek when the player allows it.
- Tap the crossed arrows to shuffle. Swipe up on that key for Smart Shuffle. Available actions depend on the session. Surco opens the player if the requested action is unavailable.
- Switch between 33⅓ and 45 rpm to adjust the visual speed. Audio playback stays at its original speed.
- Slide the control at the bottom left to choose ivory, OH NO SYZYGY!, EVA 01, rose, the Oma theme (A) or album colors (record). The last setting uses Android 13 or later and falls back to the Oma theme without artwork or shader support.

The previews use original sample artwork and simulated playback. The themed previews show the slider in position A.

[Source code](https://github.com/Bauliere/surco) · [Instagram @Bauliere_](https://www.instagram.com/Bauliere_/) · MIT © 2026 Bauliere
"""


def write_catalog(out: Path) -> None:
    if not all(10 <= len(text) <= 200 for text in (description, spanish)):
        raise ValueError("Store descriptions must contain 10 to 200 characters.")

    folder = out / "widgets" / "bauliere" / "surco"
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "README.md").write_text(_guide, encoding="utf-8", newline="\n")

    translation = out / "i18n" / "es.json"
    translation.parent.mkdir(parents=True, exist_ok=True)
    catalog = json.loads(translation.read_text(encoding="utf-8")) if translation.exists() else {}
    entry = catalog.setdefault("widgets", {}).setdefault("bauliere/surco", {})
    entry["description"] = spanish
    entry.setdefault("source", {})["description"] = description
    translation.write_text(
        json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n"
    )
