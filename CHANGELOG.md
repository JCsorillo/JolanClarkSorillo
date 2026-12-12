# Changelog

Notable changes to the Jolan Clark A. Sorillo website.

## [1.0.1] - 2026-12-12

### Fixed
- Resume now inherits the shared light/dark color scheme instead of forcing the document root into light mode.
- Resume grid spacing now uses the shared responsive spacing token.
- Secondary accent shades are derived from the selected theme accent, preventing emerald, orange, crimson, and other palettes from drifting into unrelated hues.
- Shared bento and card grids use consistent gaps and prevent child content from forcing overflow.
- Touch and small-screen layouts no longer animate large blurred background layers or apply scroll-driven parallax, reducing unnecessary repaint work during fast scrolling.
- Updated shared CSS and JavaScript asset URLs across canonical and legacy pages to invalidate stale browser caches.

### Security and data
- Preserved the existing Supabase admin session hashing, rate limits, RPC allowlist, and row-level security policies.
- No database or authentication changes were made because the audit did not establish a concrete defect that justified changing the live security boundary.

### Validation notes
- Source changes were checked on the release branch for the updated theme variables, Resume color-scheme inheritance, responsive spacing rules, and cache-busting URLs.
- A live browser/device regression test was not available in this environment; verify the deployed pages on desktop and mobile after publishing.
