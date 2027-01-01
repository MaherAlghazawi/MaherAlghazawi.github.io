# CRM deduplication example

This standalone sample uses synthetic contact identifiers to show how a CRM workflow can skip known entries before calling a paid enrichment service. It checks contacts already saved in a CRM, catches repeats within the same batch, and rejects invalid identifiers. It makes no network requests.

```sh
node examples/lead-dedup/index.mjs
```

The example inserts one contact on the first run and none after replaying the batch. The sample treats its IDs as synthetic keys. A production integration would need country-aware phone validation and a database uniqueness constraint to handle concurrent writes. [Source code](index.mjs)

## مثال منع التكرار في CRM

يستخدم المثال معرّفات اتصال اصطناعية لشرح تجاوز السجلات المعروفة قبل استدعاء خدمة إثراء مدفوعة. يتحقق من السجلات المحفوظة والتكرار داخل الدفعة نفسها ويرفض المعرّفات غير الصالحة. يعمل محليًا دون طلبات شبكة.

شغّل الأمر أعلاه من جذر المستودع باستخدام Node.js 20 أو أحدث. تُضاف جهة اتصال واحدة في التشغيل الأول، ولا يُنشأ سجل جديد عند إعادة تشغيل الدفعة بعد حفظها. يحتاج التطبيق الفعلي إلى التحقق من رقم الهاتف حسب البلد وقيد فريد في قاعدة البيانات للتعامل مع عمليات الكتابة المتزامنة. [الكود](index.mjs)

## Run the n8n example

[Try the browser demo](https://maheralghazawi.com/projects/gcc-lead-generation/#dedup-demo) or download [workflow.json](./workflow.json) and use **Import from File** in n8n. Click **Execute workflow** and inspect the last node. No credentials or external services are used. Both runs take place in memory during the same execution. Starting it again restores the initial data.

| Step | Added | Skipped |
| --- | --- | --- |
| First pass | DEMO0101 | One existing contact, one repeat and one invalid key |
| Replay after saving | None | Three known identifiers and one invalid key |

## تجربة n8n

[جرّب المثال في المتصفح](https://maheralghazawi.com/ar/projects/gcc-lead-generation/#dedup-demo) أو نزّل [ملف المسار](./workflow.json) واستورده من ملف في n8n. شغّل المسار يدويًا وافتح نتيجة الخطوة الأخيرة. تُضاف جهة واحدة في المرة الأولى، ولا تُضاف أي جهة عند إعادة الدفعة بعد الحفظ. تتم المحاكاة في الذاكرة ضمن تشغيل واحد، وتبدأ ببيانات جديدة في كل تشغيل مستقل.


## What happens if the CRM is unavailable?

The final node simulates a failed write before any change is committed. Inspect `recovery` in its output.

| Event | Expected result |
| --- | --- |
| Write fails | `afterFailure` still contains only `DEMO0100` |
| Retry succeeds | `retry` contains `DEMO0101` |
| Same request arrives again | `replay` is empty |

This models a known failure before commit. If a real CRM times out after accepting a write, check its state or use an idempotency key before retrying.

## ماذا يحدث إذا تعذّر الحفظ؟

تحاكي العقدة الأخيرة انقطاع الخدمة قبل حفظ السجل. يبقى السجل الأصلي وحده، ثم تنجح المحاولة الثانية بإضافة `DEMO0101` مرة واحدة. عند تكرار الطلب تبقى قائمة `replay` فارغة. إذا انقطع الاتصال بعد إرسال الطلب ولم تتضح نتيجة الحفظ، تحقّق من حالة السجل قبل إعادة المحاولة.
