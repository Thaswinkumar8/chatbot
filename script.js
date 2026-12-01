/* ═══════════════════════════════════════════
   AGRO AI – Smart Agriculture Assistant
   Frontend Logic, Voice Input & Sample KB
   ═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  /* ───── ELEMENT REFERENCES ───── */
  const pageLoader       = document.getElementById('pageLoader');
  const navbar           = document.getElementById('navbar');
  const navToggle        = document.getElementById('navToggle');
  const navLinks         = document.getElementById('navLinks');
  const backToTop        = document.getElementById('backToTop');

  // Input toggle section
  const inputToggle      = document.getElementById('inputToggle');
  const textTabBtn       = document.getElementById('textTabBtn');
  const voiceTabBtn      = document.getElementById('voiceTabBtn');
  const textMode         = document.getElementById('textMode');
  const voiceMode        = document.getElementById('voiceMode');
  const heroTextInput    = document.getElementById('heroTextInput');
  const heroSendBtn      = document.getElementById('heroSendBtn');
  const voiceBtn         = document.getElementById('voiceBtn');
  const voiceStatus      = document.getElementById('voiceStatus');
  const voiceResultInput = document.getElementById('voiceResultInput');
  const voiceSendBtn     = document.getElementById('voiceSendBtn');

  // Chatbot section
  const chatSidebar      = document.getElementById('chatSidebar');
  const sidebarBackdrop  = document.getElementById('sidebarBackdrop');
  const sidebarToggle    = document.getElementById('sidebarToggle');
  const sidebarClose     = document.getElementById('sidebarClose');
  const recentChatsEl    = document.getElementById('recentChats');
  const newChatBtn       = document.getElementById('newChatBtn');
  const clearChatBtn     = document.getElementById('clearChatBtn');
  const chatClearBtn     = document.getElementById('chatClearBtn');
  const chatMessages     = document.getElementById('chatMessages');
  const chatWelcome      = document.getElementById('chatWelcome');
  const chatInput        = document.getElementById('chatInput');
  const chatSendBtn      = document.getElementById('chatSendBtn');
  const chatMicBtn       = document.getElementById('chatMicBtn');
  const chatAttachBtn    = document.getElementById('chatAttachBtn');

  // Settings modal
  const settingsBtn      = document.getElementById('settingsBtn');
  const chatSettingsBtn  = document.getElementById('chatSettingsBtn');
  const settingsModal    = document.getElementById('settingsModal');
  const settingsClose    = document.getElementById('settingsClose');
  const voiceLangSelect  = document.getElementById('voiceLangSelect');
  const autoSendVoiceEl  = document.getElementById('autoSendVoiceToggle');
  const apiEndpointInput = document.getElementById('apiEndpointInput');
  const saveSettingsBtn  = document.getElementById('saveSettingsBtn');
  const resetSettingsBtn = document.getElementById('resetSettingsBtn');

  /* ═══════════ LOADER ═══════════ */
  window.addEventListener('load', () => {
    setTimeout(() => pageLoader?.classList.add('loaded'), 260);
  });
  setTimeout(() => pageLoader?.classList.add('loaded'), 1200);

  /* ═══════════ SETTINGS & STATE ═══════════ */
  const SETTINGS_KEY = 'agro_ai_settings_v1';
  const defaultSettings = {
    voiceLang: 'en-US',
    autoSendVoice: false,
    apiEndpoint: ''
  };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      return { ...defaultSettings, ...saved };
    } catch {
      return { ...defaultSettings };
    }
  }

  let settings = loadSettings();
  voiceLangSelect.value = settings.voiceLang;
  autoSendVoiceEl.checked = Boolean(settings.autoSendVoice);
  apiEndpointInput.value = settings.apiEndpoint || '';

  /* ═══════════ UTILITIES ═══════════ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('visible'), 2800);
  }

  function getCurrentTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  /* ═══════════ NAVBAR & SMOOTH SCROLL ═══════════ */
  let lastScroll = 0;
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 40);
    navbar.classList.toggle('hidden', y > lastScroll && y > 320);
    lastScroll = y;

    backToTop.classList.toggle('visible', y > 550);

    const scrollPos = y + 120;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      const link = navLinks.querySelector(`a[href="#${id}"]`);
      if (link) {
        link.classList.toggle('active', scrollPos >= top && scrollPos < top + height);
      }
    });
  }, { passive: true });

  function closeMobileNav() {
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('open');
  }

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMobileNav);
  });

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = 76;
        const y = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ═══════════ INPUT TOGGLE (TEXT / VOICE) ═══════════ */
  let currentInputMode = 'text';

  function setInputMode(mode) {
    currentInputMode = mode;
    const isVoice = mode === 'voice';

    inputToggle.classList.toggle('active', isVoice);
    inputToggle.setAttribute('aria-checked', String(isVoice));

    textTabBtn.classList.toggle('active', !isVoice);
    textTabBtn.setAttribute('aria-selected', String(!isVoice));
    voiceTabBtn.classList.toggle('active', isVoice);
    voiceTabBtn.setAttribute('aria-selected', String(isVoice));

    textMode.classList.toggle('active', !isVoice);
    voiceMode.classList.toggle('active', isVoice);
  }

  inputToggle.addEventListener('click', () => {
    setInputMode(currentInputMode === 'text' ? 'voice' : 'text');
  });
  textTabBtn.addEventListener('click', () => setInputMode('text'));
  voiceTabBtn.addEventListener('click', () => setInputMode('voice'));

  function sendHeroQuestion(inputEl) {
    const text = inputEl.value.trim();
    if (!text) return;
    navigateToChatAndSend(text);
    inputEl.value = '';
  }

  heroSendBtn.addEventListener('click', () => sendHeroQuestion(heroTextInput));
  heroTextInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendHeroQuestion(heroTextInput);
  });

  voiceSendBtn.addEventListener('click', () => sendHeroQuestion(voiceResultInput));
  voiceResultInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendHeroQuestion(voiceResultInput);
  });

  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      navigateToChatAndSend(chip.dataset.query);
    });
  });

  /* ═══════════ WEB SPEECH API (VOICE INPUT) ═══════════ */
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;
  let activeMicBtn = null;

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
  }

  function stopListeningUI() {
    isListening = false;
    if (activeMicBtn) activeMicBtn.classList.remove('listening');
    activeMicBtn = null;
    voiceStatus.textContent = 'Tap to speak';
  }

  function startVoiceRecognition({ targetInput, statusEl, buttonEl, onFinalSend }) {
    if (!recognition) {
      const msg = 'Speech recognition is not supported in this browser. Try Chrome or Edge, or use Text Input.';
      if (statusEl) statusEl.textContent = msg;
      showToast(msg);
      return;
    }

    if (isListening) {
      recognition.stop();
      return;
    }

    recognition.lang = settings.voiceLang || 'en-US';
    activeMicBtn = buttonEl;

    recognition.onstart = () => {
      isListening = true;
      buttonEl.classList.add('listening');
      if (statusEl) statusEl.textContent = 'Listening… speak now';
    };

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      const cleaned = transcript.trim();
      targetInput.value = cleaned;

      // Sync hero text input so recognized speech is always visible in the input field
      if (targetInput === voiceResultInput) {
        heroTextInput.value = cleaned;
      }

      const lastResult = event.results[event.results.length - 1];
      if (lastResult && lastResult.isFinal && cleaned) {
        if (statusEl) statusEl.textContent = 'Speech captured in input field';
        if (settings.autoSendVoice && typeof onFinalSend === 'function') {
          setTimeout(() => onFinalSend(cleaned), 450);
        } else {
          targetInput.focus();
        }
      }
    };

    recognition.onend = () => {
      const hadText = Boolean(targetInput.value.trim());
      stopListeningUI();
      if (statusEl && hadText) {
        statusEl.textContent = 'Tap microphone again or press Send';
      }
    };

    recognition.onerror = (event) => {
      stopListeningUI();
      const errMsg = event.error === 'not-allowed'
        ? 'Microphone permission denied. Please allow mic access.'
        : 'Could not recognize speech. Please try again.';
      if (statusEl) statusEl.textContent = errMsg;
      showToast(errMsg);
    };

    try {
      recognition.start();
    } catch {
      stopListeningUI();
    }
  }

  voiceBtn.addEventListener('click', () => {
    startVoiceRecognition({
      targetInput: voiceResultInput,
      statusEl: voiceStatus,
      buttonEl: voiceBtn,
      onFinalSend: (text) => {
        navigateToChatAndSend(text);
        voiceResultInput.value = '';
        heroTextInput.value = '';
      }
    });
  });

  chatMicBtn.addEventListener('click', () => {
    startVoiceRecognition({
      targetInput: chatInput,
      statusEl: null,
      buttonEl: chatMicBtn,
      onFinalSend: () => sendChatMessage()
    });
  });

  /* ═══════════ SAMPLE KNOWLEDGE BASE & API-READY SERVICE ═══════════ */
  const SAMPLE_KB = [
    {
      keywords: ['black soil', 'regur', 'suitable for black soil', 'black earth'],
      answer: 'Black soil is suitable for crops such as <strong>cotton, soybean, sorghum, and pulses</strong>. The best crop depends on local rainfall and growing conditions.<br><br><em>Tip:</em> Black (Regur) soil retains moisture well, making it ideal for rain-fed Kharif and deep-rooted crops.'
    },
    {
      keywords: ['organic farming', 'what is organic', 'organic agriculture'],
      answer: 'Organic farming uses natural inputs such as <strong>compost, green manure, and biological pest management</strong> to support sustainable agriculture.<br><br>It avoids synthetic pesticides and fertilizers to protect long-term soil biodiversity and ecosystem health.'
    },
    {
      keywords: ['soil fertility', 'improve soil', 'fertile soil', 'soil analysis', 'soil health'],
      answer: 'Soil fertility can be improved through <strong>soil testing, balanced nutrient management, compost, crop rotation, and suitable cover crops</strong>.<br><br>Testing soil pH and NPK levels before each season helps avoid nutrient imbalances.'
    },
    {
      keywords: ['how often', 'irrigat', 'water crop', 'watering', 'smart irrigation'],
      answer: 'Irrigation depends on <strong>crop type, soil moisture, weather, and growth stage</strong>. Monitor soil moisture to avoid overwatering.<br><br>• <strong>Drip irrigation</strong> delivers water directly to roots and cuts evaporation.<br>• Irrigate early morning or late evening for higher water efficiency.'
    },
    {
      keywords: ['plant disease', 'control plant disease', 'crop disease', 'disease detection', 'disease prevent'],
      answer: 'Identify the disease correctly, monitor affected plants, maintain field hygiene, and use suitable <strong>integrated disease management</strong> methods.<br><br>• Remove infected plant debris promptly.<br>• Use disease-resistant seed varieties and crop rotation to break pathogen cycles.'
    },
    {
      keywords: ['fertilizer', 'fertilizers', 'npk', 'organic and inorganic', 'nutrient'],
      answer: 'Fertilizers supply essential plant nutrients—primarily <strong>Nitrogen (N), Phosphorus (P), and Potassium (K)</strong>:<br>• <strong>Organic options</strong> (compost, vermicompost, farmyard manure) improve soil structure and microbial life.<br>• <strong>Inorganic fertilizers</strong> provide fast, measured nutrient correction based on soil test recommendations.'
    },
    {
      keywords: ['crop recommend', 'suitable crop', 'which crop', 'best crop', 'crops for my region'],
      answer: 'Choosing the right crop depends on four key factors:<br>• <strong>Soil type</strong> (alluvial, black, red, loamy, or sandy)<br>• <strong>Climate &amp; rainfall</strong><br>• <strong>Growing season</strong> (Kharif, Rabi, or Zaid)<br>• <strong>Irrigation availability</strong><br><br>Try asking: <em>"Which crop is suitable for black soil?"</em>'
    },
    {
      keywords: ['pest', 'ipm', 'insect', 'bug'],
      answer: 'Integrated Pest Management (IPM) combines eco-friendly controls:<br>• <strong>Cultural:</strong> crop rotation and resistant varieties<br>• <strong>Biological:</strong> beneficial insects such as ladybugs and Trichogramma<br>• <strong>Mechanical:</strong> pheromone and sticky traps<br>• <strong>Targeted treatments:</strong> used only when pest thresholds are exceeded'
    },
    {
      keywords: ['drip', 'sprinkler', 'micro irrigation'],
      answer: '<strong>Drip and micro-irrigation</strong> supply water slowly to the root zone, saving significant water compared to flood irrigation while reducing weed growth and enabling targeted fertigation.'
    },
    {
      keywords: ['rice', 'paddy'],
      answer: 'Rice thrives in warm, humid climates with clayey or loamy soils that hold moisture well. Maintain balanced NPK nutrition, manage standing water carefully during early growth, and scout regularly for blast disease and stem borers.'
    },
    {
      keywords: ['wheat'],
      answer: 'Wheat is a cool-season (Rabi) crop suited to well-drained loamy soils. Key critical irrigation stages include crown root initiation, tillering, flowering, and grain filling.'
    },
    {
      keywords: ['cotton'],
      answer: 'Cotton grows best in deep black soil with warm temperatures and moderate rainfall. Monitor regularly for bollworms, whiteflies, and jassids using IPM practices.'
    },
    {
      keywords: ['compost', 'vermicompost', 'green manure'],
      answer: 'Composting turns crop residue and organic matter into nutrient-rich humus. Mix green (nitrogen-rich) and brown (carbon-rich) materials, keep the pile aerated and moist, and apply mature compost before sowing.'
    },
    {
      keywords: ['weather', 'forecast', 'rain', 'temperature'],
      answer: 'AGRO AI is currently running in offline Sample Knowledge Base mode and does not display live weather forecasts. Please check your regional meteorological service for real-time rainfall and frost alerts before spraying or sowing.'
    },
    {
      keywords: ['hello', 'hi', 'hey', 'good morning', 'good evening'],
      answer: 'Hello, Farmer! 🌱 Welcome to <strong>AGRO AI</strong>. Ask me sample questions about black soil crops, organic farming, soil fertility, fertilizers, irrigation schedules, or plant disease control.'
    },
    {
      keywords: ['thank', 'thanks'],
      answer: 'You are very welcome! Happy farming, and feel free to ask another agricultural question anytime.'
    }
  ];

  const FALLBACK_RESPONSES = [
    "I don't have a specific sample answer for that question yet. Try asking about <strong>crops for black soil</strong>, <strong>organic farming</strong>, <strong>soil fertility</strong>, <strong>fertilizers</strong>, <strong>irrigation</strong>, or <strong>plant disease control</strong>.",
    "That topic isn't covered in this demo knowledge base yet. For specific local crop or pest advice, please consult your nearest agricultural extension office."
  ];

  function matchSampleKB(query) {
    const normalized = query.toLowerCase();
    let bestEntry = null;
    let bestScore = 0;

    for (const entry of SAMPLE_KB) {
      let score = 0;
      for (const kw of entry.keywords) {
        if (normalized.includes(kw)) {
          score += kw.length;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    if (bestEntry) return bestEntry.answer;
    return FALLBACK_RESPONSES[Math.floor(Math.random() * FALLBACK_RESPONSES.length)];
  }

  /**
   * Modular service adapter ready for future AI API / backend integration.
   * Defaults to local Sample Knowledge Base responses unless an endpoint is configured.
   */
  const AgroAIService = {
    async getResponse(userMessage, history) {
      const endpoint = (settings.apiEndpoint || '').trim();
      if (endpoint) {
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: userMessage, history })
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.reply) {
              return { html: escapeHtml(data.reply).replace(/\n/g, '<br>'), source: 'API Backend' };
            }
          }
        } catch (err) {
          console.warn('Configured API endpoint unreachable, falling back to Sample KB:', err);
        }
      }

      // Natural simulated typing delay for Sample Knowledge Base mode
      await new Promise(resolve => setTimeout(resolve, 600));
      return {
        html: matchSampleKB(userMessage),
        source: 'Sample KB'
      };
    }
  };

  /* ═══════════ CHATBOT CONVERSATION STATE ═══════════ */
  let conversations = [
    { id: 'chat-1', title: 'New Consultation', messages: [] }
  ];
  let activeChatId = 'chat-1';
  let isGenerating = false;

  function getActiveChat() {
    return conversations.find(c => c.id === activeChatId) || conversations[0];
  }

  function renderRecentSidebar() {
    recentChatsEl.innerHTML = '';
    conversations.forEach(conv => {
      const li = document.createElement('li');
      li.className = `sidebar-item${conv.id === activeChatId ? ' active' : ''}`;
      li.dataset.chatId = conv.id;
      li.innerHTML = `<i class="fa-solid fa-message"></i><span>${escapeHtml(conv.title)}</span>`;
      li.addEventListener('click', () => {
        activeChatId = conv.id;
        renderActiveChat();
        renderRecentSidebar();
        closeSidebar();
      });
      recentChatsEl.appendChild(li);
    });
  }

  function createMessageNode({ sender, html, time, source }) {
    const wrapper = document.createElement('div');
    wrapper.className = `chat-message chat-message--${sender}`;

    if (sender === 'bot') {
      const avatar = document.createElement('div');
      avatar.className = 'message-avatar';
      avatar.innerHTML = '<i class="fa-solid fa-seedling"></i>';
      wrapper.appendChild(avatar);
    }

    const content = document.createElement('div');
    content.className = 'message-content';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.innerHTML = html;
    content.appendChild(bubble);

    const meta = document.createElement('div');
    meta.className = 'message-meta';
    if (sender === 'bot' && source) {
      const tag = document.createElement('span');
      tag.className = 'message-source-tag';
      tag.textContent = source;
      meta.appendChild(tag);
    }
    const timeEl = document.createElement('span');
    timeEl.className = 'message-time';
    timeEl.textContent = time;
    meta.appendChild(timeEl);

    content.appendChild(meta);
    wrapper.appendChild(content);
    return wrapper;
  }

  function renderActiveChat() {
    const chat = getActiveChat();
    chatMessages.innerHTML = '';

    if (!chat.messages.length) {
      chatWelcome.style.display = '';
      chatMessages.appendChild(chatWelcome);
      return;
    }

    chatWelcome.style.display = 'none';
    chat.messages.forEach(msg => {
      const node = createMessageNode(msg);
      node.classList.add('visible');
      chatMessages.appendChild(node);
    });
    scrollToBottom();
  }

  function appendMessage(sender, html, source = null) {
    const chat = getActiveChat();
    const msgObj = { sender, html, time: getCurrentTime(), source };
    chat.messages.push(msgObj);

    if (sender === 'user' && chat.title === 'New Consultation') {
      const plain = html.replace(/<[^>]*>/g, '');
      chat.title = plain.length > 26 ? `${plain.slice(0, 26)}…` : plain;
      renderRecentSidebar();
    }

    chatWelcome.style.display = 'none';
    const node = createMessageNode(msgObj);
    chatMessages.appendChild(node);
    requestAnimationFrame(() => node.classList.add('visible'));
    scrollToBottom();
  }

  function showTyping() {
    removeTyping();
    const typing = document.createElement('div');
    typing.className = 'chat-message chat-message--bot visible';
    typing.id = 'typingIndicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = '<i class="fa-solid fa-seedling"></i>';
    typing.appendChild(avatar);

    const dots = document.createElement('div');
    dots.className = 'typing-indicator';
    dots.setAttribute('aria-label', 'AGRO AI is typing');
    dots.innerHTML = '<span></span><span></span><span></span>';
    typing.appendChild(dots);

    chatMessages.appendChild(typing);
    scrollToBottom();
  }

  function removeTyping() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
  }

  function scrollToBottom() {
    chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
  }

  async function sendChatMessage() {
    if (isGenerating) return;
    const text = chatInput.value.trim();
    if (!text) return;

    isGenerating = true;
    chatInput.value = '';
    appendMessage('user', escapeHtml(text));
    showTyping();

    try {
      const chat = getActiveChat();
      const { html, source } = await AgroAIService.getResponse(text, chat.messages);
      removeTyping();
      appendMessage('bot', html, source);
    } finally {
      removeTyping();
      isGenerating = false;
    }
  }

  function clearCurrentChat() {
    const chat = getActiveChat();
    chat.messages = [];
    chat.title = 'New Consultation';
    renderActiveChat();
    renderRecentSidebar();
  }

  function startNewChat() {
    const id = `chat-${Date.now()}`;
    conversations.unshift({ id, title: 'New Consultation', messages: [] });
    if (conversations.length > 8) conversations.pop();
    activeChatId = id;
    renderActiveChat();
    renderRecentSidebar();
    closeSidebar();
    chatInput.focus();
  }

  /* ═══════════ CHATBOT CONTROLS & SIDEBAR ═══════════ */
  function openSidebar() {
    chatSidebar.classList.add('open');
    sidebarBackdrop.classList.add('open');
  }
  function closeSidebar() {
    chatSidebar.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
  }

  sidebarToggle.addEventListener('click', openSidebar);
  sidebarClose.addEventListener('click', closeSidebar);
  sidebarBackdrop.addEventListener('click', closeSidebar);

  chatSendBtn.addEventListener('click', sendChatMessage);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  });

  newChatBtn.addEventListener('click', startNewChat);
  chatClearBtn.addEventListener('click', clearCurrentChat);
  clearChatBtn.addEventListener('click', () => {
    clearCurrentChat();
    closeSidebar();
  });

  // Sidebar quick topics
  document.querySelectorAll('.sidebar-item[data-query]').forEach(item => {
    item.addEventListener('click', () => {
      chatInput.value = item.dataset.query;
      sendChatMessage();
      closeSidebar();
    });
  });

  // Welcome suggestion cards
  document.querySelectorAll('.welcome-card[data-query]').forEach(card => {
    card.addEventListener('click', () => {
      chatInput.value = card.dataset.query;
      sendChatMessage();
    });
  });

  // Feature cards & footer feature links
  document.querySelectorAll('.feature-link[data-query]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigateToChatAndSend(link.dataset.query);
    });
  });

  chatAttachBtn?.addEventListener('click', () => {
    showToast('Attachment preview only — connect a backend API in Settings for image/soil file analysis.');
  });

  function navigateToChatAndSend(text) {
    const target = document.getElementById('chatbot');
    if (target) {
      const y = target.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
    setTimeout(() => {
      chatInput.value = text;
      sendChatMessage();
    }, 450);
  }

  /* ═══════════ SETTINGS MODAL ═══════════ */
  function openSettings() {
    voiceLangSelect.value = settings.voiceLang;
    autoSendVoiceEl.checked = Boolean(settings.autoSendVoice);
    apiEndpointInput.value = settings.apiEndpoint || '';
    settingsModal.hidden = false;
    closeSidebar();
  }

  function closeSettings() {
    settingsModal.hidden = true;
  }

  settingsBtn?.addEventListener('click', openSettings);
  chatSettingsBtn?.addEventListener('click', openSettings);
  settingsClose?.addEventListener('click', closeSettings);
  settingsModal?.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeSettings();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !settingsModal.hidden) {
      closeSettings();
    }
  });

  saveSettingsBtn?.addEventListener('click', () => {
    settings = {
      voiceLang: voiceLangSelect.value,
      autoSendVoice: autoSendVoiceEl.checked,
      apiEndpoint: apiEndpointInput.value.trim()
    };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
    closeSettings();
    showToast('Assistant preferences saved.');
  });

  resetSettingsBtn?.addEventListener('click', () => {
    settings = { ...defaultSettings };
    voiceLangSelect.value = settings.voiceLang;
    autoSendVoiceEl.checked = settings.autoSendVoice;
    apiEndpointInput.value = settings.apiEndpoint;
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch {
      // Ignore
    }
    showToast('Settings reset to Sample KB defaults.');
  });

  /* ═══════════ SCROLL REVEAL ═══════════ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('revealed'));
  }

  // Initialize chat sidebar
  renderRecentSidebar();
});
