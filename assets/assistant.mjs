import { knowledge, savedAnswer, fixedAnswer } from './knowledge.mjs?v=chat-20261222';

// The chat service in chat-worker/. Empty means it isn't deployed yet, so visitors get saved answers.
const CHAT_URL = 'https://portfolio-chat.freddie999.workers.dev';
const endpoint = location.hostname === 'localhost' ? '/ask' : CHAT_URL;
const site = new URL('../', import.meta.url);
const dialog = document.querySelector('#assistant');
if (dialog) {
  const input = document.querySelector('#chat-input');
  const form = document.querySelector('#chat-form');
  const log = document.querySelector('#chat-messages');
  const status = document.querySelector('#assistant-status');
  const suggestions = document.querySelector('#chat-suggestions');
  const mic = document.querySelector('#voice-input');
  const readReplies = document.querySelector('#read-replies');
  const stopVoice = document.querySelector('#stop-voice');
  const send = document.querySelector('.send-button');
  const canSpeak = 'speechSynthesis' in window;
  const greeting = log.firstElementChild.cloneNode(true);
  const idleText = status.textContent;
  let history = [], pending = null, returnFocus = null;

  const setStatus = text => { status.textContent = text; };
  const scrollLog = () => { log.scrollTop = log.scrollHeight; };

  function message(role, text, label) {
    const item = document.createElement('div');
    item.className = `message ${role}-message`;
    const name = document.createElement('span');
    name.className = 'message-label mono';
    name.textContent = label;
    const body = document.createElement('p');
    body.textContent = text;
    item.append(name, body);
    log.append(item);
    scrollLog();
    return item;
  }
  function typing() {
    const item = message('assistant', '', 'PORTFOLIO GUIDE');
    const dots = document.createElement('span');
    dots.className = 'typing';
    dots.setAttribute('aria-label', 'Writing an answer');
    dots.append(...[1, 2, 3].map(() => document.createElement('i')));
    item.querySelector('p').replaceWith(dots);
    scrollLog();
    return item;
  }
  function showAnswer(text, ids, label) {
    const item = message('assistant', text, label);
    const links = document.createElement('div');
    links.className = 'message-sources';
    const pages = new Map(ids.map(id => knowledge.find(d => d.id === id)).filter(Boolean).map(d => [d.page, d.title]));
    for (const [page, title] of pages) {
      const a = document.createElement('a');
      a.href = new URL(page, site);
      a.textContent = `${title} →`;
      links.append(a);
    }
    if (canSpeak) {
      const listen = document.createElement('button');
      listen.type = 'button';
      listen.className = 'text-button';
      listen.textContent = 'Listen';
      listen.setAttribute('aria-label', 'Listen to this answer');
      listen.addEventListener('click', () => speak(text, true));
      links.append(listen);
    }
    item.append(links);
    // Show the start of the answer, not its end, when it is taller than the window.
    log.scrollTop = Math.min(log.scrollHeight, item.offsetTop - log.offsetTop - 60);
    speak(text);
  }

  // Read aloud
  let speechTurn = 0, speechTimer = null;
  function stopSpeaking() {
    speechTurn++;
    clearTimeout(speechTimer);
    if (canSpeak) window.speechSynthesis.cancel();
    stopVoice.hidden = true;
  }
  function speak(text, force = false) {
    stopSpeaking();
    if ((!force && !readReplies.checked) || !dialog.open || !canSpeak) return;
    const turn = speechTurn;
    stopVoice.hidden = false;
    // Let a prior browser-level cancellation settle before queuing new audio.
    speechTimer = setTimeout(() => {
      if (turn !== speechTurn || !dialog.open) return;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      const finish = problem => {
        if (turn !== speechTurn) return;
        stopVoice.hidden = true;
        setStatus(problem ? 'AUDIO COULD NOT PLAY · THE TEXT ANSWER IS ABOVE' : idleText);
      };
      utterance.onend = () => finish(false);
      utterance.onerror = event => finish(!['interrupted', 'canceled'].includes(event.error));
      window.speechSynthesis.speak(utterance);
    }, 100);
  }

  // Asking a question
  async function askAI(question, signal) {
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question, history }), signal: AbortSignal.any([signal, AbortSignal.timeout(25000)]) });
    const data = await response.json();
    if (!response.ok || typeof data.answer !== 'string') throw Object.assign(new Error(data.error || 'unavailable'), { per: data.per });
    return { text: data.answer, ids: Array.isArray(data.sources) ? data.sources : [] };
  }
  function setBusy(busy) {
    send.disabled = busy;
    if (!busy) setStatus(idleText);
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || pending) return;
    input.value = '';
    stopSpeaking();
    suggestions.hidden = true;
    message('user', question, 'YOU');
    const fixed = fixedAnswer(question);
    if (fixed || !endpoint) {
      const saved = fixed || savedAnswer(question);
      showAnswer(saved.text, saved.ids, 'PORTFOLIO GUIDE');
      return;
    }
    const request = pending = new AbortController();
    const dots = typing();
    setBusy(true);
    try {
      const answer = await askAI(question, request.signal);
      dots.remove();
      showAnswer(answer.text, answer.ids, 'AI ANSWER');
      history = [...history, { role: 'user', content: question }, { role: 'assistant', content: answer.text }].slice(-4);
      setBusy(false);
    } catch (error) {
      dots.remove();
      if (request.signal.aborted) return;
      const saved = savedAnswer(question);
      showAnswer(saved.text, saved.ids, 'SAVED ANSWER');
      setBusy(false);
      setStatus(error.per === 'minute' ? 'TOO MANY QUESTIONS AT ONCE · TRY THE AI AGAIN IN A MINUTE' : error.per === 'day' ? 'AI CHAT IS DONE FOR TODAY · SHOWING SAVED ANSWERS' : 'AI CHAT IS UNAVAILABLE · SHOWING A SAVED ANSWER');
    } finally {
      if (pending === request) pending = null;
    }
  });
  function cancelRequest() {
    if (!pending) return;
    pending.abort();
    pending = null;
    setBusy(false);
  }
  document.querySelectorAll('[data-question]').forEach(button => button.addEventListener('click', () => {
    input.value = button.dataset.question;
    form.requestSubmit();
  }));
  document.querySelector('#clear-chat').addEventListener('click', () => {
    cancelRequest();
    history = [];
    stopSpeaking();
    recognition?.abort();
    log.replaceChildren(greeting.cloneNode(true));
    suggestions.hidden = false;
    setStatus(idleText);
    input.focus();
  });

  // Opening and closing
  document.querySelectorAll('[data-open-assistant]').forEach(button => button.addEventListener('click', () => {
    returnFocus = button;
    if (!dialog.open) dialog.showModal();
    input.focus();
  }));
  document.querySelector('#assistant-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    stopSpeaking();
    recognition?.abort();
    cancelRequest();
    returnFocus?.focus();
  });

  // Voice
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null, listening = false;
  stopVoice.addEventListener('click', () => { stopSpeaking(); setStatus(idleText); });
  readReplies.addEventListener('change', () => { if (!readReplies.checked) stopSpeaking(); });
  if (!canSpeak) {
    readReplies.disabled = true;
    readReplies.parentElement.title = 'Speech playback is unavailable in this browser.';
  }
  if (!Recognition) {
    mic.disabled = true;
    mic.title = 'Voice dictation is unavailable in this browser. You can type your question.';
    mic.setAttribute('aria-label', 'Voice dictation unavailable');
  } else mic.addEventListener('click', () => {
    if (pending) return;
    if (listening) { recognition?.stop(); return; }
    stopSpeaking();
    recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => { listening = true; mic.setAttribute('aria-pressed', 'true'); setStatus('LISTENING · YOUR BROWSER HANDLES VOICE TRANSCRIPTION'); };
    recognition.onresult = event => { input.value = event.results[0][0].transcript.slice(0, 500); input.focus(); setStatus('VOICE CAPTURED · REVIEW YOUR QUESTION AND PRESS SEND'); };
    recognition.onerror = event => setStatus(event.error === 'not-allowed' ? 'MICROPHONE ACCESS WAS NOT ALLOWED · YOU CAN TYPE INSTEAD' : 'VOICE INPUT COULD NOT FINISH · YOU CAN TYPE INSTEAD');
    recognition.onend = () => { listening = false; mic.setAttribute('aria-pressed', 'false'); };
    try { recognition.start(); } catch { setStatus('VOICE INPUT IS UNAVAILABLE · YOU CAN TYPE INSTEAD'); }
  });
}
