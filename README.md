# UI Transformer (Chrome Extension, MV3)

Transform selected websites to a modern dark theme while keeping the original UI fully functional. Click the extension’s toolbar icon on supported sites to apply the theme and show a small floating status panel.

### Features
- **One‑click activation on allowed sites**: Only runs where you decide via `sites.json`.
- **Modern dark theme**: Uses CSS variables and tasteful component styles.
- **Non‑destructive**: Leaves the page’s functionality intact; forms, links, and buttons remain usable.
- **Lightweight**: No external dependencies or build step.

### Requirements
- **Chrome/Edge** (Chromium‑based browser) with Manifest V3 support
- No build tools; this is an unpacked extension

### Install (Load Unpacked)
1. Download or clone this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** (top‑right).
4. Click **Load unpacked** and select the project folder.
5. The extension named "UI Transformer" should appear in your toolbar list.

### Usage
1. Navigate to a supported site (see configuration below).
2. Click the extension’s toolbar icon.
   - If the site is supported, the dark theme is applied and a small panel appears.
   - If not supported, you’ll see an alert.
3. Use the panel’s **Close** button to dismiss it.

### Configure Supported Sites
Supported sites are defined in `sites.json` as absolute URLs. Only the hostname is used to decide matches.

Example (`sites.json`):
```json
{
  "targetSites": [
    "https://pulse.xalon.ai/",
    "https://example.org"
  ]
}
```
Notes:
- Matching is by hostname: `new URL(site).hostname === new URL(tab.url).hostname`.
- If a site uses both `example.org` and `www.example.org`, add both if needed.
- After editing `sites.json`, go to `chrome://extensions/` and click **Reload** on the extension. Refresh your page as well.

### How It Works
- `background.js`
  - Loads `sites.json` at startup.
  - On action icon click, checks whether the current tab’s hostname is in `targetSites`.
  - If allowed, injects a small script that posts a `TRANSFORM_UI` message to the page.
- `content.js`
  - Listens for the `TRANSFORM_UI` message.
  - Applies dark theme styles (`injectDarkMode`) and shows a floating panel (`injectFloatingPanel`).
  - Includes optional helpers for a full‑page transformed view (iframe‑based) that you can wire up if desired.
- `styles.css`
  - Provides complementary dark‑mode classes (the content script also injects inline styles).
- `manifest.json`
  - MV3 configuration with `action`, `background` service worker, and a content script.
- `sites.json`
  - List of allowed site URLs (hostnames).

### Permissions Explained
- `activeTab`: Allows acting on the current active tab when you click the action.
- `scripting`: Needed to inject the small message‑posting function.
- `storage`: Reserved for potential future settings; not actively used by the current code.
- `host_permissions: <all_urls>`: Content script is declared on all pages, but the interactive transformation only triggers on hosts listed in `sites.json` when you click the action.

### Development Tips
- Tweak the color variables and component styles inside `content.js` for quick iteration.
- Use `chrome://extensions/` → "Service worker" link under this extension to see background logs.
- After any change, click **Reload** on the extension and refresh your test page.

### Troubleshooting
- **“This site is not supported” alert**: Ensure the hostname is listed in `sites.json` and matches exactly (consider `www.` variants).
- **No visual change**: Refresh the page after reloading the extension. Some sites with heavy inline styles may need additional selectors.
- **Panel not visible**: Check for other fixed overlays. The panel uses a high `z-index` (999999) but other overlays might still cover it on some sites.

### Project Structure
```
background.js   # Loads sites and sends TRANSFORM_UI on icon click
content.js      # Injects dark mode + floating panel; optional iframe helpers
manifest.json   # MV3 config
sites.json      # List of allowed site URLs (hostnames are compared)
styles.css      # Complementary dark-mode stylesheet
```

### Privacy
- No analytics or network requests beyond loading local `sites.json`.
- The extension does not collect, transmit, or store personal data.

### License
No license has been declared. Add a LICENSE file if you intend to open‑source this project.
