from pathlib import Path
import base64
import json
import zlib
from catalog import description, write_catalog

# Position A uses live Oma colors on Android and a sample palette in the browser.
paints = [
    ("Marfil",        "#f4f2e9", "#d7d4ca", "#f75c23", "#211e18", "#ffcb83", "#dfad74", "#393732"),
    ("OH NO SYZYGY!", "#432b43", "#25192a", "#aa324c", "#fff6fb", "#e3deee", "#ceadc6", "#e3deee"),
    ("EVA 01",        "#8653c0", "#402462", "#adf65c", "#161327", "#c3ff81", "#c8b4fa", "#f5eeff"),
    ("Rosa",          "#ffdae2", "#da8fa7", "#b52f62", "#fff5fb", "#ffcede", "#f6a5c3", "#572239"),
    ("Tema de Oma",   "#304c57", "#10222d", "#7cddc7", "#101d24", "#a7e9d9", "#87cbbd", "#d7f9f0"),
]
oma = ["str.automatic", "mix(background,accent,0.22)", "background", "mix(accent,#ffffff,0.28)", "#141418", "mix(accent,#ffffff,0.58)", "mix(accent,#ffffff,0.42)", "foreground"]
columns = ["paintNames","tops","bases","lights","inks","displays","subtitles","prints"]
fixed = [[json.dumps(v,ensure_ascii=False) if i==0 else v for i,v in enumerate(p)] for p in paints[:-1]]
album = ["str.sleeve", "mix(mix(background,accent,0.22),#000000,0.49)", "mix(background,#000000,0.58)", "mix(accent,#ffffff,0.49)", "#16141a", "#fff1df", "#cfc9d4", "foreground"]
fixed[0][0]="str.ivory"
fixed[3][0]="str.rose"
palette_code = "\n  ".join("let "+name+" = ["+",".join(row[i] for row in fixed+[oma,album])+"]" for i,name in enumerate(columns))


HERE = Path(__file__).resolve().parent
OUT = HERE.parent
folder = OUT / "widgets/bauliere/surco"
write_catalog(OUT)
assets = []
for file in sorted((HERE / "parts").glob("*.webp")):
    name = "tonearm" if file.stem == "arm" else file.stem
    data = base64.b64encode(file.read_bytes()).decode()
    assets.append(f'asset {name} = base64"{data}"')
widget = (HERE/"deck.template").read_text(encoding="utf-8").replace("@PAINTS@",palette_code).replace("@ASSETS@", "\n  ".join(assets))
shader = (HERE/"album.agsl").read_text(encoding="utf-8-sig").strip()
shader = "\n".join(line for line in shader.splitlines() if not line.lstrip().startswith("//"))
widget = widget.replace("@DESCRIPTION@",description).replace("@COVER_SHADER@",shader)
(folder / "widget.owl").write_text(widget, encoding="utf-8", newline="\n")


images = {file.stem: "data:image/webp;base64," + base64.b64encode(file.read_bytes()).decode()
          for file in sorted((HERE / "parts").glob("*.webp"))}
payload = base64.urlsafe_b64encode(zlib.compress(widget.encode(),9,wbits=-15)).decode().rstrip("=")
link = "intent://simonschubert.github.io/omarchy-widgets/w#Intent;scheme=https;package=dev.omalauncher;S.widget=owl1."+payload+";end"
page = (HERE / "preview.html").read_text(encoding="utf-8")
(OUT / "docs").mkdir(exist_ok=True)
(OUT / "docs/index.html").write_text(page.replace("__PALETTE_CODE__", (HERE/"album.js").read_text(encoding="utf-8-sig")).replace("__PAINTS__",json.dumps(paints,ensure_ascii=False)).replace("__PARTS__",json.dumps(images)).replace("__WIDGET__",link),encoding="utf-8",newline="\n")
