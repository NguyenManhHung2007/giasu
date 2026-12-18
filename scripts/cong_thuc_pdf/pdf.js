// In congthuc.html ra PDF A4.  node pdf.js <file.html> <out.pdf>  (chạy trong thư mục có node_modules/katex, playwright)
const path = require("path");
const { chromium } = require("playwright");
(async () => {
  const [src, out] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("file://" + path.resolve(src));
  await p.waitForSelector('body[data-ready="1"]');
  await p.evaluate(() => document.fonts.ready);
  const bad = await p.evaluate(() => [...document.querySelectorAll(".katex-error")].map((x) => x.title || x.textContent));
  if (bad.length) console.log("Lỗi KaTeX:", bad.slice(0, 20));
  await p.pdf({
    path: out, format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<div></div>",
    footerTemplate: '<div style="font-family:Inter,sans-serif;font-size:7.5pt;color:#6b7280;width:100%;text-align:center">Công thức làm bài · 21 đề Luyện đề Toán 9 cuối HK1 · trang <span class="pageNumber"></span>/<span class="totalPages"></span></div>',
    margin: { top: "13mm", bottom: "15mm", left: "12mm", right: "12mm" },
  });
  await b.close();
})();
