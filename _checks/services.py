"""Run against the Jekyll preview just like browser.py. No external requests."""
import os
import sys
from urllib.parse import urlsplit, parse_qs

from playwright.sync_api import sync_playwright, expect

origin = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://127.0.0.1:4000'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for lang in ['en', 'ar']:
        root = origin + ('/ar/' if lang == 'ar' else '/')
        page = browser.new_page(reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(root)
        expect(page.locator('.service-grid .button')).to_have_count(3)
        page.locator('.demo-link').click()
        expect(page.locator('#lead-next')).to_be_visible()
        for slug in ['apollo-crm', 'cv-screening', 'whatsapp-odoo']:
            page.goto(root + 'services/' + slug + '/')
            for width in [320, 390, 768, 1440]:
                page.set_viewport_size({'width':width, 'height':900})
                page.evaluate('document.fonts.ready')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, page.url)
            link = page.locator('#contact a[href^="https://cal.com/"]').get_attribute('href')
            tags = parse_qs(urlsplit(link).query)
            assert tags['utm_campaign'] == [slug] and tags['utm_content'] == [lang+'-footer']
            fields = page.locator('.estimate input')
            net = page.locator('#net')
            initial = net.inner_text()
            assert '704' in initial or '٧٠٤' in initial
            fields.nth(4).fill('800')
            assert '-' in net.inner_text()
            fields.nth(3).fill('101')
            expect(net).to_have_text('—')
            fields.nth(3).fill('0')
            fields.nth(1).fill('1.5')
            expect(net).to_have_text('—')
            page.locator('#estimate-reset').click()
            expect(net).to_have_text(initial)
            page.locator('.scope-actions a').last.click()
            expect(page.locator(page.url.split('/')[-1])).to_have_attribute('open','')
            print(lang, slug, 'OK')
        assert not errors, errors
        page.close()
    browser.close()
