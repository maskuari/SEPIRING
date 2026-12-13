'use strict';
window.SepiringInstall = (() => {
  let deferredPrompt = null;
  let prompting = false;
  let installed = false;
  const standalone = matchMedia('(display-mode: standalone)');
  const isInstalled = () => installed || standalone.matches || navigator.standalone === true;
  function refresh() {
    document.querySelectorAll('[data-install-entry]').forEach(entry => {
      entry.hidden = isInstalled() || (entry.hasAttribute('data-install-compact') && !deferredPrompt);
    });
  }
  function instructions(message) {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const steps = ios
      ? 'Buka SEPIRING di Safari, ketuk Bagikan, lalu pilih Tambahkan ke Layar Utama. Aktifkan Buka sebagai App jika ditampilkan.'
      : 'Buka menu ⋮ di Chrome, lalu pilih Instal aplikasi atau Tambahkan ke layar utama. Ikuti konfirmasi pemasangan yang muncul.';
    const localFile = location.protocol === 'file:';
    modal('Instal SEPIRING', message || (localFile
      ? 'Buka alamat website SEPIRING yang sudah di-hosting untuk memasang aplikasinya.'
      : steps), '<button type="button" class="button primary" data-action="close">Mengerti</button>',
      '<div class="install-benefits"><strong>Buka langsung dari ikon SEPIRING</strong><p>Tampilan aplikasi tanpa bilah alamat browser. Data tetap disimpan di perangkat ini.</p></div>');
  }
  async function install() {
    if (isInstalled() || prompting) return;
    if (!deferredPrompt) {instructions(); return;}
    const prompt = deferredPrompt;
    deferredPrompt = null;
    prompting = true;
    refresh();
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        installed = true;
        instructions('Permintaan instalasi diterima. Setelah pemasangan selesai, buka SEPIRING dari ikon aplikasi di perangkatmu.');
      }
    } catch {
      instructions('Pemasangan belum bisa dibuka. Coba melalui menu ⋮ Chrome, lalu pilih Instal aplikasi atau Tambahkan ke layar utama.');
    } finally {prompting = false; refresh();}
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {installed = true; deferredPrompt = null; refresh();});
  standalone.addEventListener('change', refresh);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-install-app]')) {event.preventDefault();install();}
  });
  if ('serviceWorker' in navigator && ['http:', 'https:'].includes(location.protocol) && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).catch(() => {
        // Installation remains available through the browser; retry worker registration next visit.
      });
    }, {once: true});
  }
  return {refresh};
})();
