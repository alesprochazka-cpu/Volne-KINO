// Jen pro ověření sestavení: zkontroluje, že se rozhraní načetlo a most Native funguje.
module.exports = win => win.webContents.once('did-finish-load', () => setTimeout(async () => {
  const r = await win.webContents.executeJavaScript(`(async()=>{Native.setCatalogUrl('https://example.invalid/x.json');await new Promise(r=>setTimeout(r,300));
    const u=Native.getCatalogUrl();Native.setCatalogUrl('');const p=await fetch('/proxy?u='+encodeURIComponent('https://archive.org/metadata/angel_and_the_badman/metadata/title'));
    return JSON.stringify({title:document.title,cards:document.querySelectorAll('.card').length,count:document.querySelector('#count').textContent,native:typeof Native,url:u,proxy:p.status,body:(await p.text()).slice(0,60)})})()`);
  console.log('SELFTEST ' + r); require('electron').app.quit();
}, 2500));
