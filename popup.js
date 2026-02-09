document.addEventListener("DOMContentLoaded", async () => {
  const toggle = document.getElementById("toggleSwitch");
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const mainContent = document.getElementById("main-content");
  const notGrok = document.getElementById("not-grok");
  const mediaOptions = document.getElementById("mediaOptions");
  const imageToggle = document.getElementById("imageToggle");
  const videoToggle = document.getElementById("videoToggle");

  // Get the active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Check if we're on grok.com
  if (!tab?.url?.includes("grok.com")) {
    mainContent.style.display = "none";
    notGrok.style.display = "block";
    return;
  }

  function updateUI(active, captureImages, captureVideos) {
    toggle.checked = active;
    statusDot.classList.toggle("active", active);
    statusText.textContent = active ? "ON" : "OFF";
    mediaOptions.style.display = active ? "block" : "none";
    if (captureImages !== undefined) imageToggle.checked = captureImages;
    if (captureVideos !== undefined) videoToggle.checked = captureVideos;
  }

  // Get current status from content script
  try {
    chrome.tabs.sendMessage(tab.id, { type: "GET_STATUS" }, (response) => {
      if (chrome.runtime.lastError) {
        updateUI(false);
        return;
      }
      updateUI(
        response?.active || false,
        response?.captureImages ?? true,
        response?.captureVideos ?? true
      );
    });
  } catch {
    updateUI(false);
  }

  // Main toggle handler
  toggle.addEventListener("change", () => {
    const active = toggle.checked;
    chrome.tabs.sendMessage(
      tab.id,
      {
        type: "SET_ACTIVE",
        active,
        captureImages: imageToggle.checked,
        captureVideos: videoToggle.checked,
      },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error("Could not reach content script:", chrome.runtime.lastError.message);
          updateUI(false);
          return;
        }
        updateUI(response?.active || false, response?.captureImages, response?.captureVideos);
      }
    );
  });

  // Sub-toggle handler — update content script media preferences without restarting observer
  function sendMediaOptions() {
    chrome.tabs.sendMessage(
      tab.id,
      {
        type: "SET_MEDIA_OPTIONS",
        captureImages: imageToggle.checked,
        captureVideos: videoToggle.checked,
      },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error("Could not reach content script:", chrome.runtime.lastError.message);
        }
      }
    );
  }

  imageToggle.addEventListener("change", sendMediaOptions);
  videoToggle.addEventListener("change", sendMediaOptions);
});
