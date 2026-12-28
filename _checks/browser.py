"""Optional Playwright regression tests. Pass the running site's origin as argv[1]."""
import os
import sys
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ORIGIN = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://127.0.0.1:4000'


def check_search(page, prefix):
    page.goto(ORIGIN + prefix + '/projects/')
    field = page.locator('#project-search')
    cards = page.locator('.catalog-card:visible')
    total = cards.count()
    assert total > 0
    results = {}
    for term in ('أتمتة', 'automation', 'ذكاء اصطناعي', 'AI', 'تيليغرام', 'Telegram',
                 'مُعَلّمي', 'CV OCR', 'واتس اب', 'WhatsApp', 'الأتمتة',
                 'الذكاء الاصطناعي', 'artificial intelligence'):
        field.fill(term)
        results[term] = cards.locator('a').evaluate_all(
            "links => links.map(link => link.pathname.replace(/^\\/ar\\//, '/'))")
        assert results[term], term
    for term, other in [('أتمتة', 'automation'), ('ذكاء اصطناعي', 'AI'),
                        ('تيليغرام', 'Telegram'), ('واتس اب', 'WhatsApp'),
                        ('الأتمتة', 'automation'), ('الذكاء الاصطناعي', 'artificial intelligence')]:
        assert results[term] == results[other], term

    field.fill('xyz-unmatched-987')
    expect(cards).to_have_count(0)
    expect(page.locator('#result-count')).not_to_be_empty()
    field.press('Escape')
    expect(cards).to_have_count(total)
    field.fill('CV OCR')
    expect(cards).to_have_count(1)
    assert not urlsplit(page.url).query
    field.press('Enter')
    expect(cards.locator('a')).to_be_focused()
    page.keyboard.press('Enter')
    page.wait_for_url('**/projects/ai-recruiting/')
    page.go_back()
    expect(field).to_have_value('CV OCR')
    page.reload()
    expect(cards).to_have_count(1)
    page.locator('#language-link').click()
    expect(page.locator('html')).to_have_attribute('lang', 'en' if prefix else 'ar')
    expect(field).to_have_value('CV OCR')
    expect(cards).to_have_count(1)
    page.locator('.categories a[href="#robotics"]').click()
    expect(page.locator('#robotics')).to_be_visible()
    expect(field).to_have_value('')
    expect(cards).to_have_count(total)
    return results


def check_gallery(page, prefix, mobile):
    page.goto(ORIGIN + prefix + '/projects/mualimi/')
    opener = page.locator('.gallery.phones a').first
    opener.focus()
    opener.press('Enter')
    image = page.locator('#viewer-img')
    image.evaluate('img => img.decode()')
    count = page.locator('#gallery-position')
    expect(count).to_have_text('1 / 3')
    if mobile:
        cdp = page.context.new_cdp_session(page)
        rect = image.bounding_box()
        x = round(rect['x'] + rect['width'] / 2)
        y = round(rect['y'] + rect['height'] / 2)
        direction = 1 if prefix else -1
        for offset in range(-60, 61, 10):
            cdp.send('Input.dispatchTouchEvent', {
                'type': 'touchStart' if offset == -60 else 'touchMove',
                'touchPoints': [{'x': x + direction * offset, 'y': y}]
            })
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        cdp.detach()
    else:
        page.keyboard.press('ArrowLeft' if prefix else 'ArrowRight')
    expect(count).to_have_text('2 / 3')
    page.locator('#gallery-prev').click()
    expect(count).to_have_text('1 / 3')
    page.keyboard.press('Escape')
    expect(opener).to_be_focused()


def check_workflow(page, prefix, mobile):
    page.goto(ORIGIN + prefix + '/projects/ai-recruiting/')
    page.locator('.workflow-diagram summary').first.click()
    page.locator('.workflow-diagram [data-workflow-image]').first.click()
    page.locator('#workflow-img').evaluate('img => img.decode()')
    page.locator('#workflow-next').click()
    expect(page.locator('#workflow-stage bdi')).to_have_text('2 / 6')
    page.locator('#workflow-larger').click()
    viewport = page.locator('#workflow-viewport')
    center = 'v => v.scrollLeft + v.clientWidth / 2'
    before = viewport.evaluate(center)
    if mobile:
        page.set_viewport_size({'width': 820, 'height': 390})
        page.wait_for_function("""() => {
            const v = document.querySelector('#workflow-viewport');
            return v.clientWidth > 700;
        }""")
        page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
        assert abs(viewport.evaluate(center) - before) <= 2
    else:
        rect = viewport.bounding_box()
        x, y = rect['x'] + 300, rect['y'] + 90
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x - 100, y, steps=6)
        page.mouse.up()
        assert abs(viewport.evaluate(center) - before - 100) <= 2
    page.locator('#workflow-fit').click()
    expect(page.locator('#workflow-focus')).to_be_hidden()
    page.keyboard.press('Escape')
    expect(page.locator('#workflow-viewer')).to_be_hidden()


def check_service_examples(page, prefix):
    base = ORIGIN + prefix + "/projects/"
    page.goto(base + "odoo-automation/#stock-example")
    stock = page.locator("#stock-example")
    expect(stock).to_have_attribute("open", "")
    for reply, result in (("price", ("No order yet", "لم يُسجّل")),
                          ("one", ("One cartridge confirmed", "وافق العميل")),
                          ("decline", ("Offer declined", "رفض العميل"))):
        stock.locator(f'[data-reply="{reply}"]').click()
        expect(stock.locator('[aria-pressed="true"]')).to_have_count(1)
        expect(stock.locator("#stock-result")).to_contain_text(result[1 if prefix else 0])
    page.goto(base + "gcc-lead-generation/#dedup-demo")
    for count in ("1", "0"):
        page.locator("#lead-next").click()
        assert page.locator("#lead-result").inner_text().endswith(count)
    page.locator("#lead-reset").click()
    expect(page.locator("#lead-result")).to_be_empty()
    page.goto(base + "ai-recruiting/#ocr-example")
    example = page.locator("#ocr-example")
    expect(example).to_have_attribute("open", "")
    expect(example).to_contain_text("CV-014")
    expect(example).to_contain_text("محلل بيانات")


def check_localized_content(page, prefix):
    page.goto(ORIGIN + prefix + '/')
    # Anchor jumps must still reveal sections whose offscreen layout is deferred.
    page.locator('.intro .button[href="#contact"]').click()
    expect(page.locator('#contact')).to_be_in_viewport()
    page.locator('footer a[href="#top"]').click()
    expect(page.locator('.intro')).to_be_in_viewport()
    page.locator('.intro .button[href="#featured"]').click()
    expect(page.locator('#featured')).to_be_in_viewport()
    resume = page.locator('.intro .resume')
    language = 'ar' if prefix else 'en'
    path = '/maher-alghazawi-cv-ar.pdf' if prefix else '/maher-alghazawi-cv.pdf'
    expect(resume).to_have_attribute('hreflang', language)
    expect(resume).to_have_attribute('href', path)
    expect(page.locator('footer a[type="application/pdf"]')).to_have_count(2)
    for slug in ('arabic-subtitles', 'telegram-study-platform'):
        expect(page.locator(f'.more-work a[href="{prefix}/projects/{slug}/"]')).to_be_visible()
    page.locator('.more-work a[href$="/telegram-study-platform/"]').click()
    page.locator('#quiz-demo summary').click()
    output = page.locator('#score-output')
    sign = '٪' if prefix else '%'
    first = page.locator('[aria-labelledby="quiz-q1"] button')
    second = page.locator('[aria-labelledby="quiz-q2"] button')
    for q1, q2, scores in ((1, 0, ('50', '100')), (0, 0, ('0', '50')), (2, 1, ('0', '0'))):
        page.locator('#quiz-reset').click()
        expect(output).to_be_empty()
        first.nth(q1).click()
        expect(output).to_contain_text(' ' + scores[0] + sign)
        # A saved answer cannot be replaced.
        first.nth(1 if q1 != 1 else 0).click()
        expect(output).to_contain_text(' ' + scores[0] + sign)
        expect(first.nth(q1)).to_have_attribute('aria-pressed', 'true')
        second.nth(q2).click()
        expect(output).to_contain_text(' ' + scores[1] + sign)


def check_articles(page, prefix, mobile):
    other = "" if prefix else "/ar"
    page.goto(ORIGIN + prefix + "/")
    if mobile:
        page.locator(".nav-extra summary").click()
    page.locator('.bar a[href$="/blog/"]:visible').click()
    expect(page.locator(".story-list li")).to_have_count(5)
    page.locator(".story-list a").first.click()
    expect(page.locator('article .byline a[rel="author"]')).to_have_attribute("href", prefix + "/about/")
    page.goto(page.url + "#scoring")
    page.locator("#language-link").click()
    expect(page).to_have_url(ORIGIN + other + "/blog/cv-screening-n8n/#scoring")
    expect(page.locator("#scoring")).to_be_in_viewport()
    page.locator(".reading-links a").first.click()
    expect(page.locator(".case-note a").last).to_have_attribute("href", other + "/blog/cv-screening-n8n/")
    page.locator('.site-directory a[href$="/awards/"]').click()
    page.locator('a[href$="/certificates/#trainer"]').click()
    expect(page.locator("#trainer")).to_be_in_viewport()
    page.locator(".gallery a").first.click()
    expect(page.locator("#viewer")).to_be_visible()
    page.locator("#close").click()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    errors = []
    baseline = None
    for width in (360, 1366):
        mobile = width < 500
        for prefix in ('', '/ar'):
            page = browser.new_page(viewport={'width': width, 'height': 820},
                                    is_mobile=mobile, has_touch=mobile)
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
            results = check_search(page, prefix)
            if baseline is None:
                baseline = results
            assert results == baseline
            check_gallery(page, prefix, mobile)
            check_localized_content(page, prefix)
            check_service_examples(page, prefix)
            check_articles(page, prefix, mobile)
            check_workflow(page, prefix, mobile)
            page.close()
            print(width, prefix or '/en', 'passed', flush=True)
    browser.close()
    assert not errors, errors
