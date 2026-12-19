(() => {
  const root = document.documentElement;
  const storageKey = "acsisLegacyMode";
  const host = document.createElement("div");

  host.id = "better-acsis-control";
  host.innerHTML = `
    <div class="bar">
      <div class="brand" aria-label="Algonquin College ACSIS">
        <span class="brand-mark" aria-hidden="true">AC</span>
        <span>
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

  function setMode(useLegacy) {
    root.classList.toggle("acsis-modern", !useLegacy);
    root.classList.toggle("acsis-legacy", useLegacy);
    toggle.checked = useLegacy;
    modernLabel.classList.toggle("active", !useLegacy);
    legacyLabel.classList.toggle("active", useLegacy);
  }

  toggle.addEventListener("change", () => {
    const useLegacy = toggle.checked;
    setMode(useLegacy);
    chrome.storage.local.set({ [storageKey]: useLegacy });
  });

  document.body.prepend(host);

  chrome.storage.local.get({ [storageKey]: false }, (settings) => {
    setMode(Boolean(settings[storageKey]));
  });
})();
