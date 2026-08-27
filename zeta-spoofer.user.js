// ==UserScript==
// @name         zeta-spoofer
// @namespace    http://tampermonkey.net/
// @version      1.6
// @description  fah + complete blocker + api spoofer
// @author       wpa
// @match        *://*.zeta-ai.io/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    console.log("dam 1.6");

    const originalCreateElement = document.createElement;
    document.createElement = function(tagName, options) {
        const element = originalCreateElement.call(document, tagName, options);
        if (tagName.toLowerCase() === 'div') {
            const originalSetAttribute = element.setAttribute;
            element.setAttribute = function(name, value) {
                if (name === 'data-sentry-component' && value === 'PassAdNudgeBottomSheet') {
                    setTimeout(() => {
                        const targetModal = element.closest('div[data-sentry-component="KeyboardAvoidingView"]');
                        if (targetModal) {
                            targetModal.remove();
                        } else {
                            element.remove();
                        }
                    }, 0);
                }
                return originalSetAttribute.call(this, name, value);
            };

            Object.defineProperty(element, 'dataset', {
                get: function() {
                    const ds = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'dataset').get.call(this);
                    return new Proxy(ds, {
                        set: function(target, prop, val) {
                            target[prop] = val;
                            if (prop === 'sentryComponent' && val === 'PassAdNudgeBottomSheet') {
                                setTimeout(() => {
                                    const targetModal = element.closest('div[data-sentry-component="KeyboardAvoidingView"]');
                                    if (targetModal) {
                                        targetModal.remove();
                                    } else {
                                        element.remove();
                                    }
                                }, 0);
                            }
                            return true;
                        }
                    });
                }
            });
        }
        return element;
    };

    const style = document.createElement('style');
    style.textContent = `
        div[data-sentry-component="PassAdNudgeBottomSheet"],
        div[data-sentry-component="KeyboardAvoidingView"]:has([data-sentry-component="PassAdNudgeBottomSheet"]) {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
            opacity: 0 !important;
            height: 0 !important;
            width: 0 !important;
        }
    `;
    (document.head || document.documentElement).appendChild(style);

    const checkAndMockApi = (url) => {
        const urlStr = typeof url === 'string' ? url : (url && url.url ? url.url : String(url));
        if (urlStr.includes('pass-price-nudge')) {
            return JSON.stringify({ enabled: false });
        }
        if (urlStr.includes('promotion/eligibility')) {
            return JSON.stringify({ eligible: false });
        }
        return null;
    };

    const of = window.fetch;
    window.fetch = async function(inp, init) {
        const mockData = checkAndMockApi(inp);
        if (mockData !== null) {
            return new Response(mockData, {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        if (init && init.headers) {
            if (init.headers instanceof Headers) {
                if (init.headers.has('X-Device-Type') || init.headers.has('x-device-type')) {
                    init.headers.set('X-Device-Type', 'android');
                }
            } else if (Array.isArray(init.headers)) {
                for (let i = 0; i < init.headers.length; i++) {
                    if (init.headers[i][0].toLowerCase() === 'x-device-type') {
                        init.headers[i][1] = 'android';
                    }
                }
            } else if (typeof init.headers === 'object') {
                for (let key in init.headers) {
                    if (key.toLowerCase() === 'x-device-type') {
                        init.headers[key] = 'android';
                    }
                }
            }
        }
        return of.apply(this, arguments);
    };

    const oo = XMLHttpRequest.prototype.open;
    const osrh = XMLHttpRequest.prototype.setRequestHeader;
    const os = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(method, url) {
        this._url = typeof url === 'string' ? url : String(url);
        this._headers = {};
        return oo.apply(this, arguments);
    };

    XMLHttpRequest.prototype.setRequestHeader = function(header, value) {
        if (header.toLowerCase() === 'x-device-type') {
            value = 'android';
        }
        this._headers[header.toLowerCase()] = value;
        return osrh.call(this, header, value);
    };

    XMLHttpRequest.prototype.send = function(body) {
        const mockData = checkAndMockApi(this._url);
        if (mockData !== null) {
            const xhr = this;
            setTimeout(() => {
                Object.defineProperty(xhr, 'readyState', { writable: true, value: 4 });
                Object.defineProperty(xhr, 'status', { writable: true, value: 200 });
                Object.defineProperty(xhr, 'statusText', { writable: true, value: 'OK' });
                Object.defineProperty(xhr, 'responseText', { writable: true, value: mockData });
                Object.defineProperty(xhr, 'response', { writable: true, value: mockData });

                xhr.dispatchEvent(new Event('readystatechange'));
                xhr.dispatchEvent(new Event('load'));

                if (typeof xhr.onreadystatechange === 'function') {
                    xhr.onreadystatechange();
                }
                if (typeof xhr.onload === 'function') {
                    xhr.onload();
                }
            }, 0);
            return;
        }
        return os.apply(this, arguments);
    };

    const rmadn = () => {
        const adSheet = document.querySelector('[data-sentry-component="PassAdNudgeBottomSheet"]');
        if (adSheet) {
            const targetModal = adSheet.closest('div[data-sentry-component="KeyboardAvoidingView"]');
            if (targetModal) {
                targetModal.remove();
            } else {
                adSheet.remove();
            }
        }
    };

    const ovs = new MutationObserver((mutations) => {
        rmadn();
    });

    ovs.observe(document.documentElement, {
        childList: true,
        subtree: true
    });
})();
