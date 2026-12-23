---
layout: "portfolio"
last_modified_at: "2026-12-23"
lang: "en"
direction: "ltr"
og_locale: "en_US"
alternate_og_locale: "ar_SY"
alternate_lang: "ar"
alternate_label: "العربية"
nav_label: "Sections"
image_viewer_label: "Image viewer"
verify_label: "Verify"
permalink: "/blog/cv-screening-n8n/"
case_en_path: "/blog/cv-screening-n8n/"
case_ar_path: "/ar/blog/cv-screening-n8n/"
alternate_path: "/ar/blog/cv-screening-n8n/"
kind: "post"
heading: "How I screen scanned CVs with n8n"
title: "How I screen scanned CVs with n8n | Maher Alghazawi"
description: "Maher Alghazawi explains how eight n8n workflows process CVs, where OCR can miss an email address and how to check a shortlist before scheduling interviews."
story: "recruiting"
project: "ai-recruiting"
position: 1
published_on: "2026-12-23"
topic: "Recruiting · n8n"
excerpt_text: "Follow a scanned PDF from intake to a shortlist and find out what to do when one line is unreadable."
---
A recruiter can open a PDF and see a perfectly legible CV while a text extractor returns an empty string. That is the first case I would test before tuning any matching prompt. If the PDF is a scan, the model may have received only a file name.

At We Got Nerds, I built eight connected n8n workflows that have processed more than 2,000 CVs since February 2026. A person can apply through more than one channel, so this figure counts CVs. Identifying repeat applicants is a separate step.

## Follow one scanned application {#intake}

Imagine a sample file called **CV-014**. The first page contains a job title and two years of experience. A crease runs through the email address. Try the following with a made-up document.

1. Extract the text. If the document only contains an image, send it through optical character recognition (OCR).
2. Compare the extracted title, dates and email address with the scan. Keep the uncertain address empty. A plausible guess could send an invitation to someone else.
3. Send a clearer copy through a second channel. Inspect the proposed match before merging. Two people can have the same name.

[See the unreadable-field example](/projects/ai-recruiting/#ocr-example) and check which information a reviewer can recover from the source.

## Keep the evidence next to the score {#scoring}

The workflows apply job requirements before GPT scoring. Suppose a role requires two years of Python experience. A CV might mention Python in a skills list and describe two years in a different role. A reviewer needs the employment dates and the work described for each role to judge whether those facts belong together.

The team reviews profiles and scores before interview scheduling. The scheduling step looks for people on the shortlist who still need an interview. For a useful regression test, give the workflow two shortlisted test profiles and mark one as already scheduled. Only the other should receive a test invitation.

## Check the intake as well as the output {#monitoring}

I added daily health checks and failure alerts. When the shortlist is unexpectedly short, compare the files received, the profiles extracted and the applications that reached matching. A gap before matching is a reason to inspect the document reader first.

[Explore all eight workflows](/projects/ai-recruiting/#recruiting-workflows).
