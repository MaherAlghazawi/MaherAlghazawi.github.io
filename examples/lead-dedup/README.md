# CRM deduplication example

This standalone sample uses synthetic contact identifiers to show how a CRM workflow can skip known entries before calling a paid enrichment service. It checks contacts already saved in a CRM, catches repeats within the same batch, and rejects invalid identifiers. It makes no network requests.

```sh
node examples/lead-dedup/index.mjs
```

The example inserts one contact on the first run and none after replaying the batch. The sample treats its IDs as synthetic keys. A production integration would need country-aware phone validation and a database uniqueness constraint to handle concurrent writes. [Source code](index.mjs)

## مثال منع التكرار في CRM

يستخدم المثال معرّفات اتصال اصطناعية لشرح تجاوز السجلات المعروفة قبل استدعاء خدمة إثراء مدفوعة. يتحقق من السجلات المحفوظة والتكرار داخل الدفعة نفسها ويرفض المعرّفات غير الصالحة. يعمل محليًا دون طلبات شبكة.

شغّل الأمر أعلاه من جذر المستودع باستخدام Node.js 20 أو أحدث. تُضاف جهة اتصال واحدة في التشغيل الأول، ولا يُنشأ سجل جديد عند إعادة تشغيل الدفعة بعد حفظها. يحتاج التطبيق الفعلي إلى التحقق من رقم الهاتف حسب البلد وقيد فريد في قاعدة البيانات للتعامل مع عمليات الكتابة المتزامنة. [الكود](index.mjs)
