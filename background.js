// Localhost is covered by the static content script in manifest.json.
const ALWAYS_ON = ["https://localhost/*", "http://localhost/*"];

// Every site the user turned on (granted host permission) gets the login script.
// Rebuilt from scratch each time so it can never drift from the granted permissions.
async function sync() {
  const { origins = [] } = await chrome.permissions.getAll();
  const sites = origins.filter((o) => !ALWAYS_ON.includes(o));

  await chrome.scripting.unregisterContentScripts();
  if (!sites.length) return;
  await chrome.scripting.registerContentScripts(
    sites.map((origin) => ({
      id: `site:${origin}`,
      matches: [origin],
      js: ["content.js"],
      css: ["content.css"],
      runAt: "document_idle",
    }))
  );
}

// Run syncs one after another so two of them never register the same id at once.
let queue = Promise.resolve();
function queueSync() {
  queue = queue.then(sync).catch((err) => console.error("Failed to sync sites", err));
}

chrome.runtime.onInstalled.addListener(queueSync);
chrome.runtime.onStartup.addListener(queueSync);
chrome.permissions.onAdded.addListener(queueSync);
chrome.permissions.onRemoved.addListener(queueSync);
