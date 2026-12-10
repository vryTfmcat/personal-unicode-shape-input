const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('../.tooling/pwa-test/node_modules/playwright');

const site = path.resolve(process.argv[2]);
const output = path.resolve(process.argv[3] || 'release/pwa-verification.json');
const base = '/personal-unicode-shape-input/';
const overrides = new Map();
const requests = [];
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8',
  '.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
function serve(request, response) {
  const url = new URL(request.url, 'http://localhost');
  requests.push(url.pathname);
  if (!url.pathname.startsWith(base)) {
    response.writeHead(200, {'Content-Type':'text/plain','Access-Control-Allow-Origin':'*'});
    response.end('unrelated controlled test response'); return;
  }
  const name = decodeURIComponent(url.pathname.slice(base.length)) || 'index.html';
  const file = path.resolve(site, name);
  if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    response.writeHead(404); response.end('Not found'); return;
  }
  response.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream',
    'Cache-Control':'no-store'});
  response.end(overrides.has(name) ? overrides.get(name) : fs.readFileSync(file));
}

(async () => {
  const server = http.createServer(serve);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({channel:'msedge',headless:true});
  const context = await browser.newContext({serviceWorkers:'allow'});
  const errors = [];
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.goto(origin + base, {waitUntil:'networkidle'});
    const manifest = await page.evaluate(async () => (await fetch('manifest.json')).json());
    assert.equal(manifest.name, 'Unicode 形符输入法');
    assert.equal(manifest.display, 'standalone');
    assert.equal(manifest.scope, './');
    for (const icon of manifest.icons) assert.equal(new URL(icon.src, origin + base).pathname.startsWith(base), true);
    await page.waitForFunction(async () => {
      await navigator.serviceWorker.ready;
      return !!navigator.serviceWorker.controller;
    }, null, {timeout:120000});
    const cached = await page.evaluate(async () => {
      const names = await caches.keys();
      const cache = await caches.open(names.find(n=>n.startsWith('unishape-pwa:')));
      return (await cache.keys()).map(r=>r.url);
    });
    assert.equal(cached.filter(x=>/\/data\/v8-sprites\/s\d\d\.png$/.test(x)).length, 18);
    assert(cached.every(x=>x.startsWith(origin+base)));
    await context.setOffline(true);
    const offline = await context.newPage();
    offline.on('pageerror', error => errors.push(error.message));
    await offline.goto(origin+base+'keyboard-text.html', {waitUntil:'networkidle'});
    await offline.waitForSelector('#keyboardStudio:not([hidden])');
    await offline.locator('#searchInput').fill('○');
    await offline.waitForFunction(()=>document.querySelector('#searchOut').textContent.includes('AAHA'));
    const result = await offline.evaluate(async () => {
      const engine = V7Engine.createEngine(V8_SHAPE_DATA, V7_SYMBOL_MAP);
      const samples = [['G','AAHA','○'],['Z','ABVZ','明'],['Y','AAAY','가'],
        ['W','VYBW','𗀀'],['V','YBAV','。'],['V','DIAV','𘬀'],['T','HYCT','🐱']];
      for (const [layer,code,char] of samples) {
        const data = engine.getCandidates({order:'BCDA',layer,seq:[...code],groupMode:'flat'});
        if (!data.items.some(item=>item.row?.ch===char)) throw Error('offline query failed: '+code);
      }
      let images = 0;
      for (let i=0;i<18;i++) {
        const response = await fetch(`data/v8-sprites/s${String(i).padStart(2,'0')}.png`);
        if (!response.ok) throw Error('offline sprite HTTP failure');
        const image = await createImageBitmap(await response.blob());
        if (!image.width || !image.height) throw Error('sprite decode failure');
        image.close(); images++;
      }
      return {rows:V8_SHAPE_DATA.rows.length,queries:samples.length,sprites:images};
    });
    assert.equal(result.rows,84403);
    await offline.locator('#resetSeqBtn').click();
    await offline.keyboard.type('AAHA');
    await offline.waitForFunction(()=>document.querySelector('#candSummary').textContent.includes('AAHA'));
    assert((await offline.locator('#candStrip').textContent()).includes('○'));
    // Keep a typed draft while a new version installs; no automatic reload is permitted.
    await offline.locator('#editorArea').fill('draft-before-update');
    await context.setOffline(false);
    await offline.evaluate(async () => { await fetch('/unrelated-request?not-to-cache=1'); await fetch('not-an-asset?private-test=1'); });
    overrides.set('sw.js', fs.readFileSync(path.join(site,'sw.js'),'utf8')
      .replace(/const VERSION = '([^']+)'/, "const VERSION = '$1-update-test'"));
    await offline.evaluate(async () => { const r=await navigator.serviceWorker.getRegistration(); await r.update(); });
    await offline.waitForFunction(async () => !!(await navigator.serviceWorker.getRegistration()).waiting,null,{timeout:120000});
    assert.equal(await offline.locator('#editorArea').inputValue(),'draft-before-update');
    await offline.waitForFunction(()=>!document.querySelector('#pwa-status button:last-child').hidden);
    offline.once('dialog', dialog=>dialog.accept());
    const reload = offline.waitForNavigation({waitUntil:'networkidle'});
    await offline.getByRole('button',{name:'新版已就绪，更新并刷新'}).click();
    await reload;
    await offline.waitForSelector('#keyboardStudio:not([hidden])');
    const finalCaches = await offline.evaluate(async () => {
      const names=(await caches.keys()).filter(x=>x.startsWith('unishape-pwa:'));
      const keys=[];for(const name of names) keys.push(...(await(await caches.open(name)).keys()).map(x=>x.url));
      return {names,keys};
    });
    assert.equal(finalCaches.names.length,1);
    assert(finalCaches.names[0].endsWith('-update-test'));
    assert(!finalCaches.keys.some(x=>x.includes('unrelated')||x.includes('private-test')||x.includes('not-an-asset')));
    await context.setOffline(true);
    await offline.reload({waitUntil:'networkidle'});
    await offline.waitForSelector('#keyboardStudio:not([hidden])');
    assert.deepEqual(errors,[]);
    const report={manifest:'PASS',serviceWorker:'registered and controlling',subpath:base,
      offlineColdStart:'PASS',reverseLookup:'○ / AAHA',...result,queryUI:'AAHA candidate ○',
      update:'waited for confirmation; draft preserved before refresh; new cache active',
      unrelatedRequestsCached:false,pageErrors:errors,browser:await browser.version(),
      iosSafariDeviceTested:false,requestCount:requests.length};
    fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2));
    console.log(JSON.stringify(report));
  } finally { await context.close();await browser.close();await new Promise(resolve=>server.close(resolve)); }
})().catch(error=>{console.error(error);process.exitCode=1;});
