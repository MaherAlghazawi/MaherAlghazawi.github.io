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
permalink: "/blog/odoo-whatsapp/"
case_en_path: "/blog/odoo-whatsapp/"
case_ar_path: "/ar/blog/odoo-whatsapp/"
alternate_path: "/ar/blog/odoo-whatsapp/"
kind: "post"
heading: "When should a WhatsApp chat create an Odoo order?"
title: "When should a WhatsApp chat create an Odoo order? | Maher Alghazawi"
description: "Maher Alghazawi explains a WhatsApp and Odoo integration with a stock shortage example, customer confirmation and separate paths for repairs and sales."
story: "odoo"
project: "odoo-automation"
position: 5
published_on: "2026-12-23"
topic: "Odoo · WhatsApp"
excerpt_text: "A customer asks for two cartridges. Only one is available. Walk through the messages that should lead to a sale."
---
“Do you have two black cartridges?” is a stock enquiry. If there is only one left, even a customer who intended to buy two now has a different decision to make.

For a printer and ink retailer, I wrote a Python REST module with 12 endpoints and connected it to n8n. The WhatsApp assistant can look up products and stock in Odoo, create a confirmed order and open a repair request. Here is how I explain the boundary between asking and buying.

## Try a low-stock conversation {#stock}

In this fictional conversation, the product has already been identified. [Follow the stock check](/projects/odoo-automation/#stock-example) in the project example.

1. **Customer** — “I’d like two cartridges.”
2. **Assistant** — “We have one available. Would you like to order one?”
3. **Customer** — “How much is it?”

At this point the customer has asked for a price. The expected number of sales orders is still zero. After showing the current price and quantity, ask for a decision on that specific offer. A reply such as “Yes, order one” gives the assistant a quantity it can use.

## Test what happens when the conversation changes {#confirmation}

Try three variations in a test database. If the customer declines, expect zero orders. If they change the printer model, repeat the product and stock lookup. If they confirm one cartridge, verify that the order contains one unit of the agreed product. A useful additional test is to replay the same confirmation and check for a duplicate order.

Stock can change during a long conversation. For a system with multiple sales channels, I recommend checking availability again before committing the order and asking for a new decision if the offer has changed.

## Keep repairs and sales separate {#repairs}

A message about a jammed printer should open the repair path. An ink refill reminder can start a new conversation. An alert about a new purchase order belongs with the administrator. The [four automation branches](/projects/odoo-automation/#odoo-branches) show how these actions and business enquiries by email fit together.
