const STORAGE_KEY = "dashboardAccounts";
const DEFAULT_SITE = "localhost"; // logins saved before per-site support

const $ = (id) => document.getElementById(id);
const list = $("list");
const form = $("add");
const usernameInput = $("username");
const passwordInput = $("password");
const status = $("status");

let tab = null;
let site = null; // hostname of the current tab, e.g. "localhost" or "example.com"

async function getAccounts() {
  const { [STORAGE_KEY]: accounts } = await chrome.storage.local.get(STORAGE_KEY);
  return (accounts || []).map((a) => ({ ...a, site: a.site || DEFAULT_SITE }));
}

const siteOrigin = () => `*://${site}/*`;

async function isEnabled() {
  if (site === "localhost") return true;
  return chrome.permissions.contains({ origins: [siteOrigin()] });
}

async function renderToggle() {
  const toggle = $("toggle");
  if (site === "localhost") {
    toggle.hidden = true;
    return;
  }
  const enabled = await isEnabled();
  toggle.hidden = false;
  toggle.classList.toggle("on", enabled);
  $("toggle-text").textContent = enabled ? "Quick sign in is on here" : "Quick sign in is off here";
  const btn = $("toggle-btn");
  btn.textContent = enabled ? "Turn off" : "Turn on for this site";
  btn.className = enabled ? "link" : "";
}

$("toggle-btn").addEventListener("click", async () => {
  if (await isEnabled()) {
    await chrome.permissions.remove({ origins: [siteOrigin()] });
  } else {
    const granted = await chrome.permissions.request({ origins: [siteOrigin()] });
    // The background worker covers future visits; show the buttons on this tab right now.
    if (granted) {
      await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ["content.css"] });
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    }
  }
  renderToggle();
});

async function renderList() {
  const accounts = (await getAccounts()).filter((a) => a.site === site);
  list.replaceChildren();
  $("empty").hidden = accounts.length > 0;

  for (const account of accounts) {
    const li = document.createElement("li");

    const name = document.createElement("span");
    name.textContent = account.username;

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.className = "delete";
    remove.addEventListener("click", async () => {
      const remaining = (await getAccounts()).filter(
        (a) => !(a.site === site && a.username === account.username)
      );
      await chrome.storage.local.set({ [STORAGE_KEY]: remaining });
      renderList();
    });

    li.append(name, remove);
    list.append(li);
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  if (!username || !password) return;

  const accounts = await getAccounts();
  const existing = accounts.find((a) => a.site === site && a.username === username);
  if (existing) existing.password = password;
  else accounts.push({ site, username, password });

  await chrome.storage.local.set({ [STORAGE_KEY]: accounts });
  form.reset();
  status.textContent = existing ? "Updated" : "Saved";
  setTimeout(() => (status.textContent = ""), 2000);
  renderList();
});

(async function init() {
  [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab && tab.url ? new URL(tab.url) : null;
  if (!url || !/^https?:$/.test(url.protocol)) {
    $("unsupported").hidden = false;
    return;
  }

  site = url.hostname;
  $("site").textContent = site;
  $("site").hidden = false;
  $("main").hidden = false;
  renderToggle();
  renderList();
})();
