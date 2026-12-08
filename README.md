# أيمن اليوسفي · الموقع الشخصي

موقع عربي (RTL) بمجسم معدني سائل ثلاثي الأبعاد يتفاعل مع المؤشر واللمس، ومعرض أعمال سينمائي، وانتقالات مرتبطة بالتمرير.

## الملفات
```
index.html        الصفحة الرئيسية
404.html          صفحة الخطأ
css/style.css     التصميم
js/main.js        الحركة والتمرير والمعرض والنموذج
js/metal.js       المجسم المعدني (Three.js)
assets/           الأيقونة
.htaccess         ضغط وتخزين مؤقت لـ Hostinger
tools/serve.js    خادم محلي للمعاينة فقط
```

## قبل النشر
افتح `index.html` وعدّل `SITE_CONFIG` في أعلى الصفحة:
```js
window.SITE_CONFIG = { email: "you@domain.com", whatsapp: "9665XXXXXXXX" };
```
نموذج التواصل يفتح واتساب إذا وُجد الرقم، وإلا البريد.

## معاينة محلية
```bash
node tools/serve.js 5178
```
ثم افتح http://localhost:5178 (لا تفتح الملف مباشرة، المتصفح يمنع ملفات JS من نوع module عبر file://).

## النشر على Hostinger
1. hPanel ← Files ← File Manager ← `public_html`.
2. ارفع محتوى المجلد كاملًا (بما فيه `.htaccess`). مجلد `tools` اختياري.
3. فعّل SSL ثم أزل التعليق عن أسطر HTTPS في `.htaccess`.

## النشر على GitHub Pages
```bash
git init && git add . && git commit -m "Initial site"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```
ثم Settings ← Pages ← Branch: `main` / root.

## المكتبات والوسائط (مجانية)
- Three.js 0.169 · GSAP 3.12.5 + ScrollTrigger · Lenis 1.1.13 (عبر jsDelivr)
- خطوط Google: Alexandria وAmiri
- مقاطع المعرض من مكتبة الخلفيات المجانية في motionsites.ai، تُحمَّل عند الحاجة فقط. يُفضّل استبدالها لاحقًا بلقطات من مشاريعك.

جميع المشاريع في قسم الأعمال نماذج استعراضية، ومكتوب ذلك بوضوح على كل مشروع.
