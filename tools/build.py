"""Assemble index.html from src/ (run tools/build-map-data.js first to create src/map-data.js)."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
ui = (root / 'src/ui.template.html').read_text()
ui = ui.replace('/*__DATA__*/', (root / 'src/map-data.js').read_text()).replace('/*__CORE__*/', (root / 'src/orbit-core.js').read_text())
head = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n</head><body>\n'
(root / 'index.html').write_text(head + ui + '\n</body></html>\n')
print('index.html written')
