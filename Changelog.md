# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
