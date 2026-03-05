/**
 * chatbot.js — Decision-Tree FAQ Chatbot
 *
 * Reads a decision tree from window.CHATBOT_CONFIG (defined in config.js).
 * Renders a floating chat widget with:
 *   - Typing delay simulation
 *   - Menu / form / message / end node types
 *   - Form field collection
 *   - Session data export to console (simulates backend POST)
 *
 * No external dependencies required.
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Config & State                                                      */
  /* ------------------------------------------------------------------ */

  const config = window.CHATBOT_CONFIG || {};
  const BOT_NAME    = config.botName  || 'Aria';
  const GREETING    = config.greeting || "Hi! How can I help you today?";
  const NODES       = config.nodes    || {};

  const state = {
    isOpen        : false,
    currentNode   : 'root',
    sessionData   : {},       // collected form data keyed by field name
    path          : [],       // ordered list of nodeIds visited
    typing        : false,    // guard so we can't spam during typing delay
  };

  /* ------------------------------------------------------------------ */
  /*  Build Widget DOM                                                    */
  /* ------------------------------------------------------------------ */

  function buildWidget () {
    // ----- Bubble button -----
    const bubble = document.createElement('button');
    bubble.id = 'cb-bubble';
    bubble.setAttribute('aria-label', 'Open chat');
    bubble.innerHTML = `
      <svg class="cb-icon-chat" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
      </svg>
      <svg class="cb-icon-close" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
           stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>`;
    bubble.addEventListener('click', toggleWidget);

    // ----- Widget container -----
    const widget = document.createElement('div');
    widget.id = 'cb-widget';
    widget.setAttribute('aria-hidden', 'true');
    widget.setAttribute('role', 'dialog');
    widget.setAttribute('aria-label', `${BOT_NAME} chat`);

    // Header
    const header = document.createElement('div');
    header.id = 'cb-header';
    header.innerHTML = `
      <div id="cb-header-info">
        <div id="cb-avatar">${BOT_NAME.charAt(0)}</div>
        <div>
          <div id="cb-bot-name">${BOT_NAME}</div>
          <div id="cb-status"><span id="cb-status-dot"></span>Online</div>
        </div>
      </div>
      <button id="cb-close-btn" aria-label="Close chat">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>`;

    // Messages pane
    const messagesPane = document.createElement('div');
    messagesPane.id = 'cb-messages';
    messagesPane.setAttribute('role', 'log');
    messagesPane.setAttribute('aria-live', 'polite');

    // Input area (for form nodes)
    const inputArea = document.createElement('div');
    inputArea.id = 'cb-input-area';

    // Assemble widget
    widget.appendChild(header);
    widget.appendChild(messagesPane);
    widget.appendChild(inputArea);

    document.body.appendChild(bubble);
    document.body.appendChild(widget);

    // Event: close button inside header
    document.getElementById('cb-close-btn').addEventListener('click', toggleWidget);

    return { bubble, widget, messagesPane, inputArea };
  }

  /* ------------------------------------------------------------------ */
  /*  Open / Close                                                        */
  /* ------------------------------------------------------------------ */

  function toggleWidget () {
    state.isOpen = !state.isOpen;
    const widget = document.getElementById('cb-widget');
    const bubble = document.getElementById('cb-bubble');

    if (state.isOpen) {
      widget.classList.add('cb-open');
      widget.setAttribute('aria-hidden', 'false');
      bubble.classList.add('cb-open');

      // First open — start the conversation
      if (state.path.length === 0) {
        startConversation();
      }
    } else {
      widget.classList.remove('cb-open');
      widget.setAttribute('aria-hidden', 'true');
      bubble.classList.remove('cb-open');
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Conversation Start                                                  */
  /* ------------------------------------------------------------------ */

  function startConversation () {
    state.currentNode = 'root';
    state.path        = [];
    state.sessionData = {};
    clearInputArea();
    processNode('root', true);
  }

  /* ------------------------------------------------------------------ */
  /*  Core: Process a Node                                                */
  /* ------------------------------------------------------------------ */

  /**
   * processNode — Drives the state machine forward.
   * @param {string}  nodeId      - Key in NODES config
   * @param {boolean} isFirst     - Skip typing delay for very first message
   */
  function processNode (nodeId, isFirst) {
    const node = NODES[nodeId];
    if (!node) {
      renderMessage(`Sorry, I couldn't find that section. Let's start over.`, 'bot');
      setTimeout(startConversation, 1500);
      return;
    }

    state.currentNode = nodeId;
    state.path.push(nodeId);

    const delay = isFirst ? 400 : randomDelay();

    switch (node.type) {

      case 'menu':
        showTyping(delay, () => {
          renderMessage(node.message || node.text, 'bot');
          renderOptions(node.options || []);
        });
        break;

      case 'message':
        showTyping(delay, () => {
          renderMessage(node.message || node.text, 'bot');
          // After a message, automatically go to the next node (or show back options)
          if (node.next) {
            processNode(node.next);
          } else if (node.options) {
            setTimeout(() => renderOptions(node.options), 300);
          }
        });
        break;

      case 'form':
        showTyping(delay, () => {
          renderMessage(node.message || node.text, 'bot');
          renderForm(node.fields || [], node.next);
        });
        break;

      case 'end':
        showTyping(delay, () => {
          renderMessage(node.message || node.text, 'bot');
          exportSessionData();
          renderEndButtons();
        });
        break;

      default:
        renderMessage(`(Unknown node type: ${node.type})`, 'bot');
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Render: Message Bubble                                              */
  /* ------------------------------------------------------------------ */

  /**
   * renderMessage — Appends a chat bubble to the messages pane.
   * @param {string} text   - Message text (HTML allowed for bot messages)
   * @param {string} sender - 'bot' | 'user'
   */
  function renderMessage (text, sender) {
    const messagesPane = document.getElementById('cb-messages');

    const row = document.createElement('div');
    row.className = `cb-msg-row cb-${sender}`;

    if (sender === 'bot') {
      const avatar = document.createElement('div');
      avatar.className = 'cb-msg-avatar';
      avatar.textContent = BOT_NAME.charAt(0);
      row.appendChild(avatar);
    }

    const bubble = document.createElement('div');
    bubble.className = 'cb-bubble';

    // Bot messages may contain simple HTML (line breaks)
    if (sender === 'bot') {
      bubble.innerHTML = text;
    } else {
      bubble.textContent = text;
    }

    row.appendChild(bubble);
    messagesPane.appendChild(row);
    scrollToBottom();
  }

  /* ------------------------------------------------------------------ */
  /*  Render: Option Buttons                                              */
  /* ------------------------------------------------------------------ */

  /**
   * renderOptions — Renders a list of button choices for the user.
   * @param {Array<{label: string, next: string}>} options
   */
  function renderOptions (options) {
    clearInputArea();
    const inputArea = document.getElementById('cb-input-area');

    const optWrap = document.createElement('div');
    optWrap.className = 'cb-options';

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'cb-option-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        if (state.typing) return;
        handleUserChoice(opt.label, opt.next);
      });
      optWrap.appendChild(btn);
    });

    inputArea.appendChild(optWrap);
    scrollToBottom();
  }

  /* ------------------------------------------------------------------ */
  /*  Render: Form                                                        */
  /* ------------------------------------------------------------------ */

  /**
   * renderForm — Renders labeled input fields for data collection.
   * @param {Array<{name, label, type, required}>} fields
   * @param {string} nextNodeId
   */
  function renderForm (fields, nextNodeId) {
    clearInputArea();
    const inputArea = document.getElementById('cb-input-area');

    const form = document.createElement('form');
    form.className = 'cb-form';
    form.noValidate = true;

    fields.forEach(field => {
      const group = document.createElement('div');
      group.className = 'cb-form-group';

      const label = document.createElement('label');
      label.className = 'cb-form-label';
      label.textContent = field.label + (field.required ? ' *' : '');
      label.setAttribute('for', `cb-field-${field.name}`);

      let input;
      if (field.type === 'select' && field.options) {
        input = document.createElement('select');
        input.innerHTML = `<option value="">-- Select --</option>`;
        field.options.forEach(o => {
          const opt = document.createElement('option');
          opt.value = o;
          opt.textContent = o;
          input.appendChild(opt);
        });
      } else if (field.type === 'textarea') {
        input = document.createElement('textarea');
        input.rows = 3;
      } else {
        input = document.createElement('input');
        input.type  = field.type || 'text';
      }

      input.id          = `cb-field-${field.name}`;
      input.name        = field.name;
      input.placeholder = field.placeholder || '';
      input.className   = 'cb-form-input';
      if (field.required) input.required = true;

      group.appendChild(label);
      group.appendChild(input);
      form.appendChild(group);
    });

    const submitBtn = document.createElement('button');
    submitBtn.type      = 'submit';
    submitBtn.className = 'cb-form-submit';
    submitBtn.textContent = 'Continue →';
    form.appendChild(submitBtn);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.typing) return;

      // Validate required fields
      let valid = true;
      let firstInvalid = null;
      fields.forEach(field => {
        const el = form.querySelector(`[name="${field.name}"]`);
        if (field.required && !el.value.trim()) {
          valid = false;
          el.classList.add('cb-input-error');
          if (!firstInvalid) firstInvalid = el;
        } else if (el) {
          el.classList.remove('cb-input-error');
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Collect data
      const collected = {};
      fields.forEach(field => {
        const el = form.querySelector(`[name="${field.name}"]`);
        collected[field.name] = el ? el.value.trim() : '';
      });

      Object.assign(state.sessionData, collected);

      // Show user summary bubble
      const summary = fields
        .map(f => `${f.label}: ${collected[f.name] || '—'}`)
        .join('\n');
      renderMessage(summary, 'user');

      clearInputArea();

      if (nextNodeId) {
        processNode(nextNodeId);
      }
    });

    inputArea.appendChild(form);
    scrollToBottom();
  }

  /* ------------------------------------------------------------------ */
  /*  Render: End / Restart Buttons                                      */
  /* ------------------------------------------------------------------ */

  function renderEndButtons () {
    clearInputArea();
    const inputArea = document.getElementById('cb-input-area');

    const wrap = document.createElement('div');
    wrap.className = 'cb-end-actions';

    const restartBtn = document.createElement('button');
    restartBtn.className   = 'cb-restart-btn';
    restartBtn.textContent = '↩ Start Over';
    restartBtn.addEventListener('click', () => {
      clearMessages();
      startConversation();
    });

    wrap.appendChild(restartBtn);
    inputArea.appendChild(wrap);
    scrollToBottom();
  }

  /* ------------------------------------------------------------------ */
  /*  Handle User Choice                                                  */
  /* ------------------------------------------------------------------ */

  /**
   * handleUserChoice — Records the user's menu selection and advances the tree.
   * @param {string} label    - Display text for user bubble
   * @param {string} nextNode - Node ID to navigate to
   */
  function handleUserChoice (label, nextNode) {
    // Disable all option buttons immediately
    const allBtns = document.querySelectorAll('.cb-option-btn');
    allBtns.forEach(b => (b.disabled = true));

    // Show user bubble
    renderMessage(label, 'user');
    clearInputArea();

    if (nextNode) {
      processNode(nextNode);
    } else {
      // No next node configured — graceful fallback
      renderMessage("I'm sorry, that option isn't configured yet. Let me take you back to the main menu.", 'bot');
      setTimeout(() => processNode('root'), 1800);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Typing Indicator                                                    */
  /* ------------------------------------------------------------------ */

  function showTyping (delayMs, callback) {
    state.typing = true;
    const messagesPane = document.getElementById('cb-messages');

    const indicator = document.createElement('div');
    indicator.className = 'cb-msg-row cb-bot cb-typing-row';
    indicator.id = 'cb-typing-indicator';
    indicator.innerHTML = `
      <div class="cb-msg-avatar">${BOT_NAME.charAt(0)}</div>
      <div class="cb-bubble cb-typing-bubble">
        <span class="cb-dot"></span>
        <span class="cb-dot"></span>
        <span class="cb-dot"></span>
      </div>`;

    messagesPane.appendChild(indicator);
    scrollToBottom();

    setTimeout(() => {
      const ind = document.getElementById('cb-typing-indicator');
      if (ind) ind.remove();
      state.typing = false;
      callback();
    }, delayMs);
  }

  function randomDelay () {
    return Math.floor(Math.random() * 300) + 350; // 350–650 ms
  }

  /* ------------------------------------------------------------------ */
  /*  Helpers                                                             */
  /* ------------------------------------------------------------------ */

  function clearInputArea () {
    const inputArea = document.getElementById('cb-input-area');
    if (inputArea) inputArea.innerHTML = '';
  }

  function clearMessages () {
    const messagesPane = document.getElementById('cb-messages');
    if (messagesPane) messagesPane.innerHTML = '';
  }

  function scrollToBottom () {
    const messagesPane = document.getElementById('cb-messages');
    if (messagesPane) {
      requestAnimationFrame(() => {
        messagesPane.scrollTop = messagesPane.scrollHeight;
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Data Export (simulates backend POST)                               */
  /* ------------------------------------------------------------------ */

  function exportSessionData () {
    const payload = {
      timestamp   : new Date().toISOString(),
      botName     : BOT_NAME,
      path        : state.path,
      sessionData : state.sessionData,
    };

    console.group('[Chatbot] Session data — would POST to backend:');
    console.log(JSON.stringify(payload, null, 2));
    console.groupEnd();

    // In a real integration, replace the above with:
    // fetch('/api/chatbot-session', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload),
    // });
  }

  /* ------------------------------------------------------------------ */
  /*  Greeting — first message from the bot                             */
  /* ------------------------------------------------------------------ */

  function startConversation () {
    state.currentNode = 'root';
    state.path        = [];
    state.sessionData = {};
    clearInputArea();

    // Show greeting, then process root node
    showTyping(500, () => {
      renderMessage(GREETING, 'bot');
      processNode('root');
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Init                                                                */
  /* ------------------------------------------------------------------ */

  function init () {
    buildWidget();
  }

  // Expose public API for external scripts (e.g. embed.js)
  window.ChatbotWidget = {
    init,
    toggle    : () => toggleWidget(),
    open      : () => { if (!state.isOpen) toggleWidget(); },
    close     : () => { if (state.isOpen) toggleWidget(); },
    getState  : () => ({ ...state }),
  };

  // Auto-init on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

}());
