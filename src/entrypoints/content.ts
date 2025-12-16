/**
 * 📄 Content Script
 *
 * Runs INSIDE web pages (not in extension context).
 * Use for:
 * - Reading/modifying page content
 * - Injecting UI into pages
 * - Communicating with background worker
 *
 * ⚠️ Limitations:
 * - Runs in isolated world (can't access page's JS variables)
 * - Must match URL patterns defined in `matches`
 *
 * 💡 Tip: For complex injected UIs, use createShadowRootUi or createIntegratedUi
 * @see https://wxt.dev/guide/extension-apis/content-script-ui.html
 */

import { defineContentScript, sendMessage } from '@/webx/core';

// ============================================
// 🎯 Configuration
// ============================================

const CONFIG = {
  showBadge: true,
  badgePosition: 'bottom-right' as const,
  badgeAutoHide: true,
  autoHideDelay: 5000,
};

// ============================================
// 🏷️ Badge Component (Vanilla JS for performance)
// ============================================

function createBadge(): HTMLElement {
  const badge = document.createElement('div');
  badge.id = 'classytic-webx-badge';

  // Inline styles to avoid CSS conflicts with page
  Object.assign(badge.style, {
    position: 'fixed',
    zIndex: '2147483647',
    padding: '10px 14px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: '#fff',
    borderRadius: '12px',
    fontSize: '13px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontWeight: '500',
    boxShadow: '0 4px 20px rgba(99, 102, 241, 0.3)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    opacity: '0',
    transform: 'translateY(10px)',
    ...(CONFIG.badgePosition === 'bottom-right' && {
      right: '16px',
      bottom: '16px',
    }),
  });

  badge.innerHTML = `
    <span style="display: flex; align-items: center; gap: 8px;">
      <span style="font-size: 16px;">⚡</span>
      <span>Classytic WebX</span>
    </span>
  `;

  // Hover effects
  badge.addEventListener('mouseenter', () => {
    badge.style.transform = 'translateY(0) scale(1.02)';
    badge.style.boxShadow = '0 6px 25px rgba(99, 102, 241, 0.4)';
  });

  badge.addEventListener('mouseleave', () => {
    badge.style.transform = 'translateY(0) scale(1)';
    badge.style.boxShadow = '0 4px 20px rgba(99, 102, 241, 0.3)';
  });

  // Click to dismiss
  badge.addEventListener('click', () => {
    hideBadge(badge);
  });

  return badge;
}

function showBadge() {
  // Prevent duplicates
  if (document.getElementById('classytic-webx-badge')) return;

  const badge = createBadge();
  document.body.appendChild(badge);

  // Animate in
  requestAnimationFrame(() => {
    badge.style.opacity = '1';
    badge.style.transform = 'translateY(0)';
  });

  // Auto-hide
  if (CONFIG.badgeAutoHide) {
    setTimeout(() => {
      if (badge.parentElement) {
        hideBadge(badge);
      }
    }, CONFIG.autoHideDelay);
  }
}

function hideBadge(badge: HTMLElement) {
  badge.style.opacity = '0';
  badge.style.transform = 'translateY(10px)';
  setTimeout(() => badge.remove(), 200);
}

// ============================================
// 🚀 WXT Content Script Definition
// ============================================

export default defineContentScript({
  // URL patterns to match - customize for your use case
  // Examples:
  //   ['https://*.example.com/*']      - Specific domain
  //   ['https://github.com/*']          - Single site
  //   ['https://*/*', 'http://*/*']     - All HTTP/HTTPS sites
  matches: ['https://*/*', 'http://*/*'],

  // When to inject
  runAt: 'document_idle',

  // Main function
  async main() {
    const hostname = window.location.hostname;
    console.log(`⚡ [Classytic WebX] Content script loaded on: ${hostname}`);

    // Notify background that content script is ready
    try {
      await sendMessage({ type: 'CONTENT_READY' });
    } catch {
      // Background might not be ready yet, that's okay
    }

    // Show badge if enabled
    if (CONFIG.showBadge) {
      showBadge();
    }

    // ============================================
    // 🎯 Add Your Custom Logic Here
    // ============================================

    // Example: Listen for messages from popup/background
    // browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    //   if (message.type === 'GET_PAGE_DATA') {
    //     const data = {
    //       title: document.title,
    //       url: window.location.href,
    //       selectedText: window.getSelection()?.toString(),
    //     };
    //     sendResponse(data);
    //   }
    //   return true;
    // });

    // Example: Inject a button into the page
    // const button = document.createElement('button');
    // button.textContent = 'My Extension Button';
    // button.onclick = () => sendMessage({ type: 'BUTTON_CLICKED' });
    // document.body.appendChild(button);

    // Example: Observe DOM changes
    // const observer = new MutationObserver((mutations) => {
    //   // React to page changes
    // });
    // observer.observe(document.body, { childList: true, subtree: true });
  },
});
