/* ========================================
   NAMRATA AI — Frontend Application
   ======================================== */

const API_BASE = '/api/chat';

// --- State ---
let currentConversationId = null;
let isLoading = false;

// --- DOM Elements ---
const chatMessages = document.getElementById('chatMessages');
const welcomeState = document.getElementById('welcomeState');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const newChatBtn = document.getElementById('newChatBtn');
const conversationsList = document.getElementById('conversationsList');
const chatTitle = document.getElementById('chatTitle');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const sidebarClose = document.getElementById('sidebarClose');
const menuToggle = document.getElementById('menuToggle');

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', init);

async function init() {
  bindEvents();
  await loadConversations();
}

function bindEvents() {
  // Send message
  sendBtn.addEventListener('click', handleSend);
  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });

  // Auto-resize textarea
  messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + 'px';
    sendBtn.disabled = !messageInput.value.trim();
  });

  // New chat
  newChatBtn.addEventListener('click', startNewChat);

  // Sidebar toggle (mobile)
  menuToggle.addEventListener('click', () => toggleSidebar(true));
  sidebarClose.addEventListener('click', () => toggleSidebar(false));
  sidebarOverlay.addEventListener('click', () => toggleSidebar(false));

  // Welcome chips
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      messageInput.value = chip.dataset.prompt;
      sendBtn.disabled = false;
      handleSend();
    });
  });
}

// ========================================
// SIDEBAR
// ========================================

function toggleSidebar(open) {
  sidebar.classList.toggle('open', open);
  sidebarOverlay.classList.toggle('visible', open);
}

async function loadConversations() {
  try {
    const res = await fetch(`${API_BASE}/conversations`);
    if (!res.ok) throw new Error('Failed to load conversations');
    const conversations = await res.json();
    renderConversationsList(conversations);
  } catch (err) {
    console.error('Load conversations:', err);
  }
}

function renderConversationsList(conversations) {
  conversationsList.innerHTML = '';
  if (!conversations.length) {
    conversationsList.innerHTML = `
      <div style="padding: 20px 12px; text-align: center; color: var(--text-muted); font-size: 0.82rem;">
        No conversations yet
      </div>`;
    return;
  }

  conversations.forEach(conv => {
    const item = document.createElement('div');
    item.className = `conversation-item${conv.conversationId === currentConversationId ? ' active' : ''}`;
    item.innerHTML = `
      <span class="conversation-item-title">${escapeHtml(conv.title)}</span>
      <button class="conversation-item-delete" aria-label="Delete conversation" title="Delete">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
        </svg>
      </button>`;

    // Click to load conversation
    item.addEventListener('click', (e) => {
      if (e.target.closest('.conversation-item-delete')) return;
      loadConversation(conv.conversationId);
      toggleSidebar(false);
    });

    // Delete button
    item.querySelector('.conversation-item-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteConversation(conv.conversationId);
    });

    conversationsList.appendChild(item);
  });
}

async function loadConversation(id) {
  try {
    const res = await fetch(`${API_BASE}/conversations/${id}`);
    if (!res.ok) throw new Error('Failed to load conversation');
    const conversation = await res.json();

    currentConversationId = conversation.conversationId;
    chatTitle.textContent = conversation.title || 'Namrata AI';

    // Clear and render messages
    clearMessages();
    welcomeState.style.display = 'none';

    conversation.messages.forEach(msg => {
      appendMessage(msg.role, msg.content, msg.timestamp);
    });

    scrollToBottom();
    highlightActiveConversation();
  } catch (err) {
    console.error('Load conversation:', err);
    showError('Failed to load conversation.');
  }
}

async function deleteConversation(id) {
  try {
    const res = await fetch(`${API_BASE}/conversations/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete');

    if (currentConversationId === id) {
      startNewChat();
    }
    await loadConversations();
  } catch (err) {
    console.error('Delete conversation:', err);
  }
}

function highlightActiveConversation() {
  document.querySelectorAll('.conversation-item').forEach(item => {
    item.classList.remove('active');
  });
  // Re-render would handle this, but quick highlight:
  const items = document.querySelectorAll('.conversation-item');
  items.forEach(item => {
    const title = item.querySelector('.conversation-item-title');
    if (title && item.dataset?.id === currentConversationId) {
      item.classList.add('active');
    }
  });
}

// ========================================
// CHAT MESSAGING
// ========================================

function startNewChat() {
  currentConversationId = null;
  chatTitle.textContent = 'Namrata AI';
  clearMessages();
  welcomeState.style.display = '';
  messageInput.focus();
  loadConversations();
}

async function handleSend() {
  const text = messageInput.value.trim();
  if (!text || isLoading) return;

  isLoading = true;
  sendBtn.disabled = true;

  // Hide welcome, show user message
  welcomeState.style.display = 'none';
  appendMessage('user', text);
  messageInput.value = '';
  messageInput.style.height = 'auto';

  // Show typing indicator
  showTyping(true);
  scrollToBottom();

  try {
    const res = await fetch(`${API_BASE}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversationId: currentConversationId,
        message: text
      })
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Something went wrong.');
    }

    const data = await res.json();
    currentConversationId = data.conversationId;
    chatTitle.textContent = data.title || 'Namrata AI';

    showTyping(false);
    appendMessage('assistant', data.reply);
    scrollToBottom();

    // Refresh sidebar
    await loadConversations();
  } catch (err) {
    showTyping(false);
    showError(err.message || 'Failed to get a response. Please try again.');
  } finally {
    isLoading = false;
    sendBtn.disabled = !messageInput.value.trim();
  }
}

// ========================================
// DOM RENDERING
// ========================================

function appendMessage(role, content, timestamp) {
  const row = document.createElement('div');
  row.className = `message-row ${role}`;

  const avatarText = role === 'assistant' ? 'N' : 'Y';

  const time = timestamp
    ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  row.innerHTML = `
    <div class="message-avatar">${avatarText}</div>
    <div>
      <div class="message-bubble">${formatMessage(content)}</div>
      <div class="message-time">${time}</div>
    </div>`;

  // Insert before typing indicator if it exists, else append
  const typingEl = chatMessages.querySelector('.typing-indicator');
  if (typingEl) {
    chatMessages.insertBefore(row, typingEl);
  } else {
    chatMessages.appendChild(row);
  }
}

function clearMessages() {
  // Remove everything except welcome state and typing indicator
  const keep = [welcomeState];
  Array.from(chatMessages.children).forEach(child => {
    if (!keep.includes(child) && !child.classList.contains('typing-indicator')) {
      child.remove();
    }
  });
}

function showTyping(show) {
  let indicator = chatMessages.querySelector('.typing-indicator');

  if (show && !indicator) {
    indicator = document.createElement('div');
    indicator.className = 'typing-indicator visible';
    indicator.innerHTML = `
      <div class="message-avatar" style="background: var(--accent-glow); color: var(--accent-primary);">N</div>
      <div class="typing-dots">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>`;
    chatMessages.appendChild(indicator);
  } else if (!show && indicator) {
    indicator.remove();
  }
}

function showError(message) {
  const errorEl = document.createElement('div');
  errorEl.className = 'error-message';
  errorEl.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
    </svg>
    ${escapeHtml(message)}`;
  chatMessages.appendChild(errorEl);
  scrollToBottom();

  // Auto-remove after 8s
  setTimeout(() => errorEl.remove(), 8000);
}

function scrollToBottom() {
  requestAnimationFrame(() => {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });
}

// ========================================
// TEXT FORMATTING
// ========================================

function formatMessage(text) {
  // Escape HTML first
  let html = escapeHtml(text);

  // Code blocks: ```...```
  html = html.replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre><code>$2</code></pre>');

  // Inline code: `...`
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Bold: **...**
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Italic: *...*
  html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');

  // Line breaks
  html = html.replace(/\n/g, '<br>');

  return html;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
