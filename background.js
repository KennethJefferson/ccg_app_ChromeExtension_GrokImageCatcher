// Background service worker for Grok Image Catcher
// Handles download requests from the content script

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "DOWNLOAD_BASE64") {
    handleBase64Download(message);
    sendResponse({ success: true });
  }

  if (message.type === "DOWNLOAD_URL") {
    handleUrlDownload(message);
    sendResponse({ success: true });
  }

  return true;
});

// Download a base64 data URI image
function handleBase64Download({ dataUri, filename, folder }) {
  // Convert data URI to blob URL for downloading
  try {
    const byteString = atob(dataUri.split(",")[1]);
    const mimeMatch = dataUri.match(/^data:(image\/\w+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";

    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }

    const blob = new Blob([ab], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);

    chrome.downloads.download(
      {
        url: blobUrl,
        filename: `${folder}/${filename}`,
        conflictAction: "uniquify",
        saveAs: false,
      },
      (downloadId) => {
        if (chrome.runtime.lastError) {
          console.error(
            `[Grok Image Catcher] Download failed: ${chrome.runtime.lastError.message}`
          );
        } else {
          console.log(
            `[Grok Image Catcher] Downloaded base64 image: ${folder}/${filename} (id: ${downloadId})`
          );
        }
        // Revoke blob URL after a delay to ensure download starts
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      }
    );
  } catch (err) {
    console.error(`[Grok Image Catcher] Error processing base64 image:`, err);
  }
}

// Download an image from a URL
function handleUrlDownload({ url, filename, folder }) {
  chrome.downloads.download(
    {
      url: url,
      filename: `${folder}/${filename}`,
      conflictAction: "uniquify",
      saveAs: false,
    },
    (downloadId) => {
      if (chrome.runtime.lastError) {
        console.error(
          `[Grok Image Catcher] Download failed: ${chrome.runtime.lastError.message}`
        );
      } else {
        console.log(
          `[Grok Image Catcher] Downloaded URL image: ${folder}/${filename} (id: ${downloadId})`
        );
      }
    }
  );
}
