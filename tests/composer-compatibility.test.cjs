const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../chrome-extension/contentScript.bundle.js'), 'utf8');
const backgroundSource = fs.readFileSync(require('node:path').join(__dirname, '../chrome-extension/background.js'), 'utf8');
function section(start, end) { return source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start))); }
class Textarea {
  constructor(value = '') { this.value = value; this.selectionStart = this.selectionEnd = value.length; this.isConnected = true; this.tagName = 'TEXTAREA'; this.events = []; }
  get value() { return this.text; }
  set value(value) { this.text = value; }
  focus() { this.focused = true; }
  setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; }
  dispatchEvent(event) { this.events.push(event); }
}
function harness(extra = {}) {
  const context = vm.createContext({ HTMLTextAreaElement: Textarea, Event, console,
    DataTransfer: class { setData(type, text) { this[type] = text; } },
    ClipboardEvent: class { constructor(type, options) { this.type = type; Object.assign(this, options); } },
    document: { querySelectorAll: () => [] }, location: { pathname: '/home' },
    extractTextWithEmojis: el => el.text, ...extra });
  vm.runInContext(section('const X_EDITOR_SELECTOR', '// Utility: Find the best input target') +
    section('function isExpectedSpeechScript', '// Speech Recognition Manager') +
    section('function getPostTextElement', 'function getReplyAccountDetails') +
    section('function findComposerToolbars', 'async function appendToneSelector'), context);
  return context;
}
test('generated text replaces the selected range and emits a bubbling input event', () => {
  const c = harness(); const editor = new Textarea('hello old world');
  editor.setSelectionRange(6, 9); c.insertIntoEditor(editor, 'new');
  assert.equal(editor.value, 'hello new world');
  assert.equal(editor.selectionStart, 9);
  assert.equal(editor.events[0].type, 'input'); assert.equal(editor.events[0].bubbles, true);
});
test('legacy contenteditable receives paste and detached editors are ignored', () => {
  const c = harness(); const editor = new Textarea(); editor.tagName = 'DIV';
  c.insertIntoEditor(editor, 'reply');
  assert.equal(editor.events[0].type, 'paste');
  assert.equal(editor.events[0].clipboardData['text/plain'], 'reply');
  editor.isConnected = false; c.insertIntoEditor(editor, 'later');
  assert.equal(editor.events.length, 1);
});
test('composer lookup keeps reply insertion separate from home and custom prompt', () => {
  const c = harness(); const home = new Textarea(); const reply = new Textarea();
  const scope = { querySelector: selector => { assert.match(selector, /:not\(#customPrompt\)/); return reply; } };
  c.insertIntoEditor(c.getComposerInput(scope), 'reply only');
  assert.equal(reply.value, 'reply only'); assert.equal(home.value, '');
});
test('modern and legacy composers are both found without nested legacy duplication', () => {
  const modern = { querySelector: () => ({}) };
  const nested = { closest: () => modern }; const legacy = { closest: () => null, contains: () => false };
  const c = harness({ document: { querySelectorAll: selector => selector === '[data-composer]' ? [modern] : [nested, legacy] } });
  const result = c.findComposerToolbars(); assert.equal(result.length, 2);
  assert.equal(result[0], modern); assert.equal(result[1], legacy);
});
test('reply dialog context includes its parent and quote, not the home feed', () => {
  const dialog = { querySelectorAll: selector => selector.startsWith('article') ? [] : [{text:'Selected post'}, {text:'Quoted text'}] };
  const c = harness({ document: { querySelectorAll: () => { throw Error('Read background feed'); } } });
  assert.equal(c.getTweetThreadContext({closest: () => dialog}), 'Current Post: Selected post\n\nQuoted Post: Quoted text');
});
test('home generation has no arbitrary feed context', () => {
  const c = harness(); assert.equal(c.getTweetThreadContext({closest: () => null}), '');
});
test('status context excludes replies below the selected post', () => {
  const post = (path, text) => ({ querySelector: () => ({text}), querySelectorAll: () => [{pathname:path, querySelector: () => ({})}] });
  const c = harness({ location: {pathname:'/user/status/2'}, document: {querySelectorAll: () => [post('/user/status/1','Parent'),post('/user/status/2','Current'),post('/user/status/3','Unrelated reply')]} });
  assert.equal(c.getTweetThreadContext({closest:()=>null}), 'Parent Post: Parent\n\nCurrent Post: Current');
});
test('microphone start, transcription callback and stop work without real recording', async () => {
  class Recognition { start() { this.onstart(); } stop() {} }
  const c = harness({ window: {SpeechRecognition:Recognition}, navigator:{},
    ICONS:{stop:'stop',microphone:'mic'}, showNotification:()=>{},
    DASH_REPLACEMENT_REGEX:/\bDash\b/g, setTimeout, clearTimeout, clearInterval });
  vm.runInContext(section('class SpeechRecognitionManager', 'const speechManager') + '\nglobalThis.Manager = SpeechRecognitionManager;', c);
  const manager = new c.Manager(); const editor = new Textarea();
  const button = {dataset:{},classList:{add(){},remove(){}}};
  await manager.start(button, {lang:'ur-PK',onResult:text=>c.insertIntoEditor(editor,text)});
  assert.equal(manager.recognition.lang, 'ur-PK');
  assert.equal(button.dataset.state,'recording');
  manager.recognition.onresult({results:[[{transcript:'Kjava, the mener leader'}]]});
  assert.equal(editor.value, '');
  manager.recognition.onresult({results:[[{transcript:'\u06cc\u06c1 \u0635\u0631\u0641 \u0645\u0627\u0626\u06cc\u06a9 \u06a9\u0627 \u0679\u06cc\u0633\u0679 \u06c1\u06d2'}]]});
  assert.equal(editor.value,'\u06cc\u06c1 \u0635\u0631\u0641 \u0645\u0627\u0626\u06cc\u06a9 \u06a9\u0627 \u0679\u06cc\u0633\u0679 \u06c1\u06d2');
  manager.stop(); assert.equal(button.dataset.state,'idle');
});

test('Brave microphone uses the recorder transcription path', async () => {
  class Recognition { constructor() { throw new Error('native speech must not start in Brave'); } }
  const c = harness({window:{SpeechRecognition:Recognition},navigator:{brave:{isBrave:async()=>true}},
    setTimeout,clearTimeout,clearInterval});
  vm.runInContext(section('class SpeechRecognitionManager', 'const speechManager') + '\nglobalThis.Manager = SpeechRecognitionManager;', c);
  const manager = new c.Manager();
  const button = {dataset:{}};
  const config = {lang:'ur-PK'};
  manager.startMediaRecorder = async (receivedButton, receivedConfig) => {
    assert.equal(receivedButton, button);
    assert.equal(receivedConfig, config);
    manager.recordingMode = 'mediaRecorder';
  };
  await manager.start(button, config);
  assert.equal(manager.recordingMode, 'mediaRecorder');
  assert.equal(manager.recognition, null);
});

test('Urdu dictation rejects Latin-only recognition and requests accurate Groq model', () => {
  const c = harness();
  assert.equal(c.isExpectedSpeechScript('Kjava, the mener leader', 'ur-PK'), false);
  assert.equal(c.isExpectedSpeechScript('یہ درست اردو متن ہے', 'ur-PK'), true);
  assert.equal(c.isExpectedSpeechScript('English words', 'en-US'), true);
  const b = vm.createContext({});
  vm.runInContext(backgroundSource.slice(backgroundSource.indexOf('function getGroqSpeechSettings'), backgroundSource.indexOf('const CONFIG')), b);
  const urdu = b.getGroqSpeechSettings('ur-PK');
  assert.equal(urdu.model, 'whisper-large-v3');
  assert.equal(urdu.language, 'ur');
  assert.match(urdu.prompt, /[\u0621-\u064A]/u);
  assert.equal(b.getGroqSpeechSettings('en-US').model, 'whisper-large-v3-turbo');
});

test('copy text lookup supports both post layouts', () => {
  const c = harness(); const modernText = {text:'Modern post'}; const legacyText = {text:'Legacy post'};
  assert.equal(c.getPostTextElement({querySelector: selector => selector.includes('tweetText') ? legacyText : null}), legacyText);
  assert.equal(c.getPostTextElement({querySelector: selector => selector.includes('[lang]') ? modernText : null}), modernText);
});
function streamingHarness() {
  const listeners = {};
  const c = vm.createContext({
    isGenerating: true,
    generateButton: { disabled: true, textContent: 'Thinking...', style: {} },
    chrome: { runtime: {} },
    storageCache: { get: () => '#1da1f2' },
    showCleanErrorBanner: message => { c.error = message; },
    insertStreamingChunk: (chunk, reply) => { c.reply = reply; },
    port: {
      onMessage: { addListener: fn => { listeners.message = fn; } },
      onDisconnect: { addListener: fn => { listeners.disconnect = fn; } },
      disconnect: () => { c.disconnected = true; }
    }
  });
  vm.runInContext(section('    port.onDisconnect.addListener', '    port.postMessage({'), c);
  return { c, listeners };
}
test('terminal stream response is handled even when it also contains a chunk', () => {
  const {c, listeners} = streamingHarness();
  listeners.message({chunk:'last chunk', done:true, fullReply:'complete reply'});
  assert.equal(c.reply, 'complete reply');
  assert.equal(c.isGenerating, false);
  assert.equal(c.generateButton.disabled, false);
  assert.equal(c.disconnected, true);
});
test('generation errors reset the control and show the reason', () => {
  const {c, listeners} = streamingHarness();
  listeners.message({error:'License not activated'});
  assert.equal(c.error, 'License not activated');
  assert.equal(c.generateButton.disabled, false);
  assert.equal(c.isGenerating, false);
});
test('unexpected port closure releases the generate control', () => {
  const {c, listeners} = streamingHarness();
  listeners.disconnect();
  assert.equal(c.generateButton.disabled, false);
  assert.match(c.error, /connection closed/);
});
test('native speech end cannot stop the AI fallback recorder', async () => {
  class Recognition { start() { this.onstart(); } stop() {} }
  const c = harness({ window: {SpeechRecognition:Recognition}, navigator:{},
    ICONS:{stop:'stop',microphone:'mic'}, showNotification:()=>{}, DEBUG:false,
    DASH_REPLACEMENT_REGEX:/\bDash\b/g, setTimeout, clearTimeout, clearInterval });
  vm.runInContext(section('class SpeechRecognitionManager', 'const speechManager') + '\nglobalThis.Manager = SpeechRecognitionManager;', c);
  const manager = new c.Manager();
  const button = {dataset:{},classList:{add(){},remove(){}}};
  const config = {lang:'ur-PK',onResult:()=>{}};
  let recorderStops = 0;
  manager.startMediaRecorder = async (target, options) => {
    assert.equal(target, button);
    assert.equal(options.lang, 'ur-PK');
    manager.recordingMode = 'mediaRecorder';
    manager.isRecording = true;
    manager.mediaRecorder = {state:'recording',stop(){recorderStops++;}};
    button.dataset.state = 'recording';
  };
  await manager.start(button, config);
  const native = manager.recognition;
  await native.onerror({error:'network'});
  native.onend();
  assert.equal(manager.isRecording, true);
  assert.equal(recorderStops, 0);
  assert.equal(button.dataset.state, 'recording');
});

test('Urdu dictation enters only the selected reply composer', () => {
  const c = harness();
  const reply = new Textarea();
  const prompt = new Textarea();
  const scope = {querySelector: () => reply};
  c.insertSpeechIntoComposer('  یہ میرا جواب ہے  ', scope);
  assert.equal(reply.value, 'یہ میرا جواب ہے');
  assert.equal(reply.events[0].type, 'input');
  assert.equal(prompt.value, '');
  c.insertSpeechIntoComposer('   ', scope);
  assert.equal(reply.value, 'یہ میرا جواب ہے');
});

test('X microphone uses Urdu even when an older saved preference is English', () => {
  const c = harness();
  const editor = new Textarea();
  const scope = {querySelector: () => editor};
  const button = {};
  let receivedConfig;
  c.speechManager = {start(receivedButton, config) {
    assert.equal(receivedButton, button);
    receivedConfig = config;
  }};
  c.storageCache = {get: () => 'en-US'};
  c.startUrduVoiceInput(button, scope);
  assert.equal(receivedConfig.lang, 'ur-PK');
  receivedConfig.onResult('یہ اردو عبارت ہے');
  assert.equal(editor.value, 'یہ اردو عبارت ہے');
});
test('microphone stops after three seconds of calibrated silence', () => {
  let now = 0;
  let sample = 129; // quiet microphone baseline, roughly 0.008 RMS
  let tick;
  class AudioContext {
    state = 'running';
    createMediaStreamSource() { return {connect(){}}; }
    createAnalyser() { return {fftSize:512, getByteTimeDomainData(data){data.fill(sample)}}; }
    close() { this.state = 'closed'; }
  }
  const c = harness({window:{AudioContext},Date:{now:()=>now},setInterval:fn=>{tick=fn;return 1},clearInterval:()=>{},console,DEBUG:false});
  vm.runInContext(section('class SpeechRecognitionManager', 'const speechManager') + '\nglobalThis.Manager = SpeechRecognitionManager;', c);
  const manager = new c.Manager();
  manager.audioStream = {};
  manager.isRecording = true;
  let stops = 0;
  manager.stop = () => {stops++;manager.isRecording=false};
  manager._startSilenceDetection();
  tick(); // establish background level
  now = 500; sample = 135; tick(); // speech
  now = 1000; sample = 129; tick();
  now = 4000; tick(); // three seconds of quiet
  assert.equal(stops, 1);
});

test('silent recording is discarded without transcription', () => {
  let now = 0;
  let tick;
  class AudioContext {
    state = 'running';
    createMediaStreamSource() { return {connect(){}}; }
    createAnalyser() { return {fftSize:512, getByteTimeDomainData(data){data.fill(128)}}; }
    close() { this.state = 'closed'; }
  }
  const c = harness({window:{AudioContext},Date:{now:()=>now},setInterval:fn=>{tick=fn;return 1},clearInterval:()=>{},console,DEBUG:false});
  vm.runInContext(section('class SpeechRecognitionManager', 'const speechManager') + '\nglobalThis.Manager = SpeechRecognitionManager;', c);
  const manager = new c.Manager();
  manager.audioStream = {};
  manager.isRecording = true;
  let aborted;
  manager.stop = value => {aborted=value;manager.isRecording=false};
  manager._startSilenceDetection();
  tick();
  now = 6000; tick();
  assert.equal(aborted, true);
});
