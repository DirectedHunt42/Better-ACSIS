(() => {
  const root = document.documentElement;
  const storageKey = "acsisLegacyMode";
  const host = document.createElement("div");
  const supportsModernLayout = Boolean(document.querySelector("#content"));
  const menuWidgets = supportsModernLayout
    ? Array.from(document.querySelectorAll("#sidebar .widget-container.widget_nav_menu"))
      .filter((widget) => widget.querySelector("h4.title") && widget.querySelector("a[href]"))
    : [];
  const hasMenu = menuWidgets.length > 0;
  const hasSidebar = menuWidgets.length > 0 && Boolean(document.querySelector("#main .main-frame"));
  const isEntryPage = supportsModernLayout && Boolean(document.querySelector("#loginForm, #uaFormDiv"));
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

  function buildTopNavigation() {
    if (!hasSidebar) return null;

    const mainFrame = document.querySelector("#main .main-frame");
    if (!mainFrame) return null;

    const nav = document.createElement("nav");
    nav.id = "acsis-top-navigation";
    nav.className = "acsis-top-navigation";
    nav.hidden = true;
    nav.setAttribute("aria-label", "ACSIS navigation");

    const seenMenus = new Set();
    let groupNumber = 0;
    menuWidgets.forEach((widget) => {
      const heading = widget.querySelector("h4.title");
      const list = widget.querySelector("ul.menu");
      const title = heading?.textContent.trim().replace(/\s+/g, " ");
      if (!title) return;

      const menuLinks = Array.from(list?.querySelectorAll("a[href]") || []);
      const links = Array.from(widget.querySelectorAll("a[href]"));
      if (!links.length) return;
      const signature = `${title}|${links.map((link) => link.href).join("|")}`;
      if (seenMenus.has(signature)) return;
      seenMenus.add(signature);

      groupNumber += 1;
      const group = document.createElement("div");
      group.className = "acsis-nav-group";

      if (!menuLinks.length && links.length === 1) {
        const directLink = links[0].cloneNode(true);
        directLink.classList.add("acsis-nav-direct-link");
        directLink.removeAttribute("id");
        group.append(directLink);
        nav.append(group);
        return;
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className = "acsis-nav-toggle";
      button.textContent = title;
      button.setAttribute("aria-expanded", "false");

      const clonedList = menuLinks.length ? list.cloneNode(true) : document.createElement("ul");
      if (!menuLinks.length) {
        clonedList.className = "menu";
      }
      const menuLinkSet = new Set(menuLinks);
      links.filter((link) => !menuLinkSet.has(link)).forEach((link) => {
        const item = document.createElement("li");
        item.append(link.cloneNode(true));
        clonedList.append(item);
      });
      clonedList.classList.add("acsis-nav-menu");
      clonedList.id = `better-acsis-nav-menu-${groupNumber}`;
      clonedList.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
      button.setAttribute("aria-controls", clonedList.id);

      group.append(button, clonedList);
      nav.append(group);

      button.addEventListener("click", () => {
        const shouldOpen = button.getAttribute("aria-expanded") !== "true";
        nav.querySelectorAll(".acsis-nav-toggle[aria-expanded='true']").forEach((openButton) => {
          openButton.setAttribute("aria-expanded", "false");
        });
        button.setAttribute("aria-expanded", String(shouldOpen));
      });

      group.addEventListener("focusout", () => {
        window.setTimeout(() => {
          if (!group.contains(document.activeElement)) {
            button.setAttribute("aria-expanded", "false");
          }
        }, 0);
      });
    });

    if (!nav.children.length) return null;
    const content = mainFrame.querySelector("#content");
    mainFrame.insertBefore(nav, content || mainFrame.firstChild);

    nav.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const openButton = nav.querySelector(".acsis-nav-toggle[aria-expanded='true']");
      if (!openButton) return;
      openButton.setAttribute("aria-expanded", "false");
      openButton.focus();
    });

    document.addEventListener("click", (event) => {
      if (nav.contains(event.target)) return;
      nav.querySelectorAll(".acsis-nav-toggle[aria-expanded='true']").forEach((button) => {
        button.setAttribute("aria-expanded", "false");
      });
    });

    return nav;
  }

  const topNavigation = buildTopNavigation();

  brandMark.addEventListener("error", () => {
    brandMark.hidden = true;
  }, { once: true });

  function markCurrentPage() {
    const currentPath = window.location.pathname.replace(/\/+$/, "").toLowerCase();

    document.querySelectorAll("#sidebar li.acsis-current-page, #acsis-top-navigation li.acsis-current-page").forEach((item) => {
      item.classList.remove("acsis-current-page");
    });
    document.querySelectorAll("#acsis-top-navigation .acsis-nav-toggle, #acsis-top-navigation .acsis-nav-direct-link").forEach((item) => {
      item.classList.remove("has-current-page");
    });
    document.querySelectorAll("#sidebar a[href], #acsis-top-navigation a[href]").forEach((link) => {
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
        link.closest(".acsis-nav-group")?.querySelector(".acsis-nav-toggle, .acsis-nav-direct-link")?.classList.add("has-current-page");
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
    root.classList.toggle("acsis-page-has-menu", hasMenu);
    root.classList.toggle("acsis-entry-page", isEntryPage);
    host.classList.toggle("legacy-mode", useLegacy);
    if (topNavigation) {
      topNavigation.hidden = useLegacy;
      topNavigation.setAttribute("aria-hidden", String(useLegacy));
      topNavigation.inert = useLegacy;
    }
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
