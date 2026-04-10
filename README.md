# Word Translator — Chrome Extension

A browser extension that translates any word on a webpage with a single click. Powered by OpenAI, it shows the translation, part of speech, base form (infinitive), and full sentence translation — all in a clean tooltip without leaving the page.

## Features

- Click any word to instantly translate it
- Shows: translation, part of speech, infinitive/base form, and sentence-level translation for context
- Supports 12+ target languages: Russian, English, Spanish, French, German, Italian, Portuguese, Chinese, Japanese, Korean, Arabic, Ukrainian
- Toggle translation on/off via the extension popup
- Settings (API key and language) are stored locally in your browser

---

## Installation

### Desktop (Chrome / Edge / Brave / Opera)

1. Download or clone this repository
2. Open your browser and navigate to the extensions page:
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
   - Brave: `brave://extensions/`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the `extension` folder inside this repository
6. The **Word Translator** icon will appear in your browser toolbar

### Android (Kiwi Browser)

Chrome extensions are not natively supported on Android Chrome, but you can use [Kiwi Browser](https://play.google.com/store/apps/details?id=com.kiwibrowser.browser), which supports Chrome extensions:

1. Install **Kiwi Browser** from the Google Play Store
2. Open Kiwi Browser and go to `kiwi://extensions/`
3. Enable **Developer mode**
4. Tap **Load unpacked (zipped)** and select a `.zip` of the `extension` folder, or use **Load unpacked** if your file manager supports folder selection
5. The extension will appear in the Kiwi toolbar menu

> **Tip:** Zip the `extension` folder on your desktop and transfer the `.zip` to your Android device before loading it in Kiwi Browser.

---

## Setup

1. Click the **Word Translator** icon in the browser toolbar
2. Paste your **OpenAI API key** into the input field
3. Select your **target language** from the dropdown
4. Click **Save**

Once saved, click any word on any webpage to see a translation tooltip.

---

## Getting an OpenAI API Key

1. Go to [https://platform.openai.com/signup](https://platform.openai.com/signup) and create an account (or log in)
2. Navigate to **API Keys**: [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
3. Click **Create new secret key**, give it a name, and copy the key
4. Paste the key into the extension popup and click **Save**

> **Note:** The extension uses the `gpt-4o-mini` model, which is very cost-efficient. Translation requests are small, so typical usage costs fractions of a cent per session. You can monitor usage at [https://platform.openai.com/usage](https://platform.openai.com/usage).

Your API key is stored locally in your browser and is never sent anywhere except directly to OpenAI.

---

## Permissions

| Permission | Purpose |
|---|---|
| `storage` | Save your API key and language preference locally |
| `activeTab` | Allow the popup to interact with the current tab |
| `api.openai.com` | Send translation requests to the OpenAI API |

---

## Project Structure

```
extension/
├── manifest.json     # Extension metadata and permissions
├── popup.html        # Settings UI (API key + language selector)
├── popup.js          # Settings form logic
├── background.js     # Service worker — handles OpenAI API calls
├── content.js        # Injected script — detects word clicks, shows tooltip
├── styles.css        # Tooltip and popup styling
└── icons/            # Extension icons (16×16, 48×48, 128×128)
```
