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
permalink: "/blog/arc9-robot/"
case_en_path: "/blog/arc9-robot/"
case_ar_path: "/ar/blog/arc9-robot/"
alternate_path: "/ar/blog/arc9-robot/"
kind: "post"
heading: "How our ARC9 robot sorted and counted a box"
title: "How our ARC9 robot sorted and counted a box | Maher Alghazawi"
description: "Maher Alghazawi follows a box from a QR scan to a stock count on the Machine Profs warehouse robot, bronze winner at ARC9 Syria in 2024."
story: "hardware"
project: "robotics"
position: 4
published_on: "2026-12-23"
topic: "Robotics · OpenCV"
excerpt_text: "A camera can read the same label in several frames. When should inventory increase?"
---
A box can sit in front of a camera for several frames. Each frame can contain a perfectly valid QR code. How many items should the warehouse record?

My teammate and I built a four-wheel warehouse robot as Machine Profs. Our project took bronze in the Robotics Projects category at ARC9 Syria in April 2024. [The competition photos](/projects/robotics/#arc9) show the servo arm and the space it had to work in.

## Follow one box {#sorting}

Imagine starting with two units of a product in stock. The camera reads a label, the software identifies the product and the arm moves the box. In the [simplified sorting example](/projects/robotics/#sorting-example), that one operation takes the count from two to three.

Our Raspberry Pi handled image processing with Python and OpenCV. Arduino firmware controlled the motors, servos and sensors. We also used a C# Windows Forms application to control the robot from a PC. These interfaces give you three places to look when a count seems wrong.

## Three bench tests {#bench-tests}

For a classroom version of this exercise, log the product read by the camera, the movement command and the change in stock. Run each test from the same starting count.

- **Cover the label.** Without a reliable product identifier, the expected count remains two.
- **Hold a single label still.** The camera may read it many times. One completed sort should change the count once.
- **Present a second box of the same product.** Once both boxes have been sorted, the expected count is four. Ignoring every repeated product code would miss this one.

These are proposed teaching tests. They illustrate the difference between identifying a product and tracking each physical item.

## Finding a discrepancy {#diagnosis}

If the arm moves once and the count rises twice, inspect the event that changes the inventory. If the software reports one move and the arm stays still, trace the command to the controller and check the mechanism. Recording these events separately makes each observation useful to the next person at the bench.
