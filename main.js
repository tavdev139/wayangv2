import { Renderer, STAGE_W, STAGE_H } from './renderer.js';
import { Puppet } from './rig.js?v=20261217-physical-natural-rods';
import { CHARACTERS, CHARACTER_LIST, CHARACTER_LORE, DEFAULT_CHARACTER, DEFAULT_PAIR, characterTextures } from './characters.js';
import { HandTracker } from './tracking.js?v=20261129-web-music-angklung-initfix';
import { Controller } from './controller.js?v=20261129-web-music-angklung-initfix';
import { BackgroundMusic, BeatClock } from './audio.js';
import { Affine, clamp, noise1, smoothstep } from './math.js';
import { STORIES, storyInputs, storySpeakerInputs } from './stories.js';
import { applyTranslations, getLanguage, setLanguage, t } from './i18n.js?v=20261217-physical-natural-rods';

const $ = (id) => document.getElementById(id);
applyTranslations();
const canvas = $('stage');
const video = $('video');
const preview = $('preview');
const previewBox = $('preview-box');
const pctx = preview.getContext('2d');

const BACKGROUNDS = [
  { label: 'background.one', key: 'background-2', src: 'assets/background-2.png' },
  { label: 'background.two', key: 'background-3', src: 'assets/background-3.png' },
  { label: 'background.three', key: 'background-4', src: 'assets/background-4.png' },
  { label: 'background.four', key: 'background-5', src: 'assets/background-5.jpg' },
];
const STORY_BACKGROUNDS = [
  { key: 'story-welgeduwelbeh-palace', src: 'assets/story-background-welgeduwelbeh.jpg' },
  { key: 'story-pendopo', src: 'assets/story-background-pendopo.jpg' },
  { key: 'story-shore', src: 'assets/story-background-shore.jpg' },
  { key: 'story-ocean-floor', src: 'assets/story-background-ocean-floor.jpg' },
  { key: 'story-inner-world', src: 'assets/story-background-inner-world.jpg' },
];
const MUSIC_TRACKS = [
  { id: 'music-1', label: 'music.one', src: 'assets/music-2.mp3' },
  { id: 'music-2', label: 'music.two', src: 'assets/music-3.mp3' },
  { id: 'music-3', label: 'music.three', src: 'assets/music-4.mp3' },
];
const QUIZ_QUESTIONS = [
  {
    question: 'Siapakah Pandawa yang terkenal sebagai pemanah ulung?',
    options: ['Arjuna', 'Werkudara', 'Yudistira', 'Hanoman'],
    answer: 'Arjuna',
    fact: 'Arjuna dikenal sebagai Pandawa yang mahir memanah.',
  },
  {
    question: 'Werkudara juga dikenal dengan nama siapa?',
    options: ['Bima', 'Nakula', 'Arjuna', 'Gatot Kaca'],
    answer: 'Bima',
    fact: 'Werkudara adalah salah satu nama lain Bima.',
  },
  {
    question: 'Siapakah Pandawa tertua?',
    options: ['Yudistira', 'Arjuna', 'Sadewa', 'Werkudara'],
    answer: 'Yudistira',
    fact: 'Yudistira adalah putra tertua di antara Pandawa.',
  },
  {
    question: 'Gatot Kaca adalah putra dari siapa?',
    options: ['Bima dan Arimbi', 'Arjuna dan Subadra', 'Yudistira dan Drupadi', 'Nakula dan Sembadra'],
    answer: 'Bima dan Arimbi',
    fact: 'Dalam kisah wayang Jawa, Gatot Kaca adalah putra Bima dan Arimbi.',
  },
  {
    question: 'Siapakah tokoh kera putih yang membantu Rama mencari Sinta?',
    options: ['Hanoman', 'Gareng', 'Werkudara', 'Gatot Kaca'],
    answer: 'Hanoman',
    fact: 'Hanoman membantu Rama dalam kisah pencarian Dewi Sinta.',
  },
  {
    question: 'Hanoman dikenal sebagai putra siapa dalam pewayangan?',
    options: ['Batara Bayu', 'Batara Guru', 'Batara Surya', 'Batara Indra'],
    answer: 'Batara Bayu',
    fact: 'Dalam pewayangan, Hanoman dikenal sebagai putra Batara Bayu.',
  },
  {
    question: 'Siapakah raja Alengka dalam kisah Ramayana?',
    options: ['Rahwana', 'Sugriwa', 'Wibisana', 'Kumbakarna'],
    answer: 'Rahwana',
    fact: 'Rahwana, yang juga dikenal sebagai Dasamuka, adalah raja Alengka.',
  },
  {
    question: 'Siapakah istri Rama dalam kisah Ramayana?',
    options: ['Dewi Sinta', 'Dewi Anjani', 'Dewi Tara', 'Dewi Arimbi'],
    answer: 'Dewi Sinta',
    fact: 'Dewi Sinta adalah istri Rama dan tokoh penting dalam Ramayana.',
  },
];
const QUIZ_QUESTIONS_EN = [
  {
    question: 'Which Pandawa is known as a master archer?',
    options: ['Arjuna', 'Werkudara', 'Yudistira', 'Hanoman'],
    answer: 'Arjuna',
    fact: 'Arjuna is known as the Pandawa skilled in archery.',
  },
  {
    question: 'What is another name for Werkudara?',
    options: ['Bima', 'Nakula', 'Arjuna', 'Gatot Kaca'],
    answer: 'Bima',
    fact: 'Bima is also known as Werkudara.',
  },
  {
    question: 'Who is the eldest of the Pandawa?',
    options: ['Yudistira', 'Arjuna', 'Sadewa', 'Werkudara'],
    answer: 'Yudistira',
    fact: 'Yudistira is the eldest of the Pandawa brothers.',
  },
  {
    question: 'Who are Gatot Kaca’s parents?',
    options: ['Bima and Arimbi', 'Arjuna and Subadra', 'Yudistira and Drupadi', 'Nakula and Sembadra'],
    answer: 'Bima and Arimbi',
    fact: 'In Javanese wayang stories, Gatot Kaca is the son of Bima and Arimbi.',
  },
  {
    question: 'Which white monkey helped Rama search for Sinta?',
    options: ['Hanoman', 'Gareng', 'Werkudara', 'Gatot Kaca'],
    answer: 'Hanoman',
    fact: 'Hanoman helped Rama search for Dewi Sinta.',
  },
  {
    question: 'In wayang tradition, who is Hanoman’s father?',
    options: ['Batara Bayu', 'Batara Guru', 'Batara Surya', 'Batara Indra'],
    answer: 'Batara Bayu',
    fact: 'In wayang tradition, Hanoman is known as the son of Batara Bayu.',
  },
  {
    question: 'Who is the king of Alengka in the Ramayana?',
    options: ['Rahwana', 'Sugriwa', 'Wibisana', 'Kumbakarna'],
    answer: 'Rahwana',
    fact: 'Rahwana, also known as Dasamuka, is the king of Alengka.',
  },
  {
    question: 'Who is Rama’s wife in the Ramayana?',
    options: ['Dewi Sinta', 'Dewi Anjani', 'Dewi Tara', 'Dewi Arimbi'],
    answer: 'Dewi Sinta',
    fact: 'Dewi Sinta is Rama’s wife and a central character in the Ramayana.',
  },
];
function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const HAND_EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

function fail(message) {
  const el = $('error');
  el.textContent = message;
  el.hidden = false;
}

let renderer;
try {
  renderer = new Renderer(canvas);
  await Promise.all([
    ...BACKGROUNDS.map(({ key, src }) => renderer.loadTexture(key, src)),
    ...STORY_BACKGROUNDS.map(({ key, src }) => renderer.loadTexture(key, src)),
    renderer.loadTexture('story-gunungan', 'assets/gunungan.png'),
    // every character in characters.js, each under its own "<id>/<part>" key
    ...characterTextures().map(([key, src]) => renderer.loadTexture(key, src)),
  ]);
  renderer.setBackground(BACKGROUNDS[0].key);
} catch (err) {
  console.error(err);
  fail(t('toast.renderer-error', { message: err.message }));
  throw err;
}

// Face each other; account for characters whose source artwork faces right instead of left.
// Which figure each puppet plays comes from characters.js; pick them in Settings, or with ?left=arjuna&right=wayang-baru.
const tracker = new HandTracker(video);
const controller = new Controller(tracker);
const reducedMotionPreference = matchMedia('(prefers-reduced-motion: reduce)');
controller.demoPaused = reducedMotionPreference.matches;
let facingMode = 'target';
const params = new URLSearchParams(location.search);
const pick = (name, i) => [params.get(name), DEFAULT_PAIR[i], DEFAULT_CHARACTER].find((id) => CHARACTERS[id]);
const faceDirection = (character) => character.faceDirection ?? -1;
const leftCharacter = CHARACTERS[pick('left', 0)];
const rightCharacter = CHARACTERS[pick('right', 1)];
const puppets = [
  new Puppet({ x: 640, facing: faceDirection(leftCharacter), character: leftCharacter }),
  new Puppet({ x: 1280, facing: -faceDirection(rightCharacter), character: rightCharacter }),
];
// handy for poking at from devtools
window.wayang = {
  puppets,
  controller,
  tracker,
  renderer,
  characters: CHARACTERS,
  setCharacter(index, id) {
    if (!CHARACTERS[id]) throw new Error(`Unknown character "${id}" (have: ${Object.keys(CHARACTERS).join(', ')})`);
    puppets[index].setCharacter(CHARACTERS[id]);
  },
};

function applyFacing() {
  const two = controller.puppetCount === 2;
  for (const p of puppets) p.facingMode = facingMode === 'target' && !two ? 'manual' : facingMode;
}
applyFacing();

// Visible part of the 1920×1080 stage ("cover" fit).
let view = { x: 0, y: 0, w: STAGE_W, h: STAGE_H };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(innerWidth * dpr));
  const h = Math.max(1, Math.round(innerHeight * dpr));
  renderer.resize(w, h);
  const aspect = w / h;
  if (aspect > STAGE_W / STAGE_H) {
    const vh = STAGE_W / aspect;
    view = { x: 0, y: (STAGE_H - vh) * 0.5, w: STAGE_W, h: vh };
  } else {
    const vw = STAGE_H * aspect;
    view = { x: (STAGE_W - vw) * 0.5, y: 0, w: vw, h: STAGE_H };
  }
}
addEventListener('resize', resize);
resize();

// ---------- UI ----------
const intro = $('intro');
const introStatus = $('intro-status');
const startBtn = $('start-camera');
const startMenu = $('start-menu');
const startHelp = $('start-help');
const startHelpToggle = $('start-help-toggle');
const startHelpLabel = $('start-help-label');
const startMotionToggle = $('start-motion-toggle');
const startMotionLabel = $('start-motion-label');
const statusPill = $('status');
const statusText = $('status-text');
let showPreview = true;
let isRecording = false;
let quizReturnFocus = null;
let storyReturnFocus = null;
let practiceOpenedFromStart = false;

async function startCamera(showProgress = false) {
  // Returning to the main menu after a story keeps the camera running; reuse that stream.
  if (controller.source === 'camera' && tracker.ready && video.srcObject) {
    introStatus.textContent = '';
    intro.classList.add('gone');
    showChromeForActivity();
    syncPreview();
    return true;
  }
  startBtn.disabled = true;
  introStatus.classList.remove('err');
  try {
    await tracker.start((msg) => {
      const statusKeys = {
        'Requesting camera…': 'toast.camera.request',
        'Loading hand-tracking model…': 'toast.camera.loading',
      };
      const status = statusKeys[msg] ? t(statusKeys[msg]) : msg;
      introStatus.textContent = status;
      if (showProgress) showToast(status);
    });
    controller.source = 'camera';
    controller.recalibrate();
    introStatus.textContent = '';
    intro.classList.add('gone');
    showChromeForActivity();
    preview.height = Math.round(preview.width / tracker.aspect);
    preview.style.aspectRatio = `${preview.width} / ${preview.height}`;
    syncPreview();
    return true;
  } catch (err) {
    console.error(err);
    introStatus.classList.add('err');
    const message = err?.name === 'NotAllowedError'
      ? t('toast.camera-denied')
      : t('toast.camera-error', { message: err?.message || err });
    introStatus.textContent = message;
    if (showProgress) showToast(message);
    startBtn.disabled = false;
    return false;
  }
}

startBtn.addEventListener('click', () => { startCamera(); });

$('use-mouse').addEventListener('click', () => {
  controller.source = 'mouse';
  intro.classList.add('gone');
  showChromeForActivity();
});

// Game-style keyboard navigation for the main menu.
startMenu.addEventListener('keydown', (event) => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  const items = [...startMenu.querySelectorAll('button:not(:disabled)')];
  if (!items.length) return;
  event.preventDefault();
  const current = items.indexOf(document.activeElement);
  let next = current;
  if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = items.length - 1;
  else if (event.key === 'ArrowDown') next = current < 0 ? 0 : (current + 1) % items.length;
  else next = current < 0 ? items.length - 1 : (current - 1 + items.length) % items.length;
  items[next].focus();
});

function syncStartHelpLabel() {
  startHelpLabel.textContent = t(startHelp.hidden ? 'start.help' : 'start.help.close');
}

function syncStartMotionLabel() {
  const key = controller.demoPaused ? 'start.motion.resume' : 'start.motion.pause';
  startMotionLabel.textContent = t(key);
  startMotionToggle.dataset.paused = String(controller.demoPaused);
}

startHelpToggle.addEventListener('click', () => {
  const open = startHelp.hidden;
  startHelp.hidden = !open;
  startHelpToggle.setAttribute('aria-expanded', String(open));
  syncStartHelpLabel();
});
startMotionToggle.addEventListener('click', () => {
  controller.demoPaused = !controller.demoPaused;
  syncStartMotionLabel();
});
reducedMotionPreference.addEventListener('change', (event) => {
  controller.demoPaused = event.matches;
  syncStartMotionLabel();
});
syncStartMotionLabel();
$('start-settings').addEventListener('click', () => settingsToggle.click());

$('home-toggle').addEventListener('click', () => {
  window.location.reload();
});

canvas.addEventListener('pointermove', (e) => {
  controller.mouse.x = view.x + (e.clientX / innerWidth) * view.w;
  controller.mouse.y = view.y + (e.clientY / innerHeight) * view.h;
  controller.mouse.seen = true;
});
canvas.addEventListener(
  'wheel',
  (e) => {
    controller.mouse.depth = clamp(controller.mouse.depth - e.deltaY * 0.0015, -0.3, 1);
    e.preventDefault();
  },
  { passive: false },
);

const settings = $('settings');
const settingsToggle = $('settings-toggle');
const languagePicker = $('language-picker');
const languageToggle = $('language-toggle');
const languageMenu = $('language-menu');
const menuToggle = $('menu-toggle');
const appMenu = $('app-menu');
const quizModal = $('quiz-modal');
const storyModal = $('story-modal');
const characterGalleryModal = $('character-gallery-modal');
const characterGalleryGrid = $('character-gallery-grid');
const practiceModal = $('practice-modal');
const physicalPlayModal = $('physical-play-modal');
const physicalLivePanel = $('physical-live-panel');
const angklungControlsPanel = $('angklung-controls-panel');
const angklungControlsToggle = $('angklung-controls-toggle');
let physicalSerialPort = null;
let physicalSerialConnection = null;
let physicalPortStatusKey = 'physical.status-idle';
let physicalDisconnectListener = null;
let physicalAngklungPort = null;
let physicalAngklungConnection = null;
let physicalAngklungDisconnectListener = null;
let physicalAngklungConnectPending = false;
let physicalAngklungPendingTimer = 0;
const physicalAngklungState = {
  ready: false,
  playing: null,
  repeat: null,
  vibration: null,
  song: '',
  pending: null,
  statusKey: 'physical.angklung-disconnected',
};
const angklungSyncState = {
  active: false,
  taps: [],
  periodSeconds: 0,
  anchorAudioTime: 0,
  nextBeat: 1,
  beatNumber: 0,
  lastAudioTime: null,
  frameId: 0,
  statusKey: 'angklung.sync-idle',
};
let physicalProtocolReady = false;
let physicalSessionActive = false;
let physicalSessionTimer = null;
let physicalPreviousSource = 'demo';
let physicalPreviousCharacterMode = 'two';
let physicalPreviousFingerMode = 'thumb-index';
let physicalPreviousHandRoleMapping = false;
let physicalPreviousDemoPaused = false;
let physicalAutoPlayActive = false;
let physicalReturnToStart = false;
let physicalLastStatus = { X: 0, Y: 0, B: 0 };
let physicalStatusBusy = false;
let physicalStatusFailures = 0;
let physicalPositionWarning = null;
let physicalPositionHalted = false;
const physicalGestureState = {
  left: { candidate: null, count: 0, active: null, lastSeen: 0, servoRaised: false },
  right: { candidate: null, count: 0, active: null, lastSeen: 0, servoRaised: false },
};
const physicalSlotRoles = [null, null];
const physicalAxisGesture = { X: null, Y: null };
const physicalAxisDirection = { X: 1, Y: 1 };
const physicalServoTargets = [0, 0, 0, 0];
// null means "the firmware position is unknown"; the first confirmed servo
// or palm gesture sends the target even if it is the neutral angle.
const physicalServoSent = [null, null, null, null];
// One flag per servo pair (0 = right puppet S1/S2, 1 = left puppet S3/S4).
// A pair stays untouched until its own hand confirms a servo or palm gesture.
const physicalServoPairSeen = [false, false];
// Manual arm test from the live panel. null = gestures control the arms;
// true/false = hold both virtual and physical arms in that pose until the
// player shows a confirmed servo or palm gesture.
let physicalManualArms = null;
const keyboardDanceQueue = [false, false];
const PHYSICAL_WEB_LIMIT_MM = 110;
const PHYSICAL_LIMIT_MARGIN_MM = 0.1;
const physicalFirmwareLimits = { X: null, Y: null };
const PHYSICAL_SERVO_UP = 25;
// Wire angles for a lowered and a raised arm, per servo. The right puppet's
// S1/S2 are mounted in reverse, so their endpoints are swapped.
const PHYSICAL_SERVO_DOWN_ANGLE = [
  PHYSICAL_SERVO_UP, PHYSICAL_SERVO_UP, 0, 0,
];
const PHYSICAL_SERVO_UP_ANGLE = [
  0, 0, PHYSICAL_SERVO_UP, PHYSICAL_SERVO_UP,
];
// If the right arms rest raised instead of lowered, swap the first two
// entries of both arrays (the S1/S2 mounting is the only variable).
const PHYSICAL_FEED_MIN_MM_S = 2;
const PHYSICAL_FEED_MAX_MM_S = 15;
const PHYSICAL_FEED_DEFAULT_MM_S = 5;
let physicalFeedRate = PHYSICAL_FEED_DEFAULT_MM_S;
let physicalFeedRateSupported = true;
const PHYSICAL_SYNC_MAX_STEP_MM = 1.5;
const PHYSICAL_GESTURE_SPEED_MM_S = 10;
let physicalScreenOrigin = { X: null, Y: null };
let physicalMotorOrigin = { X: 0, Y: 0 };
const physicalGestureOffset = { X: 0, Y: 0 };
const practiceCoach = $('practice-coach');
const storyList = $('story-list');
const storyPlayback = $('story-playback');
const storyCaption = $('story-caption');
const quizGame = $('quiz-game');
const quizResults = $('quiz-results');
const quizProgress = $('quiz-progress');
const quizScore = $('quiz-score');
const quizQuestion = $('quiz-question');
const quizOptions = $('quiz-options');
const quizFeedback = $('quiz-feedback');
const quizNext = $('quiz-next');
const quizResultScore = $('quiz-result-score');
let quizQuestions = [];
let quizIndex = 0;
let quizPoints = 0;
let quizAnswered = false;
let quizSelectedOptionIndex = -1;
let activeStoryQuiz = null;
let activeStoryQuizStory = null;
let storyState = null;
let practiceState = null;
const storyAudio = $('story-narration');
storyAudio.preload = 'auto';
let storyAudioToken = 0;
let chromeHideTimer = 0;
const CHROME_HIDE_DELAY = 3200;
const STORY_NARRATION_MUSIC_DUCK = 0.16;
const STORY_DIALOGUE_MUSIC_DUCK = 0.28;
const STORY_NARRATION_MUSIC_DUCK_SECONDS = 0.25;

function showChromeForActivity() {
  clearTimeout(chromeHideTimer);
  document.body.classList.remove('chrome-hidden');
  if (physicalSessionActive) return;
  if (isRecording) return;
  if (!storyState && controller.source !== 'camera') return;

  chromeHideTimer = setTimeout(() => {
    const overlayOpen =
      !settings.hidden ||
      !appMenu.hidden ||
      !quizModal.hidden ||
      !storyModal.hidden ||
      characterGalleryModal.open ||
      practiceModal.open ||
      physicalPlayModal.open ||
      !angklungControlsPanel.hidden ||
      practiceState;
    if (!overlayOpen) document.body.classList.add('chrome-hidden');
  }, CHROME_HIDE_DELAY);
}

document.addEventListener('pointermove', showChromeForActivity, { passive: true });
document.addEventListener('pointerdown', showChromeForActivity, { passive: true });
document.addEventListener('keydown', showChromeForActivity);
document.addEventListener('focusin', showChromeForActivity);

function closeAppMenu() {
  appMenu.hidden = true;
  menuToggle.setAttribute('aria-expanded', 'false');
}

function syncLanguagePicker() {
  const language = getLanguage();
  $('language-flag').textContent = language === 'en' ? '🇬🇧' : '🇮🇩';
  languageMenu.querySelectorAll('[data-language]').forEach((option) => {
    option.setAttribute('aria-pressed', String(option.dataset.language === language));
  });
}

function renderQuizQuestion() {
  const question = quizQuestions[quizIndex];
  const answerIndex = question.options.indexOf(question.answer);
  quizProgress.textContent = t('quiz.progress', { current: quizIndex + 1, total: quizQuestions.length });
  quizScore.textContent = t('quiz.score', { score: quizPoints });
  quizQuestion.textContent = question.question;
  quizFeedback.textContent = quizAnswered ? quizFeedbackText(question, answerIndex) : '';
  quizOptions.replaceChildren();
  quizNext.hidden = !quizAnswered;
  quizNext.textContent = quizIndex === quizQuestions.length - 1 ? t('quiz.results') : t('quiz.next');

  for (const { option, optionIndex } of shuffled(question.options.map((option, optionIndex) => ({ option, optionIndex })))) {
    const button = document.createElement('button');
    button.className = 'quiz-option';
    button.type = 'button';
    button.textContent = option;
    button.disabled = quizAnswered;
    if (quizAnswered && optionIndex === answerIndex) button.classList.add('correct');
    else if (quizAnswered && optionIndex === quizSelectedOptionIndex) button.classList.add('wrong');
    button.addEventListener('click', () => {
      if (quizAnswered) return;
      quizAnswered = true;
      quizSelectedOptionIndex = optionIndex;
      const correct = optionIndex === answerIndex;
      if (correct) quizPoints++;
      for (const answerButton of quizOptions.children) {
        answerButton.disabled = true;
        const answerButtonIndex = Number(answerButton.dataset.optionIndex);
        if (answerButtonIndex === answerIndex) answerButton.classList.add('correct');
        else if (answerButton === button) answerButton.classList.add('wrong');
      }
      quizScore.textContent = t('quiz.score', { score: quizPoints });
      quizFeedback.textContent = quizFeedbackText(question, answerIndex);
      quizNext.textContent = quizIndex === quizQuestions.length - 1 ? t('quiz.results') : t('quiz.next');
      quizNext.hidden = false;
      quizNext.focus();
    });
    button.dataset.optionIndex = String(optionIndex);
    quizOptions.append(button);
  }
}

function quizFeedbackText(question, answerIndex) {
  const correct = quizSelectedOptionIndex === answerIndex;
  const result = correct ? t('quiz.correct') : t('quiz.incorrect', { answer: question.options[answerIndex] });
  return `${result} ${question.fact}`;
}

function localizeQuizQuestion(index) {
  const english = getLanguage() === 'en' ? QUIZ_QUESTIONS_EN[index] : {};
  return { ...QUIZ_QUESTIONS[index], ...english, sourceIndex: index };
}

function localizeStoryQuizQuestion(index) {
  const question = activeStoryQuiz[index];
  const english = getLanguage() === 'en';
  return {
    question: english ? question.questionEn : question.question,
    options: english ? question.optionsEn : question.options,
    answer: english ? question.answerEn : question.answer,
    fact: english ? question.factEn : question.fact,
    sourceIndex: index,
  };
}

function startQuiz(storyQuiz = null, story = null) {
  activeStoryQuiz = storyQuiz;
  activeStoryQuizStory = storyQuiz ? story : null;
  quizQuestions = shuffled(storyQuiz
    ? storyQuiz.map((_question, index) => localizeStoryQuizQuestion(index))
    : QUIZ_QUESTIONS.map((_question, index) => localizeQuizQuestion(index)));
  quizIndex = 0;
  quizPoints = 0;
  quizAnswered = false;
  quizSelectedOptionIndex = -1;
  $('quiz-title').textContent = storyQuiz
    ? t('quiz.story-title', {
      story: getLanguage() === 'en' ? story.titleEn : story.title,
    })
    : t('quiz.title');
  quizGame.hidden = false;
  quizResults.hidden = true;
  renderQuizQuestion();
}

function renderQuizResultsText() {
  const total = quizQuestions.length;
  const message = quizPoints === total
    ? t(activeStoryQuiz ? 'quiz.story-perfect' : 'quiz.perfect')
    : t(activeStoryQuiz ? 'quiz.story-try-again' : 'quiz.try-again');
  quizResultScore.textContent = t('quiz.result-score', { score: quizPoints, total, message });
}

function showQuizResults() {
  quizGame.hidden = true;
  quizResults.hidden = false;
  renderQuizResultsText();
  $('quiz-restart').focus();
}

function closeQuiz() {
  quizModal.hidden = true;
  activeStoryQuiz = null;
  activeStoryQuizStory = null;
  const target = !intro.classList.contains('gone') && quizReturnFocus?.isConnected
    ? quizReturnFocus
    : menuToggle;
  quizReturnFocus = null;
  target.focus();
}

function storyLineAt(story, index) {
  let offset = 0;
  for (let sceneIndex = 0; sceneIndex < story.scenes.length; sceneIndex++) {
    const scene = story.scenes[sceneIndex];
    if (index < offset + scene.lines.length) {
      const sceneLineIndex = index - offset;
      const line = scene.lines[sceneLineIndex];
      const nextLine = scene.lines[sceneLineIndex + 1];
      return {
        scene,
        sceneIndex,
        sceneLineIndex,
        line,
        duration: (nextLine?.at ?? scene.duration) - line.at,
      };
    }
    offset += scene.lines.length;
  }
  throw new RangeError(`Story line ${index} is out of range for "${story.id}"`);
}

function storyBackgroundAt(scene, time) {
  let background = scene.background;
  for (const change of scene.backgroundChanges ?? []) {
    if (change.at > time) break;
    background = change.key;
  }
  return background;
}

function syncStoryBackground(scene, time) {
  const background = storyBackgroundAt(scene, time);
  if (storyState.backgroundKey === background) return;
  storyState.backgroundKey = background;
  renderer.setBackground(background);
}

function playStoryAudio(token) {
  const playback = storyAudio.play();
  if (!playback) return;
  playback.catch((error) => {
    if (!storyState || token !== storyAudioToken || error.name === 'AbortError') return;
    storyState.paused = true;
    music.setDuck(1);
    renderStoryPlayback();
    showToast(t('toast.narration-error'));
    console.error('Story audio playback failed:', error);
  });
}

function playStoryLineAudio(line) {
  const token = ++storyAudioToken;
  storyAudio.pause();
  storyAudio.removeAttribute('src');
  if (line.audio) storyAudio.src = line.audio;
  storyAudio.load();
  music.setDuck(
    line.audio ? STORY_DIALOGUE_MUSIC_DUCK : 1,
    line.audio ? STORY_NARRATION_MUSIC_DUCK_SECONDS : 0.5,
  );
  if (line.audio) playStoryAudio(token);
}

function playStoryScene(sceneIndex, sceneLineIndex = 0) {
  const scene = storyState.story.scenes[sceneIndex];
  const token = ++storyAudioToken;
  const lineAudio = scene.lines[sceneLineIndex].audio;
  const musicDuck = lineAudio
    ? STORY_DIALOGUE_MUSIC_DUCK
    : scene.audio
      ? STORY_NARRATION_MUSIC_DUCK
      : 1;
  music.setDuck(
    musicDuck,
    musicDuck < 1 ? STORY_NARRATION_MUSIC_DUCK_SECONDS : 0.5,
  );
  storyState.audioSceneIndex = sceneIndex;
  storyState.lineIndex = storyState.story.scenes
    .slice(0, sceneIndex)
    .reduce((sum, item) => sum + item.lines.length, 0) + sceneLineIndex;
  storyState.elapsed = 0;
  storyState.textTime = scene.lines[sceneLineIndex].at;
  storyState.paused = false;
  storyState.completed = false;
  storyAudio.pause();
  storyAudio.removeAttribute('src');
  if (scene.audio) storyAudio.src = scene.audio;
  storyAudio.load();
  renderStoryPlayback();

  if (scene.lines.some((line) => line.audio)) {
    playStoryLineAudio(scene.lines[sceneLineIndex]);
    return;
  }

  if (!scene.audio) return;

  if (sceneLineIndex === 0) {
    playStoryAudio(token);
    return;
  }

  const seekAndPlay = () => {
    if (!storyState || token !== storyAudioToken) return;
    storyAudio.currentTime = scene.lines[sceneLineIndex].at;
    playStoryAudio(token);
  };
  if (storyAudio.readyState >= HTMLMediaElement.HAVE_METADATA) {
    seekAndPlay();
  } else {
    storyAudio.addEventListener('loadedmetadata', seekAndPlay, { once: true });
  }
}

function finishStory() {
  storyState.lineIndex = storyState.totalLines - 1;
  storyState.elapsed = storyLineAt(storyState.story, storyState.lineIndex).duration;
  storyState.paused = true;
  storyState.completed = true;
  music.setDuck(1);
  renderStoryPlayback();
}

function seekStoryLine(index) {
  const target = storyLineAt(storyState.story, index);
  if (target.sceneIndex !== storyState.audioSceneIndex) {
    playStoryScene(target.sceneIndex, target.sceneLineIndex);
    return;
  }

  if (target.scene.lines.some((line) => line.audio)) {
    storyState.lineIndex = index;
    storyState.elapsed = 0;
    storyState.textTime = target.line.at;
    storyState.paused = false;
    storyState.completed = false;
    renderStoryPlayback();
    playStoryLineAudio(target.line);
    return;
  }

  if (!target.scene.audio) {
    storyState.lineIndex = index;
    storyState.elapsed = 0;
    storyState.textTime = target.line.at;
    storyState.paused = false;
    storyState.completed = false;
    renderStoryPlayback();
    return;
  }

  const token = storyAudioToken;
  music.setDuck(STORY_NARRATION_MUSIC_DUCK, STORY_NARRATION_MUSIC_DUCK_SECONDS);
  storyState.lineIndex = index;
  storyState.elapsed = 0;
  storyState.paused = false;
  storyState.completed = false;
  renderStoryPlayback();

  const seekAndPlay = () => {
    if (!storyState || token !== storyAudioToken) return;
    storyAudio.currentTime = target.line.at;
    playStoryAudio(token);
  };
  if (storyAudio.readyState >= HTMLMediaElement.HAVE_METADATA) {
    seekAndPlay();
  } else {
    storyAudio.addEventListener('loadedmetadata', seekAndPlay, { once: true });
  }
}

storyAudio.addEventListener('ended', () => {
  if (!storyState || storyState.paused) return;
  const activeScene = storyState.story.scenes[storyState.audioSceneIndex];
  if (activeScene.lines.some((line) => line.audio)) {
    music.setDuck(1);
    return;
  }
  const nextSceneIndex = storyState.audioSceneIndex + 1;
  if (nextSceneIndex < storyState.story.scenes.length) {
    playStoryScene(nextSceneIndex);
    return;
  }
  finishStory();
});

function renderStoryPlayback() {
  if (!storyState) return;
  const { story, lineIndex } = storyState;
  const { scene, sceneIndex, line } = storyLineAt(story, lineIndex);
  if (scene.puppetCharacters) {
    if (scene.puppetCharacters.length !== puppets.length) {
      throw new RangeError(`Story "${story.id}" scene "${scene.title}" must assign every puppet character`);
    }
    scene.puppetCharacters.forEach((characterId, index) => {
      const character = CHARACTERS[characterId];
      if (!character) throw new Error(`Story "${story.id}" references unknown character "${characterId}"`);
      if (puppets[index].char.id !== character.id) puppets[index].setCharacter(character);
    });
  }
  if (line.actor) {
    const actor = story.actors?.[line.actor];
    if (!actor) throw new Error(`Story "${story.id}" references unknown actor "${line.actor}"`);
    const character = CHARACTERS[actor.character];
    const puppet = puppets[actor.puppet];
    if (!character || !puppet) throw new Error(`Story "${story.id}" has an invalid actor mapping for "${line.actor}"`);
    if (puppet.char.id !== character.id) puppet.setCharacter(character);
  }
  if (storyState.sceneIndex !== sceneIndex) {
    storyState.sceneIndex = sceneIndex;
  }
  syncStoryBackground(scene, scene.audio ? storyAudio.currentTime : storyState.textTime);
  const speaker = getLanguage() === 'en' ? line.speakerEn : line.speaker;
  const text = getLanguage() === 'en' ? line.textEn : line.text;
  $('story-line').textContent = speaker ? `${speaker}: ${text}` : text;
  $('story-prev').disabled = lineIndex === 0;
  const isPlaying = !storyState.paused && !storyState.completed;
  const playLabel = storyState.completed ? t('story.play-again') : storyState.paused ? t('story.resume') : t('story.pause');
  const subtitleLabel = storyState.subtitlesVisible ? t('story.subtitle.hide') : t('story.subtitle.show');
  const nextLabel = lineIndex === storyState.totalLines - 1 ? t('story.finish') : t('story.next');
  $('story-play-toggle').dataset.playing = String(isPlaying);
  $('story-play-toggle').setAttribute('aria-label', playLabel);
  $('story-play-toggle').title = playLabel;
  $('story-next').setAttribute('aria-label', nextLabel);
  $('story-next').title = nextLabel;
  $('story-subtitle-toggle').setAttribute('aria-label', subtitleLabel);
  $('story-subtitle-toggle').title = subtitleLabel;
  $('story-subtitle-toggle').setAttribute('aria-pressed', String(storyState.subtitlesVisible));
  storyCaption.hidden = !storyState.subtitlesVisible;
}

function renderStoryList() {
  storyList.replaceChildren();
  for (const story of STORIES) {
    const characters = story.characters.map((id) => {
      const character = CHARACTERS[id];
      if (!character) throw new Error(`Story "${story.id}" references unknown character "${id}"`);
      return character;
    });
    const cast = (story.cast ?? story.characters).map((id) => {
      const character = CHARACTERS[id];
      if (!character) throw new Error(`Story "${story.id}" references unknown cast member "${id}"`);
      return character;
    });
    const button = document.createElement('button');
    button.className = 'story-card';
    button.type = 'button';

    const portrait = document.createElement('img');
    portrait.className = 'story-card-portrait';
    portrait.src = characters[0].body.src;
    portrait.alt = t('story.portrait', { name: characters[0].name });

    const copy = document.createElement('span');
    copy.className = 'story-card-copy';
    const title = document.createElement('span');
    title.className = 'story-card-title';
    title.textContent = getLanguage() === 'en' ? story.titleEn : story.title;
    const description = document.createElement('span');
    description.className = 'story-card-description';
    description.textContent = getLanguage() === 'en' ? story.descriptionEn : story.description;
    const conjunction = getLanguage() === 'en' ? ' and ' : ' dan ';
    const castText = document.createElement('span');
    castText.className = 'story-card-characters';
    castText.textContent = t('story.cast', { names: cast.map((character) => character.name).join(conjunction) });
    copy.append(title, description, castText);

    const action = document.createElement('span');
    action.className = 'story-card-action';
    action.textContent = t('story.start');
    button.append(portrait, copy, action);
    button.addEventListener('click', () => startStory(story));
    storyList.append(button);
  }
}

function withGununganEnding(story) {
  const lastScene = story.scenes[story.scenes.length - 1];
  if (!lastScene) throw new RangeError(`Story "${story.id}" has no scenes`);
  if (lastScene.motion === 'gunungan') return story;
  return {
    ...story,
    scenes: [
      ...story.scenes,
      {
        title: 'Gunungan Menutup Kisah',
        titleEn: 'The Gunungan Closes the Story',
        background: storyBackgroundAt(lastScene, lastScene.duration),
        motion: 'gunungan',
        duration: 5.5,
        lines: [{
          at: 0,
          text: 'Gunungan ditancepkan untuk menutup pagelaran.',
          textEn: 'The gunungan is raised to close the performance.',
        }],
      },
    ],
  };
}

function setPuppetFacing(puppet, facing) {
  puppet.facing = facing;
  puppet.flip = { from: facing, to: facing, t: 1 };
  puppet.flipX = facing;
  puppet.facingMode = 'manual';
  puppet.turnTimer = 0;
  puppet.faceTargetX = null;
  puppet.dance = null;
  puppet.danceStarted = false;
  puppet.danceOffset = [0, 0];
  puppet.danceTilt = 0;
}

async function startStory(story) {
  story = withGununganEnding(story);
  const characters = story.characters.map((id) => {
    const character = CHARACTERS[id];
    if (!character) throw new Error(`Story "${story.id}" references unknown character "${id}"`);
    return character;
  });
  if (characters.length !== 2) throw new Error(`Story "${story.id}" must have exactly two characters`);
  const totalLines = story.scenes.reduce((sum, scene) => sum + scene.lines.length, 0);
  if (totalLines === 0) throw new Error(`Story "${story.id}" has no narration lines`);

  const storyButtons = [...storyList.querySelectorAll('button')];
  storyButtons.forEach((button) => { button.disabled = true; });
  let previousMusicTrack = selectedMusic;
  try {
    if (story.interactive && controller.source !== 'camera') {
      const cameraStarted = await startCamera(true);
      if (!cameraStarted) return;
    }
    previousMusicTrack = selectedMusic;
    await startStoryMusic();
  } finally {
    storyButtons.forEach((button) => { button.disabled = false; });
  }

  storyState = {
    story,
    lineIndex: 0,
    elapsed: 0,
    totalLines,
    paused: false,
    completed: false,
    stopping: false,
    subtitlesVisible: true,
    sceneIndex: -1,
    backgroundKey: null,
    audioSceneIndex: -1,
    motionSceneIndex: -1,
    saved: {
      characters: puppets.map((puppet) => puppet.char.id),
      settingsCharacters: controller.settings.characters,
      source: controller.source,
      musicTrack: previousMusicTrack,
      facingMode,
      facing: puppets.map((puppet) => ({
        facing: puppet.facing,
        flip: { ...puppet.flip },
        flipX: puppet.flipX,
        facingMode: puppet.facingMode,
        faceTargetX: puppet.faceTargetX,
        turnTimer: puppet.turnTimer,
        baseScale: puppet.baseScale,
      })),
      background: backgroundInput.value,
      introVisible: !intro.classList.contains('gone'),
    },
  };

  closeAppMenu();
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  intro.classList.add('gone');
  settings.hidden = true;
  settingsToggle.setAttribute('aria-expanded', 'false');
  controller.settings.characters = 'two';
  $('opt-characters').value = 'two';
  puppets.forEach((puppet, index) => {
    puppet.setCharacter(characters[index]);
    puppet.baseScale = Math.min(0.53, Math.max(0.18, view.w / 1800));
    // The left puppet faces right; the right puppet faces left.
    setPuppetFacing(
      puppet,
      story.facing?.[index] ?? (index === 0 ? faceDirection(characters[index]) : -faceDirection(characters[index])),
    );
  });
  storyModal.hidden = true;
  storyPlayback.hidden = false;
  playStoryScene(0);
  showChromeForActivity();
  $('story-play-toggle').focus();
}

function stopStory(restoreFocus = true) {
  const state = storyState;
  if (!state || state.stopping) return;
  state.stopping = true;
  state.paused = true;
  storyAudioToken++;
  storyAudio.pause();
  music.setDuck(1);
  if (storyState !== state) return;
  const { saved } = state;
  storyState = null;
  restoreStoryMusic(saved.musicTrack);
  storyAudio.removeAttribute('src');
  storyAudio.load();
  puppets.forEach((puppet, index) => {
    puppet.setCharacter(CHARACTERS[saved.characters[index]]);
    const prior = saved.facing[index];
    puppet.facing = prior.facing;
    puppet.flip = { ...prior.flip };
    puppet.flipX = prior.flipX;
    puppet.facingMode = prior.facingMode;
    puppet.faceTargetX = prior.faceTargetX;
    puppet.turnTimer = prior.turnTimer;
    puppet.baseScale = prior.baseScale;
    puppet.dance = null;
    puppet.danceStarted = false;
    puppet.danceOffset = [0, 0];
    puppet.danceTilt = 0;
    for (const spring of Object.values(puppet.dSpring)) spring.snap(0);
  });
  controller.settings.characters = saved.settingsCharacters;
  controller.source = saved.source;
  facingMode = saved.facingMode;
  $('opt-characters').value = saved.settingsCharacters;
  $('opt-char-left').value = saved.characters[0];
  $('opt-char-right').value = saved.characters[1];
  syncPuppetPreviews();
  $('opt-facing').value = facingMode;
  applyFacing();
  backgroundInput.value = saved.background;
  renderer.setBackground(saved.background);
  intro.classList.toggle('gone', !saved.introVisible);
  storyPlayback.hidden = true;
  showChromeForActivity();
  const introVisible = !intro.classList.contains('gone');
  const target = introVisible && storyReturnFocus?.isConnected
    ? storyReturnFocus
    : introVisible ? $('open-stories') : menuToggle;
  storyReturnFocus = null;
  if (restoreFocus) {
    // Let the start screen become visible again before moving focus back into it.
    requestAnimationFrame(() => {
      if (!storyState) target.focus();
    });
  }
}

function finishStoryAndLaunchQuiz() {
  const story = storyState?.story;
  const returnFocus = storyReturnFocus;
  stopStory(false);
  if (!story?.quiz?.length) return;
  quizReturnFocus = returnFocus;
  quizModal.hidden = false;
  startQuiz(story.quiz, story);
  $('quiz-close').focus();
}

function advanceStory(dt, nowSeconds) {
  if (!storyState) return [];
  if (storyState.completed) {
    return storyState.story.interactive ? controller.update(nowSeconds, view) : [];
  }
  const activeScene = storyState.story.scenes[storyState.audioSceneIndex];
  let time = storyAudio.currentTime;
  if (!activeScene.audio) {
    if (!storyState.paused && !storyState.completed) {
      storyState.textTime = Math.min(activeScene.duration, storyState.textTime + dt);
    }
    time = storyState.textTime;
    if (time >= activeScene.duration && !storyState.completed) {
      const nextSceneIndex = storyState.audioSceneIndex + 1;
      if (nextSceneIndex < storyState.story.scenes.length) {
        playStoryScene(nextSceneIndex);
      } else {
        finishStory();
      }
      if (storyState.story.interactive) return controller.update(nowSeconds, view);
      return [];
    }
  }
  syncStoryBackground(activeScene, time);
  let sceneLineIndex = 0;
  while (
    sceneLineIndex + 1 < activeScene.lines.length &&
    activeScene.lines[sceneLineIndex + 1].at <= time
  ) {
    sceneLineIndex++;
  }
  const lineOffset = storyState.story.scenes
    .slice(0, storyState.audioSceneIndex)
    .reduce((sum, item) => sum + item.lines.length, 0);
  const lineIndex = lineOffset + sceneLineIndex;
  const line = activeScene.lines[sceneLineIndex];
  storyState.elapsed = Math.max(0, time - line.at);
  if (lineIndex !== storyState.lineIndex || storyState.sceneIndex < 0) {
    storyState.lineIndex = lineIndex;
    renderStoryPlayback();
    if (activeScene.lines.some((item) => item.audio)) playStoryLineAudio(line);
  }
  let inputs;
  if (storyState.story.interactive) {
    inputs = controller.update(nowSeconds, view);
    inputs = inputs.map((input, index) => {
      if (input.active !== false || input.hold) return input;
      const idle = controller.idleInput(time, index);
      idle.body = null;
      idle.tilt = Math.sin(time * 0.55 + index) * 0.015;
      return idle;
    });
  } else {
    inputs = storyInputs(storyState.story, storyState.lineIndex, storyState.elapsed, view);
    const { sceneIndex } = storyLineAt(storyState.story, storyState.lineIndex);
    if (storyState.motionSceneIndex !== sceneIndex) {
      storyState.motionSceneIndex = sceneIndex;
      if (activeScene.motion === 'war') inputs[1].danceTrigger = true;
      if (activeScene.danceTrigger) inputs.forEach((input) => { input.danceTrigger = true; });
    }
  }
  return storySpeakerInputs(inputs, storyState.story, line, activeScene, time);
}

menuToggle.addEventListener('click', () => {
  const open = appMenu.hidden;
  languageMenu.hidden = true;
  languageToggle.setAttribute('aria-expanded', 'false');
  settings.hidden = true;
  settingsToggle.setAttribute('aria-expanded', 'false');
  appMenu.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
});
document.addEventListener('pointerdown', (e) => {
  if (!appMenu.hidden && !appMenu.contains(e.target) && !menuToggle.contains(e.target)) closeAppMenu();
});
function openQuiz(trigger = document.activeElement) {
  quizReturnFocus = trigger;
  closeAppMenu();
  quizModal.hidden = false;
  startQuiz();
  $('quiz-close').focus();
}
function openStories(trigger = document.activeElement) {
  storyReturnFocus = trigger;
  closeAppMenu();
  renderStoryList();
  storyModal.hidden = false;
  storyList.querySelector('button')?.focus();
}
function closeStoryPicker() {
  storyModal.hidden = true;
  const introVisible = !intro.classList.contains('gone');
  const target = introVisible && storyReturnFocus?.isConnected
    ? storyReturnFocus
    : introVisible ? $('open-stories') : menuToggle;
  storyReturnFocus = null;
  target.focus();
}
function renderCharacterGallery() {
  characterGalleryGrid.replaceChildren();
  for (const character of CHARACTER_LIST) {
    const card = document.createElement('article');
    card.className = 'character-gallery-card';
    card.setAttribute('role', 'listitem');
    const portrait = document.createElement('img');
    portrait.src = character.body.src;
    portrait.alt = t('gallery.portrait', { name: character.name });
    const name = document.createElement('h3');
    name.textContent = character.name;
    const summary = document.createElement('p');
    const lore = CHARACTER_LORE[character.id];
    summary.textContent = getLanguage() === 'en' ? lore.en : lore.id;
    card.append(portrait, name, summary);
    characterGalleryGrid.append(card);
  }
}
function openCharacterGallery() {
  renderCharacterGallery();
  characterGalleryModal.showModal();
  $('character-gallery-close').focus();
}
function closeCharacterGallery() {
  if (characterGalleryModal.open) characterGalleryModal.close();
}
function openPhysicalPlay() {
  if (physicalSessionActive) {
    setPhysicalControlsOpen(true);
    physicalLivePanel.focus();
    return;
  }
  physicalPlayModal.showModal();
  $('physical-play-close').focus();
}
function closePhysicalPlay() {
  if (physicalPlayModal.open) physicalPlayModal.close();
}
function renderPhysicalPortStatus() {
  $('physical-port-status').textContent = t(physicalPortStatusKey);
}
function setPhysicalPortStatus(key, state = '') {
  physicalPortStatusKey = key;
  renderPhysicalPortStatus();
  const dot = document.querySelector('.physical-status-dot');
  dot.classList.toggle('is-connected', state === 'connected');
  dot.classList.toggle('is-error', state === 'error');
}
function clearPhysicalAngklungPending() {
  clearTimeout(physicalAngklungPendingTimer);
  physicalAngklungPendingTimer = 0;
  physicalAngklungState.pending = null;
}
function renderPhysicalAngklungControls() {
  const status = $('physical-angklung-status');
  if (status) {
    status.textContent = t(physicalAngklungState.statusKey, {
      song: physicalAngklungState.song || '',
    });
  }
  const connected = Boolean(physicalAngklungPort);
  const ready = connected && physicalAngklungState.ready;
  const pending = Boolean(physicalAngklungState.pending);
  const manualControlsBusy = pending || angklungSyncState.active;
  $('physical-angklung-connect').disabled = connected || physicalAngklungConnectPending;
  $('physical-angklung-disconnect').disabled = !connected;
  document.querySelectorAll('[data-angklung-note]').forEach((button) => {
    button.disabled = !ready || manualControlsBusy;
  });

  const play = $('physical-angklung-play');
  play.textContent = t(
    physicalAngklungState.playing === null
      ? 'physical.angklung-waiting'
      : physicalAngklungState.playing
        ? 'physical.angklung-stop'
        : 'physical.angklung-play',
  );
  play.disabled = !ready || physicalAngklungState.playing === null || manualControlsBusy;
  $('physical-angklung-next').disabled = !ready || manualControlsBusy;
  $('physical-angklung-restart').disabled = !ready || manualControlsBusy;

  const repeat = $('physical-angklung-repeat');
  repeat.disabled = !ready || physicalAngklungState.repeat === null || manualControlsBusy;
  repeat.setAttribute('aria-pressed', String(physicalAngklungState.repeat === true));
  repeat.textContent = t(physicalAngklungState.repeat ? 'physical.angklung-repeat-on' : 'physical.angklung-repeat-off');

  const vibration = $('physical-angklung-vibration');
  vibration.disabled = !ready || physicalAngklungState.vibration === null || manualControlsBusy;
  vibration.setAttribute('aria-pressed', String(physicalAngklungState.vibration === true));
  vibration.textContent = t(physicalAngklungState.vibration ? 'physical.angklung-vibration-on' : 'physical.angklung-vibration-off');
  renderAngklungSyncControls();
}
function renderAngklungSyncControls() {
  const status = $('angklung-sync-status');
  if (status) {
    status.textContent = t(angklungSyncState.statusKey, {
      count: angklungSyncState.taps.length,
      bpm: Math.round(60 / (angklungSyncState.periodSeconds || 1)),
    });
  }
  const ready = Boolean(physicalAngklungPort) && physicalAngklungState.ready;
  $('angklung-sync-tap').disabled = !ready;
  $('angklung-sync-stop').disabled = !angklungSyncState.active;
  $('angklung-sync-tap').textContent = t('angklung.sync-tap', {
    count: angklungSyncState.active ? 4 : angklungSyncState.taps.length,
  });
}
function resetPhysicalAngklungState(statusKey = 'physical.angklung-disconnected') {
  stopAngklungSync('angklung.sync-wait-board');
  clearPhysicalAngklungPending();
  Object.assign(physicalAngklungState, {
    ready: false,
    playing: null,
    repeat: null,
    vibration: null,
    song: '',
    pending: null,
    statusKey,
  });
  renderPhysicalAngklungControls();
}
function acknowledgePhysicalAngklung(action) {
  if (physicalAngklungState.pending === action) clearPhysicalAngklungPending();
}
function parsePhysicalAngklungLine(line) {
  if (/PLAYLIST ANGKLUNG/i.test(line)) {
    physicalAngklungState.ready = true;
    // These are the defaults in the supplied sketch's setup path.
    physicalAngklungState.repeat = true;
    physicalAngklungState.vibration = true;
    physicalAngklungState.statusKey = 'physical.angklung-ready';
  }
  if (/>>> MULAI PLAYLIST/i.test(line)) {
    physicalAngklungState.ready = true;
    physicalAngklungState.playing = true;
    physicalAngklungState.statusKey = physicalAngklungState.song
      ? 'physical.angklung-playing'
      : 'physical.angklung-ready';
    acknowledgePhysicalAngklung('play');
    acknowledgePhysicalAngklung('restart');
  } else if (/>>> STOP <<<|>>> STOP/i.test(line)) {
    physicalAngklungState.playing = false;
    physicalAngklungState.statusKey = 'physical.angklung-stopped';
    acknowledgePhysicalAngklung('play');
  } else if (/PLAYLIST SELESAI/i.test(line)) {
    physicalAngklungState.playing = false;
    physicalAngklungState.statusKey = 'physical.angklung-finished';
  }

  const repeat = line.match(/Ulang playlist:\s*(ON|OFF)/i);
  if (repeat) {
    physicalAngklungState.ready = true;
    physicalAngklungState.repeat = repeat[1].toUpperCase() === 'ON';
    physicalAngklungState.statusKey = physicalAngklungState.playing
      ? 'physical.angklung-playing'
      : 'physical.angklung-ready';
    acknowledgePhysicalAngklung('repeat');
  }
  const vibration = line.match(/Getar:\s*(ON|OFF)/i);
  if (vibration) {
    physicalAngklungState.ready = true;
    physicalAngklungState.vibration = vibration[1].toUpperCase() === 'ON';
    physicalAngklungState.statusKey = physicalAngklungState.playing
      ? 'physical.angklung-playing'
      : 'physical.angklung-ready';
    acknowledgePhysicalAngklung('vibration');
  }

  const song = line.match(/^---\s*\[\d+\/\d+\]\s*(.+?)\s*---$/);
  if (song) {
    physicalAngklungState.ready = true;
    physicalAngklungState.playing = true;
    physicalAngklungState.song = song[1];
    physicalAngklungState.statusKey = 'physical.angklung-playing';
    acknowledgePhysicalAngklung('next');
    acknowledgePhysicalAngklung('restart');
  }
  if (/^Siap di event\b/i.test(line)) acknowledgePhysicalAngklung('next');
  renderPhysicalAngklungControls();
}
function parsePhysicalStatus(line) {
  const values = Object.fromEntries([...line.matchAll(/([A-Z]+)\s*=\s*([+-]?(?:\d+\.?\d*|\.\d+))/gi)]
    .map((match) => [match[1].toUpperCase(), Number(match[2])]));
  // Firmware variants exist: some print "ST X=.. Y=.. S=.. SY=..", while
  // others print "SX=.. SY=..". A bare "S=" is not assumed to be X steps/mm
  // because it may mean speed or another setting; a missing SX is treated as
  // unknown and the calibrated KX value is sent during start-up.
  // X/Y/B are the fields the controller truly needs. CX/CY and steps/mm are
  // optional so older status variants still count as a valid reply.
  const required = ['X', 'Y', 'B'];
  return required.every((key) => Number.isFinite(values[key])) ? values : null;
}
function physicalAxisLimit(axis) {
  const firmwareLimit = physicalFirmwareLimits[axis];
  if (!Number.isFinite(firmwareLimit)) return PHYSICAL_WEB_LIMIT_MM;
  // Stay just inside the firmware's reported maximum. Some sketches compare
  // the requested target with ">" and a value printed to two decimals can
  // otherwise land exactly on, or a hair past, the limit.
  return Math.max(0, Math.min(PHYSICAL_WEB_LIMIT_MM, firmwareLimit - PHYSICAL_LIMIT_MARGIN_MM));
}
function physicalClampTarget(axis, value) {
  const limit = physicalAxisLimit(axis);
  return Math.max(-limit, Math.min(limit, value));
}
function parsePhysicalLimitError(message) {
  // The installed firmware replies e.g. "ERR batas X maksimal 10.0" when a
  // target exceeds its own travel limit. Learn that limit instead of treating
  // it as a fatal error; the firmware remains the final authority.
  const patterns = [
    /batas\s+([XY])\s+maksimal\s+([+-]?\d+(?:[.,]\d+)?)/i,
    /(?:max(?:imum)?|limit)\s+([XY])\s*[:=]?\s*([+-]?\d+(?:[.,]\d+)?)/i,
    /([XY])\s+(?:max(?:imum)?|limit)\s*[:=]?\s*([+-]?\d+(?:[.,]\d+)?)/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(message || '');
    if (!match) continue;
    const limit = Math.abs(Number(match[2].replace(',', '.')));
    if (Number.isFinite(limit) && limit > 0) {
      return { axis: match[1].toUpperCase(), limit };
    }
  }
  return null;
}
function renderPhysicalLimits() {
  const element = $('physical-live-limits');
  if (!element) return;
  const parts = [];
  for (const axis of ['X', 'Y']) {
    const limit = physicalFirmwareLimits[axis];
    if (Number.isFinite(limit)) parts.push(`${axis} ±${limit.toFixed(1)} mm`);
  }
  element.hidden = parts.length === 0;
  if (parts.length) element.textContent = t('physical.limits', { values: parts.join(' · ') });
}
function renderPhysicalPositionWarning() {
  const state = $('physical-live-state');
  const autoShortcut = $('physical-auto-shortcut');
  if (autoShortcut) {
    autoShortcut.disabled = !physicalSessionActive || physicalAutoPlayActive;
    autoShortcut.textContent = t(
      physicalAutoPlayActive ? 'physical.auto-shortcut-active' : 'physical.auto-shortcut',
    );
  }
  if (!state) return;
  if (physicalPositionWarning) {
    if (physicalSessionActive) setPhysicalControlsOpen(true);
    state.textContent = t('physical.position-warning', physicalPositionWarning);
  } else if (physicalAutoPlayActive) {
    state.textContent = t('physical.live-auto');
  } else {
    const left = physicalGestureState.left.candidate;
    const right = physicalGestureState.right.candidate;
    if (left || right) {
      // Keep the recognised gesture visible even when the details section is
      // collapsed; this is the quickest way to tell detection from servo/rig
      // problems on a real camera.
      state.textContent = t('physical.live-gestures', {
        left: physicalGestureLabel(left),
        right: physicalGestureLabel(right),
      });
    } else {
      const handVisible = physicalGestureState.left.active !== null
        || physicalGestureState.right.active !== null;
      state.textContent = t(handVisible ? 'physical.live-ready' : 'physical.live-no-hands');
    }
  }
}
function applyPhysicalGestureMovement(inputs, dt) {
  if (!physicalSessionActive || !Array.isArray(inputs)) return;
  const mmPerPixel = 220 / Math.max(1, view.w);
  for (const [axis, puppetIndex] of [['X', 1], ['Y', 0]]) {
    const input = inputs[puppetIndex];
    if (!input?.body || input.hold) continue;
    if (physicalAxisGesture[axis]) {
      const maxOffset = physicalAxisLimit(axis) / mmPerPixel;
      const change = physicalAxisDirection[axis] * PHYSICAL_GESTURE_SPEED_MM_S * dt / mmPerPixel;
      physicalGestureOffset[axis] = clamp(physicalGestureOffset[axis] + change, -maxOffset, maxOffset);
    }
    input.body.x += physicalGestureOffset[axis];
  }
}
function activatePhysicalAutoPlay() {
  if (!physicalSessionActive || physicalAutoPlayActive) return;
  // Keep the current physical session and its calibrated screen/rail origin;
  // only change the virtual movement source to the existing demo choreography.
  physicalAutoPlayActive = true;
  physicalManualArms = null;
  controller.source = 'demo';
  controller.demoPaused = false;
  renderPhysicalServoStates();
  renderPhysicalPositionWarning();
}
function setPhysicalControlsOpen(open) {
  const toggle = $('physical-controls-toggle');
  physicalLivePanel.hidden = !open;
  toggle.hidden = !physicalSessionActive;
  toggle.setAttribute('aria-pressed', String(open));
}
function physicalScreenTarget(axis, puppetPosition) {
  if (physicalScreenOrigin[axis] === null || !Number.isFinite(puppetPosition)) {
    return physicalMotorOrigin[axis];
  }
  const mmPerPixel = 220 / Math.max(1, view.w);
  // The right puppet is mounted opposite to its screen-space X movement.
  const direction = axis === 'X' ? -1 : 1;
  return physicalMotorOrigin[axis] +
    direction * (puppetPosition - physicalScreenOrigin[axis]) * mmPerPixel;
}
function physicalServoAngle(index, angle) {
  // Convert the logical 0..PHYSICAL_SERVO_UP pose into the wire angle for
  // this servo. Keeping both endpoints explicit makes the reversed right
  // servos easy to correct without touching the gesture logic.
  const pose = clamp(angle / PHYSICAL_SERVO_UP, 0, 1);
  const down = PHYSICAL_SERVO_DOWN_ANGLE[index] ?? 0;
  const up = PHYSICAL_SERVO_UP_ANGLE[index] ?? PHYSICAL_SERVO_UP;
  return Math.round(down + pose * (up - down));
}
function updatePhysicalAutoServos() {
  if (!physicalAutoPlayActive) return;
  // Alternate the two arm servos on each puppet in a gentle, slow wave.
  // Commands are only sent when a target changes, not on every animation frame.
  const phase = Math.floor(performance.now() / 700);
  for (let puppet = 0; puppet < 2; puppet += 1) {
    const firstServo = puppet === 0 ? 2 : 0;
    const raised = (phase + puppet) % 2 === 0;
    physicalServoTargets[firstServo] = raised ? PHYSICAL_SERVO_UP : 0;
    physicalServoTargets[firstServo + 1] = raised ? 0 : PHYSICAL_SERVO_UP;
  }
}
function resetPhysicalLimits() {
  physicalFirmwareLimits.X = null;
  physicalFirmwareLimits.Y = null;
  renderPhysicalLimits();
}
function createPhysicalSerialConnection(port) {
  const connection = {
    port,
    reader: port.readable.getReader(),
    writer: port.writable.getWriter(),
    decoder: new TextDecoder(),
    buffer: '',
    lines: [],
    waiters: [],
    queue: Promise.resolve(),
    closed: false,
    readTask: null,
  };
  connection.readTask = (async () => {
    try {
      while (!connection.closed) {
        const { value, done } = await connection.reader.read();
        if (done) break;
        connection.buffer += connection.decoder.decode(value, { stream: true });
        let newline = connection.buffer.indexOf('\n');
        while (newline >= 0) {
          const line = connection.buffer.slice(0, newline).trim();
          connection.buffer = connection.buffer.slice(newline + 1);
          if (line) {
            const waiterIndex = connection.waiters.findIndex((waiter) => waiter.test(line));
            if (waiterIndex >= 0) {
              const [waiter] = connection.waiters.splice(waiterIndex, 1);
              clearTimeout(waiter.timer);
              waiter.resolve(line);
            } else {
              connection.lines.push(line);
              if (connection.lines.length > 32) connection.lines.shift();
            }
          }
          newline = connection.buffer.indexOf('\n');
        }
      }
    } catch (error) {
      for (const waiter of connection.waiters.splice(0)) {
        clearTimeout(waiter.timer);
        waiter.reject(error);
      }
    } finally {
      connection.closed = true;
      try { connection.reader.releaseLock(); } catch {}
    }
  })();
  return connection;
}
function createPhysicalAngklungConnection(port) {
  const connection = {
    port,
    reader: port.readable.getReader(),
    writer: port.writable.getWriter(),
    decoder: new TextDecoder(),
    buffer: '',
    queue: Promise.resolve(),
    closed: false,
    intentionalClose: false,
    readError: null,
    readTask: null,
  };
  connection.readTask = (async () => {
    try {
      while (!connection.closed) {
        const { value, done } = await connection.reader.read();
        if (done) break;
        connection.buffer += connection.decoder.decode(value, { stream: true });
        let newline = connection.buffer.indexOf('\n');
        while (newline >= 0) {
          const line = connection.buffer.slice(0, newline).trim();
          connection.buffer = connection.buffer.slice(newline + 1);
          if (line) parsePhysicalAngklungLine(line);
          newline = connection.buffer.indexOf('\n');
        }
      }
    } catch (error) {
      connection.readError = error;
    } finally {
      connection.closed = true;
      try { connection.reader.releaseLock(); } catch {}
      if (!connection.intentionalClose && physicalAngklungConnection === connection) {
        const portToClose = physicalAngklungPort;
        physicalAngklungConnection = null;
        physicalAngklungPort = null;
        if (physicalAngklungDisconnectListener) {
          navigator.serial.removeEventListener('disconnect', physicalAngklungDisconnectListener);
          physicalAngklungDisconnectListener = null;
        }
        resetPhysicalAngklungState(
          connection.readError ? 'physical.angklung-error' : 'physical.angklung-disconnected',
        );
        try { connection.writer.releaseLock(); } catch {}
        try { await portToClose?.close(); } catch {}
      }
    }
  })();
  return connection;
}
async function connectPhysicalAngklung() {
  if (!window.isSecureContext || !('serial' in navigator)) {
    resetPhysicalAngklungState('physical.angklung-unsupported');
    return;
  }
  if (physicalAngklungPort || physicalAngklungConnectPending) return;

  physicalAngklungConnectPending = true;
  physicalAngklungState.statusKey = 'physical.angklung-connecting';
  renderPhysicalAngklungControls();
  let selectedPort;
  try {
    selectedPort = await navigator.serial.requestPort();
    await selectedPort.open({ baudRate: 115200 });
    physicalAngklungPort = selectedPort;
    physicalAngklungConnection = createPhysicalAngklungConnection(selectedPort);
    physicalAngklungDisconnectListener = (event) => {
      if (event.target !== selectedPort && event.port !== selectedPort) return;
      void disconnectPhysicalAngklung(false);
    };
    navigator.serial.addEventListener('disconnect', physicalAngklungDisconnectListener);
    physicalAngklungState.ready = false;
    physicalAngklungState.playing = null;
    physicalAngklungState.repeat = null;
    physicalAngklungState.vibration = null;
    physicalAngklungState.song = '';
    physicalAngklungState.statusKey = 'physical.angklung-waiting-status';
  } catch (error) {
    console.warn('Could not connect to the Angklung board:', error);
    if (selectedPort && physicalAngklungPort === selectedPort) {
      await disconnectPhysicalAngklung(false);
    } else {
      resetPhysicalAngklungState(
        error?.name === 'AbortError' || error?.name === 'NotFoundError'
          ? 'physical.angklung-disconnected'
          : 'physical.angklung-error',
      );
    }
  } finally {
    physicalAngklungConnectPending = false;
    renderPhysicalAngklungControls();
  }
}
async function disconnectPhysicalAngklung(showStatus = true) {
  const port = physicalAngklungPort;
  const connection = physicalAngklungConnection;
  physicalAngklungPort = null;
  physicalAngklungConnection = null;
  if (physicalAngklungDisconnectListener) {
    navigator.serial.removeEventListener('disconnect', physicalAngklungDisconnectListener);
    physicalAngklungDisconnectListener = null;
  }
  clearPhysicalAngklungPending();
  if (connection) {
    connection.intentionalClose = true;
    connection.closed = true;
    try { await connection.reader.cancel(); } catch {}
    try { await connection.readTask; } catch {}
    try { connection.writer.releaseLock(); } catch {}
  }
  try {
    await port?.close();
    resetPhysicalAngklungState('physical.angklung-disconnected');
  } catch (error) {
    console.warn('Could not close the Angklung serial port:', error);
    resetPhysicalAngklungState(showStatus ? 'physical.angklung-error' : 'physical.angklung-disconnected');
  }
}
function sendPhysicalAngklungCommand(command, action) {
  const connection = physicalAngklungConnection;
  if (!connection || connection.closed || !physicalAngklungState.ready || physicalAngklungState.pending) return;
  physicalAngklungState.pending = action;
  clearTimeout(physicalAngklungPendingTimer);
  physicalAngklungPendingTimer = setTimeout(() => {
    if (physicalAngklungState.pending !== action) return;
    clearPhysicalAngklungPending();
    physicalAngklungState.ready = false;
    physicalAngklungState.playing = null;
    physicalAngklungState.repeat = null;
    physicalAngklungState.vibration = null;
    physicalAngklungState.statusKey = 'physical.angklung-command-timeout';
    renderPhysicalAngklungControls();
  }, 2500);
  renderPhysicalAngklungControls();
  const operation = connection.queue.then(() =>
    connection.writer.write(new TextEncoder().encode(command)),
  );
  connection.queue = operation.catch(() => {});
  operation.catch((error) => {
    console.warn('Could not send Angklung command:', error);
    if (physicalAngklungState.pending === action) clearPhysicalAngklungPending();
    physicalAngklungState.statusKey = 'physical.angklung-command-error';
    renderPhysicalAngklungControls();
  });
}
function sendPhysicalAngklungHit(noteIndex, durationMs = 120) {
  const connection = physicalAngklungConnection;
  if (!connection || connection.closed || !physicalAngklungState.ready) return;
  const safeIndex = Math.trunc(Number(noteIndex));
  if (!Number.isInteger(safeIndex) || safeIndex < 0 || safeIndex > 10) return;
  const safeDuration = clamp(Math.trunc(Number(durationMs) || 120), 20, 400);
  const operation = connection.queue.then(() =>
    connection.writer.write(new TextEncoder().encode(`H${safeIndex},${safeDuration}\n`)),
  );
  connection.queue = operation.catch(() => {});
  operation.catch((error) => {
    console.warn('Could not send Angklung note:', error);
    physicalAngklungState.statusKey = 'physical.angklung-command-error';
    renderPhysicalAngklungControls();
  });
}
const ANGKLUNG_SYNC_PATTERN = [0, 4, 2, 4, 5, 4, 2, 4];
const ANGKLUNG_TAP_PHASE_ADJUSTMENT_SECONDS = 0.08;
function tapAngklungSync() {
  if (!physicalAngklungPort || !physicalAngklungState.ready) {
    angklungSyncState.statusKey = 'angklung.sync-wait-board';
    renderAngklungSyncControls();
    return;
  }
  if (music.el.paused) {
    angklungSyncState.statusKey = 'angklung.sync-wait-audio';
    renderAngklungSyncControls();
    return;
  }
  if (angklungSyncState.active) stopAngklungSync('angklung.sync-idle');
  const audioTime = music.el.currentTime;
  const taps = angklungSyncState.taps;
  const interval = taps.length ? audioTime - taps[taps.length - 1] : 0;
  if (taps.length && (interval < 0.22 || interval > 1.8)) taps.length = 0;
  taps.push(audioTime);
  if (taps.length > 4) taps.shift();
  if (taps.length < 4) {
    angklungSyncState.statusKey = 'angklung.sync-tap-count';
    renderAngklungSyncControls();
    return;
  }

  const intervals = taps.slice(1).map((time, index) => time - taps[index]).sort((a, b) => a - b);
  const period = intervals[1];
  if (!Number.isFinite(period) || period < 0.25 || period > 1.6) {
    angklungSyncState.taps.length = 0;
    angklungSyncState.statusKey = 'angklung.sync-retap';
    renderAngklungSyncControls();
    return;
  }
  angklungSyncState.active = true;
  angklungSyncState.periodSeconds = period;
  // A small phase adjustment compensates for the user's tap response delay.
  angklungSyncState.anchorAudioTime = audioTime - ANGKLUNG_TAP_PHASE_ADJUSTMENT_SECONDS;
  angklungSyncState.nextBeat = 1;
  angklungSyncState.beatNumber = 0;
  angklungSyncState.lastAudioTime = audioTime;
  angklungSyncState.taps.length = 0;
  angklungSyncState.statusKey = 'angklung.sync-active';
  if (physicalAngklungState.playing === true) sendPhysicalAngklungCommand('s', 'play');
  renderAngklungSyncControls();
  scheduleAngklungSyncFrame();
}
function stopAngklungSync(statusKey = 'angklung.sync-stopped') {
  angklungSyncState.active = false;
  angklungSyncState.taps.length = 0;
  if (angklungSyncState.frameId) cancelAnimationFrame(angklungSyncState.frameId);
  angklungSyncState.frameId = 0;
  angklungSyncState.statusKey = statusKey;
  if (typeof $ === 'function' && $('angklung-sync-status')) renderPhysicalAngklungControls();
}
function scheduleAngklungSyncFrame() {
  if (!angklungSyncState.active || angklungSyncState.frameId || music.el.paused) return;
  angklungSyncState.frameId = requestAnimationFrame(runAngklungSyncFrame);
}
function runAngklungSyncFrame() {
  angklungSyncState.frameId = 0;
  if (!angklungSyncState.active) return;
  if (!physicalAngklungPort || !physicalAngklungState.ready) {
    stopAngklungSync('angklung.sync-wait-board');
    return;
  }
  if (music.el.paused) {
    angklungSyncState.statusKey = 'angklung.sync-paused';
    renderAngklungSyncControls();
    return;
  }
  const audioTime = music.el.currentTime;
  if (angklungSyncState.lastAudioTime !== null && audioTime < angklungSyncState.lastAudioTime - 0.25) {
    angklungSyncState.anchorAudioTime = audioTime;
    angklungSyncState.nextBeat = 1;
    angklungSyncState.beatNumber = 0;
  } else if (angklungSyncState.lastAudioTime !== null &&
      audioTime - angklungSyncState.lastAudioTime > angklungSyncState.periodSeconds * 1.25) {
    const passedBeat = Math.floor(
      (audioTime - angklungSyncState.anchorAudioTime) / angklungSyncState.periodSeconds,
    );
    angklungSyncState.nextBeat = Math.max(angklungSyncState.nextBeat, passedBeat + 1);
    angklungSyncState.beatNumber = angklungSyncState.nextBeat - 1;
  }
  angklungSyncState.lastAudioTime = audioTime;
  const beatTime = angklungSyncState.anchorAudioTime +
    angklungSyncState.nextBeat * angklungSyncState.periodSeconds;
  if (audioTime >= beatTime) {
    const note = ANGKLUNG_SYNC_PATTERN[angklungSyncState.beatNumber % ANGKLUNG_SYNC_PATTERN.length];
    const hitMs = clamp(Math.round(angklungSyncState.periodSeconds * 300), 80, 250);
    sendPhysicalAngklungHit(note, hitMs);
    angklungSyncState.nextBeat += 1;
    angklungSyncState.beatNumber += 1;
  }
  scheduleAngklungSyncFrame();
}
function setAngklungControlsOpen(open, restoreFocus = false) {
  angklungControlsPanel.hidden = !open;
  angklungControlsToggle.setAttribute('aria-expanded', String(open));
  if (open) {
    showChromeForActivity();
    angklungControlsPanel.focus();
  } else if (restoreFocus) {
    angklungControlsToggle.focus();
  }
}
function waitForPhysicalLine(connection, test, timeoutMs = 1800) {
  const queuedIndex = connection.lines.findIndex(test);
  if (queuedIndex >= 0) return Promise.resolve(connection.lines.splice(queuedIndex, 1)[0]);
  if (connection.closed) return Promise.reject(new Error('Serial port closed'));
  return new Promise((resolve, reject) => {
    const waiter = {
      test,
      resolve,
      reject,
      timer: setTimeout(() => {
        const index = connection.waiters.indexOf(waiter);
        if (index >= 0) connection.waiters.splice(index, 1);
        reject(new Error('Nano response timed out'));
      }, timeoutMs),
    };
    connection.waiters.push(waiter);
  });
}
function physicalCommand(
  command,
  // Accept any non-empty line as an acknowledgement: some firmware variants
  // reply "OK", while others repeat a status line such as "ST X=...". ERR is
  // still detected and thrown below. The '?' query supplies its own test.
  test = () => true,
  timeoutMs = 3000,
) {
  if (/^G\s/i.test(command)) {
    const targets = [...command.matchAll(/\b([XY])(-?\d+(?:\.\d+)?)/gi)];
    if (!targets.length) {
      return Promise.reject(new Error(`"${command}": no valid axis target`));
    }
    for (const [, axis, rawValue] of targets) {
      const value = Number(rawValue);
      if (!Number.isFinite(value) || Math.abs(value) > PHYSICAL_WEB_LIMIT_MM) {
        return Promise.reject(new Error(
          `"${command}": ${axis} target ${rawValue} mm blocked; browser limit is ±${PHYSICAL_WEB_LIMIT_MM} mm`,
        ));
      }
    }
  }
  const connection = physicalSerialConnection;
  if (!connection || connection.closed) return Promise.reject(new Error('Serial port is not connected'));
  const operation = connection.queue.then(async () => {
    try {
      // Discard replies left over from a timed-out command so they cannot be
      // mistaken for the next command's acknowledgement.
      connection.lines.length = 0;
      const replyPromise = waitForPhysicalLine(connection, test, timeoutMs);
      await connection.writer.write(new TextEncoder().encode(`${command}\n`));
      const reply = await replyPromise;
      if (/^ERR\b/i.test(reply)) throw new Error(reply);
      return reply;
    } catch (error) {
      throw new Error(`"${command}": ${error?.message || 'serial command failed'}`);
    }
  });
  connection.queue = operation.catch(() => {});
  return operation;
}
async function physicalSetupCommand(command) {
  try {
    // Setup replies are short; a long wait only delays a clear failure when an
    // alternate firmware does not implement an optional command.
    await physicalCommand(command, undefined, 1200);
    return true;
  } catch (error) {
    // Older/alternate Nano sketches may not implement every optional setup
    // command (F/A/V/T/K/C). A clear ERR should not abort the whole session;
    // the firmware keeps its current/default setting. Timeouts still abort.
    if (!/\bERR\b/i.test(error.message)) throw error;
    console.warn(`Nano rejected setup command "${command}"; continuing with firmware defaults.`, error);
    return false;
  }
}
function syncPhysicalSpeedControls(value = physicalFeedRate) {
  const rate = clamp(Number(value) || PHYSICAL_FEED_DEFAULT_MM_S, PHYSICAL_FEED_MIN_MM_S, PHYSICAL_FEED_MAX_MM_S);
  physicalFeedRate = rate;
  for (const [inputId, outputId] of [
    ['physical-speed-setup', 'physical-speed-setup-value'],
    ['physical-speed-live', 'physical-speed-live-value'],
  ]) {
    const input = $(inputId);
    const output = $(outputId);
    if (!input || !output) continue;
    input.value = String(rate);
    input.setAttribute('aria-valuetext', `${rate} mm/s`);
    output.value = `${rate} mm/s`;
    output.textContent = `${rate} mm/s`;
  }
  const liveInput = $('physical-speed-live');
  if (liveInput) liveInput.disabled = physicalSessionActive && !physicalFeedRateSupported;
  return rate;
}
async function applyPhysicalSpeed() {
  const rate = syncPhysicalSpeedControls($('physical-speed-setup').value);
  if (!physicalSessionActive) return;
  const status = $('physical-speed-status');
  if (!physicalFeedRateSupported) {
    status.textContent = t('physical.speed-unsupported');
    return;
  }
  status.textContent = t('physical.speed-applying');
  try {
    const supported = await physicalSetupCommand(`F${rate}`);
    physicalFeedRateSupported = supported;
    status.textContent = t(supported ? 'physical.speed-applied' : 'physical.speed-unsupported', { rate });
    syncPhysicalSpeedControls(rate);
  } catch (error) {
    console.warn('Could not apply physical rail speed:', error);
    status.textContent = t('physical.speed-failed');
  }
}
function physicalStatus() {
  const isStatusReply = (line) =>
    Boolean(parsePhysicalStatus(line)) || /^ERR\b/i.test(line) || /\b[A-Z]{1,3}=/i.test(line);
  const readOnce = () => physicalCommand('?', isStatusReply, 1800).then((line) => {
    const status = parsePhysicalStatus(line);
    if (!status) throw new Error(`Unexpected status reply: ${line}`);
    return status;
  });

  return readOnce().catch(async (firstError) => {
    // A lost, late, or partially garbled status reply is safe to retry:
    // '?' only reads Nano state and never moves the rail.
    if (!/Nano response timed out|Unexpected status reply/i.test(firstError.message)) throw firstError;
    await delay(120);
    try {
      return await readOnce();
    } catch (retryError) {
      const pending = physicalSerialConnection?.lines.slice(-3).join(' | ');
      if (pending) retryError.message += `; received but unrecognized: ${pending}`;
      throw retryError;
    }
  });
}
function syncPhysicalStartButton() {
  $('physical-start').disabled = !physicalProtocolReady ||
    physicalSessionActive;
}
function syncPhysicalPortButtons() {
  $('physical-connect-port').disabled = Boolean(physicalSerialPort);
  $('physical-disconnect-port').disabled = !physicalSerialPort;
  syncPhysicalStartButton();
}
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function connectPhysicalPort() {
  if (!window.isSecureContext || !('serial' in navigator)) {
    setPhysicalPortStatus('physical.status-unsupported', 'error');
    return;
  }

  const connectButton = $('physical-connect-port');
  connectButton.disabled = true;
  setPhysicalPortStatus('physical.status-connecting');
  let selectedPort;
  try {
    // The browser's native chooser keeps port access user-authorized.
    selectedPort = await navigator.serial.requestPort();
    await selectedPort.open({ baudRate: 115200 });
    physicalSerialPort = selectedPort;
    physicalSerialConnection = createPhysicalSerialConnection(selectedPort);
    physicalDisconnectListener = (event) => {
      if (event.target !== selectedPort && event.port !== selectedPort) return;
      physicalSerialPort = null;
      physicalSerialConnection = null;
      physicalProtocolReady = false;
      physicalDisconnectListener = null;
      stopPhysicalSession(false);
      syncPhysicalPortButtons();
      setPhysicalPortStatus('physical.status-disconnected');
    };
    navigator.serial.addEventListener('disconnect', physicalDisconnectListener);
    // Many Nano boards reset when the browser opens their serial port.
    await delay(2000);
    physicalSerialConnection.lines.length = 0;
    physicalSerialConnection.buffer = '';
    const status = await physicalStatus();
    physicalLastStatus = status;
    physicalProtocolReady = true;
    syncPhysicalPortButtons();
    setPhysicalPortStatus('physical.status-protocol', 'connected');
  } catch (error) {
    physicalProtocolReady = false;
    syncPhysicalPortButtons();
    if (!physicalSerialPort && (error?.name === 'AbortError' || error?.name === 'NotFoundError')) {
      setPhysicalPortStatus('physical.status-idle');
    } else {
      setPhysicalPortStatus(
        physicalSerialPort ? 'physical.status-protocol-error' : 'physical.status-error',
        'error',
      );
    }
    if (physicalSerialPort) await disconnectPhysicalPort(false);
  } finally {
    connectButton.disabled = Boolean(physicalSerialPort);
  }
}
async function disconnectPhysicalPort(showStatus = true) {
  if (!physicalSerialPort) return;
  if (physicalSessionActive) await stopPhysicalSession(false);
  const port = physicalSerialPort;
  const connection = physicalSerialConnection;
  physicalSerialPort = null;
  physicalSerialConnection = null;
  physicalProtocolReady = false;
  if (physicalDisconnectListener) {
    navigator.serial.removeEventListener('disconnect', physicalDisconnectListener);
    physicalDisconnectListener = null;
  }
  syncPhysicalPortButtons();
  try {
    if (connection) {
      connection.closed = true;
      await connection.reader.cancel();
      await connection.readTask;
      try { connection.writer.releaseLock(); } catch {}
    }
    await port.close();
    if (showStatus) setPhysicalPortStatus('physical.status-disconnected');
  } catch {
    if (showStatus) setPhysicalPortStatus('physical.status-error', 'error');
  }
}
function physicalGestureName(landmarks, aspect = 1) {
  if (!landmarks || landmarks.length < 21) return null;
  // Include MediaPipe z so finger reach remains useful when a hand tilts
  // toward the camera.
  const point = (index) => {
    const p = landmarks[index];
    return { x: p.x * aspect, y: p.y, z: (p.z ?? 0) * aspect };
  };
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  // Measure each finger against the palm centre instead of the wrist. The
  // palm centre moves much less when fingers curl or the hand rotates.
  const palm = [0, 5, 9, 13, 17].reduce(
    (acc, index) => {
      const p = point(index);
      return { x: acc.x + p.x / 5, y: acc.y + p.y / 5, z: acc.z + p.z / 5 };
    },
    { x: 0, y: 0, z: 0 },
  );
  const reach = ([, pip, , tip]) =>
    distance(point(tip), palm) / Math.max(distance(point(pip), palm), 1e-6);
  const joints = [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
  const fingers = joints.map((ids) => {
    const ratio = reach(ids);
    return {
      ratio,
      extended: ratio > 1.15,
    };
  });
  const count = fingers.filter((finger) => finger.extended).length;
  // Return to the original physical servo gesture: a closed fist raises the
  // arms, while an open palm lowers them.
  if (count === 0) return 'fist';
  if (count === 4) return 'palm';
  if (count === 1 && fingers[0].extended) return 'one';
  if (count === 2 && fingers[0].extended && fingers[1].extended) return 'two';
  return 'other';
}
function physicalGestureLabel(name) {
  const keys = {
    fist: 'physical.gesture-fist',
    palm: 'physical.gesture-palm',
    one: 'physical.gesture-one',
    two: 'physical.gesture-two',
    other: 'physical.gesture-other',
  };
  return t(name ? keys[name] : 'physical.gesture-missing');
}
function renderPhysicalServoStates() {
  const left = $('physical-left-servo');
  const right = $('physical-right-servo');
  if (!left || !right) return;
  const automatic = physicalAutoPlayActive;
  const leftText = t(automatic
    ? 'physical.arm-auto'
    : physicalGestureState.left.servoRaised ? 'physical.arm-up' : 'physical.arm-down');
  const rightText = t(automatic
    ? 'physical.arm-auto'
    : physicalGestureState.right.servoRaised ? 'physical.arm-up' : 'physical.arm-down');
  if (left.textContent !== leftText) left.textContent = leftText;
  if (right.textContent !== rightText) right.textContent = rightText;
  for (const id of ['physical-arms-up', 'physical-arms-down']) {
    const button = $(id);
    if (button) button.disabled = automatic;
  }
}
function setPhysicalManualArms(raised) {
  physicalManualArms = raised;
  for (const [role, pair] of [['right', 0], ['left', 1]]) {
    physicalGestureState[role].servoRaised = raised;
    physicalServoPairSeen[pair] = true;
    const target = raised ? PHYSICAL_SERVO_UP : 0;
    physicalServoTargets[pair * 2] = target;
    physicalServoTargets[pair * 2 + 1] = target;
  }
  renderPhysicalServoStates();
}
function updatePhysicalGestureStates() {
  const now = performance.now();
  const timestamp = tracker.lastTs;
  const isNewFrame = timestamp !== updatePhysicalGestureStates.lastFrame;
  if (isNewFrame) updatePhysicalGestureStates.lastFrame = timestamp;

  const visibleRoles = new Set();
  controller.slots.forEach((slot, slotIndex) => {
    const visible = slot.active && slot.landmarks && now - slot.lastSeen <= 400;
    if (!visible) return;

    const role = slot.role === 0 || slot.role === 1
      ? (slot.role === 0 ? 'left' : 'right')
      : slot.rawPalm
        ? (slot.rawPalm[0] < tracker.aspect / 2 ? 'left' : 'right')
        : physicalSlotRoles[slotIndex] ?? (slotIndex === 0 ? 'left' : 'right');
    physicalSlotRoles[slotIndex] = role;
    // If two tracking slots briefly resolve to the same hand role, keep the
    // first one; letting the duplicate run would reset the real hand's pose.
    if (visibleRoles.has(role)) return;
    visibleRoles.add(role);
    const state = physicalGestureState[role];
    const detected = physicalGestureName(slot.landmarks, tracker.aspect);
    if (isNewFrame) {
      if (detected === state.candidate) state.count += 1;
      else {
        state.candidate = detected;
        state.count = 1;
      }
      // Require a short steady hold so landmark jitter cannot repeatedly
      // toggle the arm targets, but keep it short enough that the arm reacts
      // while the gesture is still being held.
      const requiredFrames = detected === 'fist' ? 6 : detected === 'palm' ? 4 : 3;
      if (state.count >= requiredFrames && state.active !== detected) {
        state.active = detected;
        const axis = role === 'right' ? 'X' : 'Y';
        const servoPair = role === 'right' ? 0 : 1;
        if (physicalSessionActive && (detected === 'one' || detected === 'two')) {
          physicalAxisGesture[axis] = detected;
          // In this physical rig, one finger means backward and two mean forward.
          physicalAxisDirection[axis] = detected === 'one' ? -1 : 1;
        } else {
          physicalAxisGesture[axis] = null;
        }
        // Latch the arm pose on explicit, confirmed gestures only: a fist
        // raises it, an open palm lowers it. Locomotion
        // gestures and neutral poses leave the servo exactly where it is.
        if (detected === 'fist') {
          physicalManualArms = null;
          state.servoRaised = true;
          physicalServoPairSeen[servoPair] = true;
        } else if (detected === 'palm') {
          physicalManualArms = null;
          state.servoRaised = false;
          physicalServoPairSeen[servoPair] = true;
        }
      }
    }
    const firstServo = role === 'right' ? 0 : 2;
    const servoTarget = state.servoRaised ? PHYSICAL_SERVO_UP : 0;
    physicalServoTargets[firstServo] = servoTarget;
    physicalServoTargets[firstServo + 1] = servoTarget;
    state.lastSeen = now;
  });
  // Do not let an inactive tracking slot overwrite the gesture state of the
  // other slot if both temporarily resolve to the same hand role.
  for (const role of ['left', 'right']) {
    if (visibleRoles.has(role)) continue;
    const state = physicalGestureState[role];
    // Keep the previous gesture for a short grace period so a single missed
    // tracking frame does not blank the label or interrupt rail movement.
    if (now - state.lastSeen <= 400) continue;
    state.candidate = null;
    state.count = 0;
    state.active = null;
    // Keep the latched arm pose and its servo target. Losing sight of a hand
    // must not make the arms move; only a confirmed palm gesture or ending
    // the session lowers them.
    physicalAxisGesture[role === 'right' ? 'X' : 'Y'] = null;
  }

  // Show what the camera currently sees (the candidate) so the player gets
  // feedback while a gesture is still being confirmed. The latched arm state
  // is displayed separately next to it.
  $('physical-left-gesture').textContent = physicalGestureLabel(physicalGestureState.left.candidate);
  $('physical-right-gesture').textContent = physicalGestureLabel(physicalGestureState.right.candidate);
  renderPhysicalServoStates();
  renderPhysicalPositionWarning();
}
function renderPhysicalPositions() {
  $('physical-position-x').textContent = `X ${physicalLastStatus.X.toFixed(1)} mm`;
  $('physical-position-y').textContent = `Y ${physicalLastStatus.Y.toFixed(1)} mm`;
}
async function sendPhysicalTargets(targets) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const entries = Object.entries(targets).filter(([axis, value]) =>
      Number.isFinite(value) && Math.abs(value - physicalLastStatus[axis]) > 0.05);
    if (!entries.length) return;
    const command = `G ${entries.map(([axis, value]) => `${axis}${value.toFixed(2)}`).join(' ')}`;
    try {
      await physicalCommand(command);
      return;
    } catch (error) {
      // A rail can still be finishing its previous short jog when the next
      // target arrives. Treat this firmware response as a skipped jog, not
      // as a failed serial connection; the next status poll will retry.
      if (/motion already in progress/i.test(error.message)) return;
      const limit = parsePhysicalLimitError(error.message);
      if (!limit) throw error;
      physicalFirmwareLimits[limit.axis] = limit.limit;
      renderPhysicalLimits();
      // The firmware's travel limit is narrower than the browser limit. Clamp
      // every target to the learned limit and retry instead of ending the show.
      for (const axis of Object.keys(targets)) {
        targets[axis] = physicalClampTarget(axis, targets[axis]);
      }
    }
  }
  console.warn('Physical move skipped after repeated firmware limit replies.');
}
async function physicalHardwareTick() {
  if (!physicalSessionActive || physicalStatusBusy || !physicalSerialConnection) return;
  physicalStatusBusy = true;
  try {
    physicalLastStatus = await physicalStatus();
    physicalStatusFailures = 0;
    if (!physicalSessionActive) return;
    renderPhysicalPositions();
    const outOfRangeAxis = ['X', 'Y'].find((axis) =>
      Math.abs(physicalLastStatus[axis]) > physicalAxisLimit(axis) + 0.5);
    if (outOfRangeAxis) {
      // Keep the physical-play panel open and hold all movement. A bad status
      // value (including a steps/mm-vs-mm firmware mismatch) is a warning,
      // not a reason to navigate away or issue another target.
      physicalPositionWarning = {
        axis: outOfRangeAxis,
        position: physicalLastStatus[outOfRangeAxis].toFixed(2),
      };
      renderPhysicalPositionWarning();
      if (!physicalPositionHalted) {
        physicalPositionHalted = true;
        physicalCommand('!').catch((error) => {
          console.warn('Could not send Nano stop command after invalid position status:', error);
        });
      }
      return;
    }
    if (physicalPositionWarning) {
      physicalPositionWarning = null;
      physicalPositionHalted = false;
      renderPhysicalPositionWarning();
    }

    // Manual mode requires a live hand. Automatic mode intentionally uses the
    // demo choreography as the virtual puppet's source of motion instead.
    const movementEnabled = physicalAutoPlayActive || controller.status.hands > 0;
    if (physicalAutoPlayActive) updatePhysicalAutoServos();

    // Do not touch a servo pair merely because a session started. In manual
    // play its first command waits for a confirmed servo/palm gesture from the
    // matching hand; auto play drives both pairs from its choreography.
    for (let index = 0; index < physicalServoTargets.length; index += 1) {
      if (!physicalSessionActive) return;
      if (!physicalAutoPlayActive && !physicalServoPairSeen[Math.floor(index / 2)]) continue;
      if (physicalServoTargets[index] === physicalServoSent[index]) continue;
      await physicalCommand(`S${index + 1} ${physicalServoAngle(index, physicalServoTargets[index])}`);
      physicalServoSent[index] = physicalServoTargets[index];
    }

    if (!physicalSessionActive || physicalLastStatus.B !== 0 || !movementEnabled) return;
    const targets = {};
    const activeRoles = physicalAutoPlayActive
      ? null
      : new Set(
        controller.activeSlots(performance.now())
          .map(({ s }) => s.role)
          .filter((role) => role === 0 || role === 1),
      );
    for (const [axis, puppetIndex] of [['X', 1], ['Y', 0]]) {
      if (activeRoles && !activeRoles.has(puppetIndex)) continue;
      const puppet = puppets[puppetIndex];
      if (!puppet || physicalScreenOrigin[axis] === null) continue;
      const desired = physicalScreenTarget(axis, puppet.pos.x);
      const boundedTarget = physicalClampTarget(axis, desired);
      const difference = boundedTarget - physicalLastStatus[axis];
      if (Math.abs(difference) > 0.2) {
        const step = Math.max(
          -PHYSICAL_SYNC_MAX_STEP_MM,
          Math.min(PHYSICAL_SYNC_MAX_STEP_MM, difference),
        );
        targets[axis] = physicalClampTarget(axis, physicalLastStatus[axis] + step);
      }
    }
    if (physicalSessionActive && Object.keys(targets).length) {
      await sendPhysicalTargets(targets);
    }
  } catch (error) {
    physicalStatusFailures += 1;
    const transientStatusError = /Nano response timed out|Unexpected status reply/i.test(error?.message || '');
    // One bad status line should not end the performance. Keep the session
    // alive and try again on the next tick; no movement command is sent while
    // the position is unknown. Real safety/limit errors still stop at once.
    if (transientStatusError && physicalStatusFailures < 2 && !physicalSerialConnection?.closed) {
      console.warn('Transient physical status failure; retrying:', error);
      return;
    }
    console.error('Physical controller stopped:', error);
    $('physical-live-state').textContent = t('physical.live-error');
    physicalProtocolReady = false;
    setPhysicalPortStatus('physical.status-runtime-error', 'error');
    $('physical-port-status').textContent += ` (${error?.message || 'unknown serial error'})`;
    syncPhysicalPortButtons();
    await stopPhysicalSession(true, false);
  } finally {
    physicalStatusBusy = false;
  }
}
async function startPhysicalSession() {
  if (!physicalProtocolReady || !physicalSerialConnection) return;
  const xInput = $('physical-steps-x');
  const yInput = $('physical-steps-y');
  if (!xInput.checkValidity()) { xInput.reportValidity(); xInput.focus(); return; }
  if (!yInput.checkValidity()) { yInput.reportValidity(); yInput.focus(); return; }
  if (!$('physical-center-confirm').checked) {
    $('physical-center-confirm').focus();
    return;
  }

  const startButton = $('physical-start');
  startButton.disabled = true;
  setPhysicalPortStatus('physical.status-starting');
  // Physical play owns the stage and camera. If a story is still running
  // (the app menu stays reachable during a story), story input would otherwise
  // keep overriding the physical gesture mapping, so the virtual arms would
  // never react. End the story first.
  if (storyState) stopStory(false);
  const autoPlay = $('physical-auto-play').checked;
  syncPhysicalSpeedControls($('physical-speed-setup').value);
  physicalFeedRateSupported = true;
  physicalReturnToStart = !intro.classList.contains('gone');
  physicalPreviousSource = controller.source;
  physicalPreviousCharacterMode = controller.settings.characters;
  physicalPreviousFingerMode = controller.settings.fingers;
  physicalPreviousHandRoleMapping = controller.physicalHandRoleMapping;
  physicalPreviousDemoPaused = controller.demoPaused;

  try {
    // Manual play needs the camera. Automatic play uses the on-screen demo
    // choreography as its movement source and does not request camera access.
    if (!autoPlay && !(await startCamera(true))) throw new Error('camera');
    physicalAutoPlayActive = false;
    controller.settings.characters = 'two';
    // Physical play uses index + middle finger as its arm rods. Keep the
    // user's configured pair untouched for every other mode and restore it
    // when this physical session ends.
    controller.settings.fingers = 'index-middle';
    controller.physicalHandRoleMapping = true;
    applyFacing();

    resetPhysicalLimits();
    const status = await physicalStatus();
    if (status.B !== 0 || Math.abs(status.X) > 0.5 || Math.abs(status.Y) > 0.5) {
      throw new Error('center');
    }
    const stepsX = Number(xInput.value);
    const stepsY = Number(yInput.value);
    for (const [axis, steps] of [['X', stepsX], ['Y', stepsY]]) {
      const currentSteps = status[`S${axis}`];
      // Missing/zero calibration (common in "S=" firmware variants) must not
      // be treated as "already equal": send the calibrated value explicitly.
      if (!Number.isFinite(currentSteps) || Math.abs(currentSteps - steps) > 1e-3) {
        await physicalSetupCommand(`K${axis} ${steps}`);
      }
      if (!status[`C${axis}`]) await physicalSetupCommand(`C${axis}`);
    }
    physicalFeedRateSupported = await physicalSetupCommand(`F${physicalFeedRate}`);
    // T0 disables the firmware's automatic "hands follow the rail" mode;
    // without it the servos move every time the rail moves, even with no
    // gesture. No S command is sent here: the arms are driven only after the
    // dedicated bent-index or palm gesture is confirmed.
    for (const command of ['A50', 'V10', 'T0']) {
      await physicalSetupCommand(command);
    }
    // Confirm the link is still healthy and the carriage did not move while
    // optional settings were applied before enabling live movement.
    const readyStatus = await physicalStatus();
    if (readyStatus.B !== 0 || Math.abs(readyStatus.X) > 0.5 || Math.abs(readyStatus.Y) > 0.5) {
      throw new Error('center');
    }
    if (autoPlay) {
      physicalAutoPlayActive = true;
      controller.source = 'demo';
      controller.demoPaused = false;
      intro.classList.add('gone');
      showChromeForActivity();
    }
    physicalServoTargets.fill(0);
    physicalServoSent.fill(null);
    physicalServoPairSeen.fill(false);
    physicalManualArms = null;
    physicalGestureState.left = { candidate: null, count: 0, active: null, lastSeen: 0, servoRaised: false };
    physicalGestureState.right = { candidate: null, count: 0, active: null, lastSeen: 0, servoRaised: false };
    renderPhysicalServoStates();
    physicalSlotRoles.fill(null);
    physicalAxisGesture.X = null;
    physicalAxisGesture.Y = null;
    physicalAxisDirection.X = 1;
    physicalAxisDirection.Y = 1;
    physicalGestureOffset.X = 0;
    physicalGestureOffset.Y = 0;
    physicalLastStatus = readyStatus;
    physicalStatusFailures = 0;
    physicalPositionWarning = null;
    physicalPositionHalted = false;
    physicalScreenOrigin = { X: puppets[1].pos.x, Y: puppets[0].pos.x };
    physicalMotorOrigin = { X: readyStatus.X, Y: readyStatus.Y };
    physicalSessionActive = true;
    setPhysicalControlsOpen(false);
    showChromeForActivity();
    $('physical-live-details').open = false;
    physicalPlayModal.close();
    showPreview = true;
    syncPreview();
    renderPhysicalPositions();
    renderPhysicalPositionWarning();
    syncPhysicalSpeedControls();
    $('physical-speed-status').textContent = physicalFeedRateSupported
      ? ''
      : t('physical.speed-unsupported');
    $('physical-live-state').textContent = t(autoPlay ? 'physical.live-auto' : 'physical.live-ready');
    physicalSessionTimer = setInterval(physicalHardwareTick, 100);
    $('physical-controls-toggle').focus();
  } catch (error) {
    console.error('Could not start physical play:', error);
    if (error.message === 'camera') setPhysicalPortStatus('physical.status-camera-error', 'error');
    else if (error.message === 'center') setPhysicalPortStatus('physical.status-center-error', 'error');
    else {
      setPhysicalPortStatus('physical.status-start-error', 'error');
      $('physical-port-status').textContent += ` (${error?.message || 'unknown serial error'})`;
    }
    controller.settings.characters = physicalPreviousCharacterMode;
    controller.settings.fingers = physicalPreviousFingerMode;
    controller.physicalHandRoleMapping = physicalPreviousHandRoleMapping;
    applyFacing();
    controller.source = physicalPreviousSource;
    controller.demoPaused = physicalPreviousDemoPaused;
    physicalAutoPlayActive = false;
    if (physicalPreviousSource !== 'camera' && tracker.ready) tracker.stop();
    if (physicalReturnToStart) intro.classList.remove('gone');
    physicalReturnToStart = false;
    syncPreview();
    syncPhysicalStartButton();
  }
}
async function stopPhysicalSession(showSetup = true, sendFinalServos = true) {
  if (physicalSessionTimer) clearInterval(physicalSessionTimer);
  physicalSessionTimer = null;
  const wasActive = physicalSessionActive;
  physicalSessionActive = false;
  physicalStatusFailures = 0;
  physicalPositionWarning = null;
  physicalPositionHalted = false;
  physicalAutoPlayActive = false;
  setPhysicalControlsOpen(false);
  resetPhysicalLimits();
  if (!wasActive) {
    syncPhysicalStartButton();
    return;
  }

  if (physicalSerialConnection && !physicalSerialConnection.closed) {
    try {
      if (sendFinalServos) {
        await physicalCommand('!');
        for (let index = 1; index <= 4; index += 1) {
          await physicalCommand(`S${index} ${physicalServoAngle(index - 1, 0)}`);
        }
      } else {
        await physicalSerialConnection.writer.write(new TextEncoder().encode('!\n'));
      }
    } catch (error) {
      console.warn('Could not send final stop command:', error);
    }
  }
  physicalServoTargets.fill(0);
  physicalServoSent.fill(null);
  physicalServoPairSeen.fill(false);
  physicalManualArms = null;
  physicalGestureState.left.servoRaised = false;
  physicalGestureState.right.servoRaised = false;
  renderPhysicalServoStates();
  controller.source = physicalPreviousSource;
  controller.settings.characters = physicalPreviousCharacterMode;
  controller.settings.fingers = physicalPreviousFingerMode;
  controller.physicalHandRoleMapping = physicalPreviousHandRoleMapping;
  controller.demoPaused = physicalPreviousDemoPaused;
  applyFacing();
  if (physicalPreviousSource !== 'camera' && tracker.ready) tracker.stop();
  if (physicalReturnToStart) intro.classList.remove('gone');
  physicalReturnToStart = false;
  syncPreview();
  syncPhysicalStartButton();
  if (showSetup && !physicalPlayModal.open) {
    physicalPlayModal.showModal();
    $('physical-start').focus();
  }
}
const practiceStepKeys = {
  camera: ['practice.camera.move', 'practice.camera.arms', 'practice.camera.dance'],
  mouse: ['practice.mouse.move', 'practice.mouse.depth', 'practice.mouse.actions'],
};
function renderPracticeStep() {
  if (!practiceState) return;
  const { mode, index } = practiceState;
  const total = practiceStepKeys[mode].length;
  $('practice-step-count').textContent = t('practice.step', { current: index + 1, total });
  const values = mode === 'camera' && index === 1
    ? { fingers: t(`settings.fingers.${$('opt-fingers').value}`) }
    : {};
  $('practice-step-description').textContent = t(practiceStepKeys[mode][index], values);
  $('practice-prev').disabled = index === 0;
  $('practice-next').textContent = t(index === total - 1 ? 'practice.finish' : 'practice.next');
}
function openGesturePractice() {
  practiceOpenedFromStart = !intro.classList.contains('gone');
  practiceModal.showModal();
  $('practice-camera').focus();
}
function closePracticePicker() {
  if (practiceModal.open) practiceModal.close();
}
function beginPractice(mode, previousSource = controller.source, returnToStart = practiceOpenedFromStart) {
  practiceState = { mode, index: 0, previousSource, returnToStart };
  intro.classList.add('gone');
  showChromeForActivity();
  closeAppMenu();
  practiceModal.close();
  practiceCoach.hidden = false;
  renderPracticeStep();
  $('practice-next').focus();
}
async function beginCameraPractice() {
  const button = $('practice-camera');
  const previousSource = controller.source;
  const returnToStart = practiceOpenedFromStart;
  button.disabled = true;
  try {
    if (await startCamera(true)) beginPractice('camera', previousSource, returnToStart);
  } finally {
    button.disabled = false;
  }
}
function endPractice(completed = false) {
  if (!practiceState) return;
  const { previousSource, returnToStart } = practiceState;
  controller.source = previousSource;
  practiceState = null;
  practiceCoach.hidden = true;
  if (returnToStart) intro.classList.remove('gone');
  practiceOpenedFromStart = false;
  if (completed) showToast(t('practice.done'));
  (returnToStart ? $('start-gesture-practice') : menuToggle).focus();
}
$('open-quiz').addEventListener('click', (event) => openQuiz(event.currentTarget));
$('open-stories').addEventListener('click', (event) => openStories(event.currentTarget));
$('open-character-gallery').addEventListener('click', (event) => openCharacterGallery(event.currentTarget));
$('open-gesture-practice').addEventListener('click', (event) => openGesturePractice(event.currentTarget));
$('open-physical-play').addEventListener('click', openPhysicalPlay);
$('physical-connect-port').addEventListener('click', connectPhysicalPort);
$('physical-disconnect-port').addEventListener('click', disconnectPhysicalPort);
$('physical-angklung-connect').addEventListener('click', connectPhysicalAngklung);
$('physical-angklung-disconnect').addEventListener('click', () => disconnectPhysicalAngklung());
$('physical-angklung-play').addEventListener('click', () => sendPhysicalAngklungCommand('s', 'play'));
$('physical-angklung-next').addEventListener('click', () => sendPhysicalAngklungCommand('n', 'next'));
$('physical-angklung-restart').addEventListener('click', () => sendPhysicalAngklungCommand('p', 'restart'));
$('physical-angklung-repeat').addEventListener('click', () => sendPhysicalAngklungCommand('r', 'repeat'));
$('physical-angklung-vibration').addEventListener('click', () => sendPhysicalAngklungCommand('g', 'vibration'));
$('angklung-sync-tap').addEventListener('click', tapAngklungSync);
$('angklung-sync-stop').addEventListener('click', () => stopAngklungSync());
document.querySelectorAll('[data-angklung-note]').forEach((button) => {
  button.addEventListener('click', () => sendPhysicalAngklungHit(button.dataset.angklungNote));
});
angklungControlsToggle.addEventListener('click', () => {
  setAngklungControlsOpen(angklungControlsPanel.hidden);
});
$('angklung-controls-close').addEventListener('click', () => setAngklungControlsOpen(false, true));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !angklungControlsPanel.hidden) {
    setAngklungControlsOpen(false, true);
  }
});
document.addEventListener('pointerdown', (event) => {
  if (!angklungControlsPanel.hidden &&
      !angklungControlsPanel.contains(event.target) &&
      !angklungControlsToggle.contains(event.target)) {
    setAngklungControlsOpen(false);
  }
});
renderPhysicalAngklungControls();
$('physical-start-form').addEventListener('submit', (event) => {
  event.preventDefault();
  startPhysicalSession();
});
$('physical-controls-toggle').addEventListener('click', () => {
  if (!physicalSessionActive) return;
  setPhysicalControlsOpen(physicalLivePanel.hidden);
  showChromeForActivity();
});
$('physical-auto-shortcut').addEventListener('click', activatePhysicalAutoPlay);
$('physical-stop').addEventListener('click', () => stopPhysicalSession(true));
$('physical-arms-up').addEventListener('click', () => {
  if (!physicalSessionActive || physicalAutoPlayActive) return;
  setPhysicalManualArms(true);
});
$('physical-arms-down').addEventListener('click', () => {
  if (!physicalSessionActive || physicalAutoPlayActive) return;
  setPhysicalManualArms(false);
});
$('physical-speed-setup').addEventListener('input', (event) => syncPhysicalSpeedControls(event.currentTarget.value));
$('physical-speed-live').addEventListener('input', (event) => syncPhysicalSpeedControls(event.currentTarget.value));
$('physical-speed-setup').addEventListener('change', applyPhysicalSpeed);
$('physical-speed-live').addEventListener('change', applyPhysicalSpeed);
syncPhysicalSpeedControls();
$('physical-center-confirm').addEventListener('change', syncPhysicalStartButton);
$('physical-steps-x').addEventListener('input', syncPhysicalStartButton);
$('physical-steps-y').addEventListener('input', syncPhysicalStartButton);
$('start-quiz').addEventListener('click', (event) => openQuiz(event.currentTarget));
$('start-stories').addEventListener('click', (event) => openStories(event.currentTarget));
$('start-character-gallery').addEventListener('click', () => openCharacterGallery());
$('start-gesture-practice').addEventListener('click', () => openGesturePractice());
$('start-physical-play').addEventListener('click', openPhysicalPlay);
$('story-close').addEventListener('click', closeStoryPicker);
$('character-gallery-close').addEventListener('click', closeCharacterGallery);
$('physical-play-close').addEventListener('click', closePhysicalPlay);
$('physical-play-dismiss').addEventListener('click', closePhysicalPlay);
syncPhysicalPortButtons();
$('practice-close').addEventListener('click', closePracticePicker);
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isBackdropPoint = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  };
  for (const dialog of [characterGalleryModal, practiceModal, physicalPlayModal]) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (event) => {
      pressedOutside = isBackdropPoint(event, dialog);
    });
    dialog.addEventListener('pointerup', (event) => {
      if (pressedOutside && isBackdropPoint(event, dialog) && dialog.open) dialog.close();
      pressedOutside = false;
    });
  }
}
$('practice-camera').addEventListener('click', beginCameraPractice);
$('practice-mouse').addEventListener('click', () => {
  const previousSource = controller.source;
  controller.source = 'mouse';
  beginPractice('mouse', previousSource, practiceOpenedFromStart);
});
$('practice-prev').addEventListener('click', () => {
  if (!practiceState || practiceState.index === 0) return;
  practiceState.index--;
  renderPracticeStep();
});
$('practice-next').addEventListener('click', () => {
  if (!practiceState) return;
  if (practiceState.index === practiceStepKeys[practiceState.mode].length - 1) {
    endPractice(true);
    return;
  }
  practiceState.index++;
  renderPracticeStep();
});
$('practice-exit').addEventListener('click', () => endPractice(false));
storyModal.addEventListener('click', (e) => {
  if (e.target === storyModal) closeStoryPicker();
});
$('story-prev').addEventListener('click', () => {
  if (!storyState || storyState.stopping || storyState.lineIndex === 0) return;
  seekStoryLine(storyState.lineIndex - 1);
});
$('story-next').addEventListener('click', () => {
  if (!storyState || storyState.stopping) return;
  if (storyState.lineIndex === storyState.totalLines - 1) {
    finishStoryAndLaunchQuiz();
    return;
  }
  seekStoryLine(storyState.lineIndex + 1);
});
$('story-play-toggle').addEventListener('click', () => {
  if (!storyState || storyState.stopping) return;
  if (storyState.completed) {
    storyState.sceneIndex = -1;
    playStoryScene(0);
  } else {
    const activeScene = storyState.story.scenes[storyState.audioSceneIndex];
    const activeLine = storyLineAt(storyState.story, storyState.lineIndex).line;
    storyState.paused = !storyState.paused;
    if (storyState.paused) storyAudio.pause();
    if (storyState.paused) music.setDuck(1);
    else {
      const lineAudioIsPlaying = activeLine.audio &&
        !storyAudio.ended &&
        (!Number.isFinite(storyAudio.duration) || storyAudio.currentTime < storyAudio.duration);
      const activeMusicDuck = lineAudioIsPlaying
        ? STORY_DIALOGUE_MUSIC_DUCK
        : activeScene.audio
          ? STORY_NARRATION_MUSIC_DUCK
          : 1;
      music.setDuck(
        activeMusicDuck,
        activeMusicDuck < 1 ? STORY_NARRATION_MUSIC_DUCK_SECONDS : 0.5,
      );
      if (activeScene.lines.some((line) => line.audio)) {
        if (lineAudioIsPlaying) playStoryAudio(storyAudioToken);
      } else if (activeScene.audio) {
        playStoryAudio(storyAudioToken);
      }
    }
  }
  renderStoryPlayback();
});
$('story-subtitle-toggle').addEventListener('click', () => {
  if (!storyState || storyState.stopping) return;
  storyState.subtitlesVisible = !storyState.subtitlesVisible;
  renderStoryPlayback();
});
$('story-exit').addEventListener('click', stopStory);
$('quiz-close').addEventListener('click', closeQuiz);
$('quiz-finish').addEventListener('click', closeQuiz);
$('quiz-restart').addEventListener('click', () => {
  startQuiz(activeStoryQuiz, activeStoryQuizStory);
  $('quiz-close').focus();
});
$('quiz-next').addEventListener('click', () => {
  if (quizIndex === quizQuestions.length - 1) {
    showQuizResults();
    return;
  }
  quizIndex++;
  quizAnswered = false;
  quizSelectedOptionIndex = -1;
  renderQuizQuestion();
  quizOptions.querySelector('button')?.focus();
});
quizModal.addEventListener('click', (e) => {
  if (e.target === quizModal) closeQuiz();
});
settingsToggle.addEventListener('click', () => {
  languageMenu.hidden = true;
  languageToggle.setAttribute('aria-expanded', 'false');
  closeAppMenu();
  settings.hidden = !settings.hidden;
  settingsToggle.setAttribute('aria-expanded', String(!settings.hidden));
});
$('settings-close').addEventListener('click', () => {
  settings.hidden = true;
  settingsToggle.setAttribute('aria-expanded', 'false');
  settingsToggle.focus();
});
languageToggle.addEventListener('click', () => {
  const open = languageMenu.hidden;
  languageMenu.hidden = !open;
  languageToggle.setAttribute('aria-expanded', String(open));
  if (open) languageMenu.querySelector('[aria-pressed="true"]')?.focus();
});
languageMenu.querySelectorAll('[data-language]').forEach((option) => {
  option.addEventListener('click', () => {
    setLanguage(option.dataset.language);
    renderPhysicalPortStatus();
    renderPhysicalServoStates();
    languageMenu.hidden = true;
    languageToggle.setAttribute('aria-expanded', 'false');
    languageToggle.focus();
  });
});
document.addEventListener('pointerdown', (event) => {
  if (!languagePicker.contains(event.target)) {
    languageMenu.hidden = true;
    languageToggle.setAttribute('aria-expanded', 'false');
  }
});
$('opt-fingers').addEventListener('change', (e) => (controller.settings.fingers = e.target.value));
$('opt-bodyhand').addEventListener('change', (e) => (controller.settings.bodyHand = e.target.value));
function syncPuppetPreviews() {
  const selected = [$('opt-char-left').value, $('opt-char-right').value];
  selected.forEach((id, index) => {
    const character = CHARACTERS[id];
    const side = index === 0 ? 'left' : 'right';
    const image = $(`${side}-puppet-preview-image`);
    image.src = character.body.src;
    image.alt = '';
    $(`${side}-puppet-preview-name`).textContent = character.name;
  });
  $('right-puppet-preview').hidden = controller.settings.characters !== 'two';
}
$('opt-characters').addEventListener('change', (e) => {
  controller.settings.characters = e.target.value;
  $('bodyhand-row').hidden = e.target.value === 'two';
  $('char-right-row').hidden = e.target.value !== 'two'; // one puppet = the left one
  applyFacing();
  syncPuppetPreviews();
});
// one menu per puppet, filled from the registry, so a new character shows up here without touching the HTML
[['opt-char-left', 0], ['opt-char-right', 1]].forEach(([id, i]) => {
  const select = $(id);
  for (const c of CHARACTER_LIST) select.add(new Option(c.name, c.id));
  select.value = puppets[i].char.id;
  select.addEventListener('change', (e) => {
    window.wayang.setCharacter(i, e.target.value);
    syncPuppetPreviews();
  });
});
syncPuppetPreviews();
$('opt-facing').addEventListener('change', (e) => {
  facingMode = e.target.value;
  applyFacing();
});
const backgroundInput = $('opt-background');
for (const background of BACKGROUNDS) backgroundInput.add(new Option(t(background.label), background.key));
backgroundInput.value = BACKGROUNDS[0].key;
backgroundInput.addEventListener('change', (e) => renderer.setBackground(e.target.value));
$('opt-audience-view').addEventListener('change', (e) => renderer.setAudienceView(e.target.checked));
$('opt-subtitle-size').addEventListener('input', syncSubtitleSettings);
$('opt-subtitle-background').addEventListener('input', syncSubtitleSettings);
function syncSubtitleSettings() {
  const size = Number($('opt-subtitle-size').value);
  const opacity = Number($('opt-subtitle-background').value);
  $('opt-subtitle-size-output').value = `${size} px`;
  $('opt-subtitle-size-output').textContent = `${size} px`;
  $('opt-subtitle-background-output').value = `${opacity}%`;
  $('opt-subtitle-background-output').textContent = `${opacity}%`;
  storyCaption.style.setProperty('--subtitle-size', `${size}px`);
  storyCaption.style.setProperty('--subtitle-background-opacity', String(opacity / 100));
  storyCaption.dataset.subtitleBackground = opacity === 0 ? 'none' : 'visible';
}
syncSubtitleSettings();
$('opt-camera').addEventListener('change', (e) => {
  showPreview = e.target.checked;
  syncPreview();
});

// ---------- pop-out camera window ----------
// camera.html draws itself from this window (see src/camera-window.js), so it can sit on another
// screen. While it's open, the corner preview hides.
let cameraWin = null;
const popoutBtn = $('opt-popout');
const cameraPoppedOut = () => !!cameraWin && !cameraWin.closed;

function syncPreview() {
  const out = cameraPoppedOut();
  previewBox.hidden = !showPreview || controller.source !== 'camera' || out;
  popoutBtn.textContent = t(out ? 'settings.camera.return' : 'settings.camera.open');
  if (!previewBox.hidden && previewBox.style.left) {
    const rect = previewBox.getBoundingClientRect();
    positionPreview(rect.left, rect.top);
  }
}

function positionPreview(left, top) {
  const margin = 8;
  const maxLeft = Math.max(margin, innerWidth - previewBox.offsetWidth - margin);
  const maxTop = Math.max(margin, innerHeight - previewBox.offsetHeight - margin);
  previewBox.style.left = `${clamp(left, margin, maxLeft)}px`;
  previewBox.style.top = `${clamp(top, margin, maxTop)}px`;
  previewBox.style.right = 'auto';
  previewBox.style.bottom = 'auto';
}

let previewDrag = null;
previewBox.addEventListener('pointerdown', (event) => {
  if (event.target.closest('.popout-btn')) return;
  const rect = previewBox.getBoundingClientRect();
  previewDrag = {
    pointerId: event.pointerId,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
  };
  previewBox.setPointerCapture(event.pointerId);
  previewBox.classList.add('dragging');
  event.preventDefault();
});
previewBox.addEventListener('pointermove', (event) => {
  if (!previewDrag || event.pointerId !== previewDrag.pointerId) return;
  positionPreview(event.clientX - previewDrag.offsetX, event.clientY - previewDrag.offsetY);
});
function finishPreviewDrag(event) {
  if (!previewDrag || event.pointerId !== previewDrag.pointerId) return;
  previewBox.classList.remove('dragging');
  if (previewBox.hasPointerCapture(event.pointerId)) previewBox.releasePointerCapture(event.pointerId);
  previewDrag = null;
}
previewBox.addEventListener('pointerup', finishPreviewDrag);
previewBox.addEventListener('pointercancel', finishPreviewDrag);
previewBox.addEventListener('keydown', (event) => {
  const delta = {
    ArrowLeft: [-16, 0],
    ArrowRight: [16, 0],
    ArrowUp: [0, -16],
    ArrowDown: [0, 16],
  }[event.key];
  if (!delta) return;
  const rect = previewBox.getBoundingClientRect();
  positionPreview(rect.left + delta[0], rect.top + delta[1]);
  event.preventDefault();
});
window.addEventListener('resize', () => {
  if (previewBox.hidden || !previewBox.style.left) return;
  const rect = previewBox.getBoundingClientRect();
  positionPreview(rect.left, rect.top);
});

function toggleCameraWindow() {
  if (cameraPoppedOut()) {
    cameraWin.close();
  } else {
    const w = Math.round(Math.min(960, screen.availWidth * 0.6));
    cameraWin = window.open('camera.html', 'wayang-camera', `popup,width=${w},height=${Math.round(w / tracker.aspect)}`);
    if (!cameraWin) showToast(t('toast.popup-blocked'));
  }
  syncPreview();
}
popoutBtn.addEventListener('click', toggleCameraWindow);
$('preview-popout').addEventListener('click', toggleCameraWindow);
$('opt-size').addEventListener('input', (e) => {
  for (const p of puppets) p.baseScale = parseFloat(e.target.value);
});

// ---------- backsound ----------
const music = new BackgroundMusic(MUSIC_TRACKS[0].src);
const beatClock = new BeatClock(music.el);
music.el.addEventListener('play', () => {
  if (!angklungSyncState.active) return;
  angklungSyncState.statusKey = 'angklung.sync-active';
  renderAngklungSyncControls();
  scheduleAngklungSyncFrame();
});
music.el.addEventListener('pause', () => {
  if (!angklungSyncState.active) return;
  if (angklungSyncState.frameId) cancelAnimationFrame(angklungSyncState.frameId);
  angklungSyncState.frameId = 0;
  angklungSyncState.statusKey = 'angklung.sync-paused';
  renderAngklungSyncControls();
});
music.el.addEventListener('seeking', () => {
  if (angklungSyncState.active) stopAngklungSync('angklung.sync-retap');
});
window.wayang.music = music;
window.wayang.beatClock = beatClock;
// Devtools helpers for tuning the physical-mode hand gestures.
window.wayang.physicalGestureName = physicalGestureName;
window.wayang.physicalGestureState = physicalGestureState;
const musicInput = $('opt-music');
for (const track of MUSIC_TRACKS) musicInput.add(new Option(t(track.label), track.id));
musicInput.value = MUSIC_TRACKS[0].id;
let selectedMusic = MUSIC_TRACKS[0];
let musicSelectionVersion = 0;
async function startStoryMusic() {
  const track = MUSIC_TRACKS.find((item) => item.id === 'music-3');
  if (!track) throw new Error('Story music track "music-3" is not configured');

  stopAngklungSync('angklung.sync-retap');
  const version = ++musicSelectionVersion;
  beatClock.setBeats(null);
  if (track.beats) beatClock.load(track.beats);
  try {
    await music.setTrack(track.src);
    return version === musicSelectionVersion;
  } catch (err) {
    console.error(err);
    if (version !== musicSelectionVersion) return false;
    beatClock.setBeats(null);
    if (selectedMusic.beats) beatClock.load(selectedMusic.beats);
    showToast(t('toast.music-error', { message: err?.message || err }));
    return false;
  }
}
function restoreStoryMusic(track) {
  stopAngklungSync('angklung.sync-retap');
  const version = ++musicSelectionVersion;
  beatClock.setBeats(null);
  if (track.beats) beatClock.load(track.beats);
  music.setTrack(track.src).catch((err) => {
    if (version !== musicSelectionVersion) return;
    console.error(err);
    showToast(t('toast.music-error', { message: err?.message || err }));
  });
}
function refreshLocalizedOptions() {
  const background = backgroundInput.value || BACKGROUNDS[0].key;
  const musicTrack = musicInput.value || selectedMusic.id;
  backgroundInput.replaceChildren(...BACKGROUNDS.map((item) => new Option(t(item.label), item.key)));
  backgroundInput.value = background;
  musicInput.replaceChildren(...MUSIC_TRACKS.map((item) => new Option(t(item.label), item.id)));
  musicInput.value = musicTrack;
}
musicInput.addEventListener('change', async (e) => {
  stopAngklungSync('angklung.sync-retap');
  const track = MUSIC_TRACKS.find((item) => item.id === e.target.value);
  if (!track) throw new Error(`Unknown music track "${e.target.value}"`);
  const version = ++musicSelectionVersion;
  try {
    beatClock.setBeats(null);
    if (track.beats) beatClock.load(track.beats);
    await music.setTrack(track.src);
    if (version !== musicSelectionVersion) return;
    selectedMusic = track;
  } catch (err) {
    console.error(err);
    if (version !== musicSelectionVersion) return;
    musicInput.value = selectedMusic.id;
    beatClock.setBeats(null);
    if (selectedMusic.beats) beatClock.load(selectedMusic.beats);
    showToast(t('toast.music-error', { message: err?.message || err }));
  }
});
const soundBtn = $('sound-toggle');
const soundControl = $('sound-control');
const soundMenu = $('sound-menu');
const soundMuteBtn = $('sound-mute-toggle');
const volumeInput = $('opt-volume');
volumeInput.value = String(music.volume);
function syncSoundUi() {
  soundBtn.dataset.muted = String(music.muted);
  soundMuteBtn.dataset.muted = String(music.muted);
  soundMuteBtn.setAttribute('aria-pressed', String(music.muted));
  soundMuteBtn.setAttribute('aria-label', t('sound.mute-toggle'));
  soundMuteBtn.title = t(music.muted ? 'toast.music-unmute' : 'toast.music-mute');
}
function setSoundMenuOpen(open, restoreFocus = false) {
  if (open) {
    closeAppMenu();
    settings.hidden = true;
    settingsToggle.setAttribute('aria-expanded', 'false');
    languageMenu.hidden = true;
    languageToggle.setAttribute('aria-expanded', 'false');
  }
  soundMenu.hidden = !open;
  soundBtn.setAttribute('aria-expanded', String(open));
  if (open) volumeInput.focus();
  else if (restoreFocus) soundBtn.focus();
}
syncSoundUi();
soundBtn.addEventListener('click', () => setSoundMenuOpen(soundMenu.hidden));
soundMuteBtn.addEventListener('click', toggleMusic);
soundControl.addEventListener('focusout', (event) => {
  if (!soundControl.contains(event.relatedTarget)) setSoundMenuOpen(false);
});
document.addEventListener('pointerdown', (event) => {
  if (!soundMenu.hidden && !soundControl.contains(event.target)) setSoundMenuOpen(false);
});
syncLanguagePicker();
document.addEventListener('app-language-change', () => {
  syncLanguagePicker();
  refreshLocalizedOptions();
  syncPreview();
  syncSoundUi();
  syncStartHelpLabel();
  syncStartMotionLabel();
  renderPhysicalLimits();
  renderPhysicalPositionWarning();
  renderPhysicalAngklungControls();
  syncStageTools();
  updateHud();
  if (!quizModal.hidden) {
    $('quiz-title').textContent = activeStoryQuiz
      ? t('quiz.story-title', {
        story: getLanguage() === 'en' ? activeStoryQuizStory.titleEn : activeStoryQuizStory.title,
      })
      : t('quiz.title');
    if (quizResults.hidden) {
      quizQuestions = quizQuestions.map((question) => activeStoryQuiz
        ? localizeStoryQuizQuestion(question.sourceIndex)
        : localizeQuizQuestion(question.sourceIndex));
      renderQuizQuestion();
    } else {
      renderQuizResultsText();
    }
  }
  if (!storyModal.hidden) renderStoryList();
  if (characterGalleryModal.open) renderCharacterGallery();
  if (practiceState) renderPracticeStep();
  if (storyState) renderStoryPlayback();
});
// autoplay with sound needs a user gesture: begin on the first click / tap / key
// (the mute button and M key handle themselves, so a first "mute" press doesn't start then stop it)
const startMusic = (e) => {
  if (e.target?.closest?.('#sound-toggle, #sound-mute-toggle') || e.key?.toLowerCase() === 'm') return;
  music.start().then(() => {
    if (music.started) {
      removeEventListener('pointerdown', startMusic, true);
      removeEventListener('keydown', startMusic, true);
    }
  });
};
addEventListener('pointerdown', startMusic, true);
addEventListener('keydown', startMusic, true);
function toggleMusic() {
  music.setMuted(!music.muted);
  if (!music.muted) music.start();
  syncSoundUi();
}
volumeInput.addEventListener('input', (e) => {
  music.setVolume(parseFloat(e.target.value));
  if (music.muted && music.volume > 0) toggleMusic();
  else syncSoundUi();
});

// F / G turn the left / right character around (switches facing to manual so it sticks)
function turnPuppet(i) {
  if (i >= controller.puppetCount) return;
  if (facingMode !== 'manual') {
    facingMode = 'manual';
    $('opt-facing').value = 'manual';
    applyFacing();
  }
  puppets[i].turn();
}

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!languageMenu.hidden) {
      languageMenu.hidden = true;
      languageToggle.setAttribute('aria-expanded', 'false');
      languageToggle.focus();
      return;
    }
    if (!soundMenu.hidden) {
      setSoundMenuOpen(false, true);
      return;
    }
    if (characterGalleryModal.open || practiceModal.open || physicalPlayModal.open) return;
    if (storyState) {
      stopStory();
      return;
    }
    if (!storyModal.hidden) {
      closeStoryPicker();
      return;
    }
    if (practiceState) {
      endPractice(false);
      return;
    }
    if (!quizModal.hidden) {
      closeQuiz();
      return;
    }
    if (!appMenu.hidden) {
      closeAppMenu();
      return;
    }
  }
  const typing = e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLSelectElement ||
    e.target instanceof HTMLTextAreaElement ||
    e.target?.isContentEditable;
  if (
    !typing &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    quizModal.hidden &&
    storyModal.hidden &&
    !characterGalleryModal.open &&
    !practiceModal.open &&
    !physicalPlayModal.open &&
    !practiceState
  ) {
    const stageKey = e.key.toLowerCase();
    if (e.shiftKey && stageKey === 'f') {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
    if (!e.shiftKey && stageKey === 's') {
      e.preventDefault();
      takeStageScreenshot();
      return;
    }
    if (!e.shiftKey && stageKey === 'r') {
      e.preventDefault();
      toggleStageRecording();
      return;
    }
  }
  if (
    !quizModal.hidden ||
    !storyModal.hidden ||
    characterGalleryModal.open ||
    practiceModal.open ||
    physicalPlayModal.open ||
    storyState
  ) return;
  if (
    e.target instanceof HTMLInputElement ||
    e.target instanceof HTMLSelectElement ||
    e.target instanceof HTMLTextAreaElement ||
    e.target?.isContentEditable ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.repeat
  ) return;
  const k = e.key.toLowerCase();
  if (k === 'f') turnPuppet(0);
  else if (k === 'g') turnPuppet(1);
  else if (k === 'h') document.body.classList.toggle('ui-hidden');
  else if (k === 'm') toggleMusic();
  else if (k === 'd') {
    if (controller.source === 'camera') {
      const activeRoles = new Set(
        controller.activeSlots(performance.now())
          .map(({ s }) => s.role)
          .filter((role) => role === 0 || role === 1),
      );
      const targets = activeRoles.size
        ? activeRoles
        : new Set(Array.from({ length: controller.puppetCount }, (_, index) => index));
      for (const index of targets) keyboardDanceQueue[index] = true;
    } else {
      controller.requestDance();
    }
  }
  else if (k === 'c') controller.recalibrate();
  else if (k === 'p') toggleCameraWindow();
  else if (k === 'v') {
    $('opt-camera').checked = !$('opt-camera').checked;
    $('opt-camera').dispatchEvent(new Event('change'));
  }
});

const toast = $('toast');
let toastTimer = 0;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

// ---------- stage tools: screenshot / record / fullscreen ----------
const stageScreenshotBtn = $('stage-screenshot');
const stageTools = $('stage-tools');
const stageRecordBtn = $('stage-record');
const stageFullscreenBtn = $('stage-fullscreen');
const recordingChip = $('recording-chip');
const recordingTime = $('recording-time');
const screenshotFlash = $('screenshot-flash');
let mediaRecorder = null;
let recordingStream = null;
let recordingChunks = [];
let recordingStartedAt = 0;
let recordingTimer = 0;
let recordingAudioDestination = null;
let recordingShouldSave = true;
let recordingAudioContext = null;
const recordingAudioSources = [];

function stageFileName(extension) {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `wayang-${stamp}.${extension}`;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function flashScreenshot() {
  screenshotFlash.classList.remove('flash');
  void screenshotFlash.offsetWidth;
  screenshotFlash.classList.add('flash');
  setTimeout(() => screenshotFlash.classList.remove('flash'), 500);
}

function takeStageScreenshot() {
  if (!window.wayang.lastFrame) return;
  try {
    // WebGL clears its drawing buffer after compositing, so draw one fresh frame right before reading it.
    renderer.render(window.wayang.lastFrame);
  } catch (err) {
    console.error('Screenshot render failed', err);
  }
  flashScreenshot();
  canvas.toBlob((blob) => {
    if (!blob) {
      showToast(t('stage.screenshot.error'));
      return;
    }
    downloadBlob(blob, stageFileName('png'));
    showToast(t('stage.screenshot.saved'));
  }, 'image/png');
}

function getRecordingAudioContext() {
  if (recordingAudioContext) return recordingAudioContext;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  try {
    recordingAudioContext = new AudioContextClass();
    for (const element of [music.el, storyAudio]) {
      try {
        const source = recordingAudioContext.createMediaElementSource(element);
        source.connect(recordingAudioContext.destination);
        recordingAudioSources.push(source);
      } catch (err) {
        console.warn('Audio capture is unavailable for one source', err);
      }
    }
    recordingAudioContext.resume().catch(() => {});
    return recordingAudioContext;
  } catch (err) {
    console.warn('Audio capture is unavailable', err);
    recordingAudioContext = null;
    return null;
  }
}

function connectRecordingAudio() {
  const context = getRecordingAudioContext();
  if (!context || !recordingAudioSources.length) return null;
  try {
    const destination = context.createMediaStreamDestination();
    for (const source of recordingAudioSources) source.connect(destination);
    context.resume().catch(() => {});
    return destination;
  } catch (err) {
    console.warn('Recording audio could not be mixed', err);
    return null;
  }
}

function disconnectRecordingAudio() {
  if (!recordingAudioDestination) return;
  for (const source of recordingAudioSources) {
    try {
      source.disconnect(recordingAudioDestination);
    } catch {
      /* source was already disconnected */
    }
  }
  recordingAudioDestination.stream.getTracks().forEach((track) => track.stop());
  recordingAudioDestination = null;
}

function syncStageTools() {
  const fullscreen = Boolean(document.fullscreenElement);
  stageRecordBtn.setAttribute('aria-pressed', String(isRecording));
  stageRecordBtn.setAttribute('aria-label', t('stage.record'));
  stageRecordBtn.title = t(isRecording ? 'stage.record.stop.title' : 'stage.record.title');
  stageFullscreenBtn.setAttribute('aria-pressed', String(fullscreen));
  stageFullscreenBtn.setAttribute('aria-label', t('stage.fullscreen'));
  stageFullscreenBtn.title = t(fullscreen ? 'stage.fullscreen.exit.title' : 'stage.fullscreen.title');
  recordingChip.hidden = !isRecording;
}

function syncStageToolbarOrientation() {
  const vertical = matchMedia('(max-width: 900px)').matches;
  stageTools.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal');
  stageTools.setAttribute('focusgroup', vertical ? 'toolbar wrap block' : 'toolbar wrap');
}
syncStageToolbarOrientation();
addEventListener('resize', syncStageToolbarOrientation, { passive: true });

function updateRecordingTime() {
  if (!isRecording) return;
  const total = Math.max(0, Math.floor((performance.now() - recordingStartedAt) / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const pad = (value) => String(value).padStart(2, '0');
  recordingTime.textContent = hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
}

function pickRecordingMimeType() {
  const types = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  return types.find((type) => window.MediaRecorder?.isTypeSupported?.(type)) || '';
}

function resetRecordingUi() {
  isRecording = false;
  clearInterval(recordingTimer);
  recordingTimer = 0;
  syncStageTools();
  showChromeForActivity();
}

function startStageRecording() {
  if (isRecording) return;
  if (!window.MediaRecorder || !canvas.captureStream) {
    showToast(t('stage.record.unsupported'));
    return;
  }
  let stream;
  try {
    stream = canvas.captureStream(30);
  } catch (err) {
    console.error('Canvas capture failed', err);
    showToast(t('stage.record.unsupported'));
    return;
  }
  recordingAudioDestination = connectRecordingAudio();
  if (recordingAudioDestination) {
    stream = new MediaStream([
      ...stream.getVideoTracks(),
      ...recordingAudioDestination.stream.getAudioTracks(),
    ]);
  }
  const mimeType = pickRecordingMimeType();
  let recorder;
  try {
    recorder = new MediaRecorder(stream, {
      ...(mimeType ? { mimeType } : {}),
      videoBitsPerSecond: 8_000_000,
    });
  } catch (err) {
    console.error('MediaRecorder could not start', err);
    stream.getTracks().forEach((track) => track.stop());
    disconnectRecordingAudio();
    showToast(t('stage.record.error'));
    return;
  }
  mediaRecorder = recorder;
  recordingStream = stream;
  recordingChunks = [];
  recordingShouldSave = true;
  recorder.addEventListener('dataavailable', (event) => {
    if (event.data?.size) recordingChunks.push(event.data);
  });
  recorder.addEventListener('error', (event) => {
    console.error('Recording failed', event.error || event);
    recordingShouldSave = false;
    if (recorder.state !== 'inactive') recorder.stop();
    showToast(t('stage.record.error'));
  });
  recorder.addEventListener('stop', () => {
    const type = recorder.mimeType || 'video/webm';
    const blob = new Blob(recordingChunks, { type });
    const shouldSave = recordingShouldSave;
    recordingChunks = [];
    if (mediaRecorder === recorder) mediaRecorder = null;
    recordingStream?.getTracks().forEach((track) => track.stop());
    recordingStream = null;
    disconnectRecordingAudio();
    resetRecordingUi();
    if (shouldSave && blob.size) {
      downloadBlob(blob, stageFileName(type.includes('mp4') ? 'mp4' : 'webm'));
      showToast(t('stage.record.saved'));
    } else if (shouldSave) {
      showToast(t('stage.record.error'));
    }
  });
  try {
    recorder.start(1000);
  } catch (err) {
    console.error('Recording could not start', err);
    stream.getTracks().forEach((track) => track.stop());
    disconnectRecordingAudio();
    mediaRecorder = null;
    recordingStream = null;
    showToast(t('stage.record.error'));
    return;
  }
  isRecording = true;
  recordingStartedAt = performance.now();
  updateRecordingTime();
  recordingTimer = setInterval(updateRecordingTime, 250);
  syncStageTools();
  showChromeForActivity();
  showToast(t('stage.record.started'));
}

function stopStageRecording(save = true) {
  if (!mediaRecorder) return;
  recordingShouldSave = save;
  if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
}

function toggleStageRecording() {
  if (isRecording) stopStageRecording(true);
  else startStageRecording();
}

async function toggleFullscreen() {
  if (!document.fullscreenEnabled) {
    showToast(t('stage.fullscreen.unsupported'));
    return;
  }
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (err) {
    console.warn('Fullscreen unavailable', err);
    showToast(t('stage.fullscreen.unsupported'));
  }
}

stageScreenshotBtn.addEventListener('click', takeStageScreenshot);
stageRecordBtn.addEventListener('click', toggleStageRecording);
stageFullscreenBtn.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', syncStageTools);

// Keep the toolbar to one Tab stop where native focusgroup is not available.
if (!('focusGroup' in HTMLElement.prototype)) {
  const toolbarButtons = [...stageTools.querySelectorAll('button:not([disabled])')];
  toolbarButtons.forEach((button, index) => {
    button.tabIndex = index === 0 ? 0 : -1;
  });
  stageTools.addEventListener('focusin', (event) => {
    if (!toolbarButtons.includes(event.target)) return;
    toolbarButtons.forEach((button) => {
      button.tabIndex = button === event.target ? 0 : -1;
    });
  });
  stageTools.addEventListener('keydown', (event) => {
    const currentIndex = toolbarButtons.indexOf(document.activeElement);
    if (currentIndex < 0) return;

    const vertical = stageTools.getAttribute('aria-orientation') === 'vertical';
    const rtl = getComputedStyle(stageTools).direction === 'rtl';
    const step = vertical
      ? { ArrowDown: 1, ArrowUp: -1 }
      : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    let nextIndex;

    if (Object.hasOwn(step, event.key)) {
      nextIndex = (currentIndex + step[event.key] + toolbarButtons.length) % toolbarButtons.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = toolbarButtons.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    toolbarButtons[nextIndex].focus();
  });
}
addEventListener('beforeunload', () => {
  if (isRecording) stopStageRecording(false);
});
syncStageTools();

function updateHud() {
  const { source, status } = controller;
  let text, cls = '';
  if (source === 'camera') {
    statusPill.hidden = false;
    if (status.hands === 0) {
      text = t(controller.puppetCount === 2 ? 'hud.camera-both' : 'hud.camera-one');
      cls = 'warn';
    } else {
      text = {
        'two puppets': t(status.hands === 2 ? 'hud.two-puppets' : 'hud.two-puppets-one-hand'),
        'two hands': t('hud.one-puppet-rods'),
        'one hand': t('hud.one-puppet-fingers'),
      }[status.mode] ?? status.mode;
      if (status.calibrating) text += ` · ${t('hud.calibrating')}`;
      cls = 'live';
    }
  } else if (source === 'mouse') {
    statusPill.hidden = false;
    text = t('hud.mouse');
  } else {
    statusPill.hidden = true;
    text = '';
  }
  if (statusText.textContent !== text) statusText.textContent = text;
  statusPill.className = `pill ${cls}`;
}

// Mirrored camera frame plus the hand-tracking overlay, into any 2D context (the corner preview or
// the pop-out window's canvas). Strokes grow with the canvas so they stay legible when large.
function drawCamera(ctx, W, H) {
  const s = Math.max(1, W / 480);
  ctx.save();
  ctx.translate(W, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, W, H);
  ctx.restore();
  ctx.fillStyle = 'rgba(20,10,4,0.35)';
  ctx.fillRect(0, 0, W, H);
  controller.slots.forEach((slot, i) => {
    if (!slot.active || !slot.landmarks) return;
    const P = slot.landmarks.map((l) => [(1 - l.x) * W, l.y * H]);
    // two puppets: gold = left character, blue = right; one puppet: gold = body hand
    const isBody = controller.puppetCount === 2 ? true : i === controller.bodySlot;
    const gold = controller.puppetCount === 2 ? slot.role !== 1 : isBody;
    ctx.strokeStyle = gold ? 'rgba(242,199,107,0.9)' : 'rgba(150,210,255,0.9)';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    for (const [a, b] of HAND_EDGES) {
      ctx.moveTo(...P[a]);
      ctx.lineTo(...P[b]);
    }
    ctx.stroke();
    const pair = {
      'thumb-index': [4, 8],
      'index-middle': [8, 12],
      'thumb-pinky': [4, 20],
      'index-pinky': [8, 20],
    }[controller.settings.fingers];
    ctx.fillStyle = '#ff6b4a';
    for (const t of pair) {
      ctx.beginPath();
      ctx.arc(...P[t], 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    if (slot.pinky) {
      // little-finger sign recognised
      ctx.strokeStyle = '#ffe28a';
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath();
      ctx.arc(...P[20], 8 * s, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (isBody) {
      const c = [0, 5, 9, 13, 17].reduce((acc, j) => [acc[0] + P[j][0] / 5, acc[1] + P[j][1] / 5], [0, 0]);
      ctx.strokeStyle = gold ? '#f2c76b' : '#96d2ff';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(...c, 9 * s, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}

// used by the pop-out window (camera.html)
const cameraReady = () => controller.source === 'camera' && video.readyState >= 2;
Object.assign(window.wayang, {
  drawCamera,
  cameraReady,
  // the pop-out re-attaches itself if this page reloads while it stays open
  attachCameraWindow(win) {
    cameraWin = win;
    syncPreview();
  },
  cameraWindow: () => cameraWin,
});

let wasPoppedOut = false;
function drawPreview() {
  const out = cameraPoppedOut();
  if (out !== wasPoppedOut) {
    wasPoppedOut = out;
    syncPreview();
  }
  if (!previewBox.hidden && cameraReady()) drawCamera(pctx, preview.width, preview.height);
}

function addGununganClosing(layers, elapsed) {
  const rise = smoothstep(0, 1.15, elapsed);
  const shake = Math.exp(-elapsed * 0.9);
  const width = 331;
  const height = 543;
  const scale = (view.h * 0.7 / height) * (0.92 + 0.08 * rise);
  const angle = Math.sin(elapsed * 10) * 0.14 * shake + Math.sin(elapsed * 2.8) * 0.01;
  const centerX = view.x + view.w / 2 + Math.sin(elapsed * 10) * view.w * 0.025 * shake;
  const baseY = view.y + view.h * (1.24 - 0.36 * rise)
    - Math.abs(Math.sin(elapsed * 10)) * view.h * 0.018 * shake;
  const matrix = Affine.chain(
    Affine.translate(centerX, baseY),
    Affine.rotate(angle),
    Affine.scale(scale),
    Affine.translate(-width / 2, -height),
  );
  const rodWidth = view.h * 0.008;
  const rod = {
    kind: 'stick',
    id: 'gunungan-gapit',
    style: 'gapit',
    pts: [
      { p: Affine.apply(matrix, width / 2, height * 0.91), w: rodWidth * 0.55 },
      { p: Affine.apply(matrix, width / 2, height), w: rodWidth },
      { p: Affine.apply(matrix, width / 2, height + view.h * 0.27 / scale), w: rodWidth * 1.5 },
    ],
    ties: [[view.h * 0.12, rodWidth], [view.h * 0.2, rodWidth]],
  };
  const gunungan = {
    kind: 'part',
    id: 'gunungan',
    key: 'story-gunungan',
    size: [width, height],
    m: matrix,
    alpha: 1,
  };
  const puppetAlpha = 1 - smoothstep(0.1, 1.2, elapsed);
  for (const layer of layers) {
    for (const item of layer.items) item.alpha = (item.alpha ?? 1) * puppetAlpha;
  }
  const foreground = layers[layers.length - 1];
  if (foreground) foreground.items.push(rod, gunungan);
}

// ---------- loop ----------
let last = performance.now() / 1000;
const PHYS_DT = 1 / 120;

function tick(nowMs) {
  const nowSeconds = nowMs / 1000;
  const dt = clamp(nowSeconds - last, 0, 1 / 15);
  last = nowSeconds;

  const demoPaused = !storyState &&
    !intro.classList.contains('gone') &&
    controller.source === 'demo' &&
    controller.demoPaused;
  let inputs = storyState
    ? advanceStory(dt, nowSeconds)
    : demoPaused ? [] : controller.update(nowSeconds, view);
  if (physicalSessionActive) {
    if (!physicalAutoPlayActive) {
      updatePhysicalGestureStates();
      if (!storyState) {
        // In manual physical play, only let the puppet with a currently
        // assigned, tracked hand receive movement input. The other puppet
        // stays held even if its tracking slot has stale role data.
        const activeRoles = new Set(
          controller.activeSlots(performance.now())
            .map(({ s }) => s.role)
            .filter((role) => role === 0 || role === 1),
        );
        inputs = inputs.map((input, index) => {
          const active = activeRoles.has(index);
          // Keep the body still when its hand is not tracked. When it is
          // tracked, preserve the same hand-to-arm-rod input as Virtual mode;
          // servo gestures control the hardware without replacing this pose.
          return {
            ...input,
            active,
            hold: !active,
            body: input.body ?? { x: puppets[index].pos.x, y: puppets[index].pos.y },
          };
        });
      }
    }
    applyPhysicalGestureMovement(inputs, dt);
  }
  for (let index = 0; index < keyboardDanceQueue.length; index += 1) {
    if (!keyboardDanceQueue[index]) continue;
    const input = inputs[index] ?? { active: false, hold: true };
    inputs[index] = {
      ...input,
      active: true,
      hold: false,
      body: input.body ?? { x: puppets[index].pos.x, y: puppets[index].pos.y },
      danceTrigger: true,
      danceKeepOnHold: true,
    };
    keyboardDanceQueue[index] = false;
  }
  const active = puppets.slice(0, storyState ? 2 : controller.puppetCount);
  // in "face each other" mode each character keeps its eyes on the other
  if (active.length === 2) {
    active[0].faceTargetX = active[1].pos.x;
    active[1].faceTargetX = active[0].pos.x;
  }
  // the dance follows the gamelan's beat (wirama)
  const beat = beatClock.tick(dt);
  const steps = Math.max(1, Math.ceil(dt / PHYS_DT));
  const rhythm = { db: beat.db / steps, pos: beat.pos, period: beat.period };
  if (!demoPaused) {
    for (let i = 0; i < steps; i++) {
      active.forEach((p, j) => p.update(dt / steps, i === 0 ? inputs[j] ?? { active: false } : { ...(inputs[j] ?? { active: false }), danceTrigger: false }, view, rhythm));
    }
  }
  active.forEach((puppet) => {
    if (puppet.danceStarted) puppet.danceStarted = false;
  });

  // back-to-front: the puppet held nearer the lamp is in front and casts the softer shadow
  const layers = active
    .map((p) => {
      const depth = Math.max(0, p.depth.x);
      return {
        depth: p.depth.x,
        items: p.frame(view),
        shadow: {
          scale: 1.03 + 0.2 * depth,
          dy: 8 + 34 * depth,
          blur: 3 + 30 * clamp(p.depth.x + 0.08, 0, 1.2),
          strength: 0.8 - 0.22 * clamp(depth, 0, 1),
        },
      };
    })
    .sort((a, b) => a.depth - b.depth);
  const activeScene = storyState?.story.scenes[storyState.audioSceneIndex];
  if (activeScene?.motion === 'gunungan') {
    addGununganClosing(layers, storyState.textTime);
  }

  // blencong: an oil flame — flicker, and a slow sway that nudges every shadow
  const flicker = 1 + 0.03 * Math.sin(nowSeconds * 7.3) + 0.02 * Math.sin(nowSeconds * 13.7 + 1.1) + (noise1(nowSeconds * 6.5) - 0.5) * 0.07;
  const sway = (noise1(nowSeconds * 1.2 + 10) - 0.5) * 26;

  const frame = {
    view,
    layers,
    time: nowSeconds,
    lamp: [STAGE_W / 2 + sway, -560, 1300],
    eye: [STAGE_W / 2, STAGE_H * 0.55, 2300],
    lampColor: [1.0, 0.8, 0.56],
    intensity: 1.08 * flicker,
    flicker,
    hot: [STAGE_W / 2 + sway * 0.7, 440],
  };
  renderer.render(frame);
  window.wayang.lastFrame = frame;

  drawPreview();
  updateHud();
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
