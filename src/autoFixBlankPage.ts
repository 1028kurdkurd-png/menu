type FixOptions = { force?: boolean, logging?: boolean };

function isRootVisible(rootElement: HTMLElement | null) {
  if (!rootElement) return false;
  // If the root has meaningful HTML/text content, treat as visible unless explicitly hidden by CSS
  const htmlLen = rootElement.innerHTML ? rootElement.innerHTML.trim().length : 0;
  const textLen = rootElement.textContent ? rootElement.textContent.trim().length : 0;
  try {
    const cs = window.getComputedStyle(rootElement as Element);
    if (cs && (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) return false;
  } catch (e) {
    // ignore
  }
  if (htmlLen >= 10 || textLen >= 10) return true;
  // Fallback to bounding box check (may be zero in jsdom)
  const rect = rootElement.getBoundingClientRect ? rootElement.getBoundingClientRect() : { width: 0, height: 0 } as any;
  if (rect.width === 0 && rect.height === 0) return false;
  return true;
}

export async function performAutoFixIfNeeded(rootElement: HTMLElement | null, opts: FixOptions = {}) {
  const { force = false, logging = true } = opts;
  try {
    const urlForce = typeof window !== 'undefined' && window.location && window.location.search && /(?:\?|&)(?:force_sw_fix|auto_fix)=1/.test(window.location.search);
    const alreadyFixed = !!localStorage.getItem('sw_auto_fix_done');
    const visible = isRootVisible(rootElement);

    if (logging) console.info('Auto-fix: check - visible:', visible, 'alreadyFixed:', alreadyFixed, 'force:', force || urlForce);

    if ((force || urlForce) || (!visible && !alreadyFixed)) {
      try {
        localStorage.setItem('sw_auto_fix_done', '1');
      } catch (e) {}

      if (logging) console.warn('Auto-fix: detected problem, attempting remediation (unregister SW, clear caches, delete indexedDB)');

      // Insert a visible banner so users know remediation is in progress
      try {
        const banner = document.createElement('div');
        banner.id = 'auto-fix-banner';
        banner.innerText = 'Recovering from a stale cache… clearing data and reloading.';
        Object.assign(banner.style, { position: 'fixed', left: '0', right: '0', top: '0', padding: '10px', background: '#fffae6', color: '#111', textAlign: 'center', zIndex: '9999', fontFamily: 'sans-serif', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' });
        document.body.appendChild(banner);
      } catch (e) {
        // ignore DOM problems
      }

      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r: any) => r.unregister().catch(() => {})));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      if ('indexedDB' in window && 'databases' in indexedDB) {
        const dbs = await (indexedDB as any).databases();
        await Promise.all(dbs.map((d: any) => new Promise(resolve => {
          const req = indexedDB.deleteDatabase(d.name);
          const timer = setTimeout(() => resolve(null), 200);
          req.onsuccess = req.onerror = () => { clearTimeout(timer); resolve(null); };
        })));
      }

      // reload to pick up fresh network
      window.location.reload();
      return true;
    }
  } catch (e) {
    console.warn('Auto-fix: remediation failed', e);
  }
  return false;
}

// Expose a helper the user (or tests) can call from console
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
if (typeof window !== 'undefined') (window as any).__runAutoFix = async function(force?: boolean) { return performAutoFixIfNeeded(document.getElementById('root'), { force: !!force }); };
