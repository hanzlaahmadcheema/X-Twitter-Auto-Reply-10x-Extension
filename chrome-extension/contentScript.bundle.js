function isExtensionValid() {
  try {
    return typeof chrome !== "undefined" && Boolean(chrome.runtime && chrome.runtime.id);
  } catch (e) {
    return false;
  }
}

window.addEventListener("error", (event) => {
  if (event?.message?.includes("Extension context invalidated")) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

window.addEventListener("unhandledrejection", (event) => {
  if (String(event?.reason).includes("Extension context invalidated")) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}, true);

const ICONS = {
  microphone: '<svg width="22px" height="22px" stroke-width="1.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" color="#ffffff"><rect x="9" y="2" width="6" height="12" rx="3" stroke="#ffffff" stroke-width="1.5" stroke-width="1.5"></rect><path d="M5 10V11C5 14.866 8.13401 18 12 18V18V18C15.866 18 19 14.866 19 11V10" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 18V22M12 22H9M12 22H15" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
  stop: '<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 384 512" fill="currentColor"><!--! Font Awesome Free 6.4.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2023 Fonticons, Inc. --><path d="M0 128C0 92.7 28.7 64 64 64H320c35.3 0 64 28.7 64 64V384c0 35.3-28.7 64-64 64H64c-35.3 0-64-28.7-64-64V128z"/></svg>',
  camera: '<svg width="18px" height="18px" stroke-width="1.5" viewBox="0 0 24 24" fill="#1da1f2" xmlns="http://www.w3.org/2000/svg" color="none"><path d="M2 19V9C2 7.89543 2.89543 7 4 7H4.5C5.12951 7 5.72229 6.70361 6.1 6.2L8.32 3.24C8.43331 3.08892 8.61115 3 8.8 3H15.2C15.3889 3 15.5667 3.08892 15.68 3.24L17.9 6.2C18.2777 6.70361 18.8705 7 19.5 7H20C21.1046 7 22 7.89543 22 9V19C22 20.1046 21.1046 21 20 21H4C2.89543 21 2 20.1046 2 19Z" stroke="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path><path d="M12 17C14.2091 17 16 15.2091 16 13C16 10.7909 14.2091 9 12 9C9.79086 9 8 10.7909 8 13C8 15.2091 9.79086 17 12 17Z" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
  check: '<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 448 512" fill="currentColor"><!--! Font Awesome Free 6.4.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2023 Fonticons, Inc. --><path d="M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z"/></svg>',
  timesCircle: '<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 512 512" fill="currentColor"><!--! Font Awesome Free 6.4.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2023 Fonticons, Inc. --><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM175 175c9.4-9.4 24.6-9.4 33.9 0l47 47 47-47c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9l-47 47 47 47c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0l-47-47-47 47c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l47-47-47-47c-9.4-9.4-9.4-24.6 0-33.9z"/></svg>',
  exclamationCircle: '<svg xmlns="http://www.w3.org/2000/svg" height="1em" viewBox="0 0 512 512" fill="currentColor"><!--! Font Awesome Free 6.4.2 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2023 Fonticons, Inc. --><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zm0-384c13.3 0 24 10.7 24 24V264c0 13.3-10.7 24-24 24s-24-10.7-24-24V152c0-13.3 10.7-24 24-24zM224 352a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>',
  copy: '<svg xmlns="http://www.w3.org/2000/svg" width="18px" height="18px" viewBox="0 0 32 32"><path fill="#1da1f2" d="M8.5 5.25A3.25 3.25 0 0 1 11.75 2h12A3.25 3.25 0 0 1 27 5.25v18a3.25 3.25 0 0 1-3.25 3.25h-12a3.25 3.25 0 0 1-3.25-3.25zM5 8.75c0-1.352.826-2.511 2-3.001v17.75a4.5 4.5 0 0 0 4.5 4.5h11.751a3.25 3.25 0 0 1-3.001 2H11.5A6.5 6.5 0 0 1 5 23.5z"/></svg>', // Using 'file' icon as copy, or standard copy
  generate: ' <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fff"><path d="M18 3C20.2091 3 22 4.79086 22 7V17C22 19.2091 20.2091 21 18 21H6C3.79086 21 2 19.2091 2 17V7C2 4.79086 3.79086 3 6 3H18ZM6 5C4.89543 5 4 5.89543 4 7V17C4 18.1046 4.89543 19 6 19H18C19.1046 19 20 18.1046 20 17V7C20 5.89543 19.1046 5 18 5H6ZM11.4121 7.39941C11.6327 6.86708 12.3673 6.86706 12.5879 7.39941L12.9043 8.16309C13.4442 9.46657 14.4522 10.5081 15.7188 11.0713L16.6152 11.4697C17.1284 11.6982 17.1285 12.4455 16.6152 12.6738L15.665 13.0957C14.4305 13.6448 13.4409 14.6486 12.8916 15.9092L12.584 16.6162C12.3584 17.1338 11.6416 17.1338 11.416 16.6162L11.1084 15.9092C10.5591 14.6486 9.56954 13.6448 8.33496 13.0957L7.38477 12.6738C6.87153 12.4455 6.87165 11.6982 7.38477 11.4697L8.28125 11.0713C9.54772 10.5081 10.5548 9.46657 11.0947 8.16309L11.4121 7.39941Z"></path></svg>',
  tone: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18px" height="18px"><path d="M9 11.25a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Zm-6.75 0a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Zm13.5 0a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z" /><path fill-rule="evenodd" d="M12 2.25a.75.75 0 0 1 .75.75v.758l.794-.216a8.213 8.213 0 0 1 5.087.68l.495.244a.75.75 0 0 1 .326 1.006l-.587 1.258a.75.75 0 0 1-1.127.242l-.57-.403a5.234 5.234 0 0 0-3.328-.865l-1.09.08V11.25c1.474.322 2.709 1.375 3.25 2.802.164.43.55.748 1.008.748h1.5a.75.75 0 0 1 0 1.5h-1.5a2.58 2.58 0 0 1-2.42-1.796 3.743 3.743 0 0 0-3.08-2.61v8.356h.75a.75.75 0 0 1 0 1.5h-3a.75.75 0 0 1 0-1.5h.75v-8.356a3.744 3.744 0 0 0-3.08 2.61 2.58 2.58 0 0 1-2.42 1.796h-1.5a.75.75 0 0 1 0-1.5h1.5c.458 0 .844-.317 1.008-.748.541-1.427 1.776-2.48 3.25-2.802V5.59l-1.09-.08a5.235 5.235 0 0 0-3.328.865l-.57.403a.75.75 0 0 1-1.127-.242l-.587-1.258a.75.75 0 0 1 .326-1.006l.495-.244a8.213 8.213 0 0 1 5.087-.68l.794.216V3a.75.75 0 0 1 .75-.75Z" clip-rule="evenodd" /></svg>',
  length: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18px" height="18px"><path fill-rule="evenodd" d="M3 6.75A.75.75 0 0 1 3.75 6h16.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 6.75ZM3 12a.75.75 0 0 1 .75-.75h16.5a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 12Zm0 5.25a.75.75 0 0 1 .75-.75h16.5a.75.75 0 0 1 0 1.5H3.75a.75.75 0 0 1-.75-.75Z" clip-rule="evenodd" /></svg>'
};

// Utility: Debounce function
function debounce(fn, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Utility: Conditional logging
const DEBUG = false;
function log(...args) {
  if (DEBUG) console.log(...args);
}

// Support both legacy contenteditable and current textarea composers.
const X_EDITOR_SELECTOR = '[data-testid="tweetTextarea_0"], [data-composer] textarea:not(#customPrompt)';

function getComposerInput(scope) {
  return scope?.querySelector(X_EDITOR_SELECTOR) || null;
}

function insertIntoEditor(target, text) {
  if (!target?.isConnected) return;
  target.focus();
  if (target.tagName === 'TEXTAREA') {
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? start;
    const value = target.value.slice(0, start) + text + target.value.slice(end);
    // The native setter lets React observe and retain the new value.
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(target, value);
    target.setSelectionRange(start + text.length, start + text.length);
    target.dispatchEvent(new Event('input', { bubbles: true }));
  } else {
    const dataTransfer = new DataTransfer();
    dataTransfer.setData('text/plain', text);
    target.dispatchEvent(new ClipboardEvent('paste', {
      clipboardData: dataTransfer, bubbles: true, cancelable: true
    }));
  }
}

function insertSpeechIntoComposer(text, composerScope) {
  const transcript = text.trim();
  if (!transcript) return;
  insertIntoEditor(getComposerInput(composerScope), transcript);
}

function startUrduVoiceInput(button, composerScope) {
  speechManager.start(button, {
    lang: "ur-PK",
    interimResults: false,
    maxAlternatives: 1,
    onResult: text => insertSpeechIntoComposer(text, composerScope)
  });
}

// Utility: Find the best input target (Media Caption or Standard Reply)
function getBestInputTarget() {
  const isSearchInput = (el) => {
    const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase();
    const placeholder = (el.getAttribute('placeholder') || '').toLowerCase();
    const dataTestid = (el.getAttribute('data-testid') || '').toLowerCase();
    const role = (el.getAttribute('role') || '').toLowerCase();

    return ariaLabel.includes('search') ||
      placeholder.includes('search') ||
      dataTestid.includes('search') ||
      role === 'searchbox' ||
      el.closest('[role="search"]') ||
      el.closest('[data-testid="SearchBox_Search_Input"]');
  };

  const xInputs = Array.from(document.querySelectorAll(X_EDITOR_SELECTOR))
    .filter(el => el.getClientRects().length > 0);
  const activeInput = xInputs.find(el => el === document.activeElement);
  const dialogInput = xInputs.find(el => el.closest('[role="dialog"]'));
  if (activeInput || dialogInput) return activeInput || dialogInput;

  // 1. Check for Media Caption Input (Dialogs or Specific Test IDs)
  const mediaInput =
    document.querySelector('[data-testid="media-caption-input"] [contenteditable="true"]') ||
    document.querySelector('div[role="dialog"] [contenteditable="true"]') ||
    document.querySelector('[aria-label*="caption"][contenteditable="true"]') ||
    document.querySelector('[placeholder*="caption"][contenteditable="true"]');

  if (mediaInput && !isSearchInput(mediaInput) && (mediaInput.offsetParent !== null || mediaInput.getClientRects().length > 0)) {
    return mediaInput;
  }

  // 2. Fallback to Standard Reply Input
  const standardInput =
    xInputs[0] ||
    document.querySelector('div[contenteditable="true"][role="textbox"]') ||
    document.querySelector('footer [contenteditable="true"]');

  if (standardInput && !isSearchInput(standardInput)) {
    return standardInput;
  }

  // 3. Final Fallback: any visible contenteditable that isn't searching
  return Array.from(document.querySelectorAll('div[contenteditable="true"]'))
    .find(el => !isSearchInput(el) && (el.offsetParent !== null || el.getClientRects().length > 0));
}

// Storage Cache System
class StorageCache {
  constructor() {
    this.cache = {};
    this.initialized = false;
    this.init();
  }

  async init() {
    try {
      if (!isExtensionValid()) return;
      this.cache = (await chrome.storage.sync.get(null)) || {};
      this.initialized = true;

      // Listen for changes
      if (chrome.storage?.onChanged) {
        chrome.storage.onChanged.addListener((changes) => {
          if (!isExtensionValid()) return;
          Object.keys(changes).forEach(key => {
            this.cache[key] = changes[key].newValue;
          });
        });
      }
    } catch (error) {
      log('StorageCache init error:', error);
    }
  }

  get(key, defaultValue = null) {
    return this.cache[key] !== undefined ? this.cache[key] : defaultValue;
  }

  async waitForInit() {
    if (this.initialized) return;
    return new Promise((resolve) => {
      const check = setInterval(() => {
        if (this.initialized) {
          clearInterval(check);
          resolve();
        }
      }, 50);
    });
  }
}

const storageCache = new StorageCache();

// Regex pattern cached at module level for performance
const DASH_REPLACEMENT_REGEX = /\bDash\b|ڈیش/g;

function isExpectedSpeechScript(text, lang) {
  return !lang?.toLowerCase().startsWith('ur') || /[\u0621-\u064A\u0671-\u06D3]/u.test(text);
}

// Speech Recognition Manager with Brave AI Fallback & 3s Silence Auto-Stop (Singleton)
class SpeechRecognitionManager {
  constructor() {
    this.recognition = null;
    this.mediaRecorder = null;
    this.audioStream = null;
    this.audioChunks = [];
    this.isRecording = false;
    this.currentButton = null;
    this.currentConfig = null;
    this.recordingMode = null; // 'native' | 'mediaRecorder'
    this.audioContext = null;
    this.audioAnalyser = null;
    this.silenceCheckInterval = null;
    this.abortedNoSpeech = false;
    this.hasSpoken = false;
    this.lastSpeechTime = 0;
    this._nativeSilenceTimer = null;
  }

  _setupNativeHandlers(config) {
    if (!this.recognition) return;

    this.recognition.onstart = () => {
      this.isRecording = true;
      if (this.currentButton) {
        this.currentButton.classList.remove('mic-idle');
        this.currentButton.classList.add('mic-recording');
        this.currentButton.innerHTML = `<span style="color: red;">${ICONS.stop}</span>`;
        this.currentButton.dataset.state = "recording";
      }
      showNotification("🎙️ Listening... Speak now (auto-stops after 3s of silence)", false, 3500);
    };

    this.recognition.onspeechstart = () => {
      if (this._nativeSilenceTimer) {
        clearTimeout(this._nativeSilenceTimer);
        this._nativeSilenceTimer = null;
      }
    };

    this.recognition.onspeechend = () => {
      if (this._nativeSilenceTimer) clearTimeout(this._nativeSilenceTimer);
      this._nativeSilenceTimer = setTimeout(() => {
        if (this.isRecording) {
          this.stop();
        }
      }, 3000);
    };

    this.recognition.onresult = (event) => {
      if (this._nativeSilenceTimer) {
        clearTimeout(this._nativeSilenceTimer);
        this._nativeSilenceTimer = null;
      }

      let speechResult = event.results[0][0].transcript;
      speechResult = speechResult.replace(DASH_REPLACEMENT_REGEX, "۔");

      if (!isExpectedSpeechScript(speechResult, this.currentConfig?.lang)) {
        showNotification("Urdu speech was not recognized clearly. Please try again.", true, 5000);
        return;
      }

      if (this.currentConfig && this.currentConfig.onResult) {
        this.currentConfig.onResult(speechResult);
      } else {
        insertReplyText(speechResult);
      }
    };

    this.recognition.onerror = async (event) => {
      const errorMsg = event.error;
      if (DEBUG) log('Speech recognition error:', errorMsg);

      if (this._nativeSilenceTimer) {
        clearTimeout(this._nativeSilenceTimer);
        this._nativeSilenceTimer = null;
      }

      // If network error (Google Speech blocked), switch seamlessly to MediaRecorder
      if (errorMsg === 'network') {
        this.stop();
        showNotification("Switching to AI Voice Recording...", false, 2000);
        this.startMediaRecorder(this.currentButton, this.currentConfig);
        return;
      }

      let userMessage = `${ICONS.exclamationCircle} Speech recognition error: ${errorMsg}`;
      if (errorMsg === 'not-allowed' || errorMsg === 'service-not-allowed') {
        userMessage = `${ICONS.exclamationCircle} Microphone access denied. Please click the site permissions icon in the address bar to allow microphone access.`;
      } else if (errorMsg === 'no-speech' || errorMsg === 'audio-capture') {
        userMessage = `${ICONS.exclamationCircle} No audio detected. Please check your microphone device.`;
      }

      showNotification(userMessage, true, 5000);
      this.stop();
    };

    this.recognition.onend = () => {
      // A network failure can start MediaRecorder before native recognition ends.
      // That late native event must not stop or reset the fallback recording.
      if (this.recordingMode !== 'native') return;
      if (this._nativeSilenceTimer) {
        clearTimeout(this._nativeSilenceTimer);
        this._nativeSilenceTimer = null;
      }
      this.stop();
    };
  }

  _startSilenceDetection() {
    this._stopSilenceDetection();

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass || !this.audioStream) return;

      this.audioContext = new AudioContextClass();
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }

      const source = this.audioContext.createMediaStreamSource(this.audioStream);
      const analyser = this.audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.2;
      source.connect(analyser);

      this.audioAnalyser = analyser;
      this.hasSpoken = false;
      this.lastSpeechTime = Date.now();
      const startTime = Date.now();
      let noiseFloor = Infinity;

      const SILENCE_TIMEOUT = 3000; // 3 seconds of silence after speaking
      const NO_SPEECH_TIMEOUT = 6000; // Discard a recording with no detected speech
      const MAX_RECORDING_TIME = 20000; // Never leave the mic recording indefinitely

      this.silenceCheckInterval = setInterval(() => {
        if (!this.isRecording || !this.audioAnalyser) {
          this._stopSilenceDetection();
          return;
        }

        const dataArray = new Uint8Array(this.audioAnalyser.fftSize);
        this.audioAnalyser.getByteTimeDomainData(dataArray);

        let sumSquares = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const norm = (dataArray[i] - 128) / 128;
          sumSquares += norm * norm;
        }
        const rms = Math.sqrt(sumSquares / dataArray.length);

        const now = Date.now();

        // Calibrate noise floor in the first 400ms
        if (now - startTime < 400 && rms > 0 && rms < 0.02) {
          noiseFloor = Math.min(noiseFloor, rms);
        }

        const speechThreshold = Math.max(0.01, (Number.isFinite(noiseFloor) ? noiseFloor : 0.005) * 1.8);

        if (now - startTime >= MAX_RECORDING_TIME) {
          this.stop();
          return;
        }

        if (rms >= speechThreshold) {
          this.hasSpoken = true;
          this.lastSpeechTime = now;
        } else {
          // Silence detected in this sample
          if (this.hasSpoken) {
            const silenceDuration = now - this.lastSpeechTime;
            if (silenceDuration >= SILENCE_TIMEOUT) {
              if (DEBUG) log(`[Silence Detection] Auto-stopping after ${silenceDuration}ms of silence.`);
              this.stop();
            }
          } else {
            // User hasn't spoken yet since clicking mic
            const elapsedSinceStart = now - startTime;
            if (elapsedSinceStart >= NO_SPEECH_TIMEOUT) {
              if (DEBUG) log(`[Silence Detection] No speech detected after ${elapsedSinceStart}ms.`);
              // Do not transcribe silence: speech models can hallucinate words.
              this.stop(true);
            }
          }
        }
      }, 100);
    } catch (e) {
      console.warn("Could not start silence detection:", e);
    }
  }

  _stopSilenceDetection() {
    if (this.silenceCheckInterval) {
      clearInterval(this.silenceCheckInterval);
      this.silenceCheckInterval = null;
    }
    if (this.audioContext) {
      try {
        if (this.audioContext.state !== 'closed') {
          this.audioContext.close();
        }
      } catch (e) {}
      this.audioContext = null;
    }
    this.audioAnalyser = null;
  }

  async startMediaRecorder(button, config = {}) {
    try {
      this.currentButton = button;
      this.currentConfig = config;
      this.recordingMode = 'mediaRecorder';
      this.audioChunks = [];
      this.abortedNoSpeech = false;
      this.hasSpoken = false;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showNotification(`${ICONS.exclamationCircle} Audio recording is not supported in this browser.`, true, 5000);
        return;
      }

      this.audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mimeType = (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus'))
        ? 'audio/webm;codecs=opus'
        : ((typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm')) ? 'audio/webm' : '');

      this.mediaRecorder = mimeType ? new MediaRecorder(this.audioStream, { mimeType }) : new MediaRecorder(this.audioStream);

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          this.audioChunks.push(e.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        this._handleMediaRecorderStop();
      };

      this.mediaRecorder.start();
      this.isRecording = true;

      if (this.currentButton) {
        this.currentButton.classList.remove('mic-idle');
        this.currentButton.classList.add('mic-recording');
        this.currentButton.innerHTML = `<span style="color: red;">${ICONS.stop}</span>`;
        this.currentButton.dataset.state = "recording";
      }

      this._startSilenceDetection();
      showNotification("🎙️ Listening... Speak now (auto-stops after 3s of silence)", false, 3500);

    } catch (err) {
      console.error('MediaRecorder start error:', err);
      this._resetButton();
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        showNotification(`${ICONS.exclamationCircle} Microphone permission denied. Please allow microphone in the address bar.`, true, 6000);
      } else {
        showNotification(`${ICONS.exclamationCircle} Could not open microphone: ${err.message}`, true, 5000);
      }
    }
  }

  _handleMediaRecorderStop() {
    if (this.abortedNoSpeech) {
      this.abortedNoSpeech = false;
      this.audioChunks = [];
      this._resetButton();
      showNotification("Mic stopped (no speech detected).", false, 3000);
      return;
    }

    if (!this.audioChunks || this.audioChunks.length === 0) {
      this._resetButton();
      return;
    }

    if (this.currentButton) {
      this.currentButton.innerHTML = `<span style="font-size: 14px;">⏳</span>`;
      this.currentButton.dataset.state = "processing";
    }

    showNotification("⚡ Transcribing audio with AI...", false, 25000);

    const blobType = this.mediaRecorder?.mimeType || 'audio/webm';
    const audioBlob = new Blob(this.audioChunks, { type: blobType });
    this.audioChunks = [];

    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = () => {
      const base64Data = (reader.result || "").split(',')[1] || "";
      const selectedLang = (this.currentConfig && this.currentConfig.lang) || "ur-PK";

      const cleanType = (audioBlob.type || 'audio/webm').split(';')[0].trim();
      chrome.runtime.sendMessage({
        action: "transcribeAudio",
        audioBase64: base64Data,
        mimeType: cleanType,
        lang: selectedLang
      }, (response) => {
        this._resetButton();

        if (chrome.runtime.lastError) {
          console.error("Transcription communication error:", chrome.runtime.lastError);
          showNotification(`${ICONS.exclamationCircle} ${chrome.runtime.lastError.message || "Failed to communicate with extension background"}`, true, 6500);
          return;
        }

        if (response && response.success && response.text) {
          let speechResult = response.text.replace(DASH_REPLACEMENT_REGEX, "۔");
          if (!isExpectedSpeechScript(speechResult, selectedLang)) {
            showNotification("Urdu speech was not recognized clearly. Please try again.", true, 5000);
            return;
          }
          if (this.currentConfig && this.currentConfig.onResult) {
            this.currentConfig.onResult(speechResult);
          } else {
            insertReplyText(speechResult);
          }
          showNotification("✅ Voice transcribed successfully!", false, 2500);
        } else {
          const err = (response && response.error) || "Transcription failed. Please check your API key in extension settings.";
          showNotification(`${ICONS.exclamationCircle} ${err}`, true, 6500);
        }
      });
    };
  }

  async start(button, config = {}) {
    if (this.isRecording) {
      this.stop();
    }

    this.currentButton = button;
    this.currentConfig = config;

    // Check if Brave Browser
    let isBrave = false;
    try {
      if (navigator.brave && typeof navigator.brave.isBrave === 'function') {
        isBrave = await navigator.brave.isBrave();
      }
    } catch (e) {}

    // In Brave, Google Speech Recognition service is permanently stripped,
    // so always use MediaRecorder + AI transcription!
    if (isBrave) {
      return this.startMediaRecorder(button, config);
    }

    // In Chrome/Edge: Try native Web Speech API first
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return this.startMediaRecorder(button, config);
    }

    if (this.recognition) {
      try { this.recognition.stop(); } catch (e) {}
      this.recognition = null;
    }

    this.recordingMode = 'native';
    this.recognition = new SpeechRecognition();
    this.recognition.lang = config.lang || "ur-PK";
    this.recognition.interimResults = config.interimResults || false;
    this.recognition.maxAlternatives = config.maxAlternatives || 1;

    this._setupNativeHandlers(config);

    try {
      this.recognition.start();
    } catch (error) {
      console.error('Speech recognition start error, falling back to MediaRecorder:', error);
      this.startMediaRecorder(button, config);
    }
  }

  stop(abortedNoSpeech = false) {
    this._stopSilenceDetection();

    if (this._nativeSilenceTimer) {
      clearTimeout(this._nativeSilenceTimer);
      this._nativeSilenceTimer = null;
    }

    if (!this.isRecording) {
      this._resetButton();
      return;
    }

    if (abortedNoSpeech) {
      this.abortedNoSpeech = true;
    }

    if (this.recordingMode === 'mediaRecorder') {
      this.isRecording = false;
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        try { this.mediaRecorder.stop(); } catch (e) {}
      }
      if (this.audioStream) {
        try { this.audioStream.getTracks().forEach(t => t.stop()); } catch (e) {}
        this.audioStream = null;
      }
      return;
    }

    if (this.recognition) {
      try { this.recognition.stop(); } catch (e) {}
    }
    this.isRecording = false;
    this._resetButton();
  }

  _resetButton() {
    this.isRecording = false;
    if (this.currentButton) {
      this.currentButton.classList.remove('mic-recording');
      this.currentButton.classList.add('mic-idle');
      this.currentButton.innerHTML = ICONS.microphone;
      this.currentButton.dataset.state = "idle";
    }
  }

  cleanup() {
    this.stop();
    this.currentButton = null;
  }
}
const speechManager = new SpeechRecognitionManager();

// Cleanup on page unload/navigation to prevent memory leaks
window.addEventListener('beforeunload', () => {
  speechManager.cleanup();
});

window.addEventListener('pagehide', () => {
  speechManager.cleanup();
});

function getPostTextElement(post) {
  return post.querySelector('[data-testid="tweetText"]') ||
    post.querySelector('[dir="auto"][lang]');
}

function getTweetThreadContext(composerScope) {
  const dialog = composerScope?.closest('[role="dialog"]');
  const root = dialog || document;
  const posts = Array.from(root.querySelectorAll('article, [data-testid="tweet"]'));
  if (dialog) {
    return Array.from(dialog.querySelectorAll('[data-testid="tweetText"], [dir="auto"][lang]'))
      .map(el => extractTextWithEmojis(el).trim()).filter(Boolean)
      .map((text, index) => `${index === 0 ? 'Current Post' : 'Quoted Post'}: ${text}`).join("\n\n");
  }
  // Home has no reply context. Exclude replies below the current status.
  const statusPath = location.pathname.match(/^\/[^/]+\/status\/\d+/)?.[0];
  if (!statusPath) return "";
  const currentIndex = posts.findIndex(post => Array.from(post.querySelectorAll('a[href]'))
    .some(link => link.pathname === statusPath && link.querySelector('time')));
  if (currentIndex < 0) return "";
  return posts.slice(Math.max(0, currentIndex - 2), currentIndex + 1)
    .map(getPostTextElement).filter(Boolean)
    .map(el => extractTextWithEmojis(el).trim()).filter(Boolean)
    .map((text, index, all) => `${index === all.length - 1 ? 'Current Post' : 'Parent Post'}: ${text}`)
    .join("\n\n");
}

function getReplyAccountDetails(composerScope) {
  const root = composerScope?.closest('[role="dialog"]') || document;
  const tweetContainer = root.matches?.('[role="dialog"]') ? root :
    root.querySelector('[data-testid="tweet"]') ||
    root.querySelector('article, [role="article"]');
  const usernameElement = tweetContainer
    ? tweetContainer.querySelector('[class="css-146c3p1 r-dnmrzs r-1udh08x r-3s2u2q r-bcqeeo r-1ttztb7 r-qvutc0 r-1qd0xha r-a023e6 r-rjixqe r-16dba41 r-18u37iz r-1ftll1t"]')
    : null;
  const displayNameElement = tweetContainer
    ? tweetContainer.querySelector('[data-testid="User-Name"] span, [dir="auto"]:not([lang])')
    : null;

  let accountUserName = usernameElement ? usernameElement.innerText.trim() :
    tweetContainer?.querySelector('img[alt^="@"]')?.alt || "Unknown User";
  accountUserName = accountUserName.startsWith("@") ? accountUserName.slice(1) : accountUserName;

  const accountName = displayNameElement ? displayNameElement.innerText.trim() : "Unknown User";

  return { accountUserName, accountName };
}

// Automatically detect logged-in user's own X handle
function detectAndSaveLoggedInXUser() {
  try {
    let handle = null;
    const profileLink = document.querySelector('a[data-testid="AppTabBar_Profile_Link"]') ||
                        document.querySelector('a[aria-label="Profile"]');
    if (profileLink) {
      const href = profileLink.getAttribute("href");
      if (href && href.length > 1) {
        const raw = href.replace(/^\//, "").replace(/^@/, "").trim();
        if (raw && !["home", "explore", "notifications", "messages", "bookmarks"].includes(raw.toLowerCase())) {
          handle = raw;
        }
      }
    }
    if (!handle) {
      const switcher = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"]');
      if (switcher) {
        const match = switcher.innerText.match(/@([a-zA-Z0-9_]+)/);
        if (match && match[1]) handle = match[1];
      }
    }
    if (handle) {
      chrome.storage.local.set({ xUsername: handle });
    }
  } catch (e) {}
}

// Initial detection attempt and observer fallback
detectAndSaveLoggedInXUser();
setTimeout(detectAndSaveLoggedInXUser, 2000);

function filterResponse(response) {
  response = response.replace(/[*"]/g, "");
  response = response.replace(/[\u{1F600}-\u{1F6FF}\u{1F300}-\u{1F5FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "");
  response = response.replace(/#\w+/g, "");
  response = response.replace(/:/g, "");

  const excitementWords = ["wow", "wow,", "wow!", "oh", "oh,", "oh!", "amazing", "awesome", "AI Assistant:", "AI Assistant"];
  const regex = new RegExp(`\\b(${excitementWords.join("|")})\\b`, "gi");
  response = response.replace(/بالکل،\s/g, "");
  response = response.replace(/بالکل ٹھیک!\s/g, "");
  response = response.replace(/بالکل جناب،\s/g, "");
  response = response.replace(regex, "").replace(/,+/g, "");

  response = response.trim();
  if (response.length > 0) {
    response = response[0].toUpperCase() + response.slice(1);
  }
  return response;
}


function insertReplyText(replyText, targetInput = getBestInputTarget()) {
  insertIntoEditor(targetInput, filterResponse(replyText) + " ");
}

function extractTextWithEmojis(element) {
  let text = "";

  element.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      text += node.textContent;
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.tagName === "IMG" && node.alt) {
        text += node.alt;
      } else if (node.tagName === "BR") {
        text += "\n";
      } else {
        text += extractTextWithEmojis(node);
      }
    }
  });

  return text;
}

function getTweetContextFromShareButton(shareButton) {
  const tweetElement = shareButton.closest('[data-testid="tweet"], article');
  if (!tweetElement) {
    console.error("Tweet element not found!");
    return "";
  }

  const mainTweetElement = getPostTextElement(tweetElement);
  if (!mainTweetElement) {
    console.error("Tweet text element not found!");
    return "";
  }

  let tweetText = extractTextWithEmojis(mainTweetElement);

  tweetText = tweetText.replace(/#\S+/g, "").replace(/@\S+/g, "").trim();

  log(tweetText);
  return tweetText;
}

// html2canvas loading optimization
/*
let html2canvasLoaded = false;

function waitForHtml2Canvas(callback) {
  if (typeof html2canvas !== "undefined") {
    log("✅ html2canvas is available.");
    html2canvasLoaded = true;
    callback();
  } else {
    log("⏳ Waiting for html2canvas...");
    setTimeout(() => waitForHtml2Canvas(callback), 500);
  }
}
*/

// Capture Tweet Screenshot Function
/*
function captureTweetScreenshot(shareButton) {
  const tweetElement = shareButton.closest('[data-testid="tweet"]');
  if (!tweetElement) {
    console.error("❌ Tweet not found!");
    return;
  }

  log("Taking screenshot...");
  shareButton.innerHTML = ICONS.check;
  shareButton.style.color = "green";
  setTimeout(() => {
    shareButton.innerHTML = ICONS.camera;
    shareButton.style.color = "";
  }, 4000);

  // Only inject if not already loaded
  if (!html2canvasLoaded) {
    chrome.runtime.sendMessage({ action: "injectHtml2Canvas" }, (response) => {
      if (response?.success) {
        log("✅ html2canvas injected successfully.");
        waitForHtml2Canvas(() => takeScreenshot(tweetElement));
      } else {
        console.error("❌ Error injecting html2canvas:", response?.error);
      }
    });
  } else {
    takeScreenshot(tweetElement);
  }
}
*/

// Helper to convert image to Base64 (optimized)
/*
async function imageToBase64(url) {
  try {
    const response = await fetch(url);
    const blob = await response.blob();

    // Use createImageBitmap for better performance
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);

    return canvas.toDataURL('image/png');
  } catch (err) {
    console.error("Error converting image to base64:", err);
    return null;
  }
}
*/

/*
async function takeScreenshot(tweetElement) {
  const tweetContainer = tweetElement.closest('article[data-testid="tweet"]');
  if (!tweetContainer) {
    // showSuccessMessage('❌ Tweet container not found');
    return;
  }

  // Hide our injected buttons before screenshot (using visibility instead of display)
  const copyBtn = tweetContainer.querySelector('.copy-tweet-btn');
  const shotBtn = tweetContainer.querySelector('.screenshot-btn');
  if (copyBtn) copyBtn.style.visibility = 'hidden';
  if (shotBtn) shotBtn.style.visibility = 'hidden';

  // Determine the correct background color by traversing up the DOM
  let currentElement = tweetContainer;
  let backgroundColor = 'transparent';

  while (currentElement) {
    const style = getComputedStyle(currentElement);
    const color = style.backgroundColor;
    if (color && color !== 'rgba(0, 0, 0, 0)' && color !== 'transparent') {
      backgroundColor = color;
      break;
    }
    currentElement = currentElement.parentElement;
  }

  if (backgroundColor === 'transparent' || backgroundColor === 'rgba(0, 0, 0, 0)') {
    backgroundColor = getComputedStyle(document.body).backgroundColor;
  }

  // Elements to hide
  const selectorsToHide = [
    '[role="group"]',
    'a[href*="/analytics"]',
    'div[data-testid="caret"]',
    'button[aria-label*="Follow"]',
    'button[data-testid*="grok"]',
    '[aria-label="Grok"]',
    'span[data-testid="socialContext"]',
  ];

  const hiddenElements = [];

  selectorsToHide.forEach(selector => {
    const elements = tweetContainer.querySelectorAll(selector);
    elements.forEach(el => {
      hiddenElements.push({ element: el, originalVisibility: el.style.visibility });
      el.style.visibility = 'hidden';
    });
  });

  // Hide "Translate post" link/button
  const allButtons = tweetContainer.querySelectorAll('button, span');
  allButtons.forEach(el => {
    if (el.innerText === 'Translate post' || el.innerText === 'Show translation') {
      const target = el.closest('[role="button"]') || el;
      hiddenElements.push({ element: target, originalVisibility: target.style.visibility });
      target.style.visibility = 'hidden';
    }
  });

  // Handle Profile Picture - Convert to Base64
  const avatarImg = tweetContainer.querySelector('[data-testid="UserAvatar-Container"] img');
  let originalAvatarSrc = '';
  if (avatarImg) {
    originalAvatarSrc = avatarImg.src;
    const base64 = await imageToBase64(originalAvatarSrc);
    if (base64) {
      avatarImg.src = base64;
    }
  }

  // Use html2canvas directly on the tweet container
  html2canvas(tweetContainer, {
    useCORS: true,
    allowTaint: true,
    backgroundColor: backgroundColor,
  }).then(canvas => {
    const image = canvas.toDataURL('image/png');
    const filename = `tweet-${Date.now()}.png`;

    const link = document.createElement('a');
    link.href = image;
    link.download = filename;
    link.click();

    // showSuccessMessage(`${ICONS.camera} Screenshot captured!`);
  }).catch(error => {
    console.error("Screenshot error:", error);
    // showSuccessMessage(`${ICONS.timesCircle} Screenshot failed: ${error.message}`);
  }).finally(() => {
    // Restore buttons
    if (copyBtn) copyBtn.style.visibility = 'visible';
    if (shotBtn) shotBtn.style.visibility = 'visible';

    // Restore other hidden elements
    hiddenElements.forEach(({ element, originalVisibility }) => {
      element.style.visibility = originalVisibility;
    });

    // Restore Avatar
    if (avatarImg && originalAvatarSrc) {
      avatarImg.src = originalAvatarSrc;
    }
  });
}
*/

//#region Get tweet URL


// Notification element singleton for reuse
let notificationElement = null;
let notificationTimeout = null;

// Function to show notification with configurable duration & styling
function showNotification(message, isError = false, duration = 3000) {
  // Create notification element if it doesn't exist
  if (!notificationElement) {
    notificationElement = document.createElement("div");
    notificationElement.className = "speech-extension-notification";
    notificationElement.style.cssText = `
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: #1DA1F2;
      color: white;
      padding: 14px 22px;
      border-radius: 10px;
      font-size: 14px;
      line-height: 1.45;
      z-index: 100000;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      opacity: 0;
      transition: opacity 0.25s ease-in-out, transform 0.25s ease-in-out;
      pointer-events: none;
      max-width: 90vw;
      width: max-content;
      text-align: center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    `;
    document.body.appendChild(notificationElement);
  }

  // Clear existing timeout
  if (notificationTimeout) {
    clearTimeout(notificationTimeout);
  }

  // Set color: error red (#e0245e) or primary blue (#1DA1F2)
  notificationElement.style.background = isError ? "#e0245e" : "#1DA1F2";
  notificationElement.style.border = isError ? "1px solid rgba(255, 255, 255, 0.2)" : "none";

  // Update message and show
  notificationElement.innerHTML = message;
  notificationElement.style.opacity = "1";
  notificationElement.style.pointerEvents = "auto";

  notificationTimeout = setTimeout(() => {
    if (notificationElement) {
      notificationElement.style.opacity = "0";
      notificationElement.style.pointerEvents = "none";
    }
  }, duration);
}

function showSuccessMessage(message) {
  showNotification(message, false, 2500);
}


//#region WhatsApp Mic Button
// Initialize WhatsApp mic button independently (runs on WhatsApp pages)
function initializeWhatsAppMicButton() {
  // Only run on WhatsApp pages (web.whatsapp.com or whatsapp.com)
  if (!window.location.hostname.includes('whatsapp.com')) {
    return;
  }

  /*
  // Add confirmation dialog when reloading/navigating away from WhatsApp Web
  window.addEventListener('beforeunload', (e) => {
    // Modern browsers require returnValue to be set for the dialog to show
    e.preventDefault();
    e.returnValue = ''; // Chrome requires returnValue to be set
    return ''; // Some browsers also require a return value
  });
  */

  let whatsappObserver = null;
  let mainButtonAdded = false;
  let mediaButtonAdded = false;

  // Function to add mic button to WhatsApp input field
  function addMicToWhatsApp() {
    // Add to main message input
    // if (!mainButtonAdded && !document.querySelector(".whatsapp-mic-btn-main")) {
    //   addMicToInput('main');
    // }

    // Add to media caption input
    if (!mediaButtonAdded && !document.querySelector(".whatsapp-mic-btn-media")) {
      addMicToInput('media');
    }
  }

  function addMicToInput(type) {
    let whatsappInput = null;
    let buttonClass = '';
    let selectors = [];

    if (type === 'main') {
      buttonClass = 'whatsapp-mic-btn-main';
      selectors = [
        'footer div[contenteditable="true"][data-tab="10"]',
        'footer div[contenteditable="true"][role="textbox"]',
        'footer p.selectable-text.copyable-text[contenteditable="true"]',
        'div[contenteditable="true"][data-tab="10"]:not([aria-label*="Search"], [aria-label*="search"])',
        'footer div[contenteditable="true"]'
      ];
      // Fallback: find contenteditable that's NOT in the sidebar/panel (search area)
      whatsappInput = selectors.map(sel => document.querySelector(sel)).find(el => el) ||
        Array.from(document.querySelectorAll('div[contenteditable="true"]')).find(el => {
          // Exclude elements that are likely search inputs
          const ariaLabel = el.getAttribute('aria-label') || '';
          const parent = el.closest('[data-testid*="search"], [role="search"], [class*="search"]');
          const isInFooter = el.closest('footer');
          return !parent && !ariaLabel.toLowerCase().includes('search') && (isInFooter || el.closest('[data-testid*="conversation"]'));
        });
    } else if (type === 'media') {
      buttonClass = 'whatsapp-mic-btn-media';
      // Universal finder logic for "Right Popup" button
      // It should prioritize Media Caption, then fallback to Main Message, NEVER Search.
      const findTarget = () => {
        // 1. Media Caption Input (Standard)
        // 2. Any contenteditable in a dialog (Media View is usually a dialog)
        // 3. Caption input specifically by aria-label
        const media = document.querySelector('div[data-testid="media-caption-input"] div[contenteditable="true"]') ||
          document.querySelector('div[role="dialog"] div[contenteditable="true"]') ||
          document.querySelector('div[contenteditable="true"][aria-label*="caption"]') ||
          document.querySelector('div[contenteditable="true"][placeholder*="caption"]');

        if (media && media.offsetParent !== null) return media;

        // 2. Main (Footer) - Strict check to avoid search
        const main = Array.from(document.querySelectorAll('footer div[contenteditable="true"], div[contenteditable="true"][data-tab="10"]'))
          .find(el => {
            const inSide = el.closest('[id="side"]'); // Sidebar contains search
            const isSearch = el.closest('[role="search"]') || el.getAttribute('aria-label')?.toLowerCase().includes('search');
            return !inSide && !isSearch && el.offsetParent !== null;
          });
        return main;
      };

      whatsappInput = findTarget();
    }

    if (whatsappInput) {
      // Find the input container
      let inputContainer = whatsappInput.closest('footer') ||
        whatsappInput.closest('[role="textbox"]') ||
        whatsappInput.closest('div[contenteditable="false"]') ||
        whatsappInput.parentElement?.parentElement ||
        whatsappInput.parentElement;

      const micButton = document.createElement("button");
      micButton.className = buttonClass;
      micButton.innerHTML = ICONS.microphone;
      micButton.setAttribute('aria-label', 'Voice input');
      micButton.dataset.state = "idle";

      // Style the button
      micButton.style.cssText = `
        background-color: #1DA1F2;
        color: #54656f;
        border: none;
        border-radius: 50%;
        width: 36px;
        height: 36px;
        min-width: 36px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        margin: 0;
        flex-shrink: 0;
        transition: opacity 0.2s;
      `;

      // Try to insert into input container
      let inserted = false;

      // Force fixed positioning for media button as per user request
      if (type === 'media') {
        inserted = false; // Force fallback logic
      } else if (inputContainer && inputContainer !== document.body && inputContainer.tagName !== 'BODY') {
        // ... existing insertion logic for main button ...
        // But since main button is currently disabled, this part might not be reached for main.
        // However, we should preserve the logic structure for safety.

        // Start of original insertion logic
        try {
          // For main input, insert next to plus icon
          const plusIcon = inputContainer.querySelector('span[data-icon="plus"]')?.parentElement ||
            inputContainer.querySelector('span[data-icon="attach"]')?.parentElement ||
            inputContainer.querySelector('button[aria-label*="Attach"], button[aria-label*="attach"]') ||
            inputContainer.querySelector('button[aria-label*="Plus"], button[aria-label*="plus"]') ||
            inputContainer.querySelector('[role="button"][aria-label*="Attach"], [role="button"][aria-label*="attach"]') ||
            Array.from(inputContainer.querySelectorAll('[role="button"], button, span[data-icon]')).find(btn => {
              const icon = btn.querySelector('span[data-icon]');
              return icon && (icon.getAttribute('data-icon') === 'plus' || icon.getAttribute('data-icon') === 'attach');
            });

          if (plusIcon && plusIcon.parentElement) {
            if (plusIcon.nextSibling) {
              plusIcon.parentElement.insertBefore(micButton, plusIcon.nextSibling);
            } else {
              plusIcon.parentElement.appendChild(micButton);
            }
            inserted = true;
          } else {
            const buttonRow = inputContainer.querySelector('[role="button"]')?.parentElement ||
              inputContainer.querySelector('span[data-icon]')?.parentElement?.parentElement ||
              inputContainer.querySelector('div[role="toolbar"]') ||
              inputContainer;

            if (buttonRow && buttonRow !== whatsappInput) {
              const firstButton = Array.from(buttonRow.querySelectorAll('[role="button"], button, span[data-icon]?.parentElement')).find(btn => {
                return btn && btn.offsetParent !== null;
              });

              if (firstButton && firstButton.parentElement) {
                if (firstButton.nextSibling) {
                  firstButton.parentElement.insertBefore(micButton, firstButton.nextSibling);
                } else {
                  firstButton.parentElement.appendChild(micButton);
                }
                inserted = true;
              } else {
                if (buttonRow.firstChild) {
                  buttonRow.insertBefore(micButton, buttonRow.firstChild);
                } else {
                  buttonRow.appendChild(micButton);
                }
                inserted = true;
              }
            }
          }
        } catch (e) {
          log('Error inserting button into container:', e);
        }
      }

      // Fallback: fixed positioning
      if (!inserted) {
        const rect = whatsappInput.getBoundingClientRect();
        micButton.style.position = 'fixed';
        micButton.style.right = '20px';
        micButton.style.bottom = type === 'media' ? '70px' : '20px';
        micButton.style.zIndex = '99999';
        document.body.appendChild(micButton);
      }

      if (type === 'main') {
        mainButtonAdded = true;
      } else {
        mediaButtonAdded = true;
      }

      // Add click handler
      micButton.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (micButton.dataset.state !== "recording") {
          speechManager.start(micButton, {
            lang: "ur-PK",
            interimResults: false,
            maxAlternatives: 1,
            onResult: (text) => {
              try {
                // Get all potential inputs
                const allInputs = Array.from(document.querySelectorAll('div[contenteditable="true"]'));

                // Helper to check if an element is a search box
                const isSearchInput = (el) => {
                  const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase();
                  return el.closest('[role="search"]') ||
                    el.closest('[id="side"]') ||
                    ariaLabel.includes('search');
                };

                // Find Media Caption Input (Strict & Lexical-aware)
                const mediaInput = allInputs.find(el => {
                  if (isSearchInput(el)) return false;
                  if (el.closest('footer')) return false;

                  const ariaLabel = (el.getAttribute('aria-label') || '').toLowerCase();
                  const placeholder = (el.getAttribute('placeholder') || '').toLowerCase();
                  const dataTestid = (el.getAttribute('data-testid') || '').toLowerCase();
                  const isLexical = el.getAttribute('data-lexical-editor') === 'true';

                  const hasCaptionKeywords = ariaLabel.includes('caption') ||
                    placeholder.includes('caption') ||
                    dataTestid.includes('caption');

                  const isDialog = el.closest('[role="dialog"]');
                  const isMediaContainer = el.closest('[data-testid="media-caption-input"]') ||
                    el.closest('[class*="media"]');

                  // High confidence check: visible, non-footer, Lexical editor in a dialog or with caption keywords
                  return (isLexical || hasCaptionKeywords || isDialog || isMediaContainer) &&
                    (el.offsetParent !== null || el.getClientRects().length > 0);
                });

                // Find Main Chat Input
                const mainInput = allInputs.find(el => {
                  if (isSearchInput(el)) return false;
                  return el.closest('footer') && el.offsetParent !== null;
                });

                // Decide target based on button type
                let target = getBestInputTarget();

                if (!target) {
                  console.error('No valid input target found for speech');
                  return;
                }

                target.focus();

                // Use DataTransfer and paste event which is more reliable for Lexical/complex editors
                const dataTransfer = new DataTransfer();
                dataTransfer.setData("text/plain", text + " ");
                const pasteEvent = new ClipboardEvent("paste", {
                  clipboardData: dataTransfer,
                  bubbles: true,
                  cancelable: true,
                });

                target.dispatchEvent(pasteEvent);

                // Trigger input events as backup
                target.dispatchEvent(new InputEvent('input', { bubbles: true }));
                target.dispatchEvent(new Event('keyup', { bubbles: true }));

                log('Speech text inserted in WhatsApp input:', text);
              } catch (err) {
                console.error('Error inserting text for WhatsApp:', err);
              }
            }
          });
        } else {
          speechManager.stop();
        }
      });

      log(`WhatsApp ${type} mic button added`);
    }
  }

  // Try to add button immediately (with small delay to ensure DOM is ready)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(addMicToWhatsApp, 500);
    });
  } else {
    setTimeout(addMicToWhatsApp, 500);
  }

  // Set up observer to retry if button wasn't added
  const debouncedAddMic = debounce(() => {
    if ((!mediaButtonAdded && !document.querySelector(".whatsapp-mic-btn-media"))) {
      addMicToWhatsApp();
    }
  }, 500);

  // Observe the entire document for changes (WhatsApp is very dynamic)
  whatsappObserver = new MutationObserver(debouncedAddMic);
  whatsappObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributeOldValue: false,
    characterDataOldValue: false
  });
}
//#endregion

//#region Tone Prompts
let extensionConfigCache = null;
let pendingConfigPromise = null;

function getExtensionConfig() {
  if (extensionConfigCache) return Promise.resolve(extensionConfigCache);
  if (pendingConfigPromise) return pendingConfigPromise;

  pendingConfigPromise = new Promise(resolve => {
    try {
      if (!isExtensionValid()) {
        resolve({ tones: [], lengths: [] });
        pendingConfigPromise = null;
        return;
      }
      chrome.runtime.sendMessage({ action: "getConfig" }, (response) => {
        if (chrome.runtime.lastError || !response) {
          resolve({ tones: [], lengths: [] });
        } else {
          extensionConfigCache = response;
          resolve(response);
        }
        pendingConfigPromise = null;
      });
    } catch (e) {
      resolve({ tones: [], lengths: [] });
      pendingConfigPromise = null;
    }
  });

  return pendingConfigPromise;
}

// Prefetch config immediately
getExtensionConfig();

// Close dropdowns on outside click (registered once globally)
document.addEventListener("click", () => {
  document.querySelectorAll(".popup-list").forEach(l => l.classList.add("hidden"));
  document.querySelectorAll(".popup-wrapper").forEach(w => w.classList.remove("open"));
});

function getComposerScope(element) {
  if (!element) return null;
  return (
    element.closest('[data-composer]') ||
    element.closest('[data-testid="tweetTextarea_0_Wrapper"]') ||
    element.closest('form') ||
    element.closest('[role="dialog"]') ||
    element.closest('article') ||
    element.parentElement
  );
}

function cleanDuplicateToneSelectors() {
  // 1. Remove duplicate containers within the same toolbar element
  document.querySelectorAll('[data-testid="toolBar"]').forEach(tb => {
    const containers = tb.querySelectorAll('.tone-selector-container');
    if (containers.length > 1) {
      for (let i = 1; i < containers.length; i++) {
        containers[i].remove();
      }
    }
  });

  // 2. Remove immediate sibling duplicates
  document.querySelectorAll('.tone-selector-container + .tone-selector-container').forEach(el => {
    el.remove();
  });

  // 3. Remove duplicate containers within the same composer scope
  const seenScopes = new Set();
  document.querySelectorAll('.tone-selector-container').forEach(container => {
    const scope = getComposerScope(container) || container.parentElement;
    if (scope) {
      if (seenScopes.has(scope)) {
        container.remove();
      } else {
        seenScopes.add(scope);
      }
    }
  });
}

function findComposerToolbars() {
  // Mount below the native controls without changing X's toolbar.
  const modern = Array.from(document.querySelectorAll('[data-composer]'))
    .filter(scope => getComposerInput(scope));
  const legacyCandidates = Array.from(document.querySelectorAll('[data-testid="toolBar"]'))
    .filter(tb => !tb.closest('[data-composer]'));
  const legacy = legacyCandidates.filter(tb =>
    !legacyCandidates.some(other => other !== tb && other.contains(tb)));
  const toolbars = [...modern, ...legacy];
  if (toolbars.length) return toolbars;
  return Array.from(document.querySelectorAll('[class="css-175oi2r r-1iusvr4 r-16y2uox r-1777fci r-1h8ys4a r-1bylmt5 r-13tjlyg r-7qyjyx r-1ftll1t"]'));
}

async function appendToneSelector(toolbar) {
  if (!toolbar) return;

  const composerScope = getComposerScope(toolbar);

  // Synchronous guard checks:
  if (
    toolbar.dataset.tonePending === "true" ||
    toolbar.dataset.toneInjected === "true" ||
    toolbar.querySelector(".tone-selector-container") ||
    toolbar.closest(".tone-selector-container") ||
    (composerScope && (composerScope.querySelector(".tone-selector-container") || composerScope.dataset.tonePending === "true"))
  ) {
    return;
  }

  // Mark pending SYNCHRONOUSLY to prevent duplicate async invocations
  toolbar.dataset.tonePending = "true";
  if (composerScope) composerScope.dataset.tonePending = "true";

  // Fetch config (uses memory cache if already fetched)
  const config = await getExtensionConfig();

  // Safety re-check after await
  if (
    toolbar.querySelector(".tone-selector-container") ||
    (composerScope && composerScope.querySelector(".tone-selector-container")) ||
    toolbar.dataset.toneInjected === "true"
  ) {
    delete toolbar.dataset.tonePending;
    if (composerScope) delete composerScope.dataset.tonePending;
    toolbar.dataset.toneInjected = "true";
    return;
  }

  const container = document.createElement("div");
  container.className = "tone-selector-container";

  const createDropdown = (id, options, type) => {
    const wrapper = document.createElement("div");
    wrapper.className = "popup-wrapper";
    wrapper.id = `${id}Wrapper`;

    const iconKey = type.toLowerCase() === 'tone' ? 'tone' : 'length';

    // Create button trigger
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "popup-trigger-btn";
    trigger.innerHTML = `<span class="popup-trigger-text">${type[0]}</span>`; // Initial placeholder, strictly text
    trigger.title = `Select ${type}`;

    // Create popup list
    const list = document.createElement("div");
    list.className = "popup-list hidden";

    options.forEach(opt => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "popup-item";
      item.dataset.value = opt.id;
      item.innerHTML = `<span>${opt.label}</span>`;

      // Highlight selection logic if needed, but for now just click
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        selectItem(opt);
        list.classList.add("hidden");
        wrapper.classList.remove("open");
      });
      list.appendChild(item);
    });

    // Helper to update trigger content
    const updateTrigger = (label) => {
      trigger.innerHTML = `<span class="popup-trigger-text">${label}</span><svg class="dropdown-arrow-icon" viewBox="0 0 24 24" width="12" height="12"><path d="M7 10l5 5 5-5z" fill="currentColor"/></svg>`;
    };

    // Initial State (Default to first option or placeholder)
    if (options.length > 0) {
      updateTrigger(options[options.length - 1].label); // Default to last (often 'Optimal' or similar) logic handled later by restore, but set initial visuals here
    }

    const selectItem = (opt) => {
      // Update wrapper value
      wrapper.dataset.value = opt.id;

      // Update Visuals
      updateTrigger(opt.label);

      // Trigger change event for storage save
      const event = new CustomEvent("change", { detail: opt.id });
      wrapper.dispatchEvent(event);
    };

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = !list.classList.contains("hidden");

      // Close all other popups
      document.querySelectorAll(".popup-list").forEach(l => l.classList.add("hidden"));
      document.querySelectorAll(".popup-wrapper").forEach(w => w.classList.remove("open"));
      document.querySelectorAll(".premium-dropdown-list").forEach(l => l.classList.add("hidden")); // Legacy support cleanup

      if (!isOpen) {
        list.classList.remove("hidden");
        wrapper.classList.add("open");
      }
    });

    wrapper.appendChild(trigger);
    wrapper.appendChild(list);

    // Add a hidden value getter to mimic select
    Object.defineProperty(wrapper, 'value', {
      get: function () { return this.dataset.value; },
      set: function (val) {
        const opt = options.find(o => o.id === val);
        if (opt) selectItem(opt);
      }
    });

    return wrapper;
  };

  const toneDrop = createDropdown("toneSelect", config.tones, "Tone");
  const lengthDrop = createDropdown("lengthSelect", config.lengths, "Length");

  container.innerHTML = `
    <textarea id="customPrompt" style="padding: 10px;" placeholder="What's on your mind? (Optional custom prompt)"></textarea>
    <div class="controls-row">
      <button type="button" class="generate-reply-btn animate-click" datatestid="generateReplyButton">
        Generate
      </button>
    </div>
  `;

  const row = container.querySelector(".controls-row");
  row.prepend(toneDrop);
  row.prepend(lengthDrop);

  const micButtonEl = document.createElement("button");
  micButtonEl.type = "button";
  micButtonEl.className = "mic-btn";
  micButtonEl.title = "Urdu Voice Input";
  micButtonEl.setAttribute("aria-label", "Urdu Voice Input");
  micButtonEl.innerHTML = ICONS.microphone;

  const controlsRow = container.querySelector(".controls-row");
  const generateBtn = container.querySelector(".generate-reply-btn");

  controlsRow.insertBefore(micButtonEl, generateBtn);
  controlsRow.insertBefore(toneDrop, micButtonEl);
  controlsRow.insertBefore(lengthDrop, toneDrop);

  // Final guard check right before appending
  if (
    toolbar.querySelector(".tone-selector-container") ||
    (composerScope && composerScope.querySelector(".tone-selector-container"))
  ) {
    delete toolbar.dataset.tonePending;
    if (composerScope) delete composerScope.dataset.tonePending;
    toolbar.dataset.toneInjected = "true";
    return;
  }

  toolbar.appendChild(container);
  delete toolbar.dataset.tonePending;
  if (composerScope) delete composerScope.dataset.tonePending;
  toolbar.dataset.toneInjected = "true";

  cleanDuplicateToneSelectors();

  //#region Mic Setting

  const micButton = container.querySelector(".mic-btn");
  micButton.dataset.state = "idle";

  // Mic button event listener
  micButton.addEventListener("click", () => {
    if (micButton.dataset.state !== "recording") {
      startUrduVoiceInput(micButton, composerScope);
    } else {
      speechManager.stop();
    }
  });

  // Double-space shortcut (optimized - only when focused on input)
  let spacePressCount = 0;
  let spaceTimeout;

  const targetInput = getComposerInput(composerScope);
  if (targetInput) {
    targetInput.addEventListener("keydown", (event) => {
      if (event.code === "Space") {
        spacePressCount++;

        if (spacePressCount === 2) {
          event.preventDefault();
          micButton.click();
          spacePressCount = 0;
        }

        clearTimeout(spaceTimeout);
        spaceTimeout = setTimeout(() => {
          spacePressCount = 0;
        }, 300);
      }
    });
  }

  const customPromptTextarea = container.querySelector("#customPrompt");
  const toneSelect = toneDrop;
  const lengthSelect = lengthDrop;
  const generateButton = container.querySelector(".generate-reply-btn");

  let isGenerating = false;

  // Restore last selected values using cache
  storageCache.waitForInit().then(() => {
    const lastTone = storageCache.get("lastTone");
    const lastLength = storageCache.get("lastLength");
    const selectedColor = storageCache.get("selectedColor", "#1da1f2");

    if (lastTone && config.tones.some(o => o.id === lastTone)) {
      toneSelect.value = lastTone;
    } else if (config.tones.length > 0) {
      toneSelect.value = config.tones[config.tones.length - 1].id; // Default to Optimal
    }

    if (lastLength && config.lengths.some(o => o.id === lastLength)) {
      lengthSelect.value = lastLength;
    } else if (config.lengths.length > 0) {
      lengthSelect.value = config.lengths[1].id; // Default to As Tweet
    }
    applyColor(selectedColor);
  });

  // Save selections on change
  toneSelect.addEventListener("change", (e) => {
    chrome.storage.sync.set({ lastTone: e.detail });
  });

  lengthSelect.addEventListener("change", (e) => {
    chrome.storage.sync.set({ lastLength: e.detail });
  });

  generateButton.addEventListener("click", async () => {
    if (isGenerating) return;

    isGenerating = true;
    generateButton.innerHTML = `Thinking...`;
    generateButton.disabled = true;

    const tone = toneSelect.value;
    const length = lengthSelect.value;
    const customPrompt = customPromptTextarea.value.trim();
    const threadContext = getTweetThreadContext(composerScope);
    const { accountUserName, accountName } = getReplyAccountDetails(composerScope);

    const replyInput = getComposerInput(composerScope);
    if (replyInput) {
      replyInput.focus();
      // Clear previous if user wants, or keep it. Let's clear for a fresh start.
      // replyInput.innerText = ""; 
    }

    const port = chrome.runtime.connect({ name: "replyStreaming" });

    port.onDisconnect.addListener(() => {
      if (!isGenerating) return;
      isGenerating = false;
      generateButton.disabled = false;
      generateButton.textContent = "Generate";
      showCleanErrorBanner(chrome.runtime.lastError?.message || "Generation connection closed. Please try again.");
    });

    port.onMessage.addListener((response) => {
      if (response.error) {
        isGenerating = false;
        generateButton.disabled = false;
        generateButton.textContent = "Generate";
        showCleanErrorBanner(response.error);
        port.disconnect();
      } else if (response.done) {
        isGenerating = false;
        generateButton.disabled = false;
        generateButton.innerHTML = `Generate`;
        insertStreamingChunk("", response.fullReply); // Insertion happens here
        const defaultColor = storageCache.get("selectedColor", "#1da1f2");
        generateButton.style.backgroundColor = defaultColor;
        port.disconnect();
      }
    });

    port.postMessage({
      action: "generateReply",
      text: threadContext,
      customPrompt: customPrompt,
      tone: tone,
      lang: "The response language should strictly match the language of the tweet",
      length: length,
      accountName: accountName,
      accountUserName: accountUserName,
    });
  });

  function insertStreamingChunk(chunk, fullReply) {
    insertIntoEditor(getComposerInput(composerScope), filterResponse(fullReply));
  }


  function applyColor(color) {
    document.documentElement.style.setProperty("--model-color", color);
    document.querySelectorAll(".tone-selector-container").forEach(toolbar => {
      toolbar.style.borderColor = color;
    });
    document.querySelectorAll(".generate-reply-btn").forEach(btn => {
      btn.style.backgroundColor = color;
      btn.style.color = "#fff";
    });
  }

  function showCleanErrorBanner(rawError) {
    const cleanMsg = formatCleanError(rawError);
    const existing = document.querySelector(".x-reply-clean-error-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "x-reply-clean-error-toast";
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 999999;
      background: rgba(220, 38, 38, 0.95);
      color: #ffffff;
      padding: 12px 18px;
      border-radius: 14px;
      font-size: 13px;
      font-weight: 700;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
      display: flex;
      align-items: center;
      gap: 12px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(10px);
    `;

    toast.innerHTML = `
      <span style="font-size: 16px;">⚠️</span>
      <span style="line-height: 1.4;">${cleanMsg}</span>
      <button style="background: transparent; border: none; color: rgba(255,255,255,0.9); cursor: pointer; font-size: 18px; font-weight: bold; margin-left: 6px; padding: 0; line-height: 1;">&times;</button>
    `;

    const closeBtn = toast.querySelector("button");
    closeBtn.onclick = () => toast.remove();

    document.body.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.4s ease";
        setTimeout(() => toast.remove(), 400);
      }
    }, 6000);
  }

  function formatCleanError(error) {
    if (!error) return "An unexpected error occurred. Please try again.";
    let message = typeof error === "string" ? error : (error.message || JSON.stringify(error));

    if (message.includes("{") && message.includes("}")) {
      try {
        const jsonStart = message.indexOf("{");
        const jsonEnd = message.lastIndexOf("}") + 1;
        const parsed = JSON.parse(message.substring(jsonStart, jsonEnd));
        if (parsed.error?.message) message = parsed.error.message;
        else if (parsed.error) message = typeof parsed.error === "string" ? parsed.error : JSON.stringify(parsed.error);
      } catch (e) {}
    }

    const lower = message.toLowerCase();

    if (lower.includes("license not activated") || lower.includes("not activated")) {
      return "License not activated. Please open the extension popup to activate.";
    }
    if (lower.includes("api key not set") || lower.includes("select an api key")) {
      return "API Key missing. Please set your API key in the extension popup.";
    }
    if (lower.includes("invalid_api_key") || lower.includes("incorrect api key") || lower.includes("401")) {
      return "Invalid API Key. Please check your key in extension settings.";
    }
    if (lower.includes("429") || lower.includes("rate_limit") || lower.includes("quota exceeded") || lower.includes("resource_exhausted")) {
      return "Rate limit or quota exceeded. Please try again in a moment.";
    }
    if (lower.includes("500") || lower.includes("502") || lower.includes("503") || lower.includes("504")) {
      return "AI Service temporarily unavailable. Please try again shortly or switch providers.";
    }
    if (lower.includes("failed to fetch") || lower.includes("networkerror") || lower.includes("net::err")) {
      return "Network error. Please check your internet connection.";
    }
    if (lower.includes("ollama error") || lower.includes("ollama not responding") || lower.includes("connection refused")) {
      return "Unable to connect to Ollama. Make sure Ollama is running locally.";
    }

    message = message.replace(/^(\w+\s*Error:\s*\d*\s*-\s*)+/i, "");
    message = message.replace(/^API Error:\s*/i, "");
    message = message.replace(/^HTTP \d+:\s*/i, "");
    message = message.trim();

    return message || "Failed to generate reply. Please try again.";
  }
}

//#region Screenshot
function insertCopyTweetButton() {
  const shareButtons = document.querySelectorAll('[aria-label="Share post"], article [data-engagement-action="share"]');

  shareButtons.forEach((shareButton) => {
    const parent = shareButton.parentNode;

    if (!parent.querySelector(".copy-tweet-btn")) {

      const copyTweetButton = document.createElement("button");
      copyTweetButton.type = "button";
      copyTweetButton.title = "Copy post text";
      copyTweetButton.setAttribute("aria-label", "Copy post text");
      copyTweetButton.className = "copy-tweet-btn";
      copyTweetButton.innerHTML = ICONS.copy;
      copyTweetButton.style.cssText = `
        padding: 6px;
        color: white;
        border: none;
        border-radius: 30px;
        cursor: pointer;
        margin-left: 8px;
        font-size: 14px;
      `;
      copyTweetButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        copyTweetText(copyTweetButton, shareButton);
      });

      /*
      const screenshotButton = document.createElement("button");
      screenshotButton.className = "screenshot-btn";
      screenshotButton.innerHTML = ICONS.camera;
      screenshotButton.style.cssText = `
        padding: 6px;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        margin-left: 8px;
        font-size: 14px;
        background-color: transparent;
      `;
      screenshotButton.addEventListener("click", () => captureTweetScreenshot(screenshotButton));
      */

      parent.insertBefore(copyTweetButton, shareButton.nextSibling);
      // parent.insertBefore(screenshotButton, shareButton.nextSibling);
    }
  });
}


function copyTweetText(button, shareButton) {
  const tweetText = getTweetContextFromShareButton(shareButton);
  if (tweetText) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tweetText).then(() => {
        log("Tweet text copied to clipboard:", tweetText);
        button.innerHTML = ICONS.check;
        button.style.color = "green";
        // showSuccessMessage("Text Copied to clipboard!")
        setTimeout(() => {
          button.innerHTML = ICONS.copy;
          button.style.color = "";
        }, 4000);
      }).catch(err => {
        console.error("Failed with navigator.clipboard, trying fallback:", err);
        copyWithFallback(tweetText, button);
      });
    } else {
      copyWithFallback(tweetText, button);
    }
  } else {
    console.error("No tweet text found to copy!");
    // showSuccessMessage("No tweet text found to copy!");
  }
}

function copyWithFallback(tweetText, button) {
  const textarea = document.createElement("textarea");
  textarea.value = tweetText;
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    document.execCommand("copy");
    log("Tweet text copied to clipboard (fallback):", tweetText);
    button.innerHTML = ICONS.check;
    button.style.color = "green";
    // showSuccessMessage("Text Copied to clipboard!")
    setTimeout(() => {
      button.innerHTML = ICONS.copy;
      button.style.color = "";
    }, 4000);
  } catch (err) {
    console.error("Failed to copy tweet text with fallback:", err);
    // showSuccessMessage("Failed to copy tweet text")
  } finally {
    document.body.removeChild(textarea);
  }
}

// Observers and Initialization
const debouncedAppendToneSelector = debounce(() => {
  cleanDuplicateToneSelectors();

  const toolbars = findComposerToolbars();
  toolbars.forEach(toolbar => {
    const composerScope = getComposerScope(toolbar);
    const hasExistingContainer =
      toolbar.querySelector(".tone-selector-container") ||
      (composerScope && composerScope.querySelector(".tone-selector-container")) ||
      toolbar.dataset.tonePending === "true" ||
      toolbar.dataset.toneInjected === "true";

    if (!hasExistingContainer && !toolbar.querySelector(".mic-btn")) {
      appendToneSelector(toolbar);
    }
  });

  syncTheme();
}, 300);

const debouncedInsertCopyTweetButton = debounce(() => {
  insertCopyTweetButton();
}, 300);

const observer = new MutationObserver(debouncedAppendToneSelector);
const observer3 = new MutationObserver(debouncedInsertCopyTweetButton);

observer.observe(document.body, { childList: true, subtree: true });
observer3.observe(document.body, { childList: true, subtree: true });

// Initialize WhatsApp mic button independently (runs on WhatsApp pages)
initializeWhatsAppMicButton();

// Theme Sync Logic
function syncTheme() {
  const containers = document.querySelectorAll(".tone-selector-container");
  if (!containers.length) return;

  const isDark = getComputedStyle(document.body).backgroundColor !== "rgb(255, 255, 255)";

  containers.forEach(container => {
    if (isDark) {
      container.style.background = "rgba(255, 255, 255, 0.03)";
      container.style.borderColor = "rgba(255, 255, 255, 0.08)";
      container.style.color = "white";
      container.querySelectorAll("select").forEach(s => {
        s.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
        s.style.color = "white";
        s.style.backgroundImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`;
      });
    } else {
      container.style.background = "rgba(0, 0, 0, 0.03)";
      container.style.borderColor = "rgba(0, 0, 0, 0.08)";
      container.style.color = "#0f1419";
      container.querySelectorAll("select").forEach(s => {
        s.style.backgroundColor = "rgba(0, 0, 0, 0.05)";
        s.style.color = "#0f1419";
        s.style.backgroundImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%230f1419'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`;
      });
    }
  });
}

// Watch for theme changes
const themeObserver = new MutationObserver(syncTheme);
themeObserver.observe(document.body, { attributes: true, attributeFilter: ["style", "class"] });

// ── Grok Page Auto-Fill & Auto-Send ──────────────────────────────
function handleGrokAutoFill() {
  if (!window.location.href.includes("/i/grok")) return;
  if (!isExtensionValid()) return;

  try {
    chrome.storage.local.get(["autoFillGrokPrompt"], (data) => {
      if (!isExtensionValid()) return;
      const promptText = data?.autoFillGrokPrompt;
      if (!promptText) return;

      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        const textarea = document.querySelector('textarea[placeholder*="Ask"], textarea[placeholder*="Grok"], textarea');

        if (textarea) {
          clearInterval(interval);
          if (isExtensionValid()) {
            chrome.storage.local.remove(["autoFillGrokPrompt"]);
          }

          try {
            textarea.focus();
            const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
            if (nativeSetter) {
              nativeSetter.call(textarea, promptText);
            } else {
              textarea.value = promptText;
            }
            textarea.dispatchEvent(new Event("input", { bubbles: true }));
            textarea.dispatchEvent(new Event("change", { bubbles: true }));

            // Auto-click Grok send button (button[aria-label="Grok something"])
            setTimeout(() => {
              const sendBtn = document.querySelector('button[aria-label="Grok something"]') ||
                              textarea.closest("form, div")?.querySelector('button[type="button"]:has(svg)');
              if (sendBtn) {
                sendBtn.click();
              }
            }, 600);
          } catch (err) {
            console.error("Grok auto-fill error:", err);
          }
        }

        if (attempts > 30) clearInterval(interval);
      }, 400);
    });
  } catch (err) {}
}

// Execute on script load and SPA navigation
handleGrokAutoFill();
