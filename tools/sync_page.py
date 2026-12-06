#!/usr/bin/env python3
"""Adopta el código de la página publicada en el artefacto (proyecto English Teacher).

Uso:  python3 -I tools/sync_page.py RUTA/index.html_del_artefacto
Extrae el cuerpo de la página, sustituye los datos embebidos por __SEED__ y lo
compara con src/app.html. Si difiere, lo escribe y dice qué ha cambiado.
Salida (JSON): {"changed": bool, "added_lines": n, "removed_lines": n, "external_urls": [...]}
Revisa siempre el diff (git diff src/app.html) antes de publicar: el código
del artefacto pasa a ser el de la app del móvil.
"""
import difflib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src", "app.html")

page = open(sys.argv[1], encoding="utf-8").read()
if "<body>" in page:
    page = page.split("<body>", 1)[1].rsplit("</body>", 1)[0]
page = re.sub(r'(<script id="seed" type="application/json">).*?(</script>)', r"\1__SEED__\2", page, flags=re.S)
page = page.strip() + "\n"
if "__SEED__" not in page:
    sys.exit("La página del artefacto no tiene el bloque de datos <script id=\"seed\">: no se adopta.")
cur = open(SRC, encoding="utf-8").read()
if page == cur:
    print(json.dumps({"changed": False}))
    sys.exit(0)
d = list(difflib.unified_diff(cur.splitlines(), page.splitlines(), lineterm=""))
urls = sorted(set(re.findall(r"https?://[^\"' )<>]+", page)) - set(re.findall(r"https?://[^\"' )<>]+", cur)))
open(SRC, "w", encoding="utf-8").write(page)
print(json.dumps({"changed": True,
                  "added_lines": sum(1 for l in d if l.startswith("+") and not l.startswith("+++")),
                  "removed_lines": sum(1 for l in d if l.startswith("-") and not l.startswith("---")),
                  "external_urls": urls}, ensure_ascii=False))
