#!/usr/bin/env python3
"""Escaneo de secretos antes de publicar (fuente + builds). Sale con código 1 si encuentra algo.

Usa el patrón pedido por Priscila. Los únicos hallazgos que se aceptan son FALSOS POSITIVOS VERIFICADOS
de librerías de terceros (no son claves), listados abajo con su motivo y una firma exacta del contexto.
Cualquier otro hallazgo bloquea la publicación.
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATTERN = re.compile(r"""AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9]{20,}|private_key|-----BEGIN|apiKey\s*[:=]\s*['"][A-Za-z0-9]|firebaseio\.com|appspot\.com|ghp_|xox[bp]-""")
SKIP_DIRS = {'node_modules', '.git', '_privado'}
SKIP_FILES = {'scan-secrets.py', 'scan-secrets.sh', 'PROGRESO.md'}

# (archivo que contiene..., regex del contexto, motivo)
KNOWN_FALSE_POSITIVES = [
    ('exceljs', r'"-----BEGIN "\+\w+\.label\+"-----"', 'ExcelJS: arma el encabezado PEM de un certificado (código de la librería, no una clave)'),
    ('exceljs', r'/\^-----BEGIN \(\(\?:\.\*\? KEY\)\|CERTIFICATE\)-----', 'ExcelJS: expresión regular para reconocer PEM (código de la librería)'),
    ('excel-', r'"-----BEGIN "\+\w+\.label\+"-----"', 'ExcelJS (chunk "excel"): encabezado PEM armado por la librería'),
    ('excel-', r'/\^-----BEGIN \(\(\?:\.\*\? KEY\)\|CERTIFICATE\)-----', 'ExcelJS (chunk "excel"): regex PEM de la librería'),
    ('tesseract', r'^[A-Za-z0-9+/=]{30}AIza[A-Za-z0-9+/=]{20,}', 'Tesseract OCR: binario WebAssembly en base64 (la secuencia "AIza" aparece por azar)'),
    ('assets/lib-', r'^[A-Za-z0-9+/=]{30}AIza[A-Za-z0-9+/=]{20,}', 'Tesseract/PDF.js empaquetado: datos binarios en base64'),
]

def triage(path, text, m):
    ctx = text[max(0, m.start() - 30): m.end() + 40]
    for frag, rx, why in KNOWN_FALSE_POSITIVES:
        if frag in path and re.search(rx, ctx):
            return why
    return None

def main():
    real, fp = [], []
    for base, dirs, files in os.walk(ROOT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for f in files:
            if f in SKIP_FILES:
                continue
            p = os.path.join(base, f)
            try:
                text = open(p, encoding='utf-8', errors='ignore').read()
            except Exception:
                continue
            for m in PATTERN.finditer(text):
                rel = os.path.relpath(p, ROOT)
                why = triage(rel, text, m)
                (fp if why else real).append((rel, m.group(0)[:40], why))
    if fp:
        print(f'Falsos positivos verificados de librerías ({len(fp)}):')
        for rel, hit, why in sorted(set(fp)):
            print(f'  - {rel}: "{hit}" → {why}')
    if real:
        print(f'\n✗ HALLAZGOS SIN RESOLVER ({len(real)}): NO publicar.')
        for rel, hit, _ in real[:200]:
            print(f'  - {rel}: {hit}')
        sys.exit(1)
    print('\n✓ Escaneo limpio (fuente + dist): no hay claves ni URLs de backend.')

if __name__ == '__main__':
    main()
