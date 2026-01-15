chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== "EXTRACT_NOW") return;

  chrome.tabs.get(msg.tabId, (tab) => {
    if (chrome.runtime.lastError || !tab) {
      console.error("Tab not found");
      return;
    }

    chrome.tabs.sendMessage(msg.tabId, { type: "EXTRACT" }, () => {
      if (chrome.runtime.lastError) {
        console.error(
          "Failed to send EXTRACT:",
          chrome.runtime.lastError.message
        );
      }
    });
  });
});

