## Jolan Clark A. Sorillo Portfolio

**Current version:** 6.17.4

![response time](https://img.shields.io/badge/response%20time-24%20h-blue)

**Typical response time:** ~24 hours

A client-facing portfolio and project showcase hosted on GitHub Pages. It presents responsive web projects, practical digital tools, IT support, customer operations, SEO foundations, selected recommendations, music and games. The site uses semantic HTML, modular CSS and vanilla JavaScript without a front-end framework or build step.

### v6.17.1 — Admin mobile layout and login transition

- Rebuilt the mobile dashboard header to prevent narrow vertical greeting text.
- Replaced the inline passphrase loading indicator with a full-screen dashboard skeleton shown only after credentials are accepted.
- The dashboard stays hidden until initial data and affiliate management sections finish loading.

### v6.17.2 — Admin greeting and dashboard-matched skeleton

- Replaced the generic admin header with an isolated responsive greeting/actions layout.
- Rebuilt the post-auth skeleton to mirror the real dashboard sidebar, navigation, KPI grid, chart/reviews overview, Shop manager and affiliate analytics panels.
- Moved the skeleton outside the login form and removed leftover inline placeholder markup.
- Synchronized both admin entry points and refreshed the relevant asset and service-worker versions.

### v6.17.3 — Admin skeleton fidelity and mobile validation

- Extended the dashboard-matched login skeleton to cover all six mobile navigation items and the five Shop manager summary cards plus search/filter controls.
- Verified the greeting and dashboard layout in headless Chromium fixtures at 320px, 393px, 691px and 980px viewport widths.
- Confirmed no horizontal overflow and a horizontal writing mode for the greeting at each test width.

### v6.17.4 — Admin route parity

- Added the Affiliate activity, Product performance and Click activity sections to both admin routes.
- Enabled the animated section-navigation controller for all six dashboard views.
- Refreshed the service-worker cache for the updated admin motion script.

### Changelog

### v6.17.0 — Smooth cross-page navigation

- Added native cross-document View Transitions for supported browsers: a short outgoing fade and a subtle incoming rise, with no forced wait before navigation.
- Kept the existing lightweight top progress rail as the fallback where native page transitions are unavailable; async skeleton placeholders remain scoped to content that actually waits for data.
- Respected reduced-motion preferences and applied the transition through the shared stylesheet so the Shop and standalone product routes receive it without changing product layout or controls.
- Bumped shared microinteraction CSS to v1.0.7 and service-worker cache to `jcs-v12.0.11`.

### v6.16.4 — Load the shared polish layer on every route

- Added the versioned shared microinteraction stylesheet directly to every public page, the game route, the BFAR preview and both admin entry points so visual polish is present even when page scripts are delayed or unavailable.
- Kept Shop-specific green palette, product-card hover, catalog layout, pricing, affiliate links, category controls and purchase CTA sizing protected by the existing storefront guardrails.
- Reused the existing v1.0.6 shared stylesheet and refreshed the service-worker cache to `jcs-v12.0.10`.

### v6.16.4 — Extend design polish to standalone routes

- Aligned the public and admin interaction bootstraps with microinteractions v1.0.5 and shared polish CSS v1.0.6.
- Applied the shared visual polish stylesheet to the standalone BFAR capstone preview and shop product-detail route, which do not load the common site shell.
- Preserved the Shop-specific green identity, product-card hover behavior, category/search controls, price display, and one-line purchase CTA rules.
- Refreshed the service-worker cache to `jcs-v12.0.9` and retained existing page-specific styles and reduced-motion safeguards.

### v6.16.3 — Align shared interaction asset versions

- Aligned the main-module import, interaction module stylesheet request and service-worker precache entries with the final shared asset versions.
- Bumped interaction module to v1.0.4 and service-worker cache to `jcs-v12.0.8`.

### v6.16.2 — Preserve storefront hover behavior in final polish

- Removed an over-broad Shop card transform override so the existing product-card hover lift remains intact.
- Kept the Shop's existing green-tinted shadow, responsive catalog, price layout, category behavior and purchase CTA sizing unchanged.
- Bumped shared microinteraction CSS to v1.0.5 and service-worker cache to `jcs-v12.0.7`.

### v6.16.1 — Complete cross-page design polish pass

- Completed the shared design polish layer for every public route that loads the common site shell, including Home, Portfolio, About, Resume, Contact, Leisure, Shop, CICS, NISU, Game, Legal, Privacy and the 404 page.
- Added palette-aware highlight and text selection contrast, balanced heading wrapping, long-copy overflow protection, consistent eased control transitions and a compact one-line label utility.
- Preserved page-specific layouts and motion preferences; layout-sensitive fade grouping and full-viewport sizing remain opt-in instead of forcing unrelated sections to full screen.
- Kept Shop product-card geometry and purchase CTAs intact, retained its green accent family, and made the affiliate disclosure at least 0.75rem for legibility.
- Refreshed shared microinteraction CSS to v1.0.4 and service-worker cache to `jcs-v12.0.6`.

### v6.16.0 — Apply design audit site-wide, including storefront-safe polish

- Applied shared design-system polish through the global microinteraction module used by public pages: accent-tinted depth, keyboard focus, code numerals, grouped reveal support, hanging punctuation and viewport-section utility.
- Extended tactile toggle and selected-pill feedback to the Shop category controls and added a restrained focus treatment to Shop search.
- Kept the Shop product grid, product details, pricing hierarchy, affiliate links, category layout and CTA sizing intact; used accent-tinted shadows within its existing green palette.
- Initialized the same progressive enhancement layer on both admin entry points without changing authentication, destructive-confirmation safeguards or admin workflows.
- Bumped microinteraction assets to v1.0.3 and service-worker cache to `jcs-v12.0.6`.

### v6.15.9 — Apply 17-point design polish audit

- Kept existing per-page palettes and design tokens; added accent-tinted card depth rather than introducing unrelated gray/colored shadows.
- Improved code numeral clarity with slashed-zero and tabular numeral rendering.
- Preserved visible palette-aware keyboard focus rings and responsive button label wrapping.
- Added grouped reveal timing and hanging punctuation support; both are opt-in/scoped and do not alter existing content by default.
- Added a reusable small-viewport section utility using `svh`; existing homepage hero already uses `svh` sizing.
- Confirmed metadata/social preview tags and the existing image preview are already present on the main public pages; no duplicate metadata was added.
- Bumped the microinteraction assets and service-worker cache to `jcs-v12.0.4`.

### v6.15.8 — Add accessible high-craft interactions

- Added toggle squash, tap-pill glide, origin-aware command palette motion, focused search expansion and subtle velocity tilt.
- Reused the existing magnetic-button, skeleton handoff and scroll-progress systems rather than duplicating them.
- Added hold-to-confirm for destructive admin deletions, while preserving keyboard confirmation.
- Added an opt-in liquid-heart interaction hook only for explicitly marked like controls; did not restore removed music favorites.
- Respected reduced-motion preferences and added the interaction assets to the service-worker cache.

### v6.15.7 — Prevent future truncation regressions

- Removed the remaining global button no-wrap rule from both the generated palette CSS and its Python source, and updated shared polish styles so filters and action labels can wrap.
- Allowed the Leisure calendar month and timezone labels to wrap within narrow viewports.
- Updated the product-share page generator to emit the same responsive Lemon Yellow + Electric Lavender layout as the current Shop product page.
- Bumped the service-worker cache to jcs-v11.0.8.

### v6.15.6 — Finish edge-route and mobile text repairs

- Centered the mobile contact-card action and compact service-link groups; let Resume dates and skills wrap on narrow widths.
- Applied independent text styling to plain metadata labels while leaving actual buttons, filters and game controls interactive.
- Added mobile text and button safeguards to the admin dashboard, including untruncated dashboard labels and tooltips.
- Reworked the standalone Shop product-share page to use the Lemon Yellow + Electric Lavender identity and wrap long descriptions/actions cleanly.
- Refreshed service-worker cache to jcs-v11.0.7.

### v6.15.5 — Cross-page wrapping, controls and plain-label cleanup

- Added shared min-width and wrapping safeguards to prevent long headings, links, buttons, music titles and labels from being clipped across public pages.
- Fixed the Leisure quick-tool launcher at narrow widths and made its labels wrap rather than truncate.
- Improved game status rows, answer forms, result overlays and game navigation for phone widths.
- Removed capsule borders, shadows and circular number badges from plain-text credential, process and category labels; kept actual interactive filter buttons and action controls intact.
- Centered mobile text-link/action groups and removed the decorative bordered tile treatment from section-heading inline links.
- Allowed contact-card content to scroll internally when a long address or instruction cannot fit within the stacked card face.
- Refreshed the service-worker cache to jcs-v11.0.6.

### v6.15.4 — Repair shared CSS and Contact markup

- Removed two orphaned duplicate CSS declaration blocks that left the shared stylesheet with two unmatched closing braces and could invalidate later rules.
- Removed the hard 320px minimum page width so narrow viewports can shrink without forcing horizontal overflow.
- Corrected the missing closing container on both Contact route copies so the FAQ and review sections no longer nest inside the contact-method card.
- Refreshed the service-worker cache to jcs-v11.0.5.

### v6.13.11 — Remove stale favorites control
- Added a final CSS removal guard for any cached or stale favorites control on the public Leisure music player.
- Bumped the Leisure stylesheet URL to v1.0.4 and service-worker cache to jcs-v9.15.0.

### v6.15.3 — Client-first landing flow and on-page SEO

- Reworked the homepage opening message around the visitor's next step, with a free first-look review CTA and clearer local/remote service positioning.
- Reframed the service pathways around three practical needs: build a website or digital tool, improve website/search clarity, or get IT and digital-operations support.
- Moved the service paths and selected project proof earlier in the homepage, then added a transparent three-step engagement process.
- Updated Portfolio, About, Contact and Resume page titles, descriptions, H1/opening copy, and internal links to align each page with its search intent.
- Added explicit Contact and Portfolio next-step guidance, tightened the Shop product heading and Resume search headline, while preserving existing reviews, games, music, project write-ups and page-specific palettes.
- Added a lightweight responsive conversion stylesheet and bumped the service-worker cache to jcs-v11.0.4.
- Applied SEO tutorial principles without changing existing URLs or inventing traffic, ranking, revenue or client outcome claims.

### v6.15.2 — Keep page identities fixed in the lamp control
- The color lamp now reports the page's assigned palette and no longer cycles global accent colors on Shop, Leisure, or professional pages. Its pull-cord remains available for the reading-light effect.
- Versioned the updated theme module and refreshed the service-worker cache.

### v6.15.1 — Finish palette rollout and search hygiene
- Updated browser theme-color metadata to match the premium, Shop, and Leisure page identities.
- Refined Shop title and meta description around actual curated product categories instead of generic affiliate wording.
- Refreshed sitemap last-modified dates for updated pages and removed Leisure and Game routes from the XML sitemap because both intentionally declare noindex.

### v6.15.0 — Assign distinct page color identities
- Applied the requested page-scoped palettes: Lemon Yellow + Electric Lavender for Shop; Deep Sea Blue + Foam White for Leisure and Games; Rose Marble + Chili Red for the homepage and professional pages.
- Preserved the existing automatic/system light-dark behavior while providing coordinated dark variants for each identity.
- Removed the old orange Shop hero treatment and purple Leisure grid treatment from the final rendered color layer; refreshed Shop logo and social preview to match the new identity.
- Added page-identities.css to canonical and route HTML pages and the service-worker core cache. Existing global palette selection no longer changes the assigned page identity.
- Reviewed the traffic tutorial's SEO workflow. Keyword opportunities from Search Console positions 11–20 and competitor keyword gaps require actual Search Console data; no ranking or traffic uplift is claimed without that evidence.

### v6.14.1 — Make verified credentials easier to spot
- Added a compact homepage recognition strip using only credentials already listed in the resume: NISU BSIT, Student Researcher of the Year, Dean's List, Professional Driver's License, and BERT/Red Cross Youth training.
- Reframed the homepage selected-work introduction around audience, delivered features and live results, without claiming unverified revenue or conversion outcomes.

### v6.14.0 — Perceived-performance skeleton loading and portfolio audit
- Added lightweight skeleton cards while the homepage project directory fetches its project data; the placeholders are replaced by real content and fall back cleanly if loading fails.
- Kept skeleton loading scoped to content that genuinely waits on async data: reviews, video listings, live project previews, and the homepage project directory. Static page content remains immediately readable.
- Audited the portfolio against the second video: clear business-focused homepage positioning, service pathways, project write-ups, visitor reviews, education/awards, and listed training credentials already exist. No unsupported sales or conversion figures were added.
- Updated the main script reference and service-worker cache.

### v6.13.11 — Remove stale cached Favorites control
- Added a higher-specificity removal rule for any stale cached Favorites button in the Leisure music search row.
- Bumped the Leisure stylesheet URL to v1.0.5 and service-worker cache to jcs-v9.16.0.

### v6.13.10 — Remove obsolete music favorite styling
- Removed the last unused favorite-related CSS selectors from the shared music stylesheet.
- Bumped the Leisure stylesheet URL and service-worker cache to ensure the final clean player styles are fetched.

### v6.13.9 — Finalize direct music-library navigation
- Removed leftover Favorites wording and unused favorite-only CSS from the Leisure music section.
- Updated the homepage link to jump straight to the 30-track player and list, skipping the Spotify embeds.
- Refreshed the Leisure music module reference and service-worker cache.

### v6.13.8 — Clean music players and direct track-list navigation
- Removed the public-facing favorites feature from the local music player, including the heart control, Favorites filter, saved-favorites localStorage logic and favorite track markers. Music playback remains local and does not require an account or database.
- Applied the original clean seekbar and varied equalizer treatment to the Leisure player as well as Home.
- Added a dedicated music-library anchor at the 30-track section; the homepage “See all 30 tracks” link jumps directly to the player and track list, bypassing the Spotify embeds.
- Refreshed the Leisure stylesheet and service-worker cache.

### v6.13.7 — Restore original homepage music-player layout
- Removed the unnecessary favorite-heart control from the homepage player without changing the Leisure page's favorites tools.
- Removed the rectangular input frame around the duration seek bar while preserving the thin progress track and thumb.
- Restored varied equalizer bar heights in the idle state; the existing playback animation remains tied to playback state.
- Refreshed the homepage stylesheet and service-worker cache.

### v6.13.6 — Restore player controls and correct section precedence
- Reconnected the homepage lazy music-player initializer so the vinyl, current-track display, seek bar, playback controls, and animated equalizer render again.
- Corrected the final homepage CSS cascade: Play some games now precedes What people say, followed by FAQ and the contact CTA.
- Added shared favorite-button styling and refreshed the service-worker cache.

### v6.13.5 — Restore homepage music and section order
- Restored the original homepage music presentation with all three Spotify playlist embeds and the Top 15 local tracks.
- Added a clear “See all 30 tracks” link to the full Leisure music library.
- Explicitly set homepage display order so Play some games appears before What people say.
- Updated the homepage player module and service-worker cache.

### v6.13.4 — Leisure music player upgrade
- Moved the full local music player and Spotify playlist embeds off the homepage; the homepage now links to one dedicated Leisure music destination.
- Added searchable 30-track browsing and locally saved favorites, including a Favorites-only filter and favorite indicator on saved tracks.
- Removed the browser's rectangular range-input chrome around the seek slider while preserving touch seeking and visible keyboard focus.
- Added dedicated responsive music styling and bumped the service-worker cache.

### v6.13.3 — Homepage section order
- Reordered the homepage ending to Play some game → What people say → FAQ → Have a problem to solve? so reviews appear after the game preview and the contact CTA closes the page.

### v6.13.2 — Mobile navigation clearance
- Increased mobile top spacing for the homepage hero and the first content section on inner pages, keeping eyebrow labels and decorative accent lines clear of the floating header.
- Refreshed shared stylesheet references and the service-worker cache for the spacing correction.

### v6.13.1 — About favorites and layout stability
- Added a Thor Odinson spotlight exclusively to the About page, highlighting Jolan's all-time favorite Marvel hero with original inline artwork.
- Kept Ready Player One and The Pope's Exorcist at the top of the personal movie ranking.
- Added all five official Avengers films through Avengers: Doomsday; the four established releases are ordered by worldwide box-office popularity, while Doomsday is marked provisional because it has only just opened.
- Preserved the previous Pirates of the Caribbean, Harry Potter, Fast & Furious and 300 favorites in a separate list.
- Added shared spacing, wrapping, grid sizing and overflow safeguards to reduce collisions across public pages.


### v6.13.0 — Site-wide visual and theme consistency
- Standardized public-page surfaces around black/white light and dark themes while preserving the selected accent color.
- Changed the default accent to forest green and removed orange/gold options from the color-lamp cycle.
- Made the appearance preference follow the operating system unless the visitor explicitly chooses Light or Dark; no separate System button is exposed.
- Balanced shared button padding, icon alignment, mobile CTA sizing and card surfaces.
- Added the approved visitor-review wall to both Shop routes, with submission routed to the existing Contact review form.
- Preserved existing page content, project previews, music, games, galleries, reviews, and Shop functionality.


### Current design and quality baseline — v6.13.0

- Shared Studio UI layer in `css/overhaul.css`: editorial typography, restrained Bento groupings, neutral surfaces, accessible controls, consistent responsive spacing, page-specific layouts and a reduced-motion fallback.
- Monochrome light/dark surfaces with restrained selectable accents (green by default). First-time visits and visitors without a saved override follow the device appearance automatically; the single appearance control switches only between manual Light and Dark.
- A small navigation progress rail supports internal page changes without blocking initial rendering.
- Admin entry points remain separate and are excluded from the sitemap and crawler indexing. Supabase remains the source of truth for reviews, visitor metrics, Shop inventory and moderation; no database schema change is part of this design release.
- Existing music, games, project previews, review submission/moderation and Shop editing are retained.


- **v5.3.0** — Expanded the private admin console with explicit Yes/No confirmation for review hide/delete, manual Top 1–5 review ranking, a direct Main site shortcut, and a secure affiliate product manager with photo uploads, product editing/publishing/deletion, and question moderation. Activated the public Shop catalog with linked product images/cards and product Q&A. Product questions are limited to five per 10 minutes per hashed client fingerprint, visible for 30 days, and pruned automatically when new questions arrive. Added database RLS-protected comment/rate-limit tables and admin-only service-role access.

- **v5.2.9** — Fixed the Contact-page review-share action so Android browsers invoke the native device share sheet directly without relying on inconsistent `canShare()` checks; refreshed both Contact route script references.

- **v5.2.5** — Added all 15 uploaded fishing product photos (six Mavllos rod frames and nine BEARKING reel frames) in an optimized AVIF sprite. Synchronized both cross-fades on one shared timer, made tap/hover pause control both galleries together, removed the pause hint, and refreshed About asset and service-worker cache versions.

- **v5.2.4** — Fixed remaining nested-route image and icon paths in the product catalog and project showcase, versioned the affected ES-module imports and page entry points, and kept clean and legacy URLs in sync.

- **v5.2.3** — Corrected malformed double-slash paths in the PWA offline precache and install shortcuts, expanded the service-worker precache to the clean public routes, and completed the XML sitemap for all public sections (excluding the private admin route).

- **v5.2.2** — Connected the existing About fishing and badminton gallery interactions to the uploaded local photo sprite; reduced the sprite to the exact eight required frames, updated the 2×4 frame map, and refreshed legacy/directory About routes and cache versions.

- **v5.2.1** — Added the uploaded fishing-rod and spinning-reel photos as cross-fading galleries, made the badminton racket gallery swipeable, replaced the About portrait pause button with tap/hover controls, and hardened review sharing to invoke the Android/iOS native share sheet directly from the click gesture.

- **v5.2.0** — Added clean directory-based routes while retaining the legacy `.html` pages, updated canonical/structured-data/social URLs and internal navigation, rooted asset and JSON fetch paths for nested routes, and kept admin sessions server-validated through Supabase rather than exposing tokens in URLs.


- **v5.1.0** — Rebuilt the Home capability Bento breakpoints for touch-first phones (including desktop-site mode), gave the odd final tablet card a full-width row, removed the centered orphan-card layout, added the Shop review form and wall, and applied image long-press/drag deterrents consistently. Confirmed the fishing section is placed after the dream-bike/goal cards; reel product gallery images still need the optimized assets uploaded into the repository.

- **v5.0.9** — Changed the Top 30 player to stop after the final track by default, preserving opt-in playlist repeat and single-track repeat; made the review-share button invoke the native device share sheet on the first tap, with the existing accessible sharing menu as fallback.

- **v5.0.8** — Restored the homepage capability section to a balanced two-column Bento grid with a centered final card; replaced the review-share action with an accessible social sharing menu and clear copy feedback; added personal fishing and badminton equipment details to About. Bumped affected asset references and service-worker cache.

- **v5.0.7** — Scoped responsive inner-page grid adjustments to `.page-inner` so homepage feature grids retain their original layout; refreshed inner stylesheet cache references and service-worker cache.
- **v5.0.6** — Reworked About portrait changes into a true simultaneous cross-fade and retained outgoing image sources until fade-out completes. Made shared content grids expand incomplete rows, balanced the four portfolio case studies into a two-by-two layout, and changed secondary navigation CTAs from outlined pills to text links. Refreshed shared CSS, gallery script and service-worker cache versions across public pages.
- **v5.0.5** — Reworked the About photo gallery into a unique-image randomized cross-fade slideshow (three simultaneous photos on desktop, one on mobile), added pause/play and reduced-motion support, improved portrait contrast, removed the glass overlay from the hero portrait, and refreshed About stylesheet and service-worker caches.
- **v5.0.4** — Centered the homepage arcade carousel controls, improved the mobile Play button proportions, tightened homepage section spacing, and refreshed the homepage polish stylesheet and service-worker cache.
- **v5.0.3** — Routed every review invitation to the Contact page review form, added clipboard fallback for browsers where native sharing is unavailable or fails, and exposed a copyable link when browser permissions block copying.
- **v5.0.2** — Removed the Source repository action from featured project cards while retaining the Visit Live Site action.
- **v5.0.1** — Removed BFAR Estancia from the homepage carousel while preserving its portfolio record. Fixed summary-only carousel cards throwing during navigation, guarded iframe preview load/unload races, refreshed the preview loading surface, and bumped relevant asset and service-worker caches.
- **v5.0.0** — Fixed public review/video loading with RLS-preserving, column-limited read grants. Routed public stats/review RPCs through a controlled Edge Function and removed anonymous RPC execution. Replaced passphrase-based admin RPCs with origin-restricted Edge Function sessions, per-client login throttling, PBKDF2 credential upgrade, hashed expiring sessions, and private session storage; removed legacy admin RPCs and lockout storage. Updated admin asset and service-worker cache versions.
- **v4.9.6** — Introduced the Modern Tech Editorial + Glass Bento visual refinement: more consistent glass surfaces, subtle depth, restrained hover motion, responsive bento behavior, improved editorial rhythm, and visible keyboard focus. Preserves the existing contact cards and site architecture.
- **v4.9.5** — Redesigned the admin dashboard with KPI tiles, a 30-day views/new-visitors chart, review status overview, and review filters/actions. The interface was tested with mocked data; live database behavior still requires owner-side verification.
- **v4.9.4** — Updated the homepage FAQ and privacy policy to accurately explain that WhatsApp, Viber, and Gmail contact routes are public by choice. Updated the service-worker cache version.
- **v3.3.0** — Added direct WhatsApp, Viber, and Gmail options to the recruiter profile, retained LinkedIn and GitHub, and corrected About-page capability numbering.
- **v3.2.0** — Restored the original stacked WhatsApp, Gmail, Viber, and optional LinkedIn contact cards across pages that share the contact component. The contact details are intentionally public again at the owner's request.

### Workflow

Work happens directly on `main`; GitHub Pages deploys from `main` within a minute or two. After changing a CSS or JS file, bump its `?v=` number in the HTML pages so visitors get the new file.

### Structure

- `css/modern.css` and `js/modern.js` are the design and motion layer. They load last and use the palette tokens from `css/theme.css`, so the footer color switcher and light/dark mode keep working.
- `js/boot.js` applies the saved theme and accent before paint. There are no inline scripts; pages declare a content security policy that only allows scripts from this site.
- `sw.js` and `js/pwa.js` make the site installable as an app (network-first, so updates show right away). The install prompt is shown once.
- `/privacy/` and `/legal/` are the privacy policy and terms. Update them if storage, analytics or third-party embeds change.
- SEO and AI discovery: structured data lives in each page, plus `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` and `.well-known/security.txt`. Keep these in sync with the resume when the facts change.

### Main pages

- `index.html` is Home and the shop/recommendations page.
- `/shop/` is the full catalog for apps, recommendations, and collections.
- `/portfolio/` contains personal background, experience, projects, and education.
- `/resume/` is the printable resume.
- `/contact/` shows the WhatsApp, Gmail, Viber and LinkedIn contact cards (public on purpose, see v3.2.0).

Update app details in `js/products.js` and recommendations and collections in `js/stores.js`. Preserve the light/dark theme, affiliate disclosure and link rules, and reduced-motion behavior when e[...]

Icons are bundled locally in `img/icons.svg` and referenced from the site shell and page content.

## Changelog

### v3.1.0 — Privacy-first public contact
- Removed public phone and email exposure from the homepage, resume pages, recruiter profile, legal/privacy pages and shared navigation.
- Replaced public WhatsApp/Viber/email actions with LinkedIn contact routing.
- Removed the public resume PDF pending a privacy-safe export; HTML resume pages remain available.
- Updated privacy disclosures to reflect the actual contact flow and hosting limitations.



### v3.0.0
- Replaced the previous resume draft with content based on the latest resume supplied for active job applications.
- Restored the current resume's SeaCraft and Tricycle project details, leadership history, credentials, and language information.
- Added a separate customer service-focused resume page for telecommunications and customer support applications.
- Aligned recruiter profile, sitemap, and AI discovery files with the latest submitted resume and current portfolio projects.
- Kept the resume pages as printable, single-column HTML; no existing hosted PDF binary was replaced.

### v2.9.0
- Rebuilt the resume as a clean, single-column, ATS-readable professional document.
- Added a refreshed printable resume page and aligned recruiter profile and AI discovery text with documented experience.
- Removed unsupported numerical project-count and outcome claims from the resume presentation; clarified self-reported remote setup details.



### v2.8.0\n- Added a dedicated, text-first recruiter profile with role alignment, experience, searchable skills, and project evidence.\n- Added homepage pathways for Virtual Assistant, IT/Customer Support, and SEO/AI-assisted development roles.\n- Expanded llms.txt and llms-full.txt with grounded role evidence and explicit limits on unverified SEO outcomes and AI claims.\n- Added the recruiter profile to the XML sitemap.\n\n### v2.7.0
- Strengthened professional positioning around AI-assisted website and app building, practical SEO, and technical judgment.
- Expanded the About page with clearer AI development and SEO capability sections and FAQs.
- Aligned resume and portfolio social metadata and structured profile descriptions with the visible experience.
- Updated AI discovery files to describe supported SEO skills without claiming unverified ranking or traffic outcomes.

### v2.6.0
- Repositioned the homepage around AI-assisted website and app development, practical SEO, and IT support.
- Strengthened portfolio messaging to explain AI-assisted planning, coding, debugging, and iteration without overstating automation.
- Clarified resume skills across SEO fundamentals, Google Search Console, Google Analytics, and AI-assisted development.

### v2.5.0
- Redesigned the admin sign-in screen with a responsive dark authentication layout and clearer security messaging.
- Refined admin dashboard surfaces and chart styling while preserving the existing server-validated passphrase flow.

### v2.4.0
- Added a shared visual refinement layer across all site pages.
- Refined homepage hero hierarchy, portrait presentation, calls to action, section rhythm and card surfaces.
- Improved shared navigation, focus-visible states, responsive spacing and reduced-motion handling.
- Kept the existing HTML/CSS/vanilla JavaScript architecture and theme/accent controls.

### v2.3.0
- Refined homepage and resume search/social metadata around IT support and web development.
- Strengthened the Mobile Kiosk case study with real-device constraints and standby power-efficiency priorities.
- Reworked portfolio case-study language to emphasize practical testing, implementation and technical judgment.

### v2.2.0
- Added consent-safe Spotify facades.
- Added alternating hero marquees, proof counters, and improved mobile navigation interactions.
- Added SK-Bangkal to the project carousel and removed misleading commission tag filtering.
- Standardized visible and SEO-facing name copy to Jolan Clark A. Sorillo.
