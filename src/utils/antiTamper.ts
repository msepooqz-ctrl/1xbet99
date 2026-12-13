// Runtime anti-tamper & inspection guard for the player platform
import {
  APPLE_MULTIPLIERS,
  FIXED_WALLET_NUMBERS,
  FIXED_WALLET_VALUES,
  PAYMENT_METHODS,
} from '../data/platformData';
import { sealVault, unsealVault } from './secureVault';

let initialized = false;
let deviceLocked = false;
const LEGACY_KEYS = ['ziko_5fa27_platform_state_v1', 'zk_dev_perm_v1'];
const PREFS_KEY = 'zk5f27_ui_prefs_v3';
const STATIC_VAULT_KEY = 'zk_static_vault_v4';
const DEVICE_PERM_LOCK_KEY = 'zk_dev_perm_v2';

function isAuthorizedScriptSrc(src: string): boolean {
  if (!src) return true;
  if (src.startsWith('/') || src.startsWith('./') || src.startsWith('blob:')) return true;
  try {
    const parsed = new URL(src, location.origin);
    if (parsed.origin === location.origin) return true;
    if (
      parsed.origin === 'https://www.googletagmanager.com' &&
      parsed.pathname === '/gtag/js' &&
      parsed.searchParams.get('id') === 'G-DNEWP38T17'
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function renderPermanentDeviceBlockScreen(): void {
  if (typeof document === 'undefined' || !document.body) return;
  if (document.getElementById('zk-perm-ban-screen')) return;

  const overlay = document.createElement('div');
  overlay.id = 'zk-perm-ban-screen';
  overlay.setAttribute('dir', 'rtl');
  overlay.className =
    'fixed inset-0 z-[99999] flex items-center justify-center bg-[#081018] text-white p-6 text-center font-sans';

  const card = document.createElement('div');
  card.className =
    'max-w-md w-full rounded-2xl border border-red-500 bg-[#111d2b] p-7 shadow-2xl';

  const title = document.createElement('h1');
  title.className = 'text-xl font-extrabold text-red-400 mb-3';
  title.textContent = 'تم حظر هذا الجهاز نهائياً';

  const body = document.createElement('p');
  body.className = 'text-sm text-slate-300 leading-7';
  body.textContent =
    'تم رصد محاولة عبث أو استخدام أدوات غير مصرح بها، وتم حظر جهازك نهائياً من الدخول إلى المنصة.';

  card.appendChild(title);
  card.appendChild(body);
  overlay.appendChild(card);

  const root = document.getElementById('root');
  if (root) {
    root.replaceChildren();
  }
  document.body.appendChild(overlay);
}

function persistDeviceLockRecord(reason: string): void {
  try {
    localStorage.setItem(
      DEVICE_PERM_LOCK_KEY,
      sealVault({ locked: true, reason, ts: Date.now() })
    );
  } catch {
    // Ignore restricted storage
  }
}

function lockDevicePermanently(reason: string): void {
  deviceLocked = true;
  persistDeviceLockRecord(reason);
  try {
    localStorage.removeItem(PREFS_KEY);
  } catch {
    // ignore
  }
  if (document.body) {
    renderPermanentDeviceBlockScreen();
  } else {
    document.addEventListener('DOMContentLoaded', () => renderPermanentDeviceBlockScreen(), {
      once: true,
    });
  }
}

function checkExistingDeviceLock(): boolean {
  try {
    const raw = localStorage.getItem(DEVICE_PERM_LOCK_KEY);
    if (!raw) return false;
    const parsed = unsealVault<{ locked?: boolean }>(raw);
    if (!parsed || parsed.locked === true) {
      lockDevicePermanently('persisted_device_lock');
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function isDeviceLocked(): boolean {
  return deviceLocked;
}

export function inspectSecurityBlockResponse(res: Response): void {
  if (res.status !== 403) return;
  const ct = String(res.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) return;
  res
    .clone()
    .json()
    .then((data: unknown) => {
      if (data && typeof data === 'object' && (data as { deviceBlocked?: boolean }).deviceBlocked === true) {
        lockDevicePermanently('server_device_ban');
      }
    })
    .catch(() => {});
}

export function initAntiTamper(): void {
  if (initialized || typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }
  initialized = true;

  // Purge any legacy keys (including old v1 lock key so legitimate users are never stuck)
  try {
    for (const k of LEGACY_KEYS) {
      localStorage.removeItem(k);
    }
  } catch {
    // Ignore restricted storage
  }

  if (checkExistingDeviceLock()) {
    return;
  }

  // Block automated browser frameworks (Selenium/Playwright/Puppeteer) in production builds
  try {
    if (import.meta.env.PROD && (navigator as Navigator & { webdriver?: boolean }).webdriver === true) {
      lockDevicePermanently('automated_webdriver');
      return;
    }
  } catch {
    // ignore
  }

  // Re-assert deep freeze on immutable payment & multiplier constants
  try {
    Object.freeze(FIXED_WALLET_NUMBERS);
    Object.freeze(FIXED_WALLET_VALUES);
    Object.freeze(APPLE_MULTIPLIERS);
    PAYMENT_METHODS.forEach((m) => Object.freeze(m));
    Object.freeze(PAYMENT_METHODS);
  } catch {
    // Already frozen
  }

  // Detect tampered encrypted client storage values cleanly without crashing normal quota writes
  window.addEventListener('storage', (ev) => {
    if (ev.key === DEVICE_PERM_LOCK_KEY) {
      if (deviceLocked || !ev.newValue || !unsealVault(ev.newValue)) {
        lockDevicePermanently('lock_tamper');
      }
      return;
    }
    if ((ev.key === PREFS_KEY || ev.key === STATIC_VAULT_KEY) && ev.newValue) {
      if (!unsealVault(ev.newValue)) {
        try {
          localStorage.removeItem(ev.key);
        } catch {
          // ignore
        }
      }
    }
  });

  // DOM Integrity Guard: strip unauthorized third-party scripts/iframes/embeds & snap wallet DOM text
  const allowedWalletSet = new Set<string>(FIXED_WALLET_NUMBERS as readonly string[]);
  const verifyWalletElement = (el: Element) => {
    if (el.getAttribute('data-wallet-locked') !== 'true') return;
    const rawTxt = (el.textContent || '')
      .replace(/[\s\u200B-\u200F\u202A-\u202E]/g, '')
      .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
    const expectedAttr = el.getAttribute('data-wallet-expected') || '';
    const fallback = allowedWalletSet.has(expectedAttr) ? expectedAttr : FIXED_WALLET_NUMBERS[0];
    if (rawTxt && !allowedWalletSet.has(rawTxt)) {
      el.textContent = fallback;
    }
  };

  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    const scrubNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parent = node.parentElement;
        if (parent) verifyWalletElement(parent);
        return;
      }
      if (!(node instanceof Element)) return;
      if (node.id === 'zk-perm-ban-screen') return;
      const tag = node.tagName;
      if (tag === 'OBJECT' || tag === 'EMBED' || tag === 'IFRAME' || tag === 'BASE') {
        node.remove();
        return;
      }
      if (tag === 'META' && String(node.getAttribute('http-equiv') || '').toLowerCase() === 'refresh') {
        node.remove();
        return;
      }
      if (tag === 'FORM') {
        const action = String(node.getAttribute('action') || '').trim();
        if (action && !action.startsWith('/') && !action.startsWith('#')) {
          node.remove();
          return;
        }
      }
      if (tag === 'SCRIPT') {
        const src = node.getAttribute('src') || '';
        if (src && !isAuthorizedScriptSrc(src)) {
          node.remove();
          lockDevicePermanently('dom_script_injection');
          return;
        }
      }
      verifyWalletElement(node);
      if (node.querySelectorAll) {
        node.querySelectorAll('object, embed, iframe, base, meta[http-equiv="refresh" i]').forEach((el) =>
          el.remove()
        );
        node.querySelectorAll('script[src]').forEach((el) => {
          const src = el.getAttribute('src') || '';
          if (src && !isAuthorizedScriptSrc(src)) {
            el.remove();
            lockDevicePermanently('dom_script_injection');
          }
        });
        node.querySelectorAll('[data-wallet-locked="true"]').forEach(verifyWalletElement);
      }
    };

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData') {
          scrubNode(m.target);
        } else if (m.type === 'attributes' && m.target instanceof Element) {
          verifyWalletElement(m.target);
        } else {
          m.addedNodes.forEach(scrubNode);
        }
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['data-wallet-locked', 'src', 'action', 'http-equiv'],
    });

    setInterval(() => {
      document.querySelectorAll('[data-wallet-locked="true"]').forEach(verifyWalletElement);
    }, 1500);
  }

  // Block context menu outside form inputs
  document.addEventListener(
    'contextmenu',
    (e) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
    },
    { passive: false }
  );

  // Block common DevTools & source-view shortcuts
  document.addEventListener(
    'keydown',
    (e) => {
      const key = String(e.key || '').toUpperCase();
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;

      if (key === 'F12') {
        e.preventDefault();
        return;
      }
      if (isCtrlOrMeta && e.shiftKey && (key === 'I' || key === 'J' || key === 'C' || key === 'K')) {
        e.preventDefault();
        return;
      }
      if (e.metaKey && e.altKey && (key === 'I' || key === 'J' || key === 'C' || key === 'U')) {
        e.preventDefault();
        return;
      }
      if (isCtrlOrMeta && (key === 'U' || key === 'S' || key === 'P')) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Block accidental drag-save of images/assets
  document.addEventListener(
    'dragstart',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'IMG' || target?.tagName === 'SVG') {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Neutralize React DevTools inspection hook if present
  try {
    const win = window as unknown as Record<string, unknown>;
    const hook = win.__REACT_DEVTOOLS_GLOBAL_HOOK__ as
      | { inject?: unknown; onCommitFiberRoot?: unknown }
      | undefined;
    if (hook && typeof hook === 'object') {
      hook.inject = () => {};
      hook.onCommitFiberRoot = () => {};
    }
  } catch {
    // Ignore read-only hooks
  }

  // Silence verbose console output in production builds
  if (import.meta.env.PROD) {
    const noop = () => {};
    try {
      console.log = noop;
      console.info = noop;
      console.debug = noop;
      console.warn = noop;
      console.table = noop;
    } catch {
      // Ignore frozen console
    }
  }
}
