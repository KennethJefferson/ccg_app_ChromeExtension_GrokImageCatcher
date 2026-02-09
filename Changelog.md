# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-02-08

### Added
- Video capture support — detects and downloads `<video>` elements (mp4, webm, ogg, mov, avi, mkv)
- Separate Images and Videos sub-toggles in the popup UI, visible when capture is enabled
- `SET_MEDIA_OPTIONS` message type for updating media preferences without restarting the observer
- `processVideo()` function with dedicated `processedVideos` deduplication set
- `getVideoExtensionFromUrl()` for video format detection

### Changed
- Popup UI now shows media type controls when main toggle is ON
- `scanExistingImages()` renamed to `scanExistingMedia()` — scans both images and videos
- `SET_ACTIVE` and `GET_STATUS` messages now include `captureImages` and `captureVideos` flags
- MutationObserver callback handles both `<img>` and `<video>` element additions and `src` changes
- Manifest description updated to include video support

## [1.0.0] - 2026-02-08

### Added
- Initial release of Grok Image Catcher Chrome extension
- Content script with MutationObserver for real-time image detection on grok.com
- Background service worker handling base64 data URI and remote URL downloads
- Popup UI with toggle switch and status indicator
- Automatic image format detection from MIME types and URLs
- Image deduplication via content-hashed keys
- Organized download output to `grok.com/YYYY-MM-DD/` folder structure
- Support for jpg, png, gif, webp, avif, bmp, svg, and tiff formats
- Filename collision prevention via `conflictAction: "uniquify"`
- Lazy-loaded image capture via `src` attribute mutation tracking
