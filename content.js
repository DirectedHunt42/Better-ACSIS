(() => {
  const root = document.documentElement;
  const storageKey = "acsisLegacyMode";
  const host = document.createElement("div");
  const supportsModernLayout = Boolean(document.querySelector("#content"));
  const hasSidebar = supportsModernLayout && Boolean(document.querySelector("#sidebar"));
  const originalFaviconLinks = Array.from(document.head.querySelectorAll('link[rel~="icon"]'));
  const savedFaviconLinks = originalFaviconLinks.map((link) => link.cloneNode(true));
  // Local copies of the favicon files declared by algonquincollege.com.
  const extensionUrl = (file) => chrome.runtime.getURL(file);
  const algonquinFavicons = [
    { rel: "shortcut icon", type: "image/x-icon", href: extensionUrl("assets/algonquin-favicon.ico") },
    { rel: "icon", type: "image/png", sizes: "32x32", href: extensionUrl("assets/algonquin-favicon-32.png") },
    { rel: "icon", type: "image/png", sizes: "16x16", href: extensionUrl("assets/algonquin-favicon-16.png") },
  ];
  const collegeLogo = extensionUrl("assets/algonquin-ac-mark.png");

  host.id = "better-acsis-control";
  host.innerHTML = `
    <div class="bar">
      <div class="brand">
        <img class="brand-mark" src="${collegeLogo}" alt="" aria-hidden="true">
        <span class="brand-copy">
          <span class="brand-name">Algonquin College</span>
          <span class="brand-caption">Student Information System</span>
        </span>
      </div>
      <div class="mode-control">
        <span class="mode-label" data-mode="modern">New UI</span>
        <label class="switch">
          <input type="checkbox" role="switch" aria-label="Use the legacy ACSIS design">
          <span class="track" aria-hidden="true"></span>
        </label>
        <span class="mode-label" data-mode="legacy">Legacy</span>
      </div>
    </div>
  `;

  const toggle = host.querySelector('input[type="checkbox"]');
  const modernLabel = host.querySelector('[data-mode="modern"]');
  const legacyLabel = host.querySelector('[data-mode="legacy"]');
  const modeControl = host.querySelector(".mode-control");
  const brandMark = host.querySelector(".brand-mark");

  brandMark.addEventListener("error", () => {
    brandMark.hidden = true;
  }, { once: true });

  function markCurrentPage() {
    const currentPath = window.location.pathname.replace(/\/+$/, "").toLowerCase();

    document.querySelectorAll("#sidebar li.acsis-current-page").forEach((item) => {
      item.classList.remove("acsis-current-page");
    });
    document.querySelectorAll("#sidebar a[href]").forEach((link) => {
      let linkUrl;
      try {
        linkUrl = new URL(link.href, window.location.href);
      } catch {
        return;
      }
      const linkPath = linkUrl.pathname.replace(/\/+$/, "").toLowerCase();
      if (linkUrl.origin !== window.location.origin) {
        link.removeAttribute("aria-current");
        return;
      }
      if (linkPath && linkPath === currentPath) {
        link.closest("li")?.classList.add("acsis-current-page");
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function setFavicon(useLegacy) {
    document.head.querySelectorAll('link[rel~="icon"]').forEach((link) => link.remove());

    if (useLegacy) {
      savedFaviconLinks.forEach((link) => document.head.append(link.cloneNode(true)));
      return;
    }

    algonquinFavicons.forEach((favicon) => {
      const link = document.createElement("link");
      link.rel = favicon.rel;
      link.type = favicon.type;
      if (favicon.sizes) link.sizes = favicon.sizes;
      link.href = favicon.href;
      document.head.append(link);
    });
  }

  function isContextInvalidated(error) {
    return /extension context invalidated/i.test(String(error?.message || error));
  }

  function handleStorageError(error) {
    if (!isContextInvalidated(error)) {
      console.error("Better ACSIS could not access its saved appearance setting.", error);
    }
  }

  function saveMode(useLegacy) {
    try {
      const request = chrome.storage.local.set({ [storageKey]: useLegacy });
      if (request && typeof request.catch === "function") {
        request.catch(handleStorageError);
      }
    } catch (error) {
      handleStorageError(error);
    }
  }

  function setMode(useLegacy) {
    markCurrentPage();
    root.classList.toggle("acsis-modern", !useLegacy);
    root.classList.toggle("acsis-legacy", useLegacy);
    root.classList.toggle("acsis-supported-page", supportsModernLayout);
    root.classList.toggle("acsis-page-with-sidebar", hasSidebar);
    host.classList.toggle("legacy-mode", useLegacy);
    toggle.checked = useLegacy;
    modeControl.dataset.currentMode = useLegacy ? "legacy" : "modern";
    modernLabel.classList.toggle("active", !useLegacy);
    legacyLabel.classList.toggle("active", useLegacy);
    setFavicon(useLegacy);
  }

  toggle.addEventListener("change", () => {
    const useLegacy = toggle.checked;
    setMode(useLegacy);
    saveMode(useLegacy);
  });

  document.body.prepend(host);
  setMode(false);

  try {
    const request = chrome.storage.local.get({ [storageKey]: false }, (settings) => {
      setMode(Boolean(settings?.[storageKey]));
    });
    if (request && typeof request.catch === "function") {
      request.catch(handleStorageError);
    }
  } catch (error) {
    handleStorageError(error);
  }
})();
