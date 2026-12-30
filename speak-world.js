/* ===== Fale em Inglês =====
   Modo só de falar (estilo Duolingo): a criança vê o desenho, ouve o nome em
   inglês e responde falando. 30 mundos com 30 fases cada: conteúdo em
   speak-data.js, desenhos em speak-art.js. Usa o reconhecimento de voz do
   navegador (no Android, Chrome).
   Tela autocontida, como literacy.js e phrase-cloze.js. */
(() => {
  const $id = (id) => document.getElementById(id);
  const KEY = 'soletra_speak_v1';
  const CONSENT_KEY = 'soletra_speak_consent';
  const OPEN_KEY = 'soletra_speak_open'; // adulto liberou tudo pra conferir
  const MAX_TRIES = 3;
  const Data = window.SpeakData, Art = window.SpeakArt;
  const PHASES = Data.PHASES;
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  // ---------- Progresso (por perfil de criança) ----------
  function profileName() { return (typeof db !== 'undefined' && db.currentProfile) || 'default'; }
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } }
  // O progresso antigo era só do mundo Animais, com 20 fases. Leva o que a
  // criança já ganhou pra posição equivalente entre as 30 fases novas.
  function migrate(old) {
    if (old.worlds) return old;
    if (!old.unlocked) return { worlds: {} };
    const to = (n) => (n <= 10 ? n : n <= 15 ? n + 2 : n <= 19 ? n + 3 : PHASES);
    const stars = Object.fromEntries(Object.entries(old.stars || {}).map(([n, v]) => [to(+n), v]));
    // a 11 e a 12 são palavras novas: ficam abertas antes de seguir adiante
    return { worlds: { 1: { unlocked: stars[PHASES] ? PHASES : to(old.unlocked), stars, missed: old.missed || [] } } };
  }
  function loadAll() { return migrate(store()[profileName()] || {}); }
  function load(id) {
    const p = loadAll().worlds[id] || {};
    return { unlocked: p.unlocked || 1, stars: p.stars || {}, missed: p.missed || [] };
  }
  function save(id, progress) {
    try {
      const all = store(), mine = loadAll();
      mine.worlds[id] = progress;
      all[profileName()] = mine;
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch (_) {}
  }
  function setMissed(say, missed) {
    const p = load(state.world);
    p.missed = p.missed.filter((s) => s !== say);
    if (missed) p.missed.push(say);
    save(state.world, p);
  }
  const openAll = () => localStorage.getItem(OPEN_KEY) === '1';
  // um mundo abre quando o desafio final do anterior é vencido
  const worldOpen = (id, all = loadAll()) => openAll() || id === 1 || !!all.worlds[id - 1]?.stars?.[PHASES] || !!all.worlds[id];
  const sum = (stars) => Object.values(stars || {}).reduce((a, b) => a + b, 0);

  // ---------- Conferir o que a criança falou ----------
  // O reconhecedor devolve texto; aceitamos palavras que soam igual (bee/be,
  // bear/bare...) porque ele não tem como diferenciar.
  const SOUNDS_LIKE = { be: 'bee', b: 'bee', bare: 'bear', dear: 'deer', aunt: 'ant', wail: 'whale', to: 'two', too: 'two', for: 'four', won: 'one', ate: 'eight', sea: 'see', c: 'see', eye: 'i', son: 'sun', flour: 'flower', pair: 'pear', plain: 'plane', knight: 'night', tee: 'tea', pi: 'pie', blew: 'blue', read: 'red', bred: 'bread', meet: 'meat', hi: 'high', know: 'no', buy: 'bye', by: 'bye', hear: 'here', tow: 'toe', hare: 'hair', knows: 'nose', hippopotamus: 'hippo', mice: 'mouse', grey: 'gray', mum: 'mom', mommy: 'mom', daddy: 'dad' };
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  // o reconhecedor costuma devolver "20" quando a criança diz "twenty"
  function numberWords(d) {
    const n = +d;
    if (n < 20) return ONES[n];
    if (n < 100) return `${TENS[Math.floor(n / 10)]} ${n % 10 ? ONES[n % 10] : ''}`;
    return n === 100 ? 'one hundred' : d;
  }
  function tokens(text) {
    return String(text).toLowerCase().replace(/’/g, "'")
      .replace(/\bit's\b/g, 'it is').replace(/\bi'm\b/g, 'i am').replace(/\blet's\b/g, 'let us').replace(/\byou're\b/g, 'you are')
      .replace(/\bwhat's\b/g, 'what is').replace(/\bdon't\b/g, 'do not')
      .replace(/\d+/g, (d) => ` ${numberWords(d)} `).replace(/[^a-z ]/g, ' ')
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
  // todas as palavras do jogo: se o ouvido é outra delas, não é "quase"
  let vocabulary;
  const isGameWord = (t) => (vocabulary || (vocabulary = new Set(window.SpeakData.list()
    .flatMap(({ id }) => window.SpeakData.world(id).words.flatMap((w) => tokens(w.say)))))).has(t);
  function sameWord(heard, target) {
    const single = (t) => (t.length > 3 ? t.replace(/ies$/, 'y').replace(/s$/, '') : t);
    if (heard === target || single(heard) === single(target)) return true;
    return target.length >= 6 && !isGameWord(heard) && oneEditApart(heard, target);
  }
  function matches(alternatives, say) {
    const want = tokens(say);
    const joined = want.join('');
    return alternatives.some((alt) => {
      const got = tokens(alt);
      for (let i = 0; i < got.length; i++) {
        if (i + want.length <= got.length && want.every((w, j) => sameWord(got[i + j], w))) return true;
        // palavras compostas: "sun flower" = "sunflower", "hotdog" = "hot dog"
        for (let k = 1; k <= want.length + 2 && i + k <= got.length; k++) {
          if (got.slice(i, i + k).join('') === joined) return true;
        }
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
  function picture(item) {
    const draw = (cls, art = item.a) => Art.render(art, cls);
    if (item.count) return `<div class="sw-many">${draw('').repeat(item.count)}</div>`;
    if (item.size) return `<div class="sw-sizes"><span class="${item.size === 'big' ? 'sw-target' : ''}">${draw('sw-big')}</span><span class="${item.size === 'small' ? 'sw-target' : ''}">${draw('sw-small')}</span></div>`;
    if (item.lead) return `<div class="sw-phrase">${draw('sw-lead', item.lead)}${draw('')}</div>`;
    return draw('sw-solo');
  }
  const fox = Art.fox;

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
  let state = { world: 1, phase: 1, items: [], index: 0, results: [] };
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

  <div id="swWorlds">
    <div class="sw-world"><b>Escolha o mundo</b><small>30 mundos · 30 fases em cada</small></div>
    <div id="swWorldGrid" class="sw-grid"></div>
    <button id="swOpenAll" class="sw-skip"></button>
  </div>

  <div id="swMap" class="hidden">
    <div class="sw-world"><b id="swWorldTitle"></b><small>30 fases</small></div>
    <div id="swNoMic" class="sw-warning hidden">Este navegador não reconhece voz. Abra o app no <b>Google Chrome</b>.</div>
    <div id="swTrail" class="sw-trail"></div>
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
    <button id="swNextWorld" class="primary wide hidden">Próximo mundo →</button>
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
    ['swWorlds', 'swMap', 'swPlay', 'swResult'].forEach((id) => $id(id).classList.toggle('hidden', id !== part));
    $id('swConsent').classList.add('hidden');
    scrollTo(0, 0);
  }

  function showTotal() { $id('swStarsPill').textContent = '⭐ ' + Object.values(loadAll().worlds).reduce((a, w) => a + sum(w.stars), 0); }
  const dot = (art) => (art.includes(':') || art.codePointAt(0) > 0x2000 ? Art.render(art, 'sw-icon') : art);

  function renderWorlds() {
    stopListening();
    const all = loadAll();
    showTotal();
    $id('swWorldGrid').innerHTML = Data.list().map(({ id, name, icon }) => {
      const open = worldOpen(id, all), stars = all.worlds[id]?.stars || {}, done = Object.keys(stars).length;
      return `<button class="sw-worldcard${open ? '' : ' locked'}" data-sw-world="${id}"${open ? '' : ' disabled'}><span>${open ? icon : '🔒'}</span><b>${id}. ${name}</b><small>${done ? `${done}/${PHASES} fases · ⭐ ${sum(stars)}` : open ? 'Começar' : 'Bloqueado'}</small><i style="width:${Math.round(done / PHASES * 100)}%"></i></button>`;
    }).join('');
    document.querySelectorAll('[data-sw-world]').forEach((b) => { b.onclick = () => renderMap(+b.dataset.swWorld); });
    $id('swOpenAll').textContent = openAll() ? '🔒 Voltar à trilha normal' : '🔓 Adulto: liberar tudo pra conferir';
    show('swWorlds');
  }

  function renderMap(id = state.world) {
    stopListening();
    state.world = id;
    const p = load(id);
    showTotal();
    const info = Data.list()[id - 1];
    $id('swWorldTitle').textContent = `Mundo ${id} · ${info.name}`;
    $id('swNoMic').classList.toggle('hidden', !!Recognition);
    $id('swTrail').innerHTML = Array.from({ length: PHASES }, (_, i) => {
      const n = i + 1, phase = Data.phaseInfo(id, n), locked = !openAll() && n > p.unlocked, stars = p.stars[n] || 0;
      const shift = Math.round(Math.sin(i * .9) * 80);
      return `<button class="sw-node${locked ? ' locked' : ''}${n === p.unlocked && !stars ? ' current' : ''}" style="transform:translateX(${shift}px)" data-sw-phase="${n}"${locked ? ' disabled' : ''}><span class="sw-dot">${locked ? '🔒' : dot(phase.art)}</span><small>${n}. ${phase.name}</small><em>${stars ? '⭐'.repeat(stars) : ''}</em></button>`;
    }).join('');
    document.querySelectorAll('[data-sw-phase]').forEach((b) => { b.onclick = () => startPhase(+b.dataset.swPhase); });
    show('swMap');
    // leva direto até a fase em que a criança está
    if (p.unlocked > 3) document.querySelector(`[data-sw-phase="${p.unlocked}"]`)?.scrollIntoView({ block: 'center' });
  }

  function startPhase(n) {
    const items = Data.phaseItems(state.world, n, load(state.world).missed);
    state = { world: state.world, phase: n, items, index: 0, results: [], started: Date.now() };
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
    $id('swTitle').textContent = `Fase ${state.phase} · ${Data.phaseInfo(state.world, state.phase).name}`;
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
    if (item.base) setMissed(item.say, stars === 0); // frases não entram no treino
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
    const p = load(state.world);
    if (passed) {
      p.stars[state.phase] = Math.max(stars, p.stars[state.phase] || 0);
      p.unlocked = Math.max(p.unlocked, Math.min(PHASES, state.phase + 1));
      save(state.world, p);
    }
    const worldDone = passed && state.phase === PHASES;
    const attempts = state.results.reduce((a, r) => a + Math.max(1, r.tries + (r.stars > 0 ? 1 : 0)), 0);
    const perfect = state.results.every((r) => r.stars === MAX_TRIES);
    const seconds = Math.round((Date.now() - state.started) / 1000);
    const practice = [...new Set(state.items.filter((_, i) => !state.results[i].stars).map((it) => `${it.say} (${it.pt})`))];
    showTotal();
    $id('swResultFox').innerHTML = fox(passed ? 'cheer' : 'try');
    $id('swResultTitle').textContent = !passed ? 'Quase lá!' : worldDone ? `Parabéns! Mundo ${state.world} completo!` : perfect ? 'PERFEITO!' : 'Parabéns!';
    $id('swResultText').textContent = passed ? `Fase ${state.phase} concluída ${'⭐'.repeat(stars)}` : 'Acerte pelo menos a metade pra abrir a próxima fase. Você consegue!';
    $id('swStatRight').textContent = `${right} de ${total}`;
    $id('swStatAccuracy').textContent = Math.round((right / attempts) * 100) + '%';
    $id('swStatTime').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    $id('swPractice').textContent = practice.length ? `Pra treinar: ${practice.join(', ')}` : '';
    $id('swNextPhase').classList.toggle('hidden', !passed || state.phase >= PHASES);
    $id('swNextWorld').classList.toggle('hidden', !worldDone || state.world >= Data.total);
    show('swResult');
    if (passed) { jingle(true); if (typeof burstConfetti === 'function') burstConfetti(); }
  }

  // O showScreen() global não conhece esta tela: entramos e saímos na mão.
  function open() {
    inject();
    document.querySelectorAll('.screen').forEach((s) => s.classList.add('hidden'));
    $id('speakWorld').classList.remove('hidden');
    renderWorlds();
  }
  function goHome() { stopListening(); try { speechSynthesis.cancel(); } catch (_) {} $id('speakWorld').classList.add('hidden'); showScreen('homeScreen'); renderHome(); }

  function bind() {
    $id('speakWorldLaunch').onclick = open;
    $id('swBack').onclick = () => { // volta um nível: fase -> trilha -> mundos -> início
      if (!$id('swWorlds').classList.contains('hidden')) goHome();
      else if (!$id('swMap').classList.contains('hidden')) renderWorlds();
      else renderMap();
    };
    $id('swOpenAll').onclick = () => { if (openAll()) localStorage.removeItem(OPEN_KEY); else localStorage.setItem(OPEN_KEY, '1'); renderWorlds(); };
    $id('swNextWorld').onclick = () => renderMap(state.world + 1);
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
    $id('swToMap').onclick = () => renderMap();
    $id('swConsentYes').onclick = () => { localStorage.setItem(CONSENT_KEY, '1'); $id('swConsent').classList.add('hidden'); listen(); };
    $id('swConsentNo').onclick = () => { $id('swConsent').classList.add('hidden'); micProblem('Sem autorização, o microfone fica desligado.'); };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject); else inject();
})();
