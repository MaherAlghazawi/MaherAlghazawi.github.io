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
permalink: "/blog/building-mualimi/"
case_en_path: "/blog/building-mualimi/"
case_ar_path: "/ar/blog/building-mualimi/"
alternate_path: "/ar/blog/building-mualimi/"
kind: "post"
heading: "How I test a maths explanation in Mualimi"
title: "How I test a maths explanation in Mualimi | Maher Alghazawi"
description: "Maher Alghazawi uses a difference of squares to test an Arabic maths tutor and explains the limits of comparing seven AI models on 53 questions."
story: "mualimi"
project: "mualimi"
position: 2
published_on: "2026-12-23"
topic: "Mualimi · Education"
excerpt_text: "A student gets the first answer right. A second question shows whether the rule made sense."
---
For a student who sends a photo of a maths problem, a fluent Arabic explanation is only part of the task. Did the tutor read the minus sign correctly? Could the student apply the same rule to a new problem?

I built Mualimi for grade 9 and grade 12 science students following the Syrian curriculum. The Flutter app supports photographed questions and graded practice. I use a short exercise to show how the two activities can work together.

## Change one number {#practice}

Start with **x² − 9**. The two squares are x² and 3². Multiply (x − 3) by (x + 3) and the two middle terms cancel. That cancellation explains why the factors have opposite signs.

Now [try the practice question](/projects/mualimi/#practice-equation) with **x² − 16** before reading on. This small exercise runs on my portfolio and needs no account.

If a student chooses (x − 4)², ask them to substitute zero for x. The original expression gives −16. The proposed answer gives 16. A single counterexample rules out that answer. To verify the correct answer for every x, expand the product.

**(x − 4)(x + 4) = x² + 4x − 4x − 16 = x² − 16**

## Separate reading from reasoning {#reading}

Try the same problem as typed text and as a photograph. If only the photo fails, compare the exponent and the sign with the original. If both versions fail at the same step, look at the explanation. This comparison helps a teacher decide whether the student needs a clearer image or another example.

## What 53 questions can tell us {#evaluation}

I compared seven models on 53 Arabic STEM questions. Gemma 4 answered all 53 correctly in that comparison. The set covers specific questions. Photo quality, unfamiliar notation and the clarity of each step still need their own checks. [Read the model comparison](/projects/mualimi/#model-comparison).

I kept AI requests in Supabase Edge Functions so the web and Android versions can share the same server logic. That also keeps provider credentials out of the student’s app.
