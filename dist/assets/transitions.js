// Browser globals from the two local GSAP distribution files, loaded with defer.
(() => {
'use strict';
const {gsap, ScrollTrigger} = window;
if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

function sectionTransition01(scopeOrConfig = document, maybeConfig = {}) {
  const DEFAULT_CONFIG = {
    parallaxY: 400,
    revealY: 0,
    overlayColor: "black",
    mobile: {
      breakpoint: 768,
      strategy: "simplify",
    },
  };

  const isScope = (value) => value instanceof Element || value instanceof Document;

  const getConfig = (overrides = {}) => ({
    ...DEFAULT_CONFIG,
    ...overrides,
    mobile: {
      ...DEFAULT_CONFIG.mobile,
      ...(overrides.mobile || {}),
    },
  });

  const getYValue = (section, fallback) => {
    const yValue = parseFloat(section.dataset.stY || String(fallback));
    return !Number.isFinite(yValue) ? fallback : yValue;
  };

  const getOpacityValue = (section) => {
    const opacityValue = parseFloat(section.dataset.stOpacity || "");
    if (Number.isNaN(opacityValue)) return null;
    return Math.max(0, Math.min(1, opacityValue));
  };

  const getOverlayColor = (section, fallback) => section.dataset.stOverlay || fallback;

  const getOverlayElement = (section, color) => {
    let overlay = section.querySelector("[data-st-overlay-el]");

    if (!overlay) {
      overlay = document.createElement("div");
      overlay.setAttribute("data-st-overlay-el", "");
      overlay.setAttribute("aria-hidden", "true");
      section.append(overlay);
    }

    if (getComputedStyle(section).position === "static") {
      section.style.position = "relative";
    }

    section.style.isolation = "isolate";

    Object.assign(overlay.style, {
      position: "absolute",
      inset: "0",
      zIndex: "2",
      pointerEvents: "none",
      background: color,
      opacity: "0",
      willChange: "opacity",
    });

    return overlay;
  };

  const resetOverlay = (section) => {
    const existingOverlay = section.querySelector("[data-st-overlay-el]");
    if (existingOverlay) {
      gsap.set(existingOverlay, { opacity: 0 });
    }
  };

  const getConfiguredYValue = (section, mode, config) => {
    if (mode === "reveal") {
      return getYValue(section, config.revealY);
    }

    if (mode === "parallax") {
      return getYValue(section, config.parallaxY);
    }

    return 0;
  };

  const isMobileViewport = (config) => (
    window.matchMedia(`(max-width: ${config.mobile.breakpoint}px)`).matches
  );

  const getMobileStrategy = (config) => {
    const allowed = new Set(["same", "disable", "simplify"]);
    return allowed.has(config.mobile.strategy)
      ? config.mobile.strategy
      : DEFAULT_CONFIG.mobile.strategy;
  };

  const hasYMotion = (mode, y) => mode === "parallax" || (mode === "reveal" && y !== 0);

  const resolveTransition = (mode, y, strategy, isMobile) => {
    if (!isMobile || strategy === "same" || !hasYMotion(mode, y)) {
      return { mode, y };
    }

    if (strategy === "disable") {
      return { mode: "none", y: 0 };
    }

    if (mode === "parallax") {
      return { mode: "pin", y: 0 };
    }

    return { mode, y: 0 };
  };

  const scope = isScope(scopeOrConfig) ? scopeOrConfig : document;
  const config = getConfig(isScope(scopeOrConfig) ? maybeConfig : scopeOrConfig);
  const mobileStrategy = getMobileStrategy(config);
  const isMobile = isMobileViewport(config);
  const sections = scope.querySelectorAll("[data-st-01]");

  sections.forEach((section) => {
    const configuredMode = section.getAttribute("data-st-01") || "parallax";
    const configuredY = getConfiguredYValue(section, configuredMode, config);
    const opacity = getOpacityValue(section);
    const { mode, y } = resolveTransition(
      configuredMode,
      configuredY,
      mobileStrategy,
      isMobile,
    );

    if (!["parallax", "pin", "reveal"].includes(mode)) {
      resetOverlay(section);
      return;
    }

    if (mode === "reveal") {
      const previousSection = section.previousElementSibling;
      if (!previousSection) return;

      gsap.set(previousSection, { zIndex: 1 });
      gsap.set(section, {
        position: "sticky",
        bottom: 0,
        zIndex: 0,
      });

      if (opacity === null) resetOverlay(section);

      if (y === 0 && opacity === null) return;

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: previousSection,
          start: "bottom bottom",
          end: () => `+=${section.offsetHeight}`,
          scrub: true,
        },
      });

      if (y !== 0) {
        timeline.fromTo(section, {
          y,
        }, {
          y: 0,
          ease: "none",
          force3D: true,
        }, 0);
      }

      if (opacity !== null) {
        const overlay = getOverlayElement(section, getOverlayColor(section, config.overlayColor));
        gsap.set(overlay, { opacity });
        timeline.to(overlay, { opacity: 0, ease: "none" }, 0);
      }

      return;
    }

    const nextSection = section.nextElementSibling;
    if (!nextSection) return;

    if (mode === "pin") {
      ScrollTrigger.create({
        trigger: nextSection,
        start: "top bottom",
        end: "top top",
        pin: section,
        pinSpacing: false,
      });

      if (configuredMode === "parallax" && opacity !== null) {
        const overlay = getOverlayElement(section, getOverlayColor(section, config.overlayColor));

        gsap.timeline({
          scrollTrigger: {
            trigger: nextSection,
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        }).to(overlay, { opacity, ease: "none" }, 0);
        return;
      }

      resetOverlay(section);
      return;
    }

    const scrollTrigger = {
      trigger: nextSection,
      start: "top bottom",
      end: "top top",
      scrub: true,
    };

    const tween = {
      y,
      ease: "none",
      force3D: true,
    };

    if (opacity === null) {
      resetOverlay(section);
      gsap.to(section, { ...tween, scrollTrigger });
      return;
    }

    const overlay = getOverlayElement(section, getOverlayColor(section, config.overlayColor));

    gsap.timeline({ scrollTrigger })
      .to(section, tween, 0)
      .to(overlay, { opacity, ease: "none" }, 0);
  });
}

// GSAP reverts pin spacers, transforms and overlays when the active breakpoint
// changes or a page leaves. Overlay children we created are owned by this mount.
function mountSections(page) {
  if (!gsap || !ScrollTrigger || !page.querySelector('[data-st-01]')) return () => {};
  const media = gsap.matchMedia();
  media.add({
    large: '(min-width: 769px)', small: '(max-width: 768px)',
    reduced: '(prefers-reduced-motion: reduce)'
  }, context => {
    if (context.conditions.reduced) return;
    const existing = new Set(page.querySelectorAll('[data-st-overlay-el]'));
    sectionTransition01(page);
    // Hide the tail of the Mission paragraph until the illustration has cleared it.
    const copy=page.querySelector('#mission .scene-copy');
    const previous=page.querySelector('.arrival');
    if(copy && previous)gsap.fromTo(copy,{opacity:0},{opacity:1,ease:'none',
      scrollTrigger:{trigger:previous,start:'bottom 63%',end:'bottom 30%',scrub:true}});

    const added = [...page.querySelectorAll('[data-st-overlay-el]')].filter(el => !existing.has(el));
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(id);
      added.forEach(el => el.remove());
    };
  });
  return () => media.revert();
}

function syncShell(doc, page) {
  const home = page.dataset.screen === 'home';
  doc.body.classList.toggle('home',home);
  doc.body.classList.toggle('inside',!home);
  doc.getElementById('header').classList.toggle('overlay',home);
  doc.querySelectorAll('#nav a[href]').forEach(a => {
    if (!a.hash && a.pathname === location.pathname) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
}

function pageTransition01(scope = document, initPage = () => {}) {
  pageTransition01.cleanup?.();
  const selector = "[data-fade-page]";
  const pages = scope.querySelectorAll(selector);
  if (pages.length !== 1 ||
      !scope.documentElement.hasAttribute("data-fade-transition")) return;
  const page = pages[0];

  let cleanPage = initPage(page, true);
  const controller = new AbortController();
  const cache = new Map();
  let activeTransition;
  let queued;
  let visit = 0;
  let leaving = 0;
  let leavingUntil = 0;
  let redirects = 0;
  let renderedURL = new URL(location.href);
  const previousRestoration = history.scrollRestoration;

  pageTransition01.cleanup = () => {
    visit += 1;
    redirects += 1;
    queued = undefined;
    activeTransition?.skipTransition();
    controller.abort();
    cleanPage?.();
    history.scrollRestoration = previousRestoration;
  };

  if (!scope.startViewTransition || scope.querySelector("base") || !/^https?:$/.test(location.protocol) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return pageTransition01.cleanup;
  }
  history.scrollRestoration = "manual";

  const samePage = (a, b) => a.pathname === b.pathname && a.search === b.search;
  const metadataSelector = 'meta[name], meta[property], link[rel="canonical"], link[rel="alternate"], script[type="application/ld+json"]';

  function positionPage(page, url) {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (!url.hash) return;
    let id;
    try {
      id = decodeURIComponent(url.hash.slice(1));
    } catch {
      return;
    }
    const target = scope.getElementById(id);
    if (target && page.contains(target)) {
      target.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  // Every page is fetched once and kept in memory for later visits.
  function load(url) {
    const key = url.origin + url.pathname + url.search;
    if (!cache.has(key)) {
      const pending = fetch(key, {
        credentials: "same-origin",
        signal: controller.signal,
        headers: { Accept: "text/html" },
      }).then((response) => {
        if (!response.ok || response.redirected ||
            !response.headers.get("content-type")?.includes("text/html")) {
          throw new Error("Use a full page load for this response.");
        }
        return response.text();
      });
      pending.catch(() => cache.delete(key));
      cache.set(key, pending);
    }
    return cache.get(key);
  }

  // Returns the destination's page container, ready to insert.
  async function prepare(url) {
    const html = await load(url);
    const nextDocument = new DOMParser().parseFromString(html, "text/html");
    const nextPages = nextDocument.querySelectorAll(selector);
    if (!nextDocument.documentElement.hasAttribute("data-fade-transition") ||
        nextPages.length !== 1 || nextDocument.querySelector("base")) {
      throw new Error("The destination needs a full page load.");
    }
    return { next: scope.importNode(nextPages[0], true), nextDocument };
  }

  // Replaces the page and brings the document in line with the new URL.
  function commit(next, nextDocument, url, push) {
    const current = scope.querySelector(selector);
    if (!current) throw new Error("Missing page container.");
    cleanPage?.();
    if (push) history.pushState(null, "", url.href);
    current.replaceWith(next);
    scope.title = nextDocument.title;
    for (const attribute of ["lang", "dir"]) {
      const value = nextDocument.documentElement.getAttribute(attribute);
      if (value === null) scope.documentElement.removeAttribute(attribute);
      else scope.documentElement.setAttribute(attribute, value);
    }
    scope.head.querySelectorAll(metadataSelector).forEach((node) => node.remove());
    nextDocument.head.querySelectorAll(metadataSelector).forEach((node) => {
      scope.head.append(scope.importNode(node, true));
    });
    renderedURL = new URL(url.href);
    syncShell(scope, next);
    next.focus({ preventScroll: true });
    positionPage(next, url);
    // Apply any entrance starting states before the new capture.
    cleanPage = initPage(next, false);
  }

  // Starts the visit that was requested while a transition was on screen.
  function follow() {
    const waiting = queued;
    queued = undefined;
    if (!waiting || activeTransition) return;
    const url = waiting.push ? waiting.url : new URL(location.href);
    if (!samePage(url, renderedURL)) void navigate(url, waiting.push);
    else if (!waiting.push) positionPage(scope.querySelector(selector), url);
  }

  // Reads a CSS time such as 0.75s or 750ms as seconds.
  function seconds(styles, name, fallback) {
    const value = styles.getPropertyValue(name).trim();
    const number = parseFloat(value);
    if (!Number.isFinite(number)) return fallback;
    return value.endsWith("ms") ? number / 1000 : number;
  }

  // While the old view is still on its way out, another visit changes the destination
  // underneath it. The incoming half then starts over, as it would for a new visit.
  async function redirect(url, push) {
    redirects += 1;
    const current = redirects;
    const running = activeTransition;
    try {
      const { next, nextDocument } = await prepare(url);
      if (current !== redirects || controller.signal.aborted) return;
      if (activeTransition !== running) { if (!activeTransition) void navigate(url,push); return; }
      if (performance.now() >= leavingUntil) {
        queued = { url, push };
        return;
      }
      commit(next, nextDocument, url, push);
      const now = scope.timeline.currentTime;
      scope.getAnimations().forEach((animation) => {
        const layer = animation.effect?.pseudoElement;
        if (layer?.startsWith("::view-transition-new(")) animation.startTime = now;
      });
      leavingUntil = performance.now() + leaving * 1000;
    } catch {
      if (current === redirects && !controller.signal.aborted) {
        if (push) location.assign(url.href); else location.replace(url.href);
      }
    }
  }

  async function navigate(url, push = true) {
    if (activeTransition) {
      if (performance.now() < leavingUntil) {
        void redirect(url, push);
        return;
      }
      // A transition is on screen: this visit follows it. The latest request wins.
      redirects += 1;
      queued = { url, push };
      return;
    }
    redirects += 1;
    visit += 1;
    const currentVisit = visit;
    let transition;

    try {
      // Load the next HTML before freezing the outgoing view.
      const { next, nextDocument } = await prepare(url);
      if (currentVisit !== visit) return;

      transition = scope.startViewTransition(() => {
        // skipTransition() alone does not cancel this callback.
        if (currentVisit !== visit) return;
        commit(next, nextDocument, url, push);
      });
      activeTransition = transition;
      transition.ready.then(() => {
        // The old view leaves first: until then a new click changes the destination.
        leaving = seconds(getComputedStyle(scope.documentElement), "--fade-duration", 0.5);
        leavingUntil = performance.now() + leaving * 1000;
      }).catch(() => {});
      await Promise.all([transition.updateCallbackDone, transition.finished]);
    } catch {
      if (currentVisit !== visit) return;
      // If the URL already changed, don't add another history entry.
      if (!push || location.href === url.href) location.replace(url.href);
      else location.assign(url.href);
      return;
    }
    if (activeTransition === transition) activeTransition = undefined;
    follow();
  }

  // A marked link on this site that leads to another page, or undefined.
  function linkTarget(event) {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest("a[data-fade-link][href]");
    if (!link || link.hasAttribute("download") ||
        (link.target && link.target !== "_self") ||
        link.relList.contains("external")) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    return url;
  }

  // The marked link whose box contains a point. Shared UI outside the page wins.
  function linkAt(x, y) {
    let found;
    scope.querySelectorAll("a[data-fade-link][href]").forEach((link) => {
      const box = link.getBoundingClientRect();
      if (x < box.left || x > box.right || y < box.top || y > box.bottom) return;
      if (box.width && box.height && !link.closest("[inert]") && (!found || !link.closest(selector))) found = link;
    });
    return found;
  }

  scope.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = linkTarget(event);
    if (!url) {
      // While a transition runs, the browser's layers receive the clicks instead of
      // the page. Pass the click on to the marked link under the pointer.
      if (activeTransition && event.isTrusted && !event.target.closest?.("a,button,input,select,textarea")) linkAt(event.clientX, event.clientY)?.click();
      return;
    }
    if (samePage(url, renderedURL) && samePage(url, new URL(location.href))) {
      if (url.hash) {
        redirects += 1;
        queued = undefined;
        if (!activeTransition) visit += 1;
        return; // Leave local anchors to the browser.
      }
      // A link to the page that is already shown: stay here, without a reload.
      event.preventDefault();
      queued = undefined;
      redirects += 1;
      if (!activeTransition) visit += 1;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }
    event.preventDefault();
    void navigate(url);
  }, { signal: controller.signal });

  // Fetch a page as soon as its link is hovered, focused or touched, so the click starts at once.
  for (const type of ["mouseover", "focusin", "touchstart"]) {
    scope.addEventListener(type, (event) => {
      const url = linkTarget(event);
      if (url && !samePage(url, renderedURL)) load(url).catch(() => {});
    }, { signal: controller.signal, passive: true });
  }

  window.addEventListener("popstate", () => {
    const url = new URL(location.href);
    if (samePage(url, renderedURL)) {
      queued = undefined;
      redirects += 1;
      if (!activeTransition) visit += 1;
      const current = scope.querySelector(selector);
      if (current) positionPage(current, url);
      renderedURL = url;
    } else {
      void navigate(url, false);
    }
  }, { signal: controller.signal });

  window.addEventListener("hashchange", () => {
    const url = new URL(location.href);
    if (samePage(url, renderedURL)) {
      if (!activeTransition) visit += 1;
      renderedURL = url;
    }
  }, { signal: controller.signal });

  return pageTransition01.cleanup;
}

window.AyuraTransitions = {pageTransition01, sectionTransition01, mountSections};
})();
