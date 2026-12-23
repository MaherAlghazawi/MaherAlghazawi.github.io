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
permalink: "/blog/gcc-crm/"
case_en_path: "/blog/gcc-crm/"
case_ar_path: "/ar/blog/gcc-crm/"
alternate_path: "/ar/blog/gcc-crm/"
kind: "post"
heading: "Checking for duplicate leads before using Apollo credits"
title: "Checking for duplicate leads before using Apollo credits | Maher Alghazawi"
description: "Maher Alghazawi demonstrates how to test a Gulf sales CRM import with four synthetic records, two runs and a check for simultaneous writes."
story: "leads"
project: "gcc-lead-generation"
position: 3
published_on: "2026-12-23"
topic: "Sales · CRM"
excerpt_text: "Run the same four records twice. Count the new rows and inspect the reason for each skip."
---
A sales team pays to reveal a contact, then recognises the number in its own CRM. Preventing that wasted lookup requires a check early in the workflow. Preventing a duplicate once the number arrives requires another.

At We Got Nerds, I helped develop the internal CRM and built an n8n integration with Apollo through REST for six Gulf markets. The CRM held more than 8,000 records in total at the last documented count. To explain the duplicate check, I use just four fictional records.

## Predict the first run {#first-run}

Start with **DEMO0100** saved. The [interactive example](/projects/gcc-lead-generation/#dedup-demo) uses artificial contact keys. It removes spaces and hyphens, converts letters to uppercase and accepts only DEMO followed by four digits.

1. **Demo-0100** matches the saved record. Skip it.
2. **demo 0101** becomes DEMO0101. Add it and immediately remember the key for the rest of the batch.
3. **DEMO-0101** matches the key from the previous step. Skip it even though the batch has yet to finish.
4. **unverified** fails the format check. Keep this failure separate in the report so it can be investigated.

Save the single new row and repeat the import. The second run should add zero rows. The [downloadable n8n workflow](/examples/lead-dedup/workflow.json) lets you inspect the logic with sample data.

## Where the check belongs {#credit-check}

Before using a credit, check the identifiers that are already available. When a mobile number returns, validate it with the country context and check it again before saving. The toy format above is only for practising the decision. Actual mobile numbers require country-specific handling.

The integration also limits daily credit use and reports failures. For a useful operations report, show how many records were already known, how many lookups consumed credits and how many new records made it into the shared pool.

## One more test for a busy CRM {#concurrency}

Two workers could read the same initial list at the same instant. Both might see a new key. Test that case separately, using a unique constraint on an appropriate identifier and handling a collision as an existing record. A clean second run only measures sequential retries.
