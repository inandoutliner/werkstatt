#!/usr/bin/env python3
"""Übernimmt den Zeichentisch (Claude-Artefakt) als Browser-App nach werkstatt/zeichentisch/.

    python3 werkzeuge/zeichentisch.py <Quellordner>

Kopiert app.js, technik.ttf (Barlow, OFL), modelle/ und bilder/ unverändert und passt nur index.html an: three.js und Jost
liegen lokal, dazu Icon und Manifest für den Home-Bildschirm. handschrift.ttf wird NICHT kopiert
(dieses Repo ist öffentlich), Standard ist hier die neutrale Jost. Eigene Schriften lädt man in der App.
"""
import hashlib, pathlib, re, shutil, sys

quelle = pathlib.Path(sys.argv[1])
ziel = pathlib.Path(__file__).resolve().parent.parent / 'zeichentisch'

KOPF = '''<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-title" content="Zeichentisch">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#2456a6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f2a57" media="(prefers-color-scheme: dark)">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" href="apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">'''
JOST = "@font-face{font-family:Jost;src:url(fremd/jost.woff2) format('woff2');font-weight:100 900;font-display:swap}\n"
RAND = '''body{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
'''
# Die abgelegte App bleibt auf dem iPhone oft tagelang offen und lädt nicht von selbst neu.
FRISCH = """<script>
// Beim Öffnen und Zurückkehren nach einem neuen Stand sehen und dann neu laden (nicht, solange Screenshots offen sind)
{const S='STAND',sieh=async()=>{try{
  const n=(await (await fetch(location.pathname,{cache:'reload'})).text()).match(/const S='([0-9a-f]+)'/)?.[1];
  if(n&&n!==S&&sessionStorage.neu!==n&&!document.querySelector('#shots figure')){sessionStorage.neu=n;location.reload()}
}catch(e){}};
sieh();document.addEventListener('visibilitychange',()=>{if(!document.hidden)sieh()})}
</script>
"""

def ersetze(muster, neu, text):
    text, n = re.subn(muster, lambda _: neu, text)
    if n != 1:
        sys.exit(f'index.html hat sich geändert, {n} Treffer für: {muster}')
    return text

h = (quelle / 'index.html').read_text()
h = ersetze(r'<title>.*?</title>', '<title>Zeichentisch</title>', h)
h = ersetze(r'<meta name="claude:search"[^>]*>\n', '', h)
h = ersetze(r'<meta name="viewport"[^>]*>', KOPF, h)
h = ersetze(r'<link href="https://fonts\.googleapis\.com[^>]*>\n', '', h)
h = ersetze(r'<style>\n', '<style>\n' + JOST, h)
h = ersetze(r'@font-face\{font-family:Handschrift;[^}]*\}', JOST.replace('family:Jost', 'family:Handschrift').strip(), h)
h = ersetze(r'</style>', RAND + '</style>', h)
h = ersetze(r'https://cdn\.jsdelivr\.net/npm/three@0\.160\.1/build/three\.min\.js', 'fremd/three.min.js', h)
if rest := re.findall(r'(?:src|href)="?https?://[^" >]+', h):
    sys.exit(f'lädt noch von außen: {rest}')

if 'handschrift.ttf' in h + (quelle / 'app.js').read_text():
    sys.exit('handschrift.ttf wird noch direkt geladen')

# technik.ttf = Barlow Medium für die Bauanleitung, OFL, Lizenztext liegt daneben
for f in ('app.js', 'technik.ttf', 'technik-OFL.txt'):
    shutil.copyfile(quelle / f, ziel / f)
for ordner, art in (('modelle', '*.js'), ('bilder', '*.png')):
    shutil.rmtree(ziel / ordner, ignore_errors=True)
    (ziel / ordner).mkdir()
    for f in sorted((quelle / ordner).glob(art)):
        shutil.copyfile(f, ziel / ordner / f.name)
# Telefonnummern auf Schildern bleiben aus dem öffentlichen Repo draußen
for f in (ziel / 'modelle').glob('*.js'):
    f.write_text(re.sub(r",\['Ph\. [^\]]*\]", '', f.read_text()))
# Kennung aus dem Inhalt, an jede Datei gehängt: neue Stände kommen nie halb aus dem Zwischenspeicher
h = ersetze(r'</body>', FRISCH + '</body>', h)
dateien = sorted(f for o in ('modelle', 'bilder', 'fremd') for f in (ziel / o).iterdir()) + [ziel / 'app.js', ziel / 'technik.ttf']
stand = hashlib.sha256(h.encode() + b''.join(f.read_bytes() for f in dateien)).hexdigest()[:10]
h = re.sub(r'(<script src="[^"]+\.js)"', rf'\1?{stand}"', h).replace("const S='STAND'", f"const S='{stand}'")
(ziel / 'index.html').write_text(h)
print('Stand', stand, 'übernommen:', ', '.join(f.stem for f in sorted((ziel / 'bilder').glob('*.png'))))
