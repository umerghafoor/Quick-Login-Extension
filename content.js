(() => {
  // The popup may inject this into a tab that already runs it.
  if (window.__prQuickLogin) return;
  window.__prQuickLogin = true;

  const STORAGE_KEY = "dashboardAccounts";
  const BAR_ID = "pr-quick-login";
  const DEFAULT_SITE = "localhost"; // logins saved before per-site support
  const SITE = location.hostname;

  // Find the password field and the username/email field that comes before it.
  function findFields() {
    const password = document.querySelector('input[type="password"]');
    if (!password) return null;

    const scope = password.form || document;
    const candidates = Array.from(
      scope.querySelectorAll(
        'input[type="text"], input[type="email"], input[name*="user" i], input[name*="login" i], input:not([type])'
      )
    ).filter((el) => el !== password && el.offsetParent !== null);

    // Prefer the closest input that appears before the password field.
    const before = candidates.filter(
      (el) => el.compareDocumentPosition(password) & Node.DOCUMENT_POSITION_FOLLOWING
    );
    const username = before[before.length - 1] || candidates[0] || null;

    return { username, password, form: password.form };
  }

  // Set a value in a way that frameworks (React, Vue, Angular) notice.
  function setValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // Resolve once check() returns something truthy, or null after the timeout.
  function waitFor(check, timeout = 5000) {
    return new Promise((resolve) => {
      const start = Date.now();
      (function poll() {
        const result = check();
        if (result) return resolve(result);
        if (Date.now() - start > timeout) return resolve(null);
        setTimeout(poll, 50);
      })();
    });
  }

  async function getAccounts() {
    const { [STORAGE_KEY]: accounts } = await chrome.storage.local.get(STORAGE_KEY);
    return (accounts || []).filter((a) => (a.site || DEFAULT_SITE) === SITE);
  }

  async function login(username, bar) {
    // Look the password up at click time so it never sits in the page's DOM.
    const account = (await getAccounts()).find((a) => a.username === username);
    if (!account) return;

    bar.querySelectorAll(".pr-btn").forEach((b) => (b.disabled = true));
    try {
      // The page keeps its inputs disabled until it has finished loading.
      const fields = await waitFor(() => {
        const f = findFields();
        return f && !f.password.disabled && (!f.username || !f.username.disabled) ? f : null;
      });
      if (!fields) return;

      if (fields.username) setValue(fields.username, account.username);
      setValue(fields.password, account.password);

      // Give the page a moment to pick up the new values, then submit.
      const submit = await waitFor(() => {
        const btn = fields.form && fields.form.querySelector('[type="submit"]');
        return btn && !btn.disabled ? btn : null;
      }, 2000);
      if (submit) submit.click();
      else if (fields.form) fields.form.requestSubmit();
    } finally {
      bar.querySelectorAll(".pr-btn").forEach((b) => (b.disabled = false));
    }
  }

  async function renderButtons(bar) {
    const accounts = await getAccounts();
    const list = bar.querySelector(".pr-list");
    list.replaceChildren();
    bar.hidden = accounts.length === 0;

    for (const { username } of accounts) {
      const btn = document.createElement("button");
      btn.type = "button"; // only submit through login()
      btn.className = "pr-btn";
      btn.title = `Sign in as ${username}`;

      const avatar = document.createElement("span");
      avatar.className = "pr-avatar";
      avatar.textContent = username.charAt(0);

      const name = document.createElement("span");
      name.textContent = username;

      btn.append(avatar, name);
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        login(username, bar);
      });
      list.append(btn);
    }
  }

  function injectBar() {
    if (document.getElementById(BAR_ID)) return;
    const fields = findFields();
    if (!fields) return;

    const bar = document.createElement("div");
    bar.id = BAR_ID;
    bar.hidden = true;
    // Only the dashboard's theme variables are known to fit; other sites get a fixed palette.
    if (SITE === "localhost") bar.classList.add("pr-themed");

    const title = document.createElement("p");
    title.className = "pr-title";
    title.textContent = "Quick sign in";

    const list = document.createElement("div");
    list.className = "pr-list";

    bar.append(title, list);

    // Below the form, so the page's own field layout is left untouched.
    (fields.form || fields.password).insertAdjacentElement("afterend", bar);
    renderButtons(bar);
  }

  injectBar();

  // Refresh the buttons when logins are added or deleted from the menu.
  chrome.storage.onChanged.addListener((changes, area) => {
    const bar = document.getElementById(BAR_ID);
    if (area === "local" && changes[STORAGE_KEY] && bar) renderButtons(bar);
  });

  // Single-page apps may render or re-render the login form later.
  new MutationObserver(() => {
    if (!document.getElementById(BAR_ID)) injectBar();
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
