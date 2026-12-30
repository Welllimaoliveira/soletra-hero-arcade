/* ===== Fale em Inglês =====
   Modo só de falar (estilo Duolingo): a criança vê o desenho, ouve o nome em
   inglês e responde falando. Trilha de 20 fases por mundo; hoje só o Mundo 1
   (Animais). Usa o reconhecimento de voz do navegador (no Android, Chrome).
   Desenhos: Fluent Emoji da Microsoft (licença MIT), vetorial, via jsDelivr;
   se a imagem não carregar, mostra o emoji do próprio aparelho.
   Tela autocontida, como literacy.js e phrase-cloze.js. */
(() => {
  const $id = (id) => document.getElementById(id);
  const KEY = 'soletra_speak_v1';
  const CONSENT_KEY = 'soletra_speak_consent';
  const MAX_TRIES = 3;
  const PHASES = 20;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ---------- Conteúdo do Mundo 1 ----------
  const W = (say, pt, e) => ({ say, pt, e });
  const GROUPS = [
    { name: 'Bichos de casa', icon: '🐕', words: [W('dog', 'cachorro', '🐕'), W('cat', 'gato', '🐈'), W('fish', 'peixe', '🐟'), W('bird', 'passarinho', '🐦'), W('rabbit', 'coelho', '🐇')] },
    { name: 'Fazenda', icon: '🐄', words: [W('cow', 'vaca', '🐄'), W('pig', 'porco', '🐖'), W('horse', 'cavalo', '🐎'), W('sheep', 'ovelha', '🐑'), W('chicken', 'galinha', '🐔')] },
    { name: 'Terreiro', icon: '🦆', words: [W('duck', 'pato', '🦆'), W('goat', 'cabra', '🐐'), W('rooster', 'galo', '🐓'), W('chick', 'pintinho', '🐤'), W('turkey', 'peru', '🦃')] },
    { name: 'Selva', icon: '🦁', words: [W('lion', 'leão', '🦁'), W('tiger', 'tigre', '🐅'), W('monkey', 'macaco', '🐒'), W('elephant', 'elefante', '🐘'), W('snake', 'cobra', '🐍')] },
    { name: 'Savana', icon: '🦒', words: [W('giraffe', 'girafa', '🦒'), W('zebra', 'zebra', '🦓'), W('hippo', 'hipopótamo', '🦛'), W('crocodile', 'crocodilo', '🐊'), W('gorilla', 'gorila', '🦍')] },
    { name: 'Floresta', icon: '🦊', words: [W('bear', 'urso', '🐻'), W('wolf', 'lobo', '🐺'), W('fox', 'raposa', '🦊'), W('deer', 'veado', '🦌'), W('owl', 'coruja', '🦉')] },
    { name: 'Mar', icon: '🐳', words: [W('whale', 'baleia', '🐋'), W('dolphin', 'golfinho', '🐬'), W('shark', 'tubarão', '🦈'), W('octopus', 'polvo', '🐙'), W('crab', 'caranguejo', '🦀')] },
    { name: 'Bichinhos', icon: '🐝', words: [W('bee', 'abelha', '🐝'), W('ant', 'formiga', '🐜'), W('butterfly', 'borboleta', '🦋'), W('spider', 'aranha', '🕷️'), W('snail', 'caracol', '🐌')] },
    { name: 'Pequenos', icon: '🐸', words: [W('mouse', 'rato', '🐁'), W('frog', 'sapo', '🐸'), W('turtle', 'tartaruga', '🐢'), W('hedgehog', 'ouriço', '🦔'), W('bat', 'morcego', '🦇')] },
    { name: 'Pelo mundo', icon: '🐼', words: [W('panda', 'panda', '🐼'), W('koala', 'coala', '🐨'), W('kangaroo', 'canguru', '🦘'), W('penguin', 'pinguim', '🐧'), W('camel', 'camelo', '🐫')] },
  ];
  const ALL = GROUPS.flatMap((g) => g.words);
  const many = (say, pt, e, count) => ({ say, pt, e, count });
  const sized = (say, pt, e, size) => ({ say, pt, e, size });
  const see = (name, pt, e) => ({ say: `I see a ${name}`, pt: `Eu vejo ${pt}`, e, lead: '👀' });
  const like = (name, pt, e) => ({ say: `I like ${name}`, pt: `Eu gosto de ${pt}`, e, lead: '❤️' });
  const PHRASES = [
    { name: 'Quantos?', icon: '✌️', items: [many('two cats', 'dois gatos', '🐈', 2), many('three fish', 'três peixes', '🐟', 3), many('four ducks', 'quatro patos', '🦆', 4), many('five bees', 'cinco abelhas', '🐝', 5), many('two elephants', 'dois elefantes', '🐘', 2), many('three frogs', 'três sapos', '🐸', 3)] },
    { name: 'Grande ou pequeno', icon: '🐘', items: [sized('big dog', 'cachorro grande', '🐕', 'big'), sized('small cat', 'gato pequeno', '🐈', 'small'), sized('big bear', 'urso grande', '🐻', 'big'), sized('small frog', 'sapo pequeno', '🐸', 'small'), sized('big elephant', 'elefante grande', '🐘', 'big'), sized('small mouse', 'rato pequeno', '🐁', 'small')] },
    { name: 'Eu vejo', icon: '👀', items: [see('cat', 'um gato', '🐈'), see('lion', 'um leão', '🦁'), see('whale', 'uma baleia', '🐋'), see('panda', 'um panda', '🐼'), see('cow', 'uma vaca', '🐄'), see('bee', 'uma abelha', '🐝')] },
    { name: 'Eu gosto', icon: '❤️', items: [like('dogs', 'cachorros', '🐕'), like('horses', 'cavalos', '🐎'), like('pandas', 'pandas', '🐼'), like('penguins', 'pinguins', '🐧'), like('turtles', 'tartarugas', '🐢'), like('dolphins', 'golfinhos', '🐬')] },
  ];

  function phaseInfo(n) {
    if (n <= 10) return { name: GROUPS[n - 1].name, icon: GROUPS[n - 1].icon };
    if (n <= 15) return { name: 'Revisão', icon: '🔁' };
    if (n <= 19) return { name: PHRASES[n - 16].name, icon: PHRASES[n - 16].icon };
    return { name: 'Desafio final', icon: '🏆' };
  }
  function phaseItems(n) {
    if (n <= 10) return GROUPS[n - 1].words.slice();
    if (n >= 16 && n <= 19) return shuffle(PHRASES[n - 16].items);
    const pool = n === PHASES ? ALL : GROUPS[(n - 11) * 2].words.concat(GROUPS[(n - 11) * 2 + 1].words);
    // palavras que a criança errou voltam primeiro nas revisões
    const missed = ALL.filter((w) => load().missed.includes(w.say)).slice(0, 3);
    const rest = shuffle(pool.filter((w) => !missed.includes(w)));
    return shuffle(missed.concat(rest.slice(0, (n === PHASES ? 10 : 8) - missed.length)));
  }

  // ---------- Progresso (por perfil de criança) ----------
  function profileName() { return (typeof db !== 'undefined' && db.currentProfile) || 'default'; }
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } }
  function load() {
    const p = store()[profileName()] || {};
    return { unlocked: p.unlocked || 1, stars: p.stars || {}, missed: p.missed || [] };
  }
  function save(p) { try { const all = store(); all[profileName()] = p; localStorage.setItem(KEY, JSON.stringify(all)); } catch (_) {} }
  function setMissed(say, missed) {
    const p = load();
    p.missed = p.missed.filter((s) => s !== say);
    if (missed) p.missed.push(say);
    save(p);
  }

  // ---------- Conferir o que a criança falou ----------
  // O reconhecedor devolve texto; aceitamos palavras que soam igual (bee/be,
  // bear/bare...) porque ele não tem como diferenciar.
  const SOUNDS_LIKE = { be: 'bee', b: 'bee', bare: 'bear', dear: 'deer', aunt: 'ant', wail: 'whale', to: 'two', too: 'two', for: 'four', sea: 'see', eye: 'i', hippopotamus: 'hippo', mice: 'mouse' };
  const DIGITS = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
  function tokens(text) {
    return String(text).toLowerCase().replace(/\d+/g, (d) => ` ${DIGITS[d] || d} `).replace(/[^a-z ]/g, ' ')
      .split(/\s+/).filter((t) => t && !['a', 'an', 'the'].includes(t))
      .map((t) => SOUNDS_LIKE[t] || t);
  }
  function oneEditApart(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const skipA = a.length >= b.length ? 1 : 0, skipB = b.length >= a.length ? 1 : 0;
    return a.slice(i + skipA) === b.slice(i + skipB);
  }
  function sameWord(heard, target) {
    const single = (t) => t.replace(/ies$/, 'y').replace(/s$/, '');
    if (heard === target || single(heard) === single(target)) return true;
    return target.length >= 6 && oneEditApart(heard, target);
  }
  function matches(alternatives, say) {
    const want = tokens(say);
    return alternatives.some((alt) => {
      const got = tokens(alt);
      for (let i = 0; i + want.length <= got.length; i++) {
        if (want.every((w, j) => sameWord(got[i + j], w))) return true;
      }
      return false;
    });
  }

  // ---------- Som ----------
  function speak(text, slow) {
    try {
      if (window.AndroidBridge?.speak) { window.AndroidBridge.speak(String(text), 'en-US'); return; }
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US'; u.rate = slow ? .55 : .8;
      // escolhe a voz inglesa do aparelho (Android usa "en_US"), senão alguns
      // navegadores leem a palavra com a voz em português
      const voices = speechSynthesis.getVoices();
      const voice = voices.find((v) => /^en[-_]US/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
      if (voice) u.voice = voice;
      speechSynthesis.speak(u);
    } catch (_) {}
  }
  // Alguns navegadores (ex.: o navegador embutido de apps) não têm nenhuma voz:
  // o speak() "funciona" mas não sai som. Avisa em vez de parecer quebrado.
  function hasVoice() {
    if (window.AndroidBridge?.speak) return true;
    return 'speechSynthesis' in window && speechSynthesis.getVoices().some((v) => /^en/i.test(v.lang));
  }
  function warnNoVoice() {
    const box = $id('swNoVoice');
    if (box) box.classList.toggle('hidden', hasVoice());
  }
  // Sons de acerto ("tu-dim") e erro ("énnn") gerados na hora, sem arquivo.
  let audio = null;
  function unlockAudio() { // o Android só libera som a partir de um toque
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch (_) {}
  }
  function tone(type, from, to, start, length, volume) {
    const osc = audio.createOscillator(), gain = audio.createGain();
    const t = audio.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.linearRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, t + length);
    osc.connect(gain); gain.connect(audio.destination);
    osc.start(t); osc.stop(t + length + .02);
  }
  function jingle(ok) {
    if (typeof AppSettings !== 'undefined' && AppSettings.get('buttonSounds') === false) return;
    unlockAudio();
    if (!audio) return;
    try {
      if (ok) {
        tone('triangle', 784, 784, 0, .14, .25);      // tu
        tone('triangle', 1175, 1175, .12, .42, .25);  // dim
        tone('sine', 2350, 2350, .12, .30, .07);      // brilho
      } else {
        tone('sawtooth', 165, 125, 0, .45, .12);      // énnn
        tone('square', 110, 92, 0, .45, .05);
      }
    } catch (_) {}
  }
  function shuffle(a) { return [...a].sort(() => Math.random() - .5); }

  // ---------- Desenho ----------
  function img(e, cls = '') {
    const cp = [...e].map((c) => c.codePointAt(0).toString(16)).join('-');
    return `<img class="sw-img ${cls}" src="https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-flat@1.1.0/assets/${cp}.svg" alt="" data-e="${e}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:this.className+' sw-emoji',textContent:this.dataset.e}))">`;
  }
  function picture(item) {
    if (item.count) return `<div class="sw-many">${img(item.e).repeat(item.count)}</div>`;
    if (item.size) return `<div class="sw-sizes"><span class="${item.size === 'big' ? 'sw-target' : ''}">${img(item.e, 'sw-big')}</span><span class="${item.size === 'small' ? 'sw-target' : ''}">${img(item.e, 'sw-small')}</span></div>`;
    if (item.lead) return `<div class="sw-phrase">${img(item.lead, 'sw-lead')}${img(item.e)}</div>`;
    return img(item.e, 'sw-solo');
  }

  // ---------- Mascote: a raposinha do Soletra, com capa de herói ----------
  // mood: 'cheer' (braços pra cima), 'happy' (acenando) ou 'try' (incentivando)
  function fox(mood) {
    const O = '#F4812A', W = '#FFF3E2', D = '#3A2A44', B = '#7A3E14';
    const line = (d, color, width) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
    const arm = (d, x, y) => `${line(d, O, 17)}<circle cx="${x}" cy="${y}" r="10" fill="${B}"/>`;
    const eye = (x) => mood === 'cheer'
      ? line(`M${x - 11} 77Q${x} 61 ${x + 11} 77`, D, 7)
      : `<circle cx="${x}" cy="74" r="11" fill="${D}"/><circle cx="${x + 4}" cy="70" r="4" fill="#fff"/>`;
    const left = mood === 'try' ? arm('M70 138Q52 148 56 166', 56, 167) : arm('M70 140Q30 134 22 94', 22, 90);
    const right = mood === 'cheer' ? arm('M130 140Q170 134 178 94', 178, 90) : arm('M130 138Q148 148 144 166', 144, 167);
    const mouth = mood === 'cheer'
      ? '<path d="M83 105Q100 137 117 105Z" fill="#7A1F2B"/><ellipse cx="100" cy="117" rx="8" ry="4" fill="#FF8FA3"/>'
      : line(mood === 'happy' ? 'M85 108Q100 123 115 108' : 'M88 111Q100 118 112 111', D, 5);
    return `<svg class="sw-fox" viewBox="0 0 200 200" aria-hidden="true">
<path d="M72 118Q30 148 36 188Q70 170 100 176Q130 170 164 188Q170 148 128 118Z" fill="#6C63FF"/>
<path d="M132 176C188 182 198 128 172 102C176 132 160 150 126 148Z" fill="${O}"/><path d="M172 102C186 116 191 133 185 148C176 142 171 134 175 126Z" fill="${W}"/>
<ellipse cx="100" cy="152" rx="39" ry="36" fill="${O}"/><ellipse cx="100" cy="160" rx="23" ry="26" fill="${W}"/>
<ellipse cx="80" cy="187" rx="18" ry="9" fill="${B}"/><ellipse cx="120" cy="187" rx="18" ry="9" fill="${B}"/>
${left}${right}
<path d="M50 66L44 8L92 36Z" fill="${O}"/><path d="M57 50L54 23L77 37Z" fill="${B}"/><path d="M150 66L156 8L108 36Z" fill="${O}"/><path d="M143 50L146 23L123 37Z" fill="${B}"/>
<path d="M100 28C150 28 166 60 166 80C166 112 132 129 100 129C68 129 34 112 34 80C34 60 50 28 100 28Z" fill="${O}"/>
<path d="M36 86C54 83 76 91 100 106C124 91 146 83 164 86C160 113 130 128 100 128C70 128 40 113 36 86Z" fill="${W}"/>
<circle cx="52" cy="95" r="7" fill="#FF8FA3" opacity=".65"/><circle cx="148" cy="95" r="7" fill="#FF8FA3" opacity=".65"/>
${eye(74)}${eye(126)}<ellipse cx="100" cy="95" rx="9" ry="7" fill="${D}"/>${mouth}
</svg>`;
  }

  const PRAISE = ['Muito bem!', 'Arrasou!', 'Isso aí!', 'Uau!', 'Mandou bem!', 'Você é demais!'];
  let cheerTimer = 0, lastPraise = '';
  function hideCheer() {
    clearTimeout(cheerTimer);
    const box = $id('swCheer');
    if (box) box.classList.add('hidden');
  }
  function cheer() {
    hideCheer();
    const box = $id('swCheer');
    lastPraise = shuffle(PRAISE.filter((t) => t !== lastPraise))[0];
    box.innerHTML = `<div class="sw-bubble">${lastPraise}</div>${fox(Math.random() < .5 ? 'cheer' : 'happy')}`;
    box.classList.remove('hidden'); // voltar de display:none reinicia a animação
    cheerTimer = setTimeout(hideCheer, 2200);
  }

  // ---------- Tela ----------
  let state = { phase: 1, items: [], index: 0, results: [] };
  let rec = null;
  let finishListening = null;
  let session = 0;

  function inject() {
    if ($id('speakWorld')) return;
    const anchor = $id('startBtn');
    if (!anchor) return;
    anchor.insertAdjacentHTML('afterend', '<button id="speakWorldLaunch" class="speakworld-launch"><span>🎤</span><span><b>Fale em Inglês</b><small>Veja o desenho, ouça e fale o nome</small></span></button>');
    document.querySelector('.app').insertAdjacentHTML('beforeend', `
<section id="speakWorld" class="screen speakworld-screen hidden">
  <div class="topbar"><button id="swBack" class="icon-btn">←</button><div class="logo">🎤 Fale em Inglês</div><div style="flex:1"></div><div class="pill" id="swStarsPill">⭐ 0</div></div>

  <div id="swNoVoice" class="sw-warning hidden" role="alert">🔇 Este navegador não tem voz em inglês e o som pode não sair. Abra o app no <b>Google Chrome</b>.</div>

  <div id="swMap">
    <div class="sw-world"><b>Mundo 1 · Animais</b><small>20 fases</small></div>
    <div id="swNoMic" class="sw-warning hidden">Este navegador não reconhece voz. Abra o app no <b>Google Chrome</b>.</div>
    <div id="swTrail" class="sw-trail"></div>
    <p class="sw-soon">Mundo 2 em breve 🔒</p>
  </div>

  <div id="swPlay" class="hidden">
    <div class="progress-track"><div id="swProgress" class="progress-fill"></div></div>
    <div class="sw-card">
      <div id="swTitle" class="sw-title"></div>
      <div id="swPicture" class="sw-picture"></div>
      <div id="swWord" class="sw-word"></div>
      <button id="swListen" class="secondary">🔊 Ouvir</button>
      <button id="swMic" class="sw-mic" aria-label="Falar">🎤</button>
      <div id="swFeedback" class="sw-feedback" role="status"></div>
      <button id="swSkip" class="sw-skip hidden">Pular esta palavra</button>
    </div>
    <div class="word-nav"><button id="swPrev" class="secondary">← Anterior</button><span id="swCounter" class="word-counter"></span><button id="swNext" class="secondary">Próxima →</button></div>
  </div>

  <div id="swResult" class="sw-result hidden">
    <div id="swResultFox" class="sw-result-fox"></div>
    <h2 id="swResultTitle"></h2>
    <p id="swResultText"></p>
    <div class="sw-stats">
      <div><span>✅ Acertos</span><b id="swStatRight"></b></div>
      <div><span>🎯 Precisão</span><b id="swStatAccuracy"></b></div>
      <div><span>⏱️ Tempo</span><b id="swStatTime"></b></div>
    </div>
    <p id="swPractice" class="sw-practice"></p>
    <button id="swNextPhase" class="primary wide">Próxima fase →</button>
    <button id="swAgain" class="secondary wide">🔁 Jogar de novo</button>
    <button id="swToMap" class="secondary wide">🗺️ Voltar ao mapa</button>
  </div>

  <div id="swCheer" class="sw-cheer hidden"></div>

  <div id="swConsent" class="sw-consent hidden">
    <div class="sw-consent-card">
      <h3>🎤 Pedir a um adulto</h3>
      <p>Pra conferir a fala, o navegador envia o áudio ao serviço de voz dele (no Chrome, o Google). O Soletra não grava nem guarda a voz.</p>
      <button id="swConsentYes" class="primary wide">Sou o responsável e autorizo</button>
      <button id="swConsentNo" class="secondary wide">Agora não</button>
    </div>
  </div>
</section>`);
    bind();
  }

  function show(part) {
    warnNoVoice();
    hideCheer();
    ['swMap', 'swPlay', 'swResult'].forEach((id) => $id(id).classList.toggle('hidden', id !== part));
    $id('swConsent').classList.add('hidden');
    scrollTo(0, 0);
  }

  function showTotal(p) { $id('swStarsPill').textContent = '⭐ ' + Object.values(p.stars).reduce((a, b) => a + b, 0); }

  function renderMap() {
    stopListening();
    const p = load();
    showTotal(p);
    $id('swNoMic').classList.toggle('hidden', !!Recognition);
    $id('swTrail').innerHTML = Array.from({ length: PHASES }, (_, i) => {
      const n = i + 1, info = phaseInfo(n), locked = n > p.unlocked, stars = p.stars[n] || 0;
      const shift = Math.round(Math.sin(i * .9) * 80);
      return `<button class="sw-node${locked ? ' locked' : ''}${n === p.unlocked && !stars ? ' current' : ''}" style="transform:translateX(${shift}px)" data-sw-phase="${n}"${locked ? ' disabled' : ''}><span class="sw-dot">${locked ? '🔒' : info.icon}</span><small>${n}. ${info.name}</small><em>${stars ? '⭐'.repeat(stars) : ''}</em></button>`;
    }).join('');
    document.querySelectorAll('[data-sw-phase]').forEach((b) => { b.onclick = () => startPhase(+b.dataset.swPhase); });
    show('swMap');
  }

  function startPhase(n) {
    state = { phase: n, items: phaseItems(n), index: 0, results: [], started: Date.now() };
    show('swPlay');
    renderItem();
  }

  function setFeedback(text, kind = '') {
    $id('swFeedback').textContent = text;
    $id('swFeedback').className = 'sw-feedback ' + kind;
  }

  function renderItem() {
    stopListening();
    hideCheer();
    const item = state.items[state.index];
    const result = state.results[state.index] || (state.results[state.index] = { tries: 0, done: false, stars: 0 });
    $id('swTitle').textContent = `Fase ${state.phase} · ${phaseInfo(state.phase).name}`;
    $id('swProgress').style.width = Math.round((state.index / state.items.length) * 100) + '%';
    $id('swCounter').textContent = `${state.index + 1} de ${state.items.length}`;
    $id('swPicture').innerHTML = picture(item);
    $id('swSkip').classList.toggle('hidden', !!Recognition || result.done);
    setFeedback(result.done ? (result.stars ? `✅ Muito bem! ${'⭐'.repeat(result.stars)}` : 'Vamos treinar essa depois.') : 'Ouça. Toque no 🎤, fale e toque de novo.', result.done && result.stars ? 'ok' : '');
    renderDone();
    if (!result.done) setTimeout(() => { if (state.items[state.index] === item && !rec && !$id('swPlay').classList.contains('hidden')) speak(item.say); }, 400);
  }

  // Atualiza o que depende de a palavra já ter sido resolvida: o texto só
  // aparece depois (antes seria uma ajuda) e só então libera a próxima.
  function renderDone() {
    const item = state.items[state.index], result = state.results[state.index];
    $id('swWord').innerHTML = result.done ? `<b>${item.say}</b><span>${item.pt}</span>` : '';
    $id('swMic').disabled = !Recognition;
    if (result.done) $id('swSkip').classList.add('hidden');
    $id('swPrev').disabled = state.index <= 0;
    $id('swNext').disabled = !result.done;
    $id('swNext').textContent = state.index >= state.items.length - 1 ? '🏁 Resultado' : 'Próxima →';
  }

  function finishItem(stars) {
    const item = state.items[state.index], result = state.results[state.index];
    result.done = true; result.stars = stars;
    if (!item.count && !item.size && !item.lead) setMissed(item.say, stars === 0);
    renderDone();
  }

  function judge(alternatives) {
    const item = state.items[state.index], result = state.results[state.index];
    const right = matches(alternatives, item.say);
    if (result.done) { // já resolvida: é só treino (ou recuperação de quem tinha errado)
      if (right && !result.stars) finishItem(1);
      setFeedback(right ? '✅ Muito bem!' : '🤔 Quase! Escute e tente de novo.', right ? 'ok' : 'bad');
      jingle(right);
      if (right) cheer();
      return;
    }
    if (right) {
      finishItem(Math.max(1, MAX_TRIES - result.tries));
      setFeedback(`✅ Muito bem! ${'⭐'.repeat(result.stars)}`, 'ok');
      jingle(true);
      cheer();
      if (typeof burstConfetti === 'function') burstConfetti();
      if (typeof AppSettings === 'undefined' || AppSettings.get('speakAfterCorrect') !== false) setTimeout(() => speak(item.say), 600);
      return;
    }
    result.tries++;
    jingle(false);
    const heard = alternatives[0] ? ` Ouvi "${alternatives[0]}".` : '';
    if (result.tries >= MAX_TRIES) {
      finishItem(0);
      setFeedback(`Vamos treinar essa depois.${heard}`, 'bad');
      speak(item.say, true);
      return;
    }
    setFeedback(`🤔 Quase!${heard} Escute e tente de novo.`, 'bad');
    setTimeout(() => { if (!rec && state.items[state.index] === item) speak(item.say, true); }, 700);
  }

  // ---------- Microfone ----------
  // Um toque começa a ouvir, a criança fala, outro toque encerra e confere.
  const MAX_LISTEN = 20000; // se ela esquecer o segundo toque, confere sozinho
  const NOTHING = 'Não ouvi nada. Toque no microfone, fale e toque de novo.';

  function micButton(on) {
    const mic = $id('swMic');
    if (!mic) return;
    mic.classList.toggle('listening', on);
    mic.textContent = on ? '⏹️' : '🎤';
    mic.setAttribute('aria-label', on ? 'Terminei de falar' : 'Falar');
  }

  function stopListening() {
    session++;
    if (rec) { try { rec.abort(); } catch (_) {} rec = null; finishListening = null; }
    micButton(false);
  }

  function micProblem(text) {
    setFeedback(text, 'bad');
    $id('swSkip').classList.remove('hidden'); // nunca deixa a criança presa
  }

  // Junta o que o reconhecedor entendeu: a frase inteira e cada alternativa
  // (no Android os pedaços às vezes vêm repetidos; descarta os repetidos).
  function collect(results) {
    const parts = Array.from(results).map((res) => Array.from(res).map((a) => a.transcript.trim()).filter(Boolean)).filter((p) => p.length);
    const main = parts.map((p) => p[0]).filter((t, i, all) => !(all[i + 1] || '').toLowerCase().startsWith(t.toLowerCase()));
    return parts.length ? [main.join(' '), ...parts.flat()] : [];
  }

  function listen() {
    if (!Recognition) return;
    unlockAudio();
    if (localStorage.getItem(CONSENT_KEY) !== '1') { $id('swConsent').classList.remove('hidden'); return; }
    if (rec) { finishListening(); return; } // segundo toque
    try { speechSynthesis.cancel(); } catch (_) {} // senão o microfone ouve o próprio app
    const mine = ++session;
    const started = Date.now();
    let heard = [], stopping = false, ended = false, restarts = 0;
    const current = () => mine === session;
    const r = new Recognition();
    r.lang = 'en-US';
    r.maxAlternatives = 6;
    r.interimResults = true; // guarda o que já ouviu mesmo antes do 2º toque
    r.continuous = true;     // não encerra na primeira pausa

    const conclude = () => {
      if (!current()) return;
      stopListening();
      if (heard.length) judge(heard); else micProblem(NOTHING);
    };
    const fail = (text) => { stopListening(); micProblem(text); };

    r.onresult = (event) => { if (current()) heard = collect(event.results); };
    r.onerror = (event) => {
      if (!current()) return;
      // silêncio não é erro: o onend decide
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') fail('O microfone está bloqueado. Um adulto precisa permitir no navegador.');
      else if (event.error === 'network') fail('Sem internet. A voz precisa de conexão.');
      else if (event.error === 'audio-capture') fail('Não achei o microfone.');
    };
    r.onend = () => {
      if (!current()) return;
      ended = true;
      if (stopping) { conclude(); return; }
      // o navegador parou sozinho antes do 2º toque
      if (heard.length) { setFeedback('Já ouvi! Toque no ⏹️ pra conferir.'); return; }
      if (restarts < 2 && Date.now() - started < MAX_LISTEN) {
        restarts++;
        try { r.start(); ended = false; return; } catch (_) {}
      }
      conclude();
    };

    finishListening = () => {
      if (stopping) return;
      stopping = true;
      if (ended) { conclude(); return; }
      setFeedback('Conferindo...');
      try { r.stop(); } catch (_) { conclude(); return; }
      setTimeout(conclude, 2500); // caso o navegador não avise que parou
    };

    try { r.start(); } catch (_) { micProblem('Não consegui abrir o microfone. Tente de novo.'); return; }
    rec = r;
    micButton(true);
    setFeedback('🔴 Pode falar! Quando terminar, toque no ⏹️');
    setTimeout(() => { if (current()) finishListening(); }, MAX_LISTEN);
  }

  function finishPhase() {
    stopListening();
    const total = state.items.length;
    const right = state.results.filter((r) => r.stars > 0).length;
    const passed = right * 2 >= total;
    const stars = passed ? Math.max(1, Math.round(state.results.reduce((a, r) => a + r.stars, 0) / total)) : 0;
    const p = load();
    if (passed) {
      p.stars[state.phase] = Math.max(stars, p.stars[state.phase] || 0);
      p.unlocked = Math.max(p.unlocked, Math.min(PHASES, state.phase + 1));
      save(p);
    }
    const attempts = state.results.reduce((a, r) => a + Math.max(1, r.tries + (r.stars > 0 ? 1 : 0)), 0);
    const perfect = state.results.every((r) => r.stars === MAX_TRIES);
    const seconds = Math.round((Date.now() - state.started) / 1000);
    const practice = [...new Set(state.items.filter((_, i) => !state.results[i].stars).map((it) => `${it.say} (${it.pt})`))];
    showTotal(p);
    $id('swResultFox').innerHTML = fox(passed ? 'cheer' : 'try');
    $id('swResultTitle').textContent = !passed ? 'Quase lá!' : state.phase === PHASES ? 'Parabéns! Mundo 1 completo!' : perfect ? 'PERFEITO!' : 'Parabéns!';
    $id('swResultText').textContent = passed ? `Fase ${state.phase} concluída ${'⭐'.repeat(stars)}` : 'Acerte pelo menos a metade pra abrir a próxima fase. Você consegue!';
    $id('swStatRight').textContent = `${right} de ${total}`;
    $id('swStatAccuracy').textContent = Math.round((right / attempts) * 100) + '%';
    $id('swStatTime').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    $id('swPractice').textContent = practice.length ? `Pra treinar: ${practice.join(', ')}` : '';
    $id('swNextPhase').classList.toggle('hidden', !passed || state.phase >= PHASES);
    show('swResult');
    if (passed) { jingle(true); if (typeof burstConfetti === 'function') burstConfetti(); }
  }

  // O showScreen() global não conhece esta tela: entramos e saímos na mão.
  function open() {
    inject();
    document.querySelectorAll('.screen').forEach((s) => s.classList.add('hidden'));
    $id('speakWorld').classList.remove('hidden');
    renderMap();
  }
  function goHome() { stopListening(); try { speechSynthesis.cancel(); } catch (_) {} $id('speakWorld').classList.add('hidden'); showScreen('homeScreen'); renderHome(); }

  function bind() {
    $id('speakWorldLaunch').onclick = open;
    $id('swBack').onclick = () => { if ($id('swMap').classList.contains('hidden')) renderMap(); else goHome(); };
    $id('swListen').onclick = () => { if (rec) setFeedback('Toque no 🎤, fale e toque de novo.'); stopListening(); warnNoVoice(); speak(state.items[state.index].say); };
    // as vozes carregam com atraso em alguns aparelhos
    if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', warnNoVoice);
    setTimeout(warnNoVoice, 1500);
    $id('swMic').onclick = listen;
    $id('swSkip').onclick = () => { stopListening(); finishItem(0); setFeedback('Vamos treinar essa depois.'); };
    $id('swPrev').onclick = () => { if (state.index > 0) { state.index--; renderItem(); } };
    $id('swNext').onclick = () => {
      if (!state.results[state.index]?.done) return;
      if (state.index >= state.items.length - 1) { finishPhase(); return; }
      state.index++; renderItem();
    };
    $id('swNextPhase').onclick = () => startPhase(state.phase + 1);
    $id('swAgain').onclick = () => startPhase(state.phase);
    $id('swToMap').onclick = renderMap;
    $id('swConsentYes').onclick = () => { localStorage.setItem(CONSENT_KEY, '1'); $id('swConsent').classList.add('hidden'); listen(); };
    $id('swConsentNo').onclick = () => { $id('swConsent').classList.add('hidden'); micProblem('Sem autorização, o microfone fica desligado.'); };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();
})();
