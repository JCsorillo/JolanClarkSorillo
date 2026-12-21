## [6.13.0] - 2026-12-21

### Changed
- Applied the black-and-white surface system with forest green as the default accent across public pages.
- Removed orange and gold from the color-lamp palette cycle; retained cool blue, violet, rose, monochrome and forest green.
- Kept automatic OS appearance as the default and manual Light/Dark as the only user-facing theme choices.
- Added the approved-review wall to the Shop page and preserved the existing review submission flow on Contact.
- Improved shared CTA alignment, balanced icon spacing and responsive button sizing.

### Validation notes
- Updated the service-worker cache version to invalidate the previous visual assets.
- Browser-level interaction and social-preview validation remain to be run after Pages deployment.

## [1.6.5] - 2026-12-20

### Fixed
- Kept a single sun/moon appearance toggle. The site follows the device appearance automatically by default; pressing the existing icon switches to a manual Light or Dark override. No separate System mode button is added.
- Reasserted full-face brand-color fills for the homepage contact deck: WhatsApp green, Gmail red, Viber purple and LinkedIn blue. The card face remains solid beneath its content in both themes.
- Removed pseudo-element overlays from the contact cards and made their content layers transparent so the full card color is visible edge-to-edge.
- Bumped the homepage stylesheet URL and service-worker cache to bypass the previous cached card styling.

### Validation
- Confirmed the homepage requests studio.css v1.0.6 and the service worker installs cache v6.18.0.
- Confirmed the contact cards retain their layered translateY stack and tap-to-cycle renderer.
- Confirmed Auto remains the default theme behavior and the existing sun/moon control toggles only manual Light/Dark.
