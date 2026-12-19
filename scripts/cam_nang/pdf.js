const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///tmp/guide/guide.html');await p.waitForSelector('body[data-done]');await p.waitForTimeout(500);
console.log('errs',await p.evaluate(()=>window.__err||[]));
console.log('leftover $',await p.evaluate(()=>document.body.innerText.split('\n').filter(l=>l.includes('$')).slice(0,10)));
await p.pdf({path:'/tmp/guide/out.pdf',format:'A4',printBackground:true,margin:{top:'16mm',bottom:'16mm',left:'15mm',right:'15mm'},displayHeaderFooter:true,headerTemplate:'<div></div>',footerTemplate:'<div style="font-size:8pt;color:#888;width:100%;text-align:center">Cẩm nang 6 dạng bài · Toán 9 HK1 · trang <span class="pageNumber"></span>/<span class="totalPages"></span></div>'});
await b.close()})();
