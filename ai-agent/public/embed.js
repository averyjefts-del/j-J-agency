/* J&J Agency AI Agent — Embeddable Chat Widget */
(function () {
  'use strict';

  const SCRIPT = document.currentScript;
  const CLIENT_SLUG = SCRIPT.getAttribute('data-client') || 'jj-agency';
  const WIDGET_URL = SCRIPT.getAttribute('data-url') || window.location.origin;
  const PRIMARY_COLOR = SCRIPT.getAttribute('data-color') || '#4F46E5';
  const WELCOME_MSG = SCRIPT.getAttribute('data-welcome') || 'Hello! How can I help you today?';

  // Generate a visitor ID
  let visitorId = localStorage.getItem('jj_visitor_id');
  if (!visitorId) {
    visitorId = 'v_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem('jj_visitor_id', visitorId);
  }

  // Inject widget styles
  const style = document.createElement('style');
  style.textContent = `
    #jj-chat-widget { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    #jj-chat-toggle {
      position: fixed; bottom: 20px; right: 20px; z-index: 999999;
      width: 60px; height: 60px; border-radius: 50%;
      background: ${PRIMARY_COLOR}; color: #fff; border: none;
      cursor: pointer; box-shadow: 0 4px 20px rgba(0,0,0,0.2);
      font-size: 28px; display: flex; align-items: center; justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    #jj-chat-toggle:hover { transform: scale(1.05); box-shadow: 0 6px 25px rgba(0,0,0,0.3); }
    #jj-chat-panel {
      position: fixed; bottom: 90px; right: 20px; z-index: 999998;
      width: 360px; height: 520px; background: #fff; border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.15); display: none;
      flex-direction: column; overflow: hidden;
      animation: jj-slide-up 0.3s ease;
    }
    @keyframes jj-slide-up {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    #jj-chat-header {
      background: ${PRIMARY_COLOR}; color: #fff; padding: 16px 20px;
      display: flex; align-items: center; gap: 12px;
    }
    #jj-chat-header h3 { margin: 0; font-size: 16px; font-weight: 600; flex: 1; }
    #jj-chat-close { background: none; border: none; color: #fff; font-size: 22px; cursor: pointer; opacity: 0.8; }
    #jj-chat-close:hover { opacity: 1; }
    #jj-chat-messages {
      flex: 1; overflow-y: auto; padding: 16px;
      background: #f8f9fa; display: flex; flex-direction: column; gap: 10px;
    }
    .jj-msg { max-width: 80%; padding: 10px 14px; border-radius: 14px; font-size: 14px; line-height: 1.5; word-wrap: break-word; }
    .jj-msg.user { align-self: flex-end; background: ${PRIMARY_COLOR}; color: #fff; border-bottom-right-radius: 4px; }
    .jj-msg.bot { align-self: flex-start; background: #fff; color: #333; border-bottom-left-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    .jj-msg.typing { align-self: flex-start; background: #e9ecef; color: #666; font-style: italic; }
    #jj-chat-input-area {
      display: flex; padding: 12px 16px; border-top: 1px solid #e9ecef; background: #fff;
    }
    #jj-chat-input {
      flex: 1; border: 1px solid #ddd; border-radius: 20px; padding: 10px 16px;
      font-size: 14px; outline: none; transition: border-color 0.2s;
    }
    #jj-chat-input:focus { border-color: ${PRIMARY_COLOR}; }
    #jj-chat-send {
      background: ${PRIMARY_COLOR}; color: #fff; border: none; border-radius: 50%;
      width: 40px; height: 40px; margin-left: 8px; cursor: pointer;
      display: flex; align-items: center; justify-content: center; font-size: 18px;
      transition: opacity 0.2s;
    }
    #jj-chat-send:hover { opacity: 0.9; }
    #jj-chat-send:disabled { opacity: 0.5; cursor: not-allowed; }
    .jj-avatar { width: 32px; height: 32px; border-radius: 50%; background: ${PRIMARY_COLOR}; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; flex-shrink: 0; }
    .jj-msg-row { display: flex; gap: 8px; align-items: flex-end; }
    .jj-msg-row.bot { flex-direction: row; }
    .jj-msg-row.user { flex-direction: row-reverse; }
    .jj-badge { position: absolute; top: -4px; right: -4px; width: 20px; height: 20px; background: #ef4444; color: #fff; border-radius: 50%; font-size: 11px; display: flex; align-items: center; justify-content: center; font-weight: 600; }
  `;
  document.head.appendChild(style);

  // Create widget HTML
  const widget = document.createElement('div');
  widget.id = 'jj-chat-widget';
  widget.innerHTML = `
    <button id="jj-chat-toggle">
      <span id="jj-toggle-icon">&#128172;</span>
    </button>
    <div id="jj-chat-panel">
      <div id="jj-chat-header">
        <div class="jj-avatar">J</div>
        <h3>J&J Assistant</h3>
        <button id="jj-chat-close">&times;</button>
      </div>
      <div id="jj-chat-messages"></div>
      <div id="jj-chat-input-area">
        <input type="text" id="jj-chat-input" placeholder="Type a message..." />
        <button id="jj-chat-send">&#10148;</button>
      </div>
    </div>
  `;
  document.body.appendChild(widget);

  // State
  let conversationId = null;
  const messagesEl = document.getElementById('jj-chat-messages');
  const inputEl = document.getElementById('jj-chat-input');
  const sendBtn = document.getElementById('jj-chat-send');
  const toggleBtn = document.getElementById('jj-chat-toggle');
  const panel = document.getElementById('jj-chat-panel');
  const closeBtn = document.getElementById('jj-chat-close');

  let isOpen = false;

  // Toggle panel
  toggleBtn.addEventListener('click', () => {
    isOpen = !isOpen;
    panel.style.display = isOpen ? 'flex' : 'none';
    if (isOpen && !conversationId) startConversation();
    if (isOpen) setTimeout(() => inputEl.focus(), 300);
  });

  closeBtn.addEventListener('click', () => {
    isOpen = false;
    panel.style.display = 'none';
  });

  async function startConversation() {
    try {
      const res = await fetch(WIDGET_URL + '/api/conversation/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSlug: CLIENT_SLUG, visitorId })
      });
      const data = await res.json();
      conversationId = data.conversationId;
      // Show welcome message
      if (data.messages.length === 0) {
        addMessage(data.config.welcomeMessage || WELCOME_MSG, 'bot');
      } else {
        data.messages.forEach(m => addMessage(m.content, m.role === 'user' ? 'user' : 'bot'));
      }
    } catch (err) {
      addMessage('Sorry, I\'m having trouble connecting. Please try again later.', 'bot');
    }
  }

  function addMessage(text, role) {
    const row = document.createElement('div');
    row.className = 'jj-msg-row ' + role;
    if (role === 'bot') {
      const avatar = document.createElement('div');
      avatar.className = 'jj-avatar';
      avatar.textContent = 'J';
      row.appendChild(avatar);
    }
    const msg = document.createElement('div');
    msg.className = 'jj-msg ' + role;
    msg.textContent = text;
    row.appendChild(msg);
    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTyping() {
    const el = document.createElement('div');
    el.className = 'jj-msg typing';
    el.id = 'jj-typing';
    el.textContent = 'J&J Assistant is typing...';
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideTyping() {
    const el = document.getElementById('jj-typing');
    if (el) el.remove();
  }

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text || !conversationId) return;
    inputEl.value = '';
    sendBtn.disabled = true;

    addMessage(text, 'user');
    showTyping();

    try {
      const res = await fetch(WIDGET_URL + '/api/conversation/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, message: text })
      });
      const data = await res.json();
      hideTyping();
      addMessage(data.reply, 'bot');
    } catch (err) {
      hideTyping();
      addMessage('Sorry, something went wrong. Please try again.', 'bot');
    } finally {
      sendBtn.disabled = false;
      inputEl.focus();
    }
  }

  sendBtn.addEventListener('click', sendMessage);
  inputEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  // Auto-open after 3 seconds on first visit
  if (!localStorage.getItem('jj_chat_opened')) {
    setTimeout(() => {
      isOpen = true;
      panel.style.display = 'flex';
      startConversation();
      localStorage.setItem('jj_chat_opened', 'true');
    }, 3000);
  }
})();
