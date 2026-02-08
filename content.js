(() => {
  "use strict";

  let isActive = false;
  const processedImages = new Set();

  // Generate a random filename: 8 char hex + 4 char hex + timestamp suffix
  function generateFilename() {
    const hex = () => Math.random().toString(16).substring(2);
    return `${hex().slice(0, 8)}-${hex().slice(0, 4)}-${Date.now().toString(36)}`;
  }

  // Detect image format from a base64 data URI
  function getExtensionFromDataUri(dataUri) {
    const match = dataUri.match(/^data:image\/(\w+);/);
    if (!match) return "jpg";
    const mime = match[1].toLowerCase();
    const map = {
      jpeg: "jpg",
      png: "png",
      gif: "gif",
      webp: "webp",
      svg: "svg",
      avif: "avif",
      bmp: "bmp",
      tiff: "tiff",
    };
    return map[mime] || mime;
  }

  // Detect image format from a URL
  function getExtensionFromUrl(url) {
    try {
      const pathname = new URL(url).pathname;
      const match = pathname.match(/\.(\w+)$/);
      if (match) {
        const ext = match[1].toLowerCase();
        const valid = ["jpg", "jpeg", "png", "gif", "webp", "avif", "bmp", "svg", "tiff"];
        if (valid.includes(ext)) return ext === "jpeg" ? "jpg" : ext;
      }
    } catch {}
    return "jpg";
  }

  // Get the site name from the current hostname
  function getSiteName() {
    return window.location.hostname.replace(/^www\./, "");
  }

  // Get today's date as YYYY-MM-DD
  function getDateFolder() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  // Create a unique key for an image to avoid re-processing
  function getImageKey(src) {
    if (src.startsWith("data:")) {
      // Use a hash of the first 200 + last 200 chars for performance
      const snippet = src.slice(0, 200) + src.slice(-200);
      let hash = 0;
      for (let i = 0; i < snippet.length; i++) {
        hash = ((hash << 5) - hash + snippet.charCodeAt(i)) | 0;
      }
      return `data:${hash}:${src.length}`;
    }
    return src;
  }

  // Process a single <img> element
  function processImage(img) {
    const src = img.src;
    if (!src || src === "" || src === "about:blank") return;

    const key = getImageKey(src);
    if (processedImages.has(key)) return;
    processedImages.add(key);

    const ext = src.startsWith("data:")
      ? getExtensionFromDataUri(src)
      : getExtensionFromUrl(src);

    const filename = `${generateFilename()}.${ext}`;
    const folder = `${getSiteName()}/${getDateFolder()}`;

    if (src.startsWith("data:")) {
      // Send base64 data URI to background for download
      chrome.runtime.sendMessage({
        type: "DOWNLOAD_BASE64",
        dataUri: src,
        filename: filename,
        folder: folder,
      });
    } else {
      // Send URL to background for direct download
      chrome.runtime.sendMessage({
        type: "DOWNLOAD_URL",
        url: src,
        filename: filename,
        folder: folder,
      });
    }

    console.log(`[Grok Image Catcher] Captured: ${filename}`);
  }

  // Scan all existing images on the page
  function scanExistingImages() {
    const images = document.querySelectorAll("img");
    images.forEach((img) => {
      if (img.src && img.complete) {
        processImage(img);
      }
    });
  }

  // MutationObserver callback
  function handleMutations(mutations) {
    if (!isActive) return;

    for (const mutation of mutations) {
      // New nodes added to the DOM
      if (mutation.type === "childList") {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;

          // Check if the added node itself is an <img>
          if (node.tagName === "IMG") {
            processImage(node);
          }

          // Check for <img> descendants within the added node
          const imgs = node.querySelectorAll?.("img");
          if (imgs) {
            imgs.forEach((img) => processImage(img));
          }
        }
      }

      // Attribute changes (e.g., src being set on lazy load)
      if (mutation.type === "attributes" && mutation.attributeName === "src") {
        const target = mutation.target;
        if (target.tagName === "IMG") {
          processImage(target);
        }
      }
    }
  }

  // Start observing
  const observer = new MutationObserver(handleMutations);

  function startObserving() {
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"],
    });
    scanExistingImages();
    console.log("[Grok Image Catcher] Observer started — capturing images.");
  }

  function stopObserving() {
    observer.disconnect();
    console.log("[Grok Image Catcher] Observer stopped.");
  }

  // Listen for toggle messages from popup/background
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "SET_ACTIVE") {
      isActive = message.active;
      if (isActive) {
        processedImages.clear();
        startObserving();
      } else {
        stopObserving();
      }
      sendResponse({ success: true, active: isActive });
    }

    if (message.type === "GET_STATUS") {
      sendResponse({ active: isActive });
    }

    return true; // Keep channel open for async response
  });

  console.log("[Grok Image Catcher] Content script loaded. Toggle ON from the popup to start.");
})();
