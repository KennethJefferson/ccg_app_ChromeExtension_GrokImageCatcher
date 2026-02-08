# Usage

## Getting Started

1. Install the extension (see [README.md](README.md) for installation steps)
2. Navigate to [grok.com](https://grok.com) in Chrome
3. Click the Grok Image Catcher icon in the Chrome toolbar

## Using the Extension

### Enabling Capture

1. Open a conversation on grok.com that contains (or will contain) images
2. Click the extension icon to open the popup
3. Toggle the switch to **ON** — the status dot turns green
4. All existing images on the page are immediately captured
5. Any new images that appear (including lazy-loaded or AI-generated) are captured automatically

### Disabling Capture

1. Click the extension icon
2. Toggle the switch to **OFF** — the status dot turns red
3. The observer stops and no further images are downloaded

### Re-enabling Capture

Toggling back ON clears the previously-seen image set and rescans the entire page. This means images that were already downloaded will be downloaded again (with unique filenames due to `conflictAction: "uniquify"`).

## Where Are Images Saved?

Images are saved to your default Chrome Downloads directory in the following structure:

```
Downloads/
  grok.com/
    YYYY-MM-DD/
      <random-filename>.<ext>
```

- **grok.com/** — subfolder named after the site hostname
- **YYYY-MM-DD/** — subfolder for the current date
- **filename** — randomly generated hex string with a base36 timestamp suffix
- **ext** — detected from the image MIME type or URL

## Troubleshooting

### Popup says "Navigate to grok.com"
The extension only works on grok.com. Make sure the active tab is on `https://grok.com/`.

### Toggle doesn't respond
The content script may not be injected yet. Refresh the grok.com tab and try again.

### Images aren't downloading
- Check `chrome://extensions/` for any error messages on the extension card
- Open DevTools (F12) on the grok.com tab and check the Console for `[Grok Image Catcher]` log messages
- Verify the extension has permission to download files

### After updating the extension code
1. Go to `chrome://extensions/`
2. Click the refresh icon on the Grok Image Catcher card
3. Refresh the grok.com tab
