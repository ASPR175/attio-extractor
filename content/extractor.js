console.log("[Attio Extractor] content script loaded");


function detectView() {
  const path = location.pathname.toLowerCase();

  if (path.includes("people")) return "contacts";
  if (path.includes("deals")) return "deals";
  if (path.includes("tasks")) return "tasks";

  
  console.warn("[Attio Extractor] Falling back to contacts view");
  return "contacts";
}

function showIndicator(text) {
  let host = document.getElementById("attio-extractor-indicator");

  if (!host) {
    host = document.createElement("div");
    host.id = "attio-extractor-indicator";

    const shadow = host.attachShadow({ mode: "open" });
    const badge = document.createElement("div");

    badge.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #111;
      color: #fff;
      padding: 8px 12px;
      border-radius: 8px;
      z-index: 999999;
      font-size: 12px;
      font-family: system-ui, sans-serif;
    `;

    shadow.appendChild(badge);
    document.documentElement.appendChild(host);
  }

  host.shadowRoot.firstChild.textContent = text;
}

function waitForRows(timeout = 5000) {
  return new Promise((resolve) => {
    const start = Date.now();

    const check = () => {
      const rows = document.querySelectorAll('[role="row"]');
      if (rows.length > 0) return resolve(rows);

      if (Date.now() - start > timeout) return resolve([]);

      requestAnimationFrame(check);
    };

    check();
  });
}

function extractContacts(rows) {
  return [...rows].map((row, i) => ({
    id: row.innerText.slice(0, 30) || `contact-${i}`,
    name: row.querySelector("a")?.innerText?.trim() || "Unknown",
    emails: [],
    phones: [],
    extractedAt: Date.now()
  }));
}

function extractDeals(rows) {
  return [...rows].map((row, i) => ({
    id: `deal-${row.innerText.slice(0, 20) || i}`,
    name: row.innerText.split("\n")[0]?.trim() || "Untitled",
    value: null,
    stage: null,
    company: null
  }));
}

function extractTasks(rows) {
  return [...rows].map((row, i) => ({
    id: `task-${row.innerText.slice(0, 20) || i}`,
    title: row.innerText.trim(),
    dueDate: null,
    assignee: null,
    done: false
  }));
}

function dedupeById(items) {
  const map = new Map();
  items.forEach(item => map.set(item.id, item));
  return [...map.values()];
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== "EXTRACT") return;

  console.log("[Attio Extractor] EXTRACT received");

  const view = detectView() || "contacts";


  showIndicator("Extracting…");

  waitForRows().then((rows) => {
  console.log(`[Extractor] Rows found: ${rows.length}`);

  chrome.storage.local.get(["attio_data"], (res) => {
    const data = res.attio_data || {
      contacts: [],
      deals: [],
      tasks: [],
      lastSync: 0
    };

    if (view === "contacts") {
      data.contacts = dedupeById([
        ...data.contacts,
        ...extractContacts(rows)
      ]);
    }

    if (view === "deals") {
      data.deals = dedupeById([
        ...data.deals,
        ...extractDeals(rows)
      ]);
    }

    if (view === "tasks") {
      data.tasks = dedupeById([
        ...data.tasks,
        ...extractTasks(rows)
      ]);
    }

    data.lastSync = Date.now();

    chrome.storage.local.set({ attio_data: data }, () => {
      showIndicator("Extraction complete");
      console.log("[Extractor] Data saved");
    });
  });
});

});
