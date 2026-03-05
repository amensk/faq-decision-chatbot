# FAQ Decision-Tree Chatbot

A standalone, zero-dependency JavaScript chatbot widget that routes users through a configurable decision tree. Designed for FAQ flows, scheduling, and quoting on service-business websites.

## Features

- **Zero dependencies** — pure vanilla JS, no npm, no build step required
- **Embeddable** — drop a single `<script>` tag into any website with `embed.js`
- **Configurable decision tree via JSON** — define menus, messages, forms, and end states in `config.js`
- **Form data collection** — collects name, email, phone, and custom fields; exports session payload to console (ready to wire to any backend)
- **Typing delay simulation** — realistic bot response timing (350–650 ms)
- **Four node types** — `menu`, `message`, `form`, `end`
- **Mobile responsive** — full-screen on small viewports, floating panel on desktop
- **Accessible** — `aria-label`, `role="dialog"`, `aria-live` regions, keyboard-navigable forms

---

## Quick Start

### Option 1 — Open the demo locally

```bash
# Clone or download the repository, then:
open index.html
# or serve it locally:
npx serve .
```

Click the blue chat bubble in the bottom-right corner to open the widget.

### Option 2 — Embed in any website

Add one script tag before your closing `</body>`:

```html
<!-- Optional: define your own config first -->
<script>
  window.CHATBOT_CONFIG = {
    botName : 'Aria',
    greeting: "Hi! How can I help you today?",
    nodes   : { /* ... see Configuration section below */ },
  };
</script>

<!-- The widget auto-initializes -->
<script src="https://yourdomain.com/embed.js"></script>
```

`embed.js` is fully self-contained — it injects its own CSS and requires no additional files.

### Option 3 — Use separate files (index.html pattern)

```html
<link rel="stylesheet" href="chatbot.css" />
<script src="config.js"></script>
<script src="chatbot.js"></script>
```

---

## File Structure

```
faq-decision-chatbot/
├── index.html     Demo landing page (LegalEase Services placeholder)
├── chatbot.css    Widget styles
├── chatbot.js     Core chatbot logic (state machine)
├── config.js      Decision tree configuration
├── embed.js       Single-file embeddable version (all-in-one)
└── README.md      This file
```

---

## Configuration Guide

All configuration lives in `window.CHATBOT_CONFIG`:

```js
window.CHATBOT_CONFIG = {
  botName : 'Aria',         // Display name shown in the widget header
  greeting: 'Hi! ...',      // Opening message before the root node fires
  nodes   : { ... },        // Decision tree (see Node Types below)
};
```

### Node Types

#### `menu` — Displays a message + clickable option buttons

```js
root: {
  type    : 'menu',
  message : 'What would you like to do?',
  options : [
    { label: 'Get a Quote',   next: 'quote_service_type' },
    { label: 'FAQs',          next: 'faq_menu'           },
    { label: 'Talk to Human', next: 'human_collect'      },
  ],
},
```

#### `message` — Displays a message, then auto-advances or shows options

```js
faq_answer: {
  type    : 'message',
  message : 'Our turnaround time is <strong>5–7 business days</strong>.',
  // Use `next` to auto-advance to another node:
  next    : 'some_other_node',
  // OR use `options` to show follow-up buttons:
  options : [
    { label: 'Back to FAQ Menu',  next: 'faq_menu' },
    { label: 'Back to Main Menu', next: 'root'     },
  ],
},
```

HTML is supported in `message` text for bot bubbles.

#### `form` — Renders input fields and collects user data

```js
contact_form: {
  type    : 'form',
  message : 'Please enter your contact details.',
  fields  : [
    {
      name       : 'full_name',           // key stored in sessionData
      label      : 'Full Name',           // visible label
      type       : 'text',                // input type: text | email | tel | select | textarea
      placeholder: 'Jane Smith',
      required   : true,
      // For type: 'select', also provide:
      options    : ['Option A', 'Option B'],
    },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'jane@firm.com', required: true },
  ],
  next: 'confirmation_node',             // node to go to after form submit
},
```

Collected values are merged into `sessionData` and exported as JSON at the end of the session.

#### `end` — Closing message + "Start Over" button

```js
quote_end: {
  type   : 'end',
  message: "Thank you! We'll email your quote <strong>within 1 business hour</strong>.",
},
```

When an `end` node is reached, the chatbot logs the complete session payload to the browser console:

```json
{
  "timestamp"  : "2026-03-04T12:00:00.000Z",
  "botName"    : "Aria",
  "path"       : ["root", "quote_service_type", "quote_location", "quote_contact", "quote_end"],
  "sessionData": {
    "quote_name" : "Jane Smith",
    "quote_email": "jane@lawfirm.com",
    "quote_firm" : "Smith & Associates"
  }
}
```

Replace the `console.log` block in `chatbot.js` (function `exportSessionData`) with a `fetch()` call to send data to your backend.

---

## Public JavaScript API

After initialization, the widget exposes:

```js
ChatbotWidget.open();       // Open the chat panel
ChatbotWidget.close();      // Close the chat panel
ChatbotWidget.toggle();     // Toggle open/closed
ChatbotWidget.getState();   // Returns current state snapshot
```

---

## Customization Tips

| What to change | Where |
|---|---|
| Bot name & greeting | `config.js` → `botName`, `greeting` |
| Decision tree nodes | `config.js` → `nodes` |
| Primary color (#2563eb) | `chatbot.css` → find/replace color value |
| Widget size (380px × 520px) | `chatbot.css` → `#cb-widget` |
| Typing delay | `chatbot.js` → `randomDelay()` function |
| Backend endpoint | `chatbot.js` → `exportSessionData()` function |

---

## License

MIT License

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
