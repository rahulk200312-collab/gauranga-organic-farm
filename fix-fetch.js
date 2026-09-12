/**
 * Gauranga Organic Farm - Global Fetch Compatibility Patch
 * Prevents "TypeError: Cannot set property fetch of #<Window> which has only a getter"
 * when external preview tools, analytics, or strict-mode libraries patch window.fetch.
 */
(function() {
    try {
        var originalFetch = window.fetch;
        var currentFetch = typeof originalFetch === 'function' ? originalFetch.bind(window) : originalFetch;

        // Ensure window has a writable getter and setter for fetch
        Object.defineProperty(window, 'fetch', {
            get: function() {
                return currentFetch;
            },
            set: function(newFetch) {
                currentFetch = newFetch;
            },
            configurable: true,
            enumerable: true
        });

        // Also apply to Window.prototype if present
        var proto = window.Window ? window.Window.prototype : Object.getPrototypeOf(window);
        if (proto && proto !== Object.prototype) {
            try {
                Object.defineProperty(proto, 'fetch', {
                    get: function() {
                        return currentFetch;
                    },
                    set: function(newFetch) {
                        currentFetch = newFetch;
                    },
                    configurable: true,
                    enumerable: true
                });
            } catch (e) {}
        }
    } catch (err) {
        // Fallback silently
    }
})();
