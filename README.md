# Grok Image Catcher

A Chrome Manifest V3 extension that automatically captures and downloads images and videos from [grok.com](https://grok.com) as they appear, including lazy-loaded content.

## Features

- Automatic image and video detection via DOM mutation observation
- Handles remote URL images/videos and inline base64 data URI images
- Independent Images and Videos sub-toggles for granular capture control
- Deduplication prevents downloading the same media twice
- Organized file output: `Downloads/grok.com/YYYY-MM-DD/filename.ext`
- Simple toggle on/off via the extension popup
- Image formats: jpg, png, gif, webp, avif, bmp, svg, tiff
- Video formats: mp4, webm, ogg, mov, avi, mkv

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer Mode** (toggle in the top-right corner)
4. Click **Load unpacked** and select the project directory
5. The extension icon will appear in the Chrome toolbar

## How It Works

The extension uses a three-part architecture:

| Component | Role |
|---|---|
| **content.js** | Injected into grok.com pages. Observes the DOM for new or changed `<img>` and `<video>` elements and sends download requests to the background worker. |
| **background.js** | Service worker that receives download requests and uses the `chrome.downloads` API to save media to disk. |
| **popup.html/js** | Provides main toggle and Images/Videos sub-toggles to control capture. Only active on grok.com tabs. |

## Permissions

| Permission | Reason |
|---|---|
| `downloads` | Save captured media to the user's Downloads folder |
| `activeTab` | Access the current tab to communicate with the content script |
| `scripting` | Inject the content script into grok.com pages |
| `host_permissions: grok.com` | Scoped to grok.com only |

## Output Structure

```
Downloads/
  grok.com/
    2026-02-08/
      a1b2c3d4-e5f6-timestamp.jpg
      f7g8h9i0-j1k2-timestamp.png
      c3d4e5f6-a7b8-timestamp.mp4
      ...
```

## License

MIT
