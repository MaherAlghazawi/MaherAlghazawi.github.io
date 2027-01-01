# Maher Alghazawi · ماهر الغزاوي

AI & Automation Engineer in Damascus, Syria · مهندس ذكاء اصطناعي وأتمتة في دمشق، سوريا

A bilingual portfolio of production automations, AI products and robotics projects. The case studies document the problem, my role, an engineering decision and the result.

[English portfolio](https://maheralghazawi.com/) · [معرض الأعمال بالعربية](https://maheralghazawi.com/ar/) · [All projects](https://maheralghazawi.com/projects/) · [Résumé (English PDF)](https://maheralghazawi.com/maher-alghazawi-cv.pdf) · [السيرة الذاتية بالعربية (PDF)](https://maheralghazawi.com/maher-alghazawi-cv-ar.pdf)

[About me](https://maheralghazawi.com/about/) · [من أنا](https://maheralghazawi.com/ar/about/) · [Technical blog](https://maheralghazawi.com/blog/) · [المدوّنة التقنية](https://maheralghazawi.com/ar/blog/)

## Try a workflow

[Check a synthetic batch](https://maheralghazawi.com/projects/gcc-lead-generation/#dedup-demo) · [Node.js example and importable n8n workflow](examples/lead-dedup/) · [جرّب منع التكرار بالعربية](https://maheralghazawi.com/ar/projects/gcc-lead-generation/#dedup-demo)

Run the [CRM example](examples/lead-dedup/) from the repository root with Node.js 20 or later. It uses four synthetic records and runs offline.

```sh
node examples/lead-dedup/index.mjs
```

The first pass adds one contact. Replaying the batch after saving adds zero. The [n8n workflow](examples/lead-dedup/workflow.json) also simulates a failed write and a retry.

شغّل الأمر أعلاه من جذر المستودع. تُضاف جهة اتصال واحدة، وعند إعادة الدفعة بعد الحفظ لا يُضاف أي سجل جديد. يعرض مسار n8n أيضًا ما يحدث إذا تعذّر الحفظ في المحاولة الأولى.

## Project evidence

- **Production automation** · [Recruiting](https://maheralghazawi.com/projects/ai-recruiting/#recruiting-workflows), [GCC lead generation](https://maheralghazawi.com/projects/gcc-lead-generation/#leads-workflows), [social content](https://maheralghazawi.com/projects/content-automation/#content-workflows) and [Odoo sales support](https://maheralghazawi.com/projects/odoo-automation/#odoo-workflows). The portfolio includes 17 dark-mode editor screenshots, bilingual descriptions, and vector diagrams across the four projects.
- **Smart Transport Assistant** · [Botpress screenshots](https://maheralghazawi.com/projects/smart-transport/#smart-transport-screenshots) show the routing menu, driver registration, approved-driver services and passenger booking.
- **Mualimi** · [Product walkthrough](https://maheralghazawi.com/projects/mualimi/) with a screenshot from the published app and separately labelled prototype images.
- **Arabic subtitle generator** · [Case study](https://maheralghazawi.com/projects/arabic-subtitles/) and [open-source code](https://github.com/MaherAlghazawi/arabic-subtitle-pipeline) for a tool that turns English speech into timed Arabic subtitles. 78.3% of subtitles met every display rule on a measured test clip with version 0.7, at about 3 US cents per video minute.
- **Robotics** · [Warehouse robot](https://maheralghazawi.com/projects/robotics/#arc9), awarded bronze at ARC9 Syria.

[![OCR and candidate-profile analysis in the dark n8n editor](assets/img/projects/n8n-cv-detail-dark.webp)](https://maheralghazawi.com/projects/ai-recruiting/#recruiting-screenshots)

The screenshots show the n8n editor with workflow groups expanded. The export-based vector diagrams can be enlarged to read node labels, and the pages show a close-up of each (`assets/n8n/preview/`). Internal URL and configuration details are obscured where they appear in the editor.

## Site structure

| Path | Purpose |
| --- | --- |
| [index.html](index.html) and [ar/index.html](ar/index.html) | English and Arabic entry points and page metadata |
| [projects/](projects/) and [ar/projects/](ar/projects/) | Project catalog and individual case-study pages |
| [_layouts/portfolio.html](_layouts/portfolio.html) | Shared portfolio layout and project copy |
| [_includes/](_includes/) | Reusable case-study and image components |
| [_data/project_catalog.json](_data/project_catalog.json) | Bilingual card copy, technologies, keywords and legacy anchors |
| [_data/project_workflows.json](_data/project_workflows.json) | Workflow titles, descriptions and image metadata in both languages |
| [_data/analytics.json](_data/analytics.json) | GoatCounter account code for [assets/visits.js](assets/visits.js). Leave it empty to count nothing |
| [_data/transport_images.json](_data/transport_images.json) | Bilingual Botpress image captions |
| [assets/n8n/](assets/n8n/) | Zoomable SVG diagrams, editor screenshots and downloadable WebP images |

## Adding bilingual articles

Use matching folders under [blog/](blog/) and [ar/blog/](ar/blog/). Each article uses the portfolio layout and a Markdown body. Set the paired paths, independent title and description, publication date, last substantive edit date, and the same project slug and story key in both languages. The layout builds the blog index, author links, project references and structured data from that metadata. Keep the exercise in [_data/case_notes.json](_data/case_notes.json) aligned with the case study.

Both sitemaps include the portfolio pages automatically. The site check tests reciprocal language links, unique titles and descriptions, author identity, article links and navigation from the home page. Keep the Google verification file and the public IndexNow key file at the root when publishing.

## Preview locally

The site uses Jekyll and publishes from the `main` branch through GitHub Pages. With [Jekyll installed](https://jekyllrb.com/docs/installation/), run `jekyll serve` in the repository root. Open `http://localhost:4000/` for English and `http://localhost:4000/ar/` for Arabic. When editing a case study, update both languages in the shared template or its data file.

يوثّق هذا المستودع بنية المعرض ومواده المرئية. لقراءة دراسات الحالة بالعربية، افتح [النسخة العربية من الموقع](https://maheralghazawi.com/ar/).


## Checking a change

Jekyll 3.10 and Python 3.9+ can check both languages locally without contacting external services.

```sh
jekyll build --safe
python3 _checks/site.py _site
node --check assets/portfolio.js
node --check assets/project-search.js
node --check assets/project-demos.js
node --check assets/workflow-viewer.js
node examples/lead-dedup/index.mjs
```

The check compares both sitemaps, follows internal links and legacy fragments, and checks language pairs, structured data, image dimensions and the theme script’s CSP hash. If you change the inline theme bootstrap, update the matching SHA-256 source in the layout. The browser hashes the exact text between the script tags, including newlines.

When adding a case study, add the English and Arabic pages and an entry in the project catalog. Supply a localized prompt in `_data/contact.json`. Check the search field in both languages and test the case links, gallery and diagrams with a keyboard. Project search and the demos run entirely in the browser. The layout loads their deferred scripts only on the pages that use them. Keep both résumé URLs stable when updating the PDFs. The home page offers the matching language and the about page and footer offer both versions.

### Browser regression checks

The optional Playwright check exercises search in both languages, back navigation, touch swipes, keyboard controls, mouse dragging and phone rotation. It uses Chromium with mobile and desktop viewports. Run these commands in a Python virtual environment with Jekyll serving the site in another terminal.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 _checks/browser.py http://127.0.0.1:4000
```

Set `CHROMIUM_PATH` to use an existing Chromium installation. Search terms are stored in the URL fragment so the server does not receive them. The category links restore the complete list.

### Font subsets

The common Arabic characters use smaller WOFF2 subsets. CSS loads the original Noto files for extended characters. Keep the two sets of Unicode ranges in sync with the 404 page. Both subsets retain the original layout features, including contextual letter forms and mark positioning. The [Noto license](assets/fonts/Noto-Sans-Arabic-LICENSE.txt) covers the original fonts and the subsets.

The portfolio uses a smaller DM Sans file for common Latin characters and punctuation. The English about page also uses a subset for the Arabic name. Keep the character ranges and font preloads in sync with `assets/portfolio.css` and `_layouts/portfolio.html`.

To regenerate the subsets, install FontTools with Brotli support and run the following in the repository root.

```sh
for weight in 400 700; do
  pyftsubset "assets/fonts/noto-arabic-$weight.woff2" \
    --output-file="assets/fonts/noto-common-$weight.woff2" \
    --unicodes='U+0600-0671,U+200C-200F,U+20,U+25CC' \
    --flavor=woff2 --layout-features='*' --name-IDs='*' --name-languages='*'
done
pyftsubset assets/fonts/noto-common-400.woff2 \
  --output-file=assets/fonts/noto-name-400.woff2 --text="ماهر الغزاوي" \
  --flavor=woff2 --layout-features='*' --name-IDs='*' --name-languages='*'
pyftsubset assets/fonts/dm-sans.woff2 \
  --output-file=assets/fonts/dm-common.woff2 \
  --unicodes='U+0020-007E,U+00A0,U+00A9,U+00AB,U+00B2,U+00B7,U+00BB,U+00E9,U+2010-2027,U+2212' \
  --flavor=woff2 --layout-features='*' --name-IDs='*' --name-languages='*'
```

## Copyright

© 2026 Maher Alghazawi. All rights reserved. The code, text, design and images in this repository may not be reused or republished without my written permission. Third-party materials, including the fonts in [assets/fonts/](assets/fonts/), company names and certificates, belong to their respective owners and keep their own licenses.

© 2026 ماهر الغزاوي. جميع الحقوق محفوظة. لا يجوز إعادة استخدام الكود أو النصوص أو التصميم أو الصور الموجودة في هذا المستودع أو إعادة نشرها دون إذن كتابي مني. أما مواد الجهات الأخرى، ومنها الخطوط وأسماء الشركات والشهادات، فتبقى حقوقها لأصحابها وتخضع لتراخيصها.

## Service pages and measurement

The three offers in `_data/services.json` link to matching pages under
`services/` and `ar/services/`. Keep both locales in sync. The calculator
runs locally. It values saved hours less monthly running costs, excluding
setup costs. No input values are logged. After the usual checks, run
`python3 _checks/services.py http://127.0.0.1:4000`.

Booking clicks now use `book-call-{en|ar}-{hero|footer}` in place of
`book-call`. Sum the four when comparing against that older series.
The first CRM sample run and first replay count once per page load as
`dedup-start-{en|ar}` and `dedup-complete-{en|ar}`. These events measure
interactions, not unique visitors or successful appointments.

For confirmed calls, use the booking provider's current records for a
specific creation period. Check that the source tags survive a completed
booking before relying on attribution. If unavailable, keep confirmed
totals separate and report website attribution as unknown.
For local reconciliation prepare a private CSV outside this repository,
one row per booking with its latest status. Use only these columns:

```csv
booking_id,status,utm_source,utm_campaign,utm_content
sample-1,accepted,maheralghazawi.com,apollo-crm,ar-footer
sample-2,cancelled,maheralghazawi.com,portfolio,en-hero
```

Run `python3 _checks/bookings.py /path/to/private.csv`. The adapter accepts
normalized accepted or confirmed statuses, rejects duplicate IDs and
only prints aggregates. Leave missing tags blank. Do not commit exports.
Compare equal periods by language and placement, and count only bookings
with a verified site source when computing bookings per 100 visits.
