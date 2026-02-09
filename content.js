(() => {
  "use strict";

  let isActive = false;
  let captureImages = true;
  let captureVideos = true;
  const processedImages = new Set();
  const processedVideos = new Set();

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

  // Detect video format from a URL
  function getVideoExtensionFromUrl(url) {
    try {
      const pathname = new URL(url).pathname;
      const match = pathname.match(/\.(\w+)$/);
      if (match) {
        const ext = match[1].toLowerCase();
        const valid = ["mp4", "webm", "ogg", "mov", "avi", "mkv"];
        if (valid.includes(ext)) return ext;
      }
    } catch {}
    return "mp4";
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
    if (!captureImages) return;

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
      chrome.runtime.sendMessage({
        type: "DOWNLOAD_BASE64",
        dataUri: src,
        filename: filename,
        folder: folder,
      });
    } else {
      chrome.runtime.sendMessage({
        type: "DOWNLOAD_URL",
        url: src,
        filename: filename,
        folder: folder,
      });
    }

    console.log(`[Grok Image Catcher] Captured image: ${filename}`);
  }

  // Process a single <video> element
  function processVideo(video) {
    if (!captureVideos) return;

    const src = video.src;
    if (!src || src === "" || src === "about:blank") return;
    if (src.startsWith("data:")) return;

    if (processedVideos.has(src)) return;
    processedVideos.add(src);

    const ext = getVideoExtensionFromUrl(src);
    const filename = `${generateFilename()}.${ext}`;
    const folder = `${getSiteName()}/${getDateFolder()}`;

    chrome.runtime.sendMessage({
      type: "DOWNLOAD_URL",
      url: src,
      filename: filename,
      folder: folder,
    });

    console.log(`[Grok Image Catcher] Captured video: ${filename}`);
  }

  // Scan all existing media on the page
  function scanExistingMedia() {
    if (captureImages) {
      document.querySelectorAll("img").forEach((img) => {
        if (img.src && img.complete) processImage(img);
      });
    }
    if (captureVideos) {
      document.querySelectorAll("video").forEach((video) => {
        if (video.src) processVideo(video);
      });
    }
  }

  // MutationObserver callback
  function handleMutations(mutations) {
    if (!isActive) return;

    for (const mutation of mutations) {
      if (mutation.type === "childList") {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;

          if (node.tagName === "IMG") processImage(node);
          if (node.tagName === "VIDEO") processVideo(node);

          const imgs = node.querySelectorAll?.("img");
          if (imgs) imgs.forEach((img) => processImage(img));

          const videos = node.querySelectorAll?.("video");
          if (videos) videos.forEach((video) => processVideo(video));
        }
      }

      if (mutation.type === "attributes" && mutation.attributeName === "src") {
        const target = mutation.target;
        if (target.tagName === "IMG") processImage(target);
        if (target.tagName === "VIDEO") processVideo(target);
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
    scanExistingMedia();
    console.log("[Grok Image Catcher] Observer started — capturing media.");
  }

  function stopObserving() {
    observer.disconnect();
    console.log("[Grok Image Catcher] Observer stopped.");
  }

  // Listen for toggle messages from popup/background
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "SET_ACTIVE") {
      isActive = message.active;
      if (message.captureImages !== undefined) captureImages = message.captureImages;
      if (message.captureVideos !== undefined) captureVideos = message.captureVideos;
      if (isActive) {
        processedImages.clear();
        processedVideos.clear();
        startObserving();
      } else {
        stopObserving();
      }
      sendResponse({ success: true, active: isActive, captureImages, captureVideos });
    }

    if (message.type === "SET_MEDIA_OPTIONS") {
      captureImages = message.captureImages;
      captureVideos = message.captureVideos;
      sendResponse({ success: true, captureImages, captureVideos });
    }

    if (message.type === "GET_STATUS") {
      sendResponse({ active: isActive, captureImages, captureVideos });
    }

    return true;
  });

  console.log("[Grok Image Catcher] Content script loaded. Toggle ON from the popup to start.");
})();
