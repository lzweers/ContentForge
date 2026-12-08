"""Exercise the actual exported static app with real browser storage, no backend."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from zipfile import ZipFile
import struct
import zlib
from playwright.sync_api import sync_playwright, expect

OUT = Path(__file__).resolve().parents[1] / 'playground' / 'out'
assert (OUT / 'index.html').is_file(), 'Run npm run build:playground first'
assert not (OUT / 'api').exists(), 'Backend routes must not be published'

def chunk(kind, data):
    return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))

png = (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', 2, 2, 8, 2, 0, 0, 0))
       + chunk(b'IDAT', zlib.compress(b'\x00\xff\x00\x00\x00\xff\x00' * 2)) + chunk(b'IEND', b''))

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(OUT)))
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
errors, unexpected = [], []

def route(request):
    url = request.request.url
    if not url.startswith(origin + '/') or url.startswith(origin + '/api/'):
        unexpected.append(url)
        request.abort()
    else:
        request.continue_()

try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={'width': 1500, 'height': 1000}, accept_downloads=True)
        context.route('http://**/*', route)
        context.route('https://**/*', route)
        page = context.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(origin)
        expect(page.get_by_text('Browser-Speicher bereit.', exact=True)).to_be_visible(timeout=30000)
        expect(page.locator('.cf-website-option')).to_have_count(10)
        page.get_by_role('searchbox', name='Website-Vorlagen suchen').fill('Friseur')
        page.locator('.cf-website-option button').click()
        page.get_by_role('button', name='+ Website erstellen').click()
        expect(page.locator('.cf-page-row')).to_have_count(8)
        page.reload()
        page.get_by_role('button', name='Website öffnen →').click()
        expect(page.locator('.cf-page-row')).to_have_count(8)
        page.get_by_role('button', name='Website bearbeiten →').click()
        expect(page.locator('.workspace')).to_be_visible()
        page.get_by_role('button', name='Medien', exact=True).click()
        expect(page.get_by_text('Bibliothek geladen.', exact=True)).to_be_visible()
        page.locator('input[accept="image/png,image/jpeg,image/webp"]').set_input_files({'name':'test.png','mimeType':'image/png','buffer':png})
        expect(page.get_by_text('test.png', exact=True)).to_be_visible(timeout=20000)
        expect(page.locator('.media-card img')).to_have_count(1)
        page.get_by_role('button', name='Projekte', exact=True).click()
        expect(page.get_by_role('button', name='Gesamte Website als ZIP ↓')).to_be_visible()
        page.get_by_role('button', name='Projektmedien').click()
        expect(page.get_by_text('test.png', exact=True)).to_be_visible()
        with page.expect_download() as download:
            page.get_by_role('button', name='Gesamte Website als ZIP ↓').click()
        with ZipFile(download.value.path()) as archive:
            assert 'index.html' in archive.namelist()
            assert 'quality-report.json' in archive.namelist()
        page.reload()
        page.get_by_role('button', name='Website öffnen →').click()
        page.get_by_role('button', name='Projektmedien').click()
        expect(page.get_by_text('test.png', exact=True)).to_be_visible()
        page.get_by_role('button', name='← Alle Websites').click()
        page.get_by_role('searchbox', name='Website-Vorlagen suchen').fill('Blog')
        page.locator('.cf-website-option button').click()
        page.get_by_role('button', name='+ Website erstellen').click()
        page.get_by_role('button', name='Inhalte', exact=True).click()
        expect(page.get_by_text('3 von 3 Datensätzen', exact=True)).to_be_visible()
        expect(page.get_by_text('Journal-Beiträge', exact=True)).to_be_visible()
        independent = browser.new_context()
        independent.route('http://**/*', route)
        independent.route('https://**/*', route)
        other = independent.new_page()
        other.goto(origin)
        expect(other.get_by_text('Browser-Speicher bereit.', exact=True)).to_be_visible()
        expect(other.get_by_role('button', name='Website öffnen →')).to_have_count(0)
        independent.close()
        page.on('dialog', lambda d: d.accept())
        page.get_by_role('button', name='Sandbox zurücksetzen').click()
        expect(page.get_by_text('Browser-Speicher bereit.', exact=True)).to_be_visible()
        expect(page.get_by_role('button', name='Website öffnen →')).to_have_count(0)
        assert not errors, errors
        assert not unexpected, unexpected
        browser.close()
    print('Playground: static build, projects, reload, media, ZIP, CMS, independent contexts and reset passed without backend requests.')
finally:
    server.shutdown()
    server.server_close()
