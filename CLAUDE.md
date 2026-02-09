# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Chrome Manifest V3 extension ("Grok Image Catcher") that auto-captures and downloads images and videos from grok.com, including lazy-loaded content. No build step, no dependencies, no tests — plain JS loaded directly by Chrome.

## Loading / Testing the Extension

1. Open `chrome://extensions/`, enable Developer Mode
2. Click "Load unpacked" and select this project directory
3. Navigate to grok.com to test; the popup only activates on that domain

After code changes, click the refresh icon on the extension card in `chrome://extensions/` to reload. Content script changes also require refreshing the grok.com tab.

## Architecture

Three-part Chrome extension architecture communicating via `chrome.runtime.onMessage`:

- **content.js** — Injected into grok.com pages. Uses a `MutationObserver` on `document.body` to detect new/changed `<img>` and `<video>` elements (handles lazy loading). Tracks processed media via separate `Set`s for images and videos. Toggled on/off by the popup via `SET_ACTIVE` messages. Sends `DOWNLOAD_BASE64` or `DOWNLOAD_URL` messages to the background worker. Supports `SET_MEDIA_OPTIONS` to toggle image/video capture independently without restarting the observer.

- **background.js** — Service worker. Receives download requests from content script. Handles two paths: base64 data URIs (decoded to Blob, then `URL.createObjectURL`) and direct URL downloads (used for both remote images and videos). Uses `chrome.downloads.download` API. Files saved to `{hostname}/{YYYY-MM-DD}/{random-hex}.{ext}` under the user's Downloads folder.

- **popup.html / popup.js** — Extension popup UI. Shows main toggle switch and status indicator, plus Images/Videos sub-toggles (visible when capture is ON). Only functional on grok.com tabs (shows "not on grok" message otherwise). Communicates with content script to get/set active state and media preferences.

## Key Behaviors

- Download path pattern: `grok.com/YYYY-MM-DD/{8hex}-{4hex}-{base36timestamp}.{ext}`
- Image deduplication uses a fast hash of first 200 + last 200 chars for data URIs, full URL for remote images
- Video deduplication uses full URL
- `conflictAction: "uniquify"` prevents filename collisions
- Toggling ON clears both processed sets, rescanning all media on page
- Images and Videos sub-toggles update capture preferences live via `SET_MEDIA_OPTIONS` without restarting the observer
- Host permissions scoped to `https://grok.com/*` only
