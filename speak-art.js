/* ===== Fale em Inglês: desenhos =====
   Emojis viram o desenho vetorial Fluent Emoji da Microsoft (licença MIT), via
   jsDelivr; se não carregar, aparece o emoji do próprio aparelho. O que não
   tem emoji fiel (cores, formas, números, corpo, família...) é desenhado aqui. */
(() => {
  const url = (e) => `https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-flat@1.1.0/assets/${[...e].map((c) => c.codePointAt(0).toString(16)).join('-')}.svg`;
  const img = (e, cls) => `<img class="sw-img ${cls}" src="${url(e)}" alt="" data-e="${e}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:this.className+' sw-emoji',textContent:this.dataset.e}))">`;
  const svg = (body, cls, box = '0 0 200 200') => `<svg class="sw-img ${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
  const pic = (e, x, y, size, more = '') => `<image href="${url(e)}" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"${more}/>`;
  const text = (t, x, y, size, color = '#3A2A44') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" font-family="Fredoka, sans-serif" text-anchor="middle" fill="${color}">${t}</text>`;

  // ---------- Raposinha do Soletra, com capa de herói ----------
  // mood: 'cheer' (braços pra cima), 'happy' (acenando) ou 'try' (incentivando)
  function foxBody(mood) {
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
    return `<path d="M72 118Q30 148 36 188Q70 170 100 176Q130 170 164 188Q170 148 128 118Z" fill="#6C63FF"/>
<path d="M132 176C188 182 198 128 172 102C176 132 160 150 126 148Z" fill="${O}"/><path d="M172 102C186 116 191 133 185 148C176 142 171 134 175 126Z" fill="${W}"/>
<ellipse cx="100" cy="152" rx="39" ry="36" fill="${O}"/><ellipse cx="100" cy="160" rx="23" ry="26" fill="${W}"/>
<ellipse cx="80" cy="187" rx="18" ry="9" fill="${B}"/><ellipse cx="120" cy="187" rx="18" ry="9" fill="${B}"/>
${left}${right}
<path d="M50 66L44 8L92 36Z" fill="${O}"/><path d="M57 50L54 23L77 37Z" fill="${B}"/><path d="M150 66L156 8L108 36Z" fill="${O}"/><path d="M143 50L146 23L123 37Z" fill="${B}"/>
<path d="M100 28C150 28 166 60 166 80C166 112 132 129 100 129C68 129 34 112 34 80C34 60 50 28 100 28Z" fill="${O}"/>
<path d="M36 86C54 83 76 91 100 106C124 91 146 83 164 86C160 113 130 128 100 128C70 128 40 113 36 86Z" fill="${W}"/>
<circle cx="52" cy="95" r="7" fill="#FF8FA3" opacity=".65"/><circle cx="148" cy="95" r="7" fill="#FF8FA3" opacity=".65"/>
${eye(74)}${eye(126)}<ellipse cx="100" cy="95" rx="9" ry="7" fill="${D}"/>${mouth}`;
  }
  const fox = (mood) => `<svg class="sw-fox" viewBox="0 0 200 200" aria-hidden="true">${foxBody(mood)}</svg>`;

  // ---------- Cores, formas e números ----------
  const blob = (color) => `<path d="M100 22C132 14 148 46 172 60C196 76 176 100 182 126C190 160 150 158 130 176C108 196 86 170 60 172C28 176 34 140 20 118C6 94 36 82 36 58C38 26 72 30 100 22Z" fill="${color}" stroke="#8a8a8a" stroke-width="3"/>`;

  const poly = (n, turn = -90) => Array.from({ length: n }, (_, i) => {
    const a = (turn + i * 360 / n) * Math.PI / 180;
    return `${(100 + 80 * Math.cos(a)).toFixed(1)},${(100 + 80 * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  function shape(name, color) {
    const s = `fill="${color}" stroke="#55506a" stroke-width="5" stroke-linejoin="round"`;
    const path = (d) => `<path d="${d}" ${s}/>`;
    const polygon = (points) => `<polygon points="${points}" ${s}/>`;
    switch (name) {
      case 'circle': return `<circle cx="100" cy="100" r="78" ${s}/>`;
      case 'square': return `<rect x="30" y="30" width="140" height="140" ${s}/>`;
      case 'rectangle': return `<rect x="12" y="55" width="176" height="90" ${s}/>`;
      case 'triangle': return polygon('100,22 182,170 18,170');
      case 'diamond': return polygon('100,12 168,100 100,188 32,100');
      case 'oval': return `<ellipse cx="100" cy="100" rx="86" ry="56" ${s}/>`;
      case 'pentagon': return polygon(poly(5));
      case 'hexagon': return polygon(poly(6, 0));
      case 'octagon': return polygon(poly(8, -67.5));
      case 'star': return polygon('100,14 122,74 186,77 136,117 153,179 100,143 47,179 64,117 14,77 78,74');
      case 'heart': return path('M100 176C40 134 14 104 14 68C14 40 36 22 60 22C78 22 92 32 100 48C108 32 122 22 140 22C164 22 186 40 186 68C186 104 160 134 100 176Z');
      case 'cross': return polygon('72,18 128,18 128,72 182,72 182,128 128,128 128,182 72,182 72,128 18,128 18,72 72,72');
      case 'arrow': return polygon('16,76 112,76 112,36 188,100 112,164 112,124 16,124');
      case 'crescent': return path('M128 20C80 26 46 62 46 104C46 148 82 182 126 182C142 182 158 177 170 168C118 168 88 136 88 98C88 62 104 34 128 20Z');
      case 'line': return `<path d="M24 160L176 40" stroke="${color}" stroke-width="18" stroke-linecap="round"/>`;
      case 'ring': return `<circle cx="100" cy="100" r="66" fill="none" stroke="${color}" stroke-width="30"/>`;
      default: return '';
    }
  }

  function number(n) {
    const card = '<rect x="10" y="10" width="180" height="180" rx="28" fill="#fff" stroke="#6C63FF" stroke-width="7"/>';
    if (n > 20 || n === 0) return card + text(n, 100, 128, n === 100 ? 74 : 90, '#6C63FF');
    const dots = Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5);
      return `<circle cx="${100 + (i % 5 - (inRow - 1) / 2) * 30}" cy="${112 + row * 22}" r="9" fill="#FF6B5C"/>`;
    }).join('');
    return card + text(n, 100, 82, 68, '#6C63FF') + dots;
  }

  // Folhinha: o rótulo é em português, então mostra qual é o dia sem dar a resposta.
  function calendar(label, month) {
    return `<rect x="18" y="30" width="164" height="156" rx="20" fill="#fff" stroke="#C9C4D6" stroke-width="4"/>
<path d="M18 74V50Q18 30 38 30H162Q182 30 182 50V74Z" fill="#FF6B5C"/>
<rect x="52" y="14" width="12" height="34" rx="6" fill="#55506a"/><rect x="136" y="14" width="12" height="34" rx="6" fill="#55506a"/>
${text(label, 100, month ? 128 : 144, label.length > 4 ? 34 : 56)}${month ? text(`mês ${month}`, 100, 166, 28, '#6C63FF') : ''}`;
  }

  // ---------- Corpo (boneco com a parte circulada) ----------
  const SPOTS = { head: [100, 50, 44], hair: [100, 22, 24], neck: [100, 89, 14], shoulder: [132, 100, 16], elbow: [162, 142, 15], belly: [100, 138, 24], knee: [118, 206, 15] };
  function body(part) {
    const skin = '#F2B98C', limb = (d, color = skin, w = 17) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const [x, y, r] = SPOTS[part];
    return `${limb('M76 104L40 142L30 178')}${limb('M124 104L160 142L170 178')}${limb('M86 164L82 206L80 240', '#3F6FB5', 21)}${limb('M114 164L118 206L120 240', '#3F6FB5', 21)}
<ellipse cx="74" cy="247" rx="19" ry="9" fill="#55506a"/><ellipse cx="126" cy="247" rx="19" ry="9" fill="#55506a"/>
<circle cx="30" cy="182" r="11" fill="${skin}"/><circle cx="170" cy="182" r="11" fill="${skin}"/>
<rect x="91" y="78" width="18" height="18" fill="${skin}"/><rect x="68" y="92" width="64" height="78" rx="16" fill="#6C63FF"/>
<circle cx="66" cy="52" r="8" fill="${skin}"/><circle cx="134" cy="52" r="8" fill="${skin}"/><circle cx="100" cy="50" r="34" fill="${skin}"/>
<path d="M66 46Q64 14 100 14Q136 14 134 46Q120 28 100 30Q80 28 66 46Z" fill="#5A3A1E"/>
<circle cx="88" cy="50" r="4" fill="#3A2A44"/><circle cx="112" cy="50" r="4" fill="#3A2A44"/><path d="M88 66Q100 76 112 66" fill="none" stroke="#3A2A44" stroke-width="3" stroke-linecap="round"/>
<circle cx="${x}" cy="${y}" r="${r}" fill="#FFC107" fill-opacity=".18" stroke="#FFB300" stroke-width="5"/>`;
  }

  // ---------- Família (quem é a pessoa circulada) ----------
  const PEOPLE = { grandpa: ['👴', 70, 30], grandma: ['👵', 130, 30], dad: ['👨', 70, 100], mom: ['👩', 130, 100], brother: ['👦', 40, 170], sister: ['👧', 100, 170], baby: ['👶', 160, 170] };
  const GROUPS = { family: Object.keys(PEOPLE), parents: ['dad', 'mom'], grandparents: ['grandpa', 'grandma'], children: ['brother', 'sister', 'baby'] };
  function family(who) {
    const chosen = GROUPS[who] || [who];
    return Object.entries(PEOPLE).map(([name, [e, x, y]]) => {
      const on = chosen.includes(name);
      return `${on ? `<circle cx="${x}" cy="${y}" r="29" fill="#FFC107" fill-opacity=".2" stroke="#FFB300" stroke-width="4"/>` : ''}${pic(e, x, y, on ? 50 : 40, on ? '' : ' opacity=".55"')}`;
    }).join('');
  }

  // ---------- Planetas e mesa ----------
  function planet(name) {
    const ball = (color, extra = '') => `<circle cx="100" cy="100" r="72" fill="${color}"/>${extra}`;
    const band = (y, color, h = 12) => `<path d="M${100 - Math.sqrt(5184 - (y - 100) ** 2)} ${y}H${100 + Math.sqrt(5184 - (y - 100) ** 2)}" stroke="${color}" stroke-width="${h}"/>`;
    const crater = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
    switch (name) {
      case 'mercury': return ball('#a9a29a', crater(72, 76, 14, '#8b847c') + crater(124, 108, 18, '#8b847c') + crater(90, 138, 9, '#8b847c'));
      case 'venus': return ball('#e7b85a', band(78, '#f3d28a') + band(120, '#d19c40'));
      case 'mars': return ball('#c8532f', crater(78, 82, 15, '#a53f21') + crater(126, 120, 20, '#a53f21') + crater(116, 62, 8, '#e3805c'));
      case 'jupiter': return ball('#d9b48a', band(58, '#b07a4f') + band(86, '#f2ddc0') + band(114, '#a86b43', 16) + band(142, '#f2ddc0') + '<ellipse cx="128" cy="116" rx="16" ry="10" fill="#b8402a"/>');
      case 'saturn': return `${ball('#e6c77a', band(80, '#d2ad5c') + band(118, '#f3dea8'))}<ellipse cx="100" cy="104" rx="96" ry="24" fill="none" stroke="#b99a63" stroke-width="10"/>`;
      case 'uranus': return ball('#8fdce0', band(100, '#b8ecee', 8));
      default: return ball('#2f62c9', band(80, '#4f86e8') + crater(124, 118, 14, '#1f468f'));
    }
  }
  const table = '<rect x="14" y="66" width="172" height="22" rx="8" fill="#A9713F"/><rect x="30" y="88" width="16" height="84" fill="#8A5A30"/><rect x="154" y="88" width="16" height="84" fill="#8A5A30"/><rect x="30" y="88" width="140" height="14" fill="#96632F"/>';

  // art: emoji ou "tipo:valor[:extra]"
  function render(art, cls = '') {
    if (!art.includes(':')) return img(art, cls);
    const [type, value, extra] = art.split(':');
    switch (type) {
      case 'color': return svg(blob(value), cls);
      case 'shape': return svg(shape(value, extra), cls);
      case 'num': return svg(number(+value), cls);
      case 'cal': return svg(calendar(value, extra), cls);
      case 'body': return svg(body(value), cls, '0 -6 200 270');
      case 'fam': return svg(family(value), cls);
      case 'planet': return svg(planet(value), cls);
      case 'table': return svg(table, cls);
      // raposinha com um selo que dá o sentido do cumprimento
      case 'fox': return svg(`${foxBody(value)}<circle cx="162" cy="40" r="34" fill="#fff" stroke="#FFB300" stroke-width="4"/>${pic(extra, 162, 40, 46)}`, cls);
      default: return '';
    }
  }

  window.SpeakArt = { render, fox };
})();
