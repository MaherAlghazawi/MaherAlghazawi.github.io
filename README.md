# Maher Alghazawi · AI & Automation Portfolio

A bilingual portfolio of production automations, AI products and robotics projects. The case studies document the problem, my role, an engineering decision and the result.

[English portfolio](https://maheralghazawi.github.io/) · [معرض الأعمال بالعربية](https://maheralghazawi.github.io/ar/) · [Résumé (English PDF)](https://drive.google.com/file/d/1vUmjALp-WrLHRudwolFB6mHiBnZzfhHM/view)

## Project evidence

- **Production automation** · [Recruiting](https://maheralghazawi.github.io/#recruiting-workflows), [lead generation](https://maheralghazawi.github.io/#leads-workflows), [social content](https://maheralghazawi.github.io/#content-workflows) and [Odoo sales support](https://maheralghazawi.github.io/#odoo-workflows). These four case studies document 17 n8n workflows in total.
- **Smart Transport Assistant** · [Botpress screenshots](https://maheralghazawi.github.io/#smart-transport-screenshots) show the routing menu, driver registration, approved-driver services and passenger booking.
- **Mualimi** · [Product walkthrough](https://maheralghazawi.github.io/#mualimi) with a screenshot from the published app and separately labelled prototype images.
- **Robotics** · [Warehouse management robot](https://maheralghazawi.github.io/#arc9), awarded bronze at ARC9 Syria.

[![OCR and candidate-profile analysis in the dark n8n editor](assets/img/projects/n8n-cv-detail-dark.webp)](https://maheralghazawi.github.io/#recruiting-screenshots)

The n8n diagrams are based on workflow exports and arranged for legibility. The case studies omit credentials, configuration values and execution data.

## Site structure

| Path | Purpose |
| --- | --- |
| [index.html](index.html) and [ar/index.html](ar/index.html) | English and Arabic entry points and page metadata |
| [_layouts/portfolio.html](_layouts/portfolio.html) | Shared portfolio layout and project copy |
| [_includes/](_includes/) | Reusable case-study and image components |
| [_data/project_workflows.json](_data/project_workflows.json) | Workflow titles, descriptions and image metadata in both languages |
| [_data/transport_images.json](_data/transport_images.json) | Bilingual Botpress image captions |
| [assets/n8n/](assets/n8n/) | Zoomable SVG diagrams and downloadable WebP images |

## Preview locally

The site uses Jekyll and publishes from the `main` branch through GitHub Pages. With [Jekyll installed](https://jekyllrb.com/docs/installation/), run `jekyll serve` in the repository root. Open `http://localhost:4000/` for English and `http://localhost:4000/ar/` for Arabic. When editing a case study, update both languages in the shared template or its data file.

يوثّق هذا المستودع بنية المعرض ومواده المرئية. لقراءة دراسات الحالة بالعربية، افتح [النسخة العربية من الموقع](https://maheralghazawi.github.io/ar/).
