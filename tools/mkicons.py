from playwright.sync_api import sync_playwright
import pathlib, base64

root = pathlib.Path('/workspace/work/jiwoo-puppy-quiz')
svg = (root / 'icons/icon.svg').read_text()
b64 = base64.b64encode(svg.encode()).decode()


def page_html(size, maskable=False):
    pad = 0 if not maskable else round(size * 0.12)
    inner = (f'<img src="data:image/svg+xml;base64,{b64}" '
             f'style="width:{size - 2 * pad}px;height:{size - 2 * pad}px;display:block;'
             f'border-radius:{0 if maskable else round(size * 0.227)}px">')
    bg = '#FFD3B0' if maskable else 'transparent'
    return (f'<html><body style="margin:0;background:{bg};display:flex;align-items:center;'
            f'justify-content:center;width:{size}px;height:{size}px">{inner}</body></html>')


with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size, mask in [('icon-192.png', 192, False), ('icon-512.png', 512, False),
                             ('apple-touch-icon.png', 180, False), ('icon-maskable-512.png', 512, True)]:
        pg = b.new_page(viewport={'width': size, 'height': size}, device_scale_factor=1)
        pg.set_content(page_html(size, mask))
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(root / 'icons' / name), omit_background=not mask)
        pg.close()
    b.close()
print('done')
