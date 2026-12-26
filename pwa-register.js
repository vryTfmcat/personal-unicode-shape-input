(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  let installPrompt;
  let refreshRequested = false;
  let statusState = 'preparing'; // preparing | unsupported | ready | failedSpace | failedNet
  const wt = (k, fb) => (window.UNISHAPE_WEB_I18N ? window.UNISHAPE_WEB_I18N.t(k) : fb);

  const bar = document.createElement('footer');
  bar.id = 'pwa-status';
  bar.style.cssText = 'padding:12px 16px;font:13px/1.6 system-ui;display:flex;flex-wrap:wrap;gap:8px;align-items:center';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  bar.append(status);
  const help = document.createElement('span');
  bar.append(help);
  const install = document.createElement('button');
  install.type = 'button';
  install.hidden = true;
  bar.append(install);
  const update = document.createElement('button');
  update.type = 'button';
  update.hidden = true;
  bar.append(update);
  document.body.append(bar);

  function renderPwaText() {
    help.textContent = wt('pwaIosHelp', 'iPhone/iPad：Safari 分享 → 添加到主屏幕。外部链接需要联网。');
    install.textContent = wt('pwaInstallBtn', '安装 UniShape');
    update.textContent = wt('pwaUpdateBtn', '新版已就绪，更新并刷新');
    if (statusState === 'preparing') status.textContent = wt('pwaPreparing', '正在准备离线资源，首次需联网下载约 122 MB…');
    else if (statusState === 'unsupported') status.textContent = wt('pwaUnsupported', '此浏览器暂不支持离线准备；页面仍可联网使用。');
    else if (statusState === 'ready') status.textContent = navigator.onLine
      ? wt('pwaReadyOnline', '离线资源已就绪，可添加到主屏幕。')
      : wt('pwaReadyOffline', '离线模式 · 查码与字形可用');
    else if (statusState === 'failedSpace') status.textContent = wt('pwaFailedSpace', '离线准备未完成，请留出存储空间并联网重试。');
    else if (statusState === 'failedNet') status.textContent = wt('pwaFailedNet', '离线准备未完成，请保持联网并重新打开。');
  }

  window.addEventListener('unishape-lang-change', renderPwaText);
  renderPwaText();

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
    statusState = 'unsupported';
    renderPwaText();
    return;
  }
  function readyLabel() {
    statusState = 'ready';
    renderPwaText();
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
          if (worker.state === 'redundant' && !navigator.serviceWorker.controller) {
            statusState = 'failedSpace';
            renderPwaText();
          }
        });
      });
      update.onclick = () => {
        if (!registration.waiting) return;
        if (!window.confirm(wt('pwaConfirmReload', '更新将刷新页面，请先复制尚未保存的试打内容。现在更新？'))) return;
        refreshRequested = true;
        registration.waiting.postMessage({type: 'ACTIVATE_UPDATE'});
      };
      await navigator.serviceWorker.ready;
      readyLabel();
      window.addEventListener('online', readyLabel);
      window.addEventListener('offline', readyLabel);
    })
    .catch(error => {
      statusState = 'failedNet';
      renderPwaText();
      console.warn('UniShape offline setup:', error);
    });
})();
