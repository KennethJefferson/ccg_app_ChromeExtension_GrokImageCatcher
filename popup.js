document.addEventListener("DOMContentLoaded", async () => {
  const toggle = document.getElementById("toggleSwitch");
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const mainContent = document.getElementById("main-content");
  const notGrok = document.getElementById("not-grok");

  // Get the active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  // Check if we're on grok.com
  if (!tab?.url?.includes("grok.com")) {
    mainContent.style.display = "none";
    notGrok.style.display = "block";
    return;
  }

  function updateUI(active) {
    toggle.checked = active;
    statusDot.classList.toggle("active", active);
    statusText.textContent = active ? "ON" : "OFF";
  }

  // Get current status from content script
  try {
    chrome.tabs.sendMessage(tab.id, { type: "GET_STATUS" }, (response) => {
      if (chrome.runtime.lastError) {
        // Content script not yet injected
        updateUI(false);
        return;
      }
      updateUI(response?.active || false);
    });
  } catch {
    updateUI(false);
  }

  // Toggle handler
  toggle.addEventListener("change", () => {
    const active = toggle.checked;
    chrome.tabs.sendMessage(
      tab.id,
      { type: "SET_ACTIVE", active },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error("Could not reach content script:", chrome.runtime.lastError.message);
          updateUI(false);
          return;
        }
        updateUI(response?.active || false);
      }
    );
  });
});
