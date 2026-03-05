/**
 * embed.js — Single-File Embeddable Chatbot Widget
 *
 * Drop this into any HTML page:
 *   <script src="embed.js"></script>
 *
 * Optionally define window.CHATBOT_CONFIG before loading this script to
 * customize the bot name, greeting, and decision tree.  If not defined,
 * the built-in demo config (LegalEase Services) is used.
 *
 * This file is fully self-contained — it injects its own CSS and builds
 * the complete widget DOM at load time.  No external dependencies.
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Inline CSS (mirrors chatbot.css)                                   */
  /* ------------------------------------------------------------------ */

  const STYLES = `
    #cb-bubble,#cb-widget,#cb-widget *{box-sizing:border-box;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;line-height:1.5}
    #cb-bubble{position:fixed;bottom:28px;right:28px;z-index:9999;width:56px;height:56px;border-radius:50%;background:#2563eb;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(37,99,235,.45);transition:transform .2s,box-shadow .2s,background .2s;outline:none;color:#fff}
    #cb-bubble:hover{background:#1d4ed8;transform:scale(1.08);box-shadow:0 6px 28px rgba(37,99,235,.55)}
    #cb-bubble:active{transform:scale(.96)}
    #cb-bubble svg{width:26px;height:26px;position:absolute;transition:opacity .25s,transform .25s}
    #cb-bubble .cb-icon-chat{opacity:1;transform:scale(1) rotate(0)}
    #cb-bubble .cb-icon-close{opacity:0;transform:scale(.5) rotate(-90deg)}
    #cb-bubble.cb-open .cb-icon-chat{opacity:0;transform:scale(.5) rotate(90deg)}
    #cb-bubble.cb-open .cb-icon-close{opacity:1;transform:scale(1) rotate(0)}
    #cb-widget{position:fixed;bottom:96px;right:28px;z-index:9998;width:380px;height:520px;background:#fff;border-radius:20px;box-shadow:0 16px 56px rgba(0,0,0,.15),0 4px 16px rgba(0,0,0,.08);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(16px) scale(.97);pointer-events:none;transition:opacity .28s,transform .28s}
    #cb-widget.cb-open{opacity:1;transform:translateY(0) scale(1);pointer-events:all}
    #cb-header{background:linear-gradient(135deg,#1e40af 0%,#2563eb 55%,#3b82f6 100%);padding:16px 18px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
    #cb-header-info{display:flex;align-items:center;gap:12px}
    #cb-avatar{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.25);border:2px solid rgba(255,255,255,.5);color:#fff;font-size:1.1rem;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0}
    #cb-bot-name{color:#fff;font-size:1rem;font-weight:700}
    #cb-status{display:flex;align-items:center;gap:5px;color:rgba(255,255,255,.82);font-size:.75rem;margin-top:2px}
    #cb-status-dot{width:7px;height:7px;border-radius:50%;background:#4ade80;display:inline-block;box-shadow:0 0 0 2px rgba(74,222,128,.35);animation:pulse-dot 2.4s ease-in-out infinite}
    @keyframes pulse-dot{0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.5)}50%{box-shadow:0 0 0 4px rgba(74,222,128,0)}}
    #cb-close-btn{background:transparent;border:none;cursor:pointer;color:rgba(255,255,255,.75);padding:4px;border-radius:6px;display:flex;align-items:center;transition:color .15s,background .15s}
    #cb-close-btn:hover{color:#fff;background:rgba(255,255,255,.12)}
    #cb-close-btn svg{width:18px;height:18px}
    #cb-messages{flex:1;overflow-y:auto;padding:16px 16px 8px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}
    #cb-messages::-webkit-scrollbar{width:5px}
    #cb-messages::-webkit-scrollbar-track{background:transparent}
    #cb-messages::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:99px}
    .cb-msg-row{display:flex;align-items:flex-end;gap:8px;max-width:100%}
    .cb-msg-row.cb-bot{flex-direction:row}
    .cb-msg-row.cb-user{flex-direction:row-reverse;gap:0}
    .cb-msg-avatar{width:28px;height:28px;border-radius:50%;background:#2563eb;color:#fff;font-size:.7rem;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0}
    .cb-bubble{padding:10px 14px;border-radius:16px;max-width:82%;font-size:.875rem;word-break:break-word}
    .cb-msg-row.cb-bot .cb-bubble{background:#f1f5f9;color:#1e293b;border-radius:4px 16px 16px 16px}
    .cb-msg-row.cb-user .cb-bubble{background:#2563eb;color:#fff;border-radius:16px 4px 16px 16px;white-space:pre-line}
    .cb-typing-bubble{display:flex;align-items:center;gap:5px;padding:12px 16px;min-width:56px}
    .cb-dot{width:7px;height:7px;border-radius:50%;background:#94a3b8;animation:typing-bounce 1.2s ease-in-out infinite}
    .cb-dot:nth-child(1){animation-delay:0ms}.cb-dot:nth-child(2){animation-delay:160ms}.cb-dot:nth-child(3){animation-delay:320ms}
    @keyframes typing-bounce{0%,60%,100%{transform:translateY(0);opacity:.45}30%{transform:translateY(-5px);opacity:1}}
    #cb-input-area{flex-shrink:0;padding:8px 12px 14px;border-top:1px solid #e2e8f0;background:#fff}
    .cb-options{display:flex;flex-direction:column;gap:7px}
    .cb-option-btn{width:100%;padding:9px 14px;border:1.5px solid #2563eb;border-radius:10px;background:transparent;color:#2563eb;font-size:.84rem;font-weight:600;text-align:left;cursor:pointer;transition:background .15s,color .15s,transform .1s;font-family:inherit}
    .cb-option-btn:hover{background:#2563eb;color:#fff;transform:translateX(2px)}
    .cb-option-btn:disabled{opacity:.45;cursor:not-allowed;pointer-events:none}
    .cb-form{display:flex;flex-direction:column;gap:10px;max-height:260px;overflow-y:auto;padding-right:4px}
    .cb-form-group{display:flex;flex-direction:column;gap:4px}
    .cb-form-label{font-size:.75rem;font-weight:600;color:#475569}
    .cb-form-input{width:100%;padding:8px 11px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:.84rem;color:#1e293b;background:#f8fafc;transition:border-color .15s,box-shadow .15s;outline:none;resize:vertical;font-family:inherit}
    .cb-form-input:focus{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.12);background:#fff}
    .cb-form-input.cb-input-error{border-color:#ef4444;box-shadow:0 0 0 3px rgba(239,68,68,.1)}
    .cb-form-input::placeholder{color:#94a3b8}
    .cb-form-submit{width:100%;padding:10px 16px;background:#2563eb;color:#fff;border:none;border-radius:10px;font-size:.875rem;font-weight:700;cursor:pointer;transition:background .15s,transform .1s;margin-top:4px;font-family:inherit}
    .cb-form-submit:hover{background:#1d4ed8;transform:translateY(-1px)}
    .cb-end-actions{display:flex;flex-direction:column;align-items:center}
    .cb-restart-btn{padding:9px 20px;border:1.5px solid #64748b;border-radius:10px;background:transparent;color:#64748b;font-size:.84rem;font-weight:600;cursor:pointer;transition:background .15s,color .15s;font-family:inherit}
    .cb-restart-btn:hover{background:#f1f5f9;color:#1e293b}
    @media(max-width:480px){#cb-widget{right:0;bottom:0;width:100%;height:100%;border-radius:0}#cb-bubble{bottom:18px;right:18px}}
  `;

  /* ------------------------------------------------------------------ */
  /*  Default Config (used when window.CHATBOT_CONFIG is not set)        */
  /* ------------------------------------------------------------------ */

  const DEFAULT_CONFIG = {
    botName : 'Aria',
    greeting: "Hi! I'm Aria, your LegalEase virtual assistant. I can help you get a quote, schedule a deposition, answer FAQs, or connect you with our team. How can I help you today?",
    nodes: {
      root: {
        type   : 'menu',
        message: 'What would you like to do?',
        options: [
          { label: 'Get a Quote',           next: 'quote_service_type' },
          { label: 'Schedule a Deposition', next: 'sched_date'         },
          { label: 'FAQs',                  next: 'faq_menu'           },
          { label: 'Talk to a Human',       next: 'human_collect'      },
        ],
      },
      quote_service_type: {
        type   : 'menu',
        message: 'What type of proceeding do you need covered?',
        options: [
          { label: 'Deposition',                   next: 'quote_location' },
          { label: 'Arbitration',                  next: 'quote_location' },
          { label: 'EUO (Examination Under Oath)', next: 'quote_location' },
          { label: 'Video Conference / Remote',    next: 'quote_location' },
        ],
      },
      quote_location: {
        type   : 'menu',
        message: 'Which region is this proceeding located in?',
        options: [
          { label: 'Northeast',          next: 'quote_contact' },
          { label: 'Southeast',          next: 'quote_contact' },
          { label: 'Midwest',            next: 'quote_contact' },
          { label: 'West',               next: 'quote_contact' },
          { label: 'Southwest',          next: 'quote_contact' },
          { label: 'Remote / Virtual',   next: 'quote_contact' },
        ],
      },
      quote_contact: {
        type   : 'form',
        message: "Almost there! Please share your contact details so we can send the quote.",
        fields : [
          { name: 'quote_name',  label: 'Full Name',     type: 'text',  placeholder: 'Jane Smith',       required: true  },
          { name: 'quote_email', label: 'Email Address', type: 'email', placeholder: 'jane@lawfirm.com', required: true  },
          { name: 'quote_firm',  label: 'Law Firm',      type: 'text',  placeholder: 'Smith & Associates',required: false },
        ],
        next: 'quote_end',
      },
      quote_end: {
        type   : 'end',
        message: "Thank you! We'll email your personalized quote <strong>within 1 business hour</strong>.",
      },
      sched_date: {
        type   : 'menu',
        message: 'When do you need the deposition covered?',
        options: [
          { label: 'Today or Tomorrow (Rush)',  next: 'sched_location' },
          { label: 'Within the Next Week',      next: 'sched_location' },
          { label: 'Within the Next Month',     next: 'sched_location' },
          { label: 'More Than a Month Out',     next: 'sched_location' },
        ],
      },
      sched_location: {
        type   : 'menu',
        message: 'In-person or remote?',
        options: [
          { label: 'In-Person',     next: 'sched_contact' },
          { label: 'Remote / Zoom', next: 'sched_contact' },
          { label: 'Hybrid',        next: 'sched_contact' },
        ],
      },
      sched_contact: {
        type   : 'form',
        message: "Please share your contact info so we can confirm availability.",
        fields : [
          { name: 'sched_name',  label: 'Your Name',     type: 'text',  placeholder: 'John Doe',      required: true },
          { name: 'sched_email', label: 'Email Address', type: 'email', placeholder: 'john@firm.com', required: true },
          { name: 'sched_phone', label: 'Phone Number',  type: 'tel',   placeholder: '(555) 123-4567',required: true },
        ],
        next: 'sched_end',
      },
      sched_end: {
        type   : 'end',
        message: "You're all set! A coordinator will reach out <strong>within 2 business hours</strong> to confirm your reporter.",
      },
      faq_menu: {
        type   : 'menu',
        message: 'What would you like to know?',
        options: [
          { label: 'What is court reporting?',        next: 'faq_what_is'    },
          { label: 'How much does it cost?',          next: 'faq_cost'       },
          { label: 'Do you offer video depositions?', next: 'faq_video'      },
          { label: 'What is your turnaround time?',   next: 'faq_turnaround' },
        ],
      },
      faq_what_is: {
        type   : 'message',
        message: '<strong>Court reporting</strong> is the creation of a verbatim written transcript of legal proceedings using stenography or voice writing technology. Our certified reporters produce legally admissible records for depositions, trials, and arbitrations.',
        options: [
          { label: 'Back to FAQ Menu',  next: 'faq_menu' },
          { label: 'Back to Main Menu', next: 'root'     },
        ],
      },
      faq_cost: {
        type   : 'message',
        message: 'Pricing varies by proceeding type and location. Typical ranges:<br><br>• <strong>Appearance fee:</strong> $75–$150<br>• <strong>Transcript (per page):</strong> $3.50–$5.50<br>• <strong>Expedited:</strong> additional surcharge<br>• <strong>Video recording:</strong> from $250',
        options: [
          { label: 'Get a Quote',       next: 'quote_service_type' },
          { label: 'Back to FAQ Menu',  next: 'faq_menu'           },
          { label: 'Back to Main Menu', next: 'root'               },
        ],
      },
      faq_video: {
        type   : 'message',
        message: 'Yes! We offer HD video recording, remote Zoom depositions, and synchronized transcript + video delivery. Available nationwide with 24-hour notice.',
        options: [
          { label: 'Schedule a Video Deposition', next: 'sched_date' },
          { label: 'Back to FAQ Menu',            next: 'faq_menu'   },
          { label: 'Back to Main Menu',           next: 'root'       },
        ],
      },
      faq_turnaround: {
        type   : 'message',
        message: '• <strong>Standard:</strong> 5–7 business days<br>• <strong>Expedited (3-day):</strong> available<br>• <strong>Daily / Same-day:</strong> available<br>• <strong>Rough ASCII:</strong> same day',
        options: [
          { label: 'Back to FAQ Menu',  next: 'faq_menu' },
          { label: 'Back to Main Menu', next: 'root'     },
        ],
      },
      human_collect: {
        type   : 'form',
        message: "Of course! Share your name and phone number and a team member will call you shortly.",
        fields : [
          { name: 'human_name',  label: 'Your Name',    type: 'text', placeholder: 'Alex Johnson',  required: true },
          { name: 'human_phone', label: 'Phone Number', type: 'tel',  placeholder: '(555) 987-6543',required: true },
        ],
        next: 'human_end',
      },
      human_end: {
        type   : 'end',
        message: "Got it! A LegalEase team member will call you <strong>within 30 minutes</strong> during business hours (Mon–Fri, 8 AM–7 PM ET).",
      },
    },
  };

  /* ------------------------------------------------------------------ */
  /*  Inject Styles                                                       */
  /* ------------------------------------------------------------------ */

  function injectStyles () {
    if (document.getElementById('cb-embed-styles')) return;
    const style = document.createElement('style');
    style.id        = 'cb-embed-styles';
    style.textContent = STYLES;
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------ */
  /*  Merge Config                                                        */
  /* ------------------------------------------------------------------ */

  function resolveConfig () {
    const user = window.CHATBOT_CONFIG || {};
    return {
      botName : user.botName  || DEFAULT_CONFIG.botName,
      greeting: user.greeting || DEFAULT_CONFIG.greeting,
      nodes   : user.nodes    || DEFAULT_CONFIG.nodes,
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Widget Core (self-contained, same logic as chatbot.js)             */
  /* ------------------------------------------------------------------ */

  function bootstrap () {
    injectStyles();

    const config   = resolveConfig();
    const BOT_NAME = config.botName;
    const GREETING = config.greeting;
    const NODES    = config.nodes;

    const state = {
      isOpen    : false,
      currentNode: 'root',
      sessionData: {},
      path      : [],
      typing    : false,
    };

    /* -- Build DOM -- */
    const bubble = document.createElement('button');
    bubble.id = 'cb-bubble';
    bubble.setAttribute('aria-label', 'Open chat');
    bubble.innerHTML = `
      <svg class="cb-icon-chat" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
      </svg>
      <svg class="cb-icon-close" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>`;

    const widget = document.createElement('div');
    widget.id = 'cb-widget';
    widget.setAttribute('aria-hidden', 'true');
    widget.setAttribute('role', 'dialog');
    widget.setAttribute('aria-label', `${BOT_NAME} chat`);

    widget.innerHTML = `
      <div id="cb-header">
        <div id="cb-header-info">
          <div id="cb-avatar">${BOT_NAME.charAt(0)}</div>
          <div>
            <div id="cb-bot-name">${BOT_NAME}</div>
            <div id="cb-status"><span id="cb-status-dot"></span>Online</div>
          </div>
        </div>
        <button id="cb-close-btn" aria-label="Close chat">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div id="cb-messages" role="log" aria-live="polite"></div>
      <div id="cb-input-area"></div>`;

    document.body.appendChild(bubble);
    document.body.appendChild(widget);

    const messagesPane = widget.querySelector('#cb-messages');
    const inputArea    = widget.querySelector('#cb-input-area');

    /* -- Helpers -- */
    function scrollToBottom () {
      requestAnimationFrame(() => { messagesPane.scrollTop = messagesPane.scrollHeight; });
    }
    function clearInputArea () { inputArea.innerHTML = ''; }
    function clearMessages   () { messagesPane.innerHTML = ''; }

    function randomDelay () { return Math.floor(Math.random() * 300) + 350; }

    function showTyping (delayMs, cb) {
      state.typing = true;
      const ind = document.createElement('div');
      ind.className = 'cb-msg-row cb-bot cb-typing-row';
      ind.id = 'cb-typing-indicator';
      ind.innerHTML = `<div class="cb-msg-avatar">${BOT_NAME.charAt(0)}</div>
        <div class="cb-bubble cb-typing-bubble">
          <span class="cb-dot"></span><span class="cb-dot"></span><span class="cb-dot"></span>
        </div>`;
      messagesPane.appendChild(ind);
      scrollToBottom();
      setTimeout(() => {
        const el = document.getElementById('cb-typing-indicator');
        if (el) el.remove();
        state.typing = false;
        cb();
      }, delayMs);
    }

    function renderMessage (text, sender) {
      const row = document.createElement('div');
      row.className = `cb-msg-row cb-${sender}`;
      if (sender === 'bot') {
        const av = document.createElement('div');
        av.className = 'cb-msg-avatar';
        av.textContent = BOT_NAME.charAt(0);
        row.appendChild(av);
      }
      const bbl = document.createElement('div');
      bbl.className = 'cb-bubble';
      if (sender === 'bot') { bbl.innerHTML   = text; }
      else                  { bbl.textContent = text; }
      row.appendChild(bbl);
      messagesPane.appendChild(row);
      scrollToBottom();
    }

    function renderOptions (options) {
      clearInputArea();
      const wrap = document.createElement('div');
      wrap.className = 'cb-options';
      options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className   = 'cb-option-btn';
        btn.textContent = opt.label;
        btn.addEventListener('click', () => {
          if (state.typing) return;
          handleUserChoice(opt.label, opt.next);
        });
        wrap.appendChild(btn);
      });
      inputArea.appendChild(wrap);
      scrollToBottom();
    }

    function renderForm (fields, nextNodeId) {
      clearInputArea();
      const form = document.createElement('form');
      form.className = 'cb-form';
      form.noValidate = true;

      fields.forEach(field => {
        const grp = document.createElement('div');
        grp.className = 'cb-form-group';
        const lbl = document.createElement('label');
        lbl.className = 'cb-form-label';
        lbl.textContent = field.label + (field.required ? ' *' : '');
        lbl.setAttribute('for', `cb-field-${field.name}`);

        let input;
        if (field.type === 'select' && field.options) {
          input = document.createElement('select');
          input.innerHTML = '<option value="">-- Select --</option>';
          field.options.forEach(o => {
            const op = document.createElement('option');
            op.value = op.textContent = o;
            input.appendChild(op);
          });
        } else if (field.type === 'textarea') {
          input = document.createElement('textarea');
          input.rows = 3;
        } else {
          input = document.createElement('input');
          input.type = field.type || 'text';
        }
        input.id = `cb-field-${field.name}`;
        input.name = field.name;
        input.placeholder = field.placeholder || '';
        input.className = 'cb-form-input';
        if (field.required) input.required = true;

        grp.appendChild(lbl);
        grp.appendChild(input);
        form.appendChild(grp);
      });

      const sub = document.createElement('button');
      sub.type = 'submit';
      sub.className = 'cb-form-submit';
      sub.textContent = 'Continue →';
      form.appendChild(sub);

      form.addEventListener('submit', e => {
        e.preventDefault();
        if (state.typing) return;
        let valid = true, firstInvalid = null;
        fields.forEach(f => {
          const el = form.querySelector(`[name="${f.name}"]`);
          if (f.required && !el.value.trim()) {
            valid = false; el.classList.add('cb-input-error');
            if (!firstInvalid) firstInvalid = el;
          } else if (el) { el.classList.remove('cb-input-error'); }
        });
        if (!valid) { if (firstInvalid) firstInvalid.focus(); return; }
        const collected = {};
        fields.forEach(f => {
          const el = form.querySelector(`[name="${f.name}"]`);
          collected[f.name] = el ? el.value.trim() : '';
        });
        Object.assign(state.sessionData, collected);
        renderMessage(fields.map(f => `${f.label}: ${collected[f.name] || '—'}`).join('\n'), 'user');
        clearInputArea();
        if (nextNodeId) processNode(nextNodeId);
      });

      inputArea.appendChild(form);
      scrollToBottom();
    }

    function renderEndButtons () {
      clearInputArea();
      const wrap = document.createElement('div');
      wrap.className = 'cb-end-actions';
      const btn = document.createElement('button');
      btn.className = 'cb-restart-btn';
      btn.textContent = '↩ Start Over';
      btn.addEventListener('click', () => { clearMessages(); startConversation(); });
      wrap.appendChild(btn);
      inputArea.appendChild(wrap);
      scrollToBottom();
    }

    function exportSessionData () {
      const payload = {
        timestamp  : new Date().toISOString(),
        botName    : BOT_NAME,
        path       : state.path,
        sessionData: state.sessionData,
      };
      console.group('[Chatbot] Session data — would POST to backend:');
      console.log(JSON.stringify(payload, null, 2));
      console.groupEnd();
    }

    function handleUserChoice (label, nextNode) {
      document.querySelectorAll('.cb-option-btn').forEach(b => (b.disabled = true));
      renderMessage(label, 'user');
      clearInputArea();
      if (nextNode) { processNode(nextNode); }
      else {
        renderMessage("That option isn't configured yet. Taking you back to the main menu.", 'bot');
        setTimeout(() => processNode('root'), 1800);
      }
    }

    function processNode (nodeId, isFirst) {
      const node = NODES[nodeId];
      if (!node) {
        renderMessage("Sorry, I couldn't find that section. Let's start over.", 'bot');
        setTimeout(startConversation, 1500);
        return;
      }
      state.currentNode = nodeId;
      state.path.push(nodeId);
      const delay = isFirst ? 400 : randomDelay();

      switch (node.type) {
        case 'menu':
          showTyping(delay, () => { renderMessage(node.message || node.text, 'bot'); renderOptions(node.options || []); });
          break;
        case 'message':
          showTyping(delay, () => {
            renderMessage(node.message || node.text, 'bot');
            if (node.next)       { processNode(node.next); }
            else if (node.options) { setTimeout(() => renderOptions(node.options), 300); }
          });
          break;
        case 'form':
          showTyping(delay, () => { renderMessage(node.message || node.text, 'bot'); renderForm(node.fields || [], node.next); });
          break;
        case 'end':
          showTyping(delay, () => { renderMessage(node.message || node.text, 'bot'); exportSessionData(); renderEndButtons(); });
          break;
        default:
          renderMessage(`(Unknown node type: ${node.type})`, 'bot');
      }
    }

    function startConversation () {
      state.currentNode  = 'root';
      state.path         = [];
      state.sessionData  = {};
      clearInputArea();
      showTyping(500, () => { renderMessage(GREETING, 'bot'); processNode('root'); });
    }

    function toggleWidget () {
      state.isOpen = !state.isOpen;
      if (state.isOpen) {
        widget.classList.add('cb-open');
        widget.setAttribute('aria-hidden', 'false');
        bubble.classList.add('cb-open');
        if (state.path.length === 0) startConversation();
      } else {
        widget.classList.remove('cb-open');
        widget.setAttribute('aria-hidden', 'true');
        bubble.classList.remove('cb-open');
      }
    }

    bubble.addEventListener('click', toggleWidget);
    widget.querySelector('#cb-close-btn').addEventListener('click', toggleWidget);

    // Expose public API
    window.ChatbotWidget = {
      toggle  : toggleWidget,
      open    : () => { if (!state.isOpen) toggleWidget(); },
      close   : () => { if (state.isOpen)  toggleWidget(); },
      getState: () => ({ ...state }),
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Auto-init                                                           */
  /* ------------------------------------------------------------------ */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

}());
