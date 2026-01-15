import { useEffect, useState } from "react";

export default function App() {
  const [data, setData] = useState(null);

  const extract = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      chrome.runtime.sendMessage({ type: "EXTRACT_NOW", tabId: tab.id });
    });
  };

useEffect(() => {
  const load = () => {
    chrome.storage.local.get(["attio_data"], (res) => {
      setData(res.attio_data || null);
    });
  };

  load();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.attio_data) {
      setData(changes.attio_data.newValue);
    }
  });

  return () => {
    chrome.storage.onChanged.removeListener(() => {});
  };
}, []);



  if (!data) return <div className="p-4">No data</div>;

  return (
    <div className="p-4 space-y-2">
      <button onClick={extract} className="bg-black text-white px-3 py-1 rounded">
        Extract Now
      </button>

      <div>Contacts: {data.contacts.length}</div>
      <div>Deals: {data.deals.length}</div>
      <div>Tasks: {data.tasks.length}</div>
      <div className="text-xs text-gray-500">
        Last sync: {new Date(data.lastSync).toLocaleString()}
      </div>
    </div>
  );
}

