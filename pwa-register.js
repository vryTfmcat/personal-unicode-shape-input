(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  let installPrompt;
  let refreshRequested = false;
  const bar = document.createElement('footer');
  bar.id = 'pwa-status';
  bar.style.cssText = 'padding:12px 16px;font:13px/1.6 system-ui;display:flex;flex-wrap:wrap;gap:8px;align-items:center';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.textContent = '正在准备离线资源，首次需联网下载约 122 MB…';
  bar.append(status);
  const help = document.createElement('span');
  help.textContent = 'iPhone/iPad：Safari 分享 → 添加到主屏幕。外部链接需要联网。';
  bar.append(help);
  const install = document.createElement('button');
  install.type = 'button';
  install.hidden = true;
  install.textContent = '安装 UniShape';
  bar.append(install);
  const update = document.createElement('button');
  update.type = 'button';
  update.hidden = true;
  update.textContent = '新版已就绪，更新并刷新';
  bar.append(update);
  document.body.append(bar);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    install.hidden = false;
  });
  install.onclick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    install.hidden = true;
  };
  if (!('serviceWorker' in navigator)) {
    status.textContent = '此浏览器暂不支持离线准备；页面仍可联网使用。';
    return;
  }
  function readyLabel() {
    status.textContent = navigator.onLine ? '离线资源已就绪，可添加到主屏幕。' : '离线模式 · 查码与字形可用';
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshRequested) location.reload();
  });
  navigator.serviceWorker.register(new URL('sw.js', base), {scope: base.href, updateViaCache: 'none'})
    .then(async registration => {
      const offerUpdate = candidate => {
        if (registration.waiting || candidate?.state === 'installed') update.hidden = false;
      };
      offerUpdate();
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker);
          if (worker.state === 'redundant' && !navigator.serviceWorker.controller)
            status.textContent = '离线准备未完成，请留出存储空间并联网重试。';
        });
      });
      update.onclick = () => {
        if (!registration.waiting) return;
        if (!window.confirm('更新将刷新页面，请先复制尚未保存的试打内容。现在更新？')) return;
        refreshRequested = true;
        registration.waiting.postMessage({type: 'ACTIVATE_UPDATE'});
      };
      await navigator.serviceWorker.ready;
      readyLabel();
      window.addEventListener('online', readyLabel);
      window.addEventListener('offline', readyLabel);
    })
    .catch(error => {
      status.textContent = '离线准备未完成，请保持联网并重新打开。';
      console.warn('UniShape offline setup:', error);
    });
})();
