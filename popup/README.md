**Title:** Attio CRM Data Extractor – Chrome Extension (MV3)

### Overview

This project is a Chrome Extension built using **Manifest V3** that extracts data from Attio CRM list views (Contacts, Deals, Tasks), stores it locally using `chrome.storage.local`, and displays the data in a React-based popup dashboard.

The extension demonstrates:

* Chrome Extension MV3 architecture
* Content script DOM extraction
* Message passing via `chrome.runtime`
* Local persistence schema design
* React + Tailwind popup UI
* Shadow DOM usage for injected UI indicators

### Architecture

* **Content Script (`extractor.js`)**

  * Detects the current Attio view
  * Extracts list data from the DOM
  * Shows extraction status via Shadow DOM badge

* **Service Worker**

  * Receives extraction trigger from popup
  * Dispatches extraction message to active tab

* **Popup (React)**

  * Displays extracted data counts
  * Allows manual “Extract Now” trigger
  * Shows last sync timestamp



### Storage Schema

```json
{
  "attio_data": {
    "contacts": [],
    "deals": [],
    "tasks": [],
    "lastSync": 1234567890
  }
}
```



### Testing Approach

Due to Attio requiring a **company email** for authentication, extraction logic was tested using:

* Mocked HTML pages that replicate Attio’s list-view DOM structure
* Manual DOM inspection and logging
* Verification via Chrome DevTools and extension popup

This ensured the extraction logic and schema behaved correctly independent of Attio authentication.



### Known Issues & Limitations

* **SPA View Detection:**
  Attio is a client-side routed SPA. URL-based view detection (`location.pathname`) can be unreliable and would be improved by observing DOM markers or route state.

* **MV3 Storage Context Separation:**
  Writing to `chrome.storage.local` directly from a content script can be unreliable in certain environments. In a production version, extracted data would be sent back to the service worker, which would own all persistence.

* **Flatpak / Immutable Linux Environment:**
  This project was developed and tested on an immutable Linux distribution using **Flatpak Chrome**, which introduces additional sandboxing. This caused inconsistent behavior between content script storage writes and popup reads.
  On standard Chrome installations, this architecture typically works as expected.



### Improvements With More Time

* Centralize storage writes in the service worker
* Observe `chrome.storage.onChanged` in popup for live updates
* Improve view detection using DOM-based heuristics
* Add pagination / lazy-load handling for large lists
* Normalize IDs using stable Attio attributes when available


### Conclusion

This project focuses on architectural correctness and extensibility under real-world constraints rather than perfect extraction accuracy under restricted authentication conditions.


