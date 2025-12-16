/**
 * 👁️ DOM Observer Utilities
 * 
 * Helper functions to efficiently manipulate and observe the DOM.
 * Essential for "Hybrid" extensions that modify existing web pages.
 */

/**
 * Wait for an element to appear in the DOM
 * @param selector CSS selector
 * @param timeoutMs Timeout in milliseconds (default 10s)
 */
export function waitForElement<T extends Element = Element>(
  selector: string,
  timeoutMs = 10000
): Promise<T | null> {
  return new Promise((resolve) => {
    if (document.querySelector(selector)) {
      return resolve(document.querySelector(selector) as T);
    }

    const observer = new MutationObserver(() => {
      const el = document.querySelector(selector);
      if (el) {
        resolve(el as T);
        observer.disconnect();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, timeoutMs);
  });
}

/**
 * Watch for elements appearing (and disappearing) in the DOM.
 * Perfect for infinite scroll feeds (Facebook, Twitter, LinkedIn).
 * 
 * @param selector CSS selector to watch for
 * @param callbacks Lifecycle callbacks
 * @returns disconnect function
 */
export function watchElements<T extends Element = Element>(
  selector: string,
  callbacks: {
    onAdd?: (element: T) => void;
    onRemove?: (element: T) => void;
  }
) {
  const seen = new WeakSet<Element>();

  // 1. Check existing
  document.querySelectorAll(selector).forEach((el) => {
    if (!seen.has(el)) {
      seen.add(el);
      callbacks.onAdd?.(el as T);
    }
  });

  // 2. Observe future
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        // Handle added nodes
        mutation.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            // Check the node itself
            if (node.matches(selector)) {
              if (!seen.has(node)) {
                seen.add(node);
                callbacks.onAdd?.(node as T);
              }
            }
            // Check its children
            node.querySelectorAll(selector).forEach((el) => {
              if (!seen.has(el)) {
                seen.add(el);
                callbacks.onAdd?.(el as T);
              }
            });
          }
        });

        // Handle removed nodes
        if (callbacks.onRemove) {
          mutation.removedNodes.forEach((node) => {
            if (node instanceof Element) {
              if (node.matches(selector)) {
                callbacks.onRemove?.(node as T);
              }
              node.querySelectorAll(selector).forEach((el) => {
                callbacks.onRemove?.(el as T);
              });
            }
          });
        }
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  return () => observer.disconnect();
}
