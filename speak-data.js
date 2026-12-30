/* ===== Fale em Inglês: conteúdo dos 30 mundos =====
   Cada palavra é "inglês|português|tipo|desenho|extra".
   tipo: m/f = masculino/feminino; p = plural, u = incontável, t = único ("the sun").
         Outros: color, num, adj, wadj (clima), v (ação), r (rotina), s (esporte),
         day, month, x (expressão, sem frases montadas).
   desenho: um emoji ou "tipo:valor" (desenhado em speak-art.js).
   Cada mundo tem 30 fases: palavras novas, revisões, 10 de frases, treino e
   desafio final. */
(() => {
  const PHASES = 30;
  const PHRASE_PHASES = 10;
  const shuffle = (a) => [...a].sort(() => Math.random() - .5);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const HEX = { red: '#e53935', blue: '#1e88e5', yellow: '#fdd835', green: '#43a047', orange: '#fb8c00', purple: '#8e24aa', pink: '#f06292', brown: '#8d5524', black: '#212121', white: '#ffffff', gray: '#9e9e9e', gold: '#d4a017', silver: '#c0c7ce', 'light blue': '#81d4fa', 'dark blue': '#0d2f7a', 'light green': '#aed581', 'dark green': '#1b5e20', beige: '#e8d8b0' };

  // ---------- Regras de português e inglês ----------
  const isNoun = (w) => /^[mf][put]?$/.test(w.g);
  const fem = (w) => w.g[0] === 'f';
  const plu = (w) => w.g[1] === 'p';
  const unc = (w) => w.g[1] === 'u';
  const uni = (w) => w.g[1] === 't';
  const by = (w, m, f, mp, fp) => (fem(w) ? (plu(w) ? fp : f) : (plu(w) ? mp : m));
  const O = (w) => by(w, 'o', 'a', 'os', 'as');
  const UM = (w) => (unc(w) || plu(w) ? '' : uni(w) ? `${O(w)} ` : fem(w) ? 'uma ' : 'um ');
  const EN = (w) => (plu(w) || unc(w) ? '' : uni(w) ? 'the ' : /^[aeiou]/i.test(w.say) && !/^(uni|ufo)/i.test(w.say) ? 'an ' : 'a ');
  const MEU = (w) => by(w, 'meu', 'minha', 'meus', 'minhas');
  const SEU = (w) => by(w, 'seu', 'sua', 'seus', 'suas');
  const NO = (w) => by(w, 'no', 'na', 'nos', 'nas');
  const DO = (w) => by(w, 'do', 'da', 'dos', 'das');
  const ESTE = (w) => by(w, 'Este', 'Esta', 'Estes', 'Estas');

  // ---------- Moldes de frases ----------
  // Cada molde recebe uma palavra e devolve a frase (ou null se não combina).
  const noun = (fn, ok = () => true) => (w) => (isNoun(w) && ok(w) ? fn(w) : null);
  const only = (type, fn) => (w) => (w.g === type ? fn(w) : null);
  const item = (w, say, pt, more) => ({ say, pt, a: w.a, ...more });
  const notUnique = (w) => !uni(w);
  const countable = (w) => !uni(w) && !unc(w);

  const T = {
    see: { name: 'Eu vejo', icon: '👀', make: noun((w) => item(w, `I see ${EN(w)}${w.say}`, `Eu vejo ${UM(w)}${w.pt}`, { lead: '👀' })) },
    this: { name: 'Isto é', icon: '👉', make: noun((w) => item(w, plu(w) ? `These are ${w.say}` : `This is ${EN(w)}${w.say}`, plu(w) ? `${ESTE(w)} são ${w.pt}` : unc(w) ? `Isto é ${w.pt}` : `${ESTE(w)} é ${UM(w)}${w.pt}`, { lead: '👉' })) },
    have: { name: 'Eu tenho', icon: '🤲', make: noun((w) => item(w, `I have ${EN(w)}${w.say}`, `Eu tenho ${UM(w)}${w.pt}`, { lead: '🤲' }), notUnique) },
    want: { name: 'Eu quero', icon: '🙏', make: noun((w) => item(w, `I want ${EN(w)}${w.say}`, `Eu quero ${UM(w)}${w.pt}`, { lead: '🙏' }), notUnique) },
    like: { name: 'Eu gosto', icon: '❤️', make: noun((w) => item(w, unc(w) ? `I like ${w.say}` : `I like the ${w.say}`, unc(w) ? `Eu gosto de ${w.pt}` : `Eu gosto ${DO(w)} ${w.pt}`, { lead: '❤️' })) },
    where: { name: 'Cadê?', icon: '🔍', make: noun((w) => item(w, `Where ${plu(w) ? 'are' : 'is'} the ${w.say}?`, `Cadê ${O(w)} ${w.pt}?`, { lead: '🔍' })) },
    look: { name: 'Olha!', icon: '👉', make: noun((w) => item(w, `Look at the ${w.say}`, `Olha ${O(w)} ${w.pt}`, { lead: '👉' })) },
    my: { name: 'Meu e minha', icon: '🙋', make: noun((w) => item(w, `my ${w.say}`, `${MEU(w)} ${w.pt}`, { lead: '🙋' }), (w) => notUnique(w) && w.x !== 'nomy') },
    isMy: { name: 'Este é meu', icon: '👉', make: noun((w) => item(w, plu(w) ? `These are my ${w.say}` : `This is my ${w.say}`, plu(w) ? `${ESTE(w)} são ${MEU(w)} ${w.pt}` : `${ESTE(w)} é ${MEU(w)} ${w.pt}`, { lead: '👉' }), (w) => notUnique(w) && w.x !== 'nomy') },
    love: { name: 'Eu amo', icon: '🥰', make: noun((w) => item(w, `I love my ${w.say}`, `Eu amo ${MEU(w)} ${w.pt}`, { lead: '❤️' }), (w) => w.x !== 'nomy') },
    hi: { name: 'Oi!', icon: '👋', make: noun((w) => item(w, `Hi, ${w.say}!`, `Oi, ${w.pt}!`, { lead: '👋' }), (w) => w.x !== 'nomy') },
    big: { name: 'Grande', icon: '🐘', make: noun((w) => item(w, `big ${w.say}`, `${w.pt} grande${plu(w) ? 's' : ''}`, { size: 'big' }), countable) },
    small: { name: 'Pequeno', icon: '🐁', make: noun((w) => item(w, `small ${w.say}`, `${w.pt} ${fem(w) ? 'pequena' : 'pequeno'}${plu(w) ? 's' : ''}`, { size: 'small' }), countable) },
    at: { name: 'Eu estou', icon: '📍', make: noun((w) => item(w, `I am at the ${w.say}`, `Eu estou ${NO(w)} ${w.pt}`, { lead: '🙋' })) },
    goto: { name: 'Vamos!', icon: '🚶', make: noun((w) => item(w, `Let's go to the ${w.say}`, `Vamos ${fem(w) ? 'à' : 'ao'} ${w.pt}`, { lead: '🚶' })) },
    touch: { name: 'Toque', icon: '👆', make: noun((w) => item(w, `Touch your ${w.say}`, `Toque ${NO(w)} ${SEU(w)} ${w.pt}`, { lead: '👆' }), (w) => w.x !== 'inside') },
    play: { name: 'Eu toco', icon: '🎶', make: noun((w) => item(w, `I play the ${w.say}`, `Eu toco ${w.pt}`, { lead: '🙋' }), (w) => w.x === 'play') },

    heIs: { name: 'Quem é?', icon: '🧑', make: noun((w) => item(w, `${fem(w) ? 'She' : 'He'} is ${EN(w)}${w.say}`, `${fem(w) ? 'Ela' : 'Ele'} é ${w.pt}`, { lead: '👉' })) },
    wantBe: { name: 'Quero ser', icon: '🌟', make: noun((w) => item(w, `I want to be ${EN(w)}${w.say}`, `Eu quero ser ${w.pt}`, { lead: '🙋' })) },

    likeSport: { name: 'Eu gosto', icon: '❤️', make: only('s', (w) => item(w, `I like ${w.say}`, `Eu gosto de ${w.pt}`, { lead: '❤️' })) },
    loveSport: { name: 'Eu amo', icon: '🥰', make: only('s', (w) => item(w, `I love ${w.say}`, `Eu amo ${w.pt}`, { lead: '🥰' })) },
    doYou: { name: 'Você gosta?', icon: '❓', make: only('s', (w) => item(w, `Do you like ${w.say}?`, `Você gosta de ${w.pt}?`, { lead: '❓' })) },

    can: { name: 'Eu sei', icon: '💪', make: only('v', (w) => item(w, `I can ${w.say}`, `Eu sei ${w.pt}`, { lead: '🙋' })) },
    likeTo: { name: 'Eu gosto de', icon: '❤️', make: (w) => (w.g === 'v' || w.g === 'r' ? item(w, `I like to ${w.say}`, `Eu gosto de ${w.pt}`, { lead: '❤️' }) : null) },
    lets: { name: 'Vamos!', icon: '🤝', make: only('v', (w) => item(w, `Let's ${w.say}`, `Vamos ${w.pt}`, { lead: '🤝' })) },
    wantTo: { name: 'Eu quero', icon: '🙏', make: (w) => (w.g === 'v' || w.g === 'r' ? item(w, `I want to ${w.say}`, `Eu quero ${w.pt}`, { lead: '🙏' }) : null) },
    iDo: { name: 'Eu faço', icon: '🙋', make: (w) => (w.g === 'v' || w.g === 'r' ? item(w, `I ${w.say}`, cap(w.x), { lead: '🙋' }) : null) },
    timeTo: { name: 'Hora de', icon: '⏰', make: only('r', (w) => item(w, `Time to ${w.say}`, `Hora de ${w.pt}`, { lead: '⏰' })) },

    iAm: { name: 'Eu estou', icon: '🙋', make: only('adj', (w) => item(w, `I am ${w.say}`, `Eu estou ${w.pt}`, { lead: '🙋' })) },
    heFeels: { name: 'Ele está', icon: '👦', make: only('adj', (w) => item(w, `He is ${w.say}`, `Ele está ${w.pt}`, { lead: '👦' })) },
    sheFeels: { name: 'Ela está', icon: '👧', make: only('adj', (w) => item(w, `She is ${w.say}`, `Ela está ${w.x || w.pt}`, { lead: '👧' })) },
    youAre: { name: 'Você está?', icon: '❓', make: only('adj', (w) => item(w, `Are you ${w.say}?`, `Você está ${w.pt}?`, { lead: '❓' })) },
    notAm: { name: 'Eu não estou', icon: '🙅', make: only('adj', (w) => item(w, `I am not ${w.say}`, `Eu não estou ${w.pt}`, { lead: '🙅' })) },
    itIs: { name: 'Está...', icon: '🌤️', make: only('wadj', (w) => item(w, `It is ${w.say}`, `Está ${w.pt}`)) },
    todayIs: { name: 'Hoje está', icon: '📅', make: only('wadj', (w) => item(w, `Today is ${w.say}`, `Hoje está ${w.pt}`, { lead: '📅' })) },

    itColor: { name: 'É...', icon: '🎨', make: only('color', (w) => item(w, `It is ${w.say}`, `É ${w.pt}`, { lead: '👉' })) },
    likeColor: { name: 'Eu gosto', icon: '❤️', make: only('color', (w) => item(w, `I like ${w.say}`, `Eu gosto de ${w.pt}`, { lead: '❤️' })) },

    numberN: { name: 'Número', icon: '🔢', make: only('num', (w) => item(w, `number ${w.say}`, `número ${w.pt}`)) },
    age: { name: 'Minha idade', icon: '🎂', make: only('num', (w) => { const n = +w.a.split(':')[1]; return n >= 2 && n <= 12 ? item(w, `I am ${w.say}`, `Eu tenho ${w.pt} anos`, { lead: '🎂' }) : null; }) },

    todayDay: { name: 'Hoje é', icon: '📅', make: only('day', (w) => item(w, `Today is ${w.say}`, `Hoje é ${w.pt}`)) },
    onDay: { name: 'No dia', icon: '🗓️', make: only('day', (w) => item(w, `on ${w.say}`, `${w.x === 'f' ? 'na' : 'no'} ${w.pt}`)) },
    likeDay: { name: 'Eu gosto', icon: '❤️', make: only('day', (w) => item(w, `I like ${w.say}`, `Eu gosto ${w.x === 'f' ? 'da' : 'do'} ${w.pt}`, { lead: '❤️' })) },
    seeYou: { name: 'Até lá!', icon: '👋', make: only('day', (w) => item(w, `See you on ${w.say}`, `Te vejo ${w.x === 'f' ? 'na' : 'no'} ${w.pt}`, { lead: '👋' })) },
    inMonth: { name: 'Em qual mês', icon: '🗓️', make: only('month', (w) => item(w, `in ${w.say}`, `em ${w.pt}`)) },
    birthday: { name: 'Aniversário', icon: '🎂', make: only('month', (w) => item(w, `My birthday is in ${w.say}`, `Meu aniversário é em ${w.pt}`, { lead: '🎂' })) },
  };

  // Moldes que não dependem das palavras do mundo (devolvem a lista pronta).
  const PT_NUM = { two: ['dois', 'duas'], three: ['três', 'três'], four: ['quatro', 'quatro'], five: ['cinco', 'cinco'], six: ['seis', 'seis'] };
  const COUNTABLES = [['cats', 'gatos', 'm', '🐈'], ['dogs', 'cachorros', 'm', '🐕'], ['ducks', 'patos', 'm', '🦆'], ['bees', 'abelhas', 'f', '🐝'], ['frogs', 'sapos', 'm', '🐸'], ['elephants', 'elefantes', 'm', '🐘'], ['apples', 'maçãs', 'f', '🍎'], ['balls', 'bolas', 'f', '⚽'], ['stars', 'estrelas', 'f', '⭐'], ['books', 'livros', 'm', '📕'], ['cars', 'carros', 'm', '🚗'], ['flowers', 'flores', 'f', '🌸'], ['eggs', 'ovos', 'm', '🥚'], ['balloons', 'balões', 'm', '🎈'], ['birds', 'passarinhos', 'm', '🐦'], ['pencils', 'lápis', 'm', '✏️']];
  const count = (list) => Object.keys(PT_NUM).flatMap((n, i) => list.map((c, j) => ({ c, n, order: (i + j) % list.length })))
    .filter((_, k) => k % 3 === 0)
    .map(({ c, n }) => ({ say: `${n} ${c[0]}`, pt: `${PT_NUM[n][c[2] === 'f' ? 1 : 0]} ${c[1]}`, a: c[3], count: Object.keys(PT_NUM).indexOf(n) + 2 }));

  const SHAPES = [['circle', 'círculo', 'm'], ['square', 'quadrado', 'm'], ['star', 'estrela', 'f'], ['heart', 'coração', 'm'], ['triangle', 'triângulo', 'm'], ['diamond', 'losango', 'm'], ['rectangle', 'retângulo', 'm']];
  const COLORS = [['red', 'vermelho', 'vermelha'], ['blue', 'azul', 'azul'], ['yellow', 'amarelo', 'amarela'], ['green', 'verde', 'verde'], ['orange', 'laranja', 'laranja'], ['purple', 'roxo', 'roxa'], ['pink', 'rosa', 'rosa'], ['black', 'preto', 'preta'], ['brown', 'marrom', 'marrom']];
  const colorShape = () => COLORS.flatMap((c, i) => [0, 3].map((step) => {
    const s = SHAPES[(i + step) % SHAPES.length];
    return { say: `${c[0]} ${s[0]}`, pt: `${s[1]} ${s[2] === 'f' ? c[2] : c[1]}`, a: `shape:${s[0]}:${HEX[c[0]]}` };
  }));
  const THINGS = [['red apple', 'maçã vermelha', '🍎'], ['yellow banana', 'banana amarela', '🍌'], ['green frog', 'sapo verde', '🐸'], ['blue heart', 'coração azul', '💙'], ['black cat', 'gato preto', '🐈‍⬛'], ['white swan', 'cisne branco', '🦢'], ['brown bear', 'urso marrom', '🐻'], ['purple grapes', 'uvas roxas', '🍇'], ['red car', 'carro vermelho', '🚗'], ['yellow sun', 'sol amarelo', '☀️'], ['green tree', 'árvore verde', '🌳'], ['pink flower', 'flor rosa', '🌸'], ['orange carrot', 'cenoura laranja', '🥕'], ['white egg', 'ovo branco', '🥚']];
  const LISTS = {
    count: { name: 'Quantos?', icon: '✌️', list: () => count(COUNTABLES) },
    countPets: { name: 'Quantos?', icon: '✌️', list: () => count(COUNTABLES.slice(0, 6)) },
    colorShape: { name: 'Cor e forma', icon: '🔷', list: colorShape },
    colorThing: { name: 'De que cor?', icon: '🎨', list: () => THINGS.map(([say, pt, a]) => ({ say, pt, a })) },
  };

  // ---------- Os 30 mundos ----------
  const OBJ = ['see', 'this', 'big', 'have', 'small', 'want', 'where', 'like', 'my', 'look'];
  const world = (name, icon, words, tpl = OBJ, extra = {}) => ({ name, icon, words, tpl, ...extra });

  const WORLDS = [
    world('Animais', '🐕', `dog|cachorro|m|🐕;cat|gato|m|🐈;fish|peixe|m|🐟;bird|passarinho|m|🐦;rabbit|coelho|m|🐇;
      cow|vaca|f|🐄;pig|porco|m|🐖;horse|cavalo|m|🐎;sheep|ovelha|f|🐑;chicken|galinha|f|🐔;
      duck|pato|m|🦆;goat|cabra|f|🐐;rooster|galo|m|🐓;chick|pintinho|m|🐤;turkey|peru|m|🦃;
      lion|leão|m|🦁;tiger|tigre|m|🐅;monkey|macaco|m|🐒;elephant|elefante|m|🐘;snake|cobra|f|🐍;
      giraffe|girafa|f|🦒;zebra|zebra|f|🦓;hippo|hipopótamo|m|🦛;crocodile|crocodilo|m|🐊;gorilla|gorila|m|🦍;
      bear|urso|m|🐻;wolf|lobo|m|🐺;fox|raposa|f|🦊;deer|veado|m|🦌;owl|coruja|f|🦉;
      whale|baleia|f|🐋;dolphin|golfinho|m|🐬;shark|tubarão|m|🦈;octopus|polvo|m|🐙;crab|caranguejo|m|🦀;
      bee|abelha|f|🐝;ant|formiga|f|🐜;butterfly|borboleta|f|🦋;spider|aranha|f|🕷️;snail|caracol|m|🐌;
      mouse|rato|m|🐁;frog|sapo|m|🐸;turtle|tartaruga|f|🐢;hedgehog|ouriço|m|🦔;bat|morcego|m|🦇;
      panda|panda|m|🐼;koala|coala|m|🐨;kangaroo|canguru|m|🦘;penguin|pinguim|m|🐧;camel|camelo|m|🐫;
      parrot|papagaio|m|🦜;eagle|águia|f|🦅;swan|cisne|m|🦢;peacock|pavão|m|🦚;flamingo|flamingo|m|🦩;
      squirrel|esquilo|m|🐿️;rhino|rinoceronte|m|🦏;lizard|lagarto|m|🦎;ladybug|joaninha|f|🐞;sloth|bicho-preguiça|m|🦥`,
      ['countPets', 'big', 'see', 'like', 'small', 'this', 'where', 'look', 'count', 'have'],
      { groups: ['Bichos de casa', 'Fazenda', 'Terreiro', 'Selva', 'Savana', 'Floresta', 'Mar', 'Bichinhos', 'Pequenos', 'Pelo mundo', 'Aves', 'Curiosos'] }),

    world('Cores', '🎨', `red|vermelho|color|color:red|vermelha;blue|azul|color|color:blue;yellow|amarelo|color|color:yellow|amarela;
      green|verde|color|color:green;orange|laranja|color|color:orange;purple|roxo|color|color:purple|roxa;
      pink|rosa|color|color:pink;brown|marrom|color|color:brown;black|preto|color|color:black|preta;
      white|branco|color|color:white|branca;gray|cinza|color|color:gray;gold|dourado|color|color:gold|dourada;
      silver|prateado|color|color:silver|prateada;beige|bege|color|color:beige;light blue|azul claro|color|color:light blue;
      dark blue|azul escuro|color|color:dark blue;light green|verde claro|color|color:light green;dark green|verde escuro|color|color:dark green;
      rainbow|arco-íris|mt|🌈`,
      ['itColor', 'colorThing', 'colorShape', 'likeColor', 'colorThing', 'colorShape', 'itColor', 'colorThing', 'colorShape', 'likeColor']),

    world('Números', '🔢', `zero|zero|num|num:0;one|um|num|num:1;two|dois|num|num:2;three|três|num|num:3;four|quatro|num|num:4;
      five|cinco|num|num:5;six|seis|num|num:6;seven|sete|num|num:7;eight|oito|num|num:8;nine|nove|num|num:9;
      ten|dez|num|num:10;eleven|onze|num|num:11;twelve|doze|num|num:12;thirteen|treze|num|num:13;fourteen|catorze|num|num:14;
      fifteen|quinze|num|num:15;sixteen|dezesseis|num|num:16;seventeen|dezessete|num|num:17;eighteen|dezoito|num|num:18;nineteen|dezenove|num|num:19;
      twenty|vinte|num|num:20;thirty|trinta|num|num:30;forty|quarenta|num|num:40;fifty|cinquenta|num|num:50;sixty|sessenta|num|num:60;
      seventy|setenta|num|num:70;eighty|oitenta|num|num:80;ninety|noventa|num|num:90;one hundred|cem|num|num:100`,
      ['count', 'numberN', 'age', 'count', 'numberN', 'count', 'age', 'count', 'numberN', 'count']),

    world('Frutas', '🍎', `apple|maçã|f|🍎;banana|banana|f|🍌;grapes|uvas|fp|🍇;orange|laranja|f|🍊;strawberry|morango|m|🍓;
      watermelon|melancia|f|🍉;pineapple|abacaxi|m|🍍;mango|manga|f|🥭;peach|pêssego|m|🍑;cherries|cerejas|fp|🍒;
      pear|pera|f|🍐;lemon|limão|m|🍋;kiwi|kiwi|m|🥝;coconut|coco|m|🥥;avocado|abacate|m|🥑;
      melon|melão|m|🍈;blueberries|mirtilos|mp|🫐;tomato|tomate|m|🍅;olive|azeitona|f|🫒;green apple|maçã verde|f|🍏;
      chestnut|castanha|f|🌰;peanuts|amendoins|mp|🥜;fruit juice|suco de fruta|mu|🧃`),

    world('Comidas', '🍔', `bread|pão|mu|🍞;cheese|queijo|mu|🧀;egg|ovo|m|🥚;milk|leite|mu|🥛;water|água|fu|💧;
      juice|suco|mu|🧃;rice|arroz|mu|🍚;spaghetti|espaguete|mu|🍝;pizza|pizza|f|🍕;hamburger|hambúrguer|m|🍔;
      fries|batatas fritas|fp|🍟;hot dog|cachorro-quente|m|🌭;sandwich|sanduíche|m|🥪;soup|sopa|fu|🍲;meat|carne|fu|🍖;
      chicken leg|coxa de frango|f|🍗;cake|bolo|m|🍰;cookie|biscoito|m|🍪;chocolate|chocolate|mu|🍫;candy|bala|f|🍬;
      lollipop|pirulito|m|🍭;ice cream|sorvete|mu|🍦;donut|rosquinha|f|🍩;honey|mel|mu|🍯;butter|manteiga|fu|🧈;
      pancakes|panquecas|fp|🥞;popcorn|pipoca|fu|🍿;croissant|croissant|m|🥐;coffee|café|mu|☕;tea|chá|mu|🍵;
      salt|sal|mu|🧂;salad|salada|fu|🥗;taco|taco|m|🌮;sushi|sushi|mu|🍣`,
      ['want', 'like', 'see', 'this', 'where', 'have', 'look', 'want', 'like', 'this']),

    world('Família', '👨‍👩‍👧', `mom|mãe|f|fam:mom;dad|pai|m|fam:dad;brother|irmão|m|fam:brother;sister|irmã|f|fam:sister;
      baby|bebê|m|fam:baby;grandma|vovó|f|fam:grandma;grandpa|vovô|m|fam:grandpa;family|família|f|fam:family;
      parents|pais|mp|fam:parents;grandparents|avós|mp|fam:grandparents;children|filhos|mp|fam:children;
      boy|menino|m|👦|nomy;girl|menina|f|👧|nomy;man|homem|m|👨|nomy;woman|mulher|f|👩|nomy;
      house|casa|f|🏠;love|amor|mu|❤️|nomy;hug|abraço|m|🫂|nomy`,
      ['my', 'isMy', 'love', 'where', 'hi', 'my', 'isMy', 'love', 'where', 'see']),

    world('Corpo', '✋', `head|cabeça|f|body:head;hair|cabelo|mu|body:hair;eye|olho|m|👁️;ear|orelha|f|👂;nose|nariz|m|👃;
      mouth|boca|f|👄;tongue|língua|f|👅;tooth|dente|m|🦷;neck|pescoço|m|body:neck;shoulder|ombro|m|body:shoulder;
      arm|braço|m|💪;elbow|cotovelo|m|body:elbow;hand|mão|f|✋;finger|dedo|m|👆;thumb|polegar|m|👍;
      nail|unha|f|💅;belly|barriga|f|body:belly;leg|perna|f|🦵;knee|joelho|m|body:knee;foot|pé|m|🦶;
      eyes|olhos|mp|👀;brain|cérebro|m|🧠|inside;heart|coração|m|🫀|inside;bone|osso|m|🦴|inside;lungs|pulmões|mp|🫁|inside;
      beard|barba|f|🧔;face|rosto|m|🙂`,
      ['my', 'touch', 'isMy', 'where', 'my', 'touch', 'isMy', 'big', 'small', 'look']),

    world('Roupas', '👕', `T-shirt|camiseta|f|👕;pants|calças|fp|👖;dress|vestido|m|👗;sneakers|tênis|mp|👟;shoes|sapatos|mp|👞;
      boots|botas|fp|👢;socks|meias|fp|🧦;cap|boné|m|🧢;hat|chapéu|m|👒;top hat|cartola|f|🎩;
      gloves|luvas|fp|🧤;scarf|cachecol|m|🧣;coat|casaco|m|🧥;tie|gravata|f|👔;shorts|bermuda|f|🩳;
      swimsuit|maiô|m|🩱;glasses|óculos|mp|👓;sunglasses|óculos de sol|mp|🕶️;crown|coroa|f|👑;backpack|mochila|f|🎒;
      bag|bolsa|f|👜;ring|anel|m|💍;watch|relógio|m|⌚;sandals|chinelos|mp|🩴;high heel|salto alto|m|👠;
      blouse|blusa|f|👚;vest|colete|m|🦺;umbrella|guarda-chuva|m|☂️;helmet|capacete|m|⛑️;lipstick|batom|m|💄`,
      ['my', 'have', 'want', 'where', 'like', 'this', 'isMy', 'big', 'small', 'see']),

    world('Casa', '🏠', `house|casa|f|🏠;door|porta|f|🚪;window|janela|f|🪟;bed|cama|f|🛏️;sofa|sofá|m|🛋️;
      chair|cadeira|f|🪑;table|mesa|f|table:table;toilet|vaso sanitário|m|🚽;shower|chuveiro|m|🚿;bathtub|banheira|f|🛁;
      mirror|espelho|m|🪞;television|televisão|f|📺;telephone|telefone|m|☎️;light bulb|lâmpada|f|💡;clock|relógio|m|🕰️;
      key|chave|f|🔑;broom|vassoura|f|🧹;basket|cesto|m|🧺;trash can|lixeira|f|🗑️;picture|quadro|m|🖼️;
      ladder|escada|f|🪜;plant|planta|f|🪴;candle|vela|f|🕯️;box|caixa|f|📦;brick|tijolo|m|🧱;
      lock|cadeado|m|🔒;garden|jardim|m|🏡;computer|computador|m|💻;fan|leque|m|🪭;teddy bear|ursinho|m|🧸`),

    world('Escola', '🎒', `book|livro|m|📕;books|livros|mp|📚;pencil|lápis|m|✏️;pen|caneta|f|🖊️;crayon|giz de cera|m|🖍️;
      ruler|régua|f|📏;scissors|tesoura|f|✂️;paper clip|clipe|m|🖇️;pin|tachinha|f|📌;backpack|mochila|f|🎒;
      notebook|caderno|m|📓;paintbrush|pincel|m|🖌️;paint|tinta|fu|🎨;abacus|ábaco|m|🧮;microscope|microscópio|m|🔬;
      telescope|telescópio|m|🔭;globe|globo|m|🌍;map|mapa|m|🗺️;school|escola|f|🏫;teacher|professora|f|👩‍🏫;
      computer|computador|m|💻;triangle ruler|esquadro|m|📐;bell|sino|m|🔔;paper|papel|mu|📄;magnet|ímã|m|🧲;
      test tube|tubo de ensaio|m|🧪;calendar|calendário|m|📅;student|aluno|m|🧑‍🎓;clipboard|prancheta|f|📋;folder|pasta|f|📁`),

    world('Brinquedos', '🧸', `teddy bear|ursinho|m|🧸;ball|bola|f|⚽;kite|pipa|f|🪁;balloon|balão|m|🎈;yo-yo|ioiô|m|🪀;
      puzzle|quebra-cabeça|m|🧩;dice|dado|m|🎲;doll|boneca|f|🪆;robot|robô|m|🤖;train|trem|m|🚂;
      car|carro|m|🚗;airplane|avião|m|✈️;video game|videogame|m|🕹️;cards|cartas|fp|🃏;chess|xadrez|mu|♟️;
      slide|escorregador|m|🛝;skateboard|skate|m|🛹;roller skate|patim|m|🛼;bicycle|bicicleta|f|🚲;scooter|patinete|m|🛴;
      drum|tambor|m|🥁;target|alvo|m|🎯;magic wand|varinha mágica|f|🪄;carousel|carrossel|m|🎠;ferris wheel|roda-gigante|f|🎡;
      roller coaster|montanha-russa|f|🎢;castle|castelo|m|🏰;dinosaur|dinossauro|m|🦖;unicorn|unicórnio|m|🦄;rocket|foguete|m|🚀`),

    world('Transportes', '🚗', `car|carro|m|🚗;bus|ônibus|m|🚌;truck|caminhão|m|🚚;train|trem|m|🚂;airplane|avião|m|✈️;
      helicopter|helicóptero|m|🚁;rocket|foguete|m|🚀;sailboat|veleiro|m|⛵;ship|navio|m|🚢;speedboat|lancha|f|🚤;
      bicycle|bicicleta|f|🚲;motorcycle|moto|f|🏍️;tractor|trator|m|🚜;ambulance|ambulância|f|🚑;fire truck|caminhão de bombeiros|m|🚒;
      police car|carro de polícia|m|🚓;taxi|táxi|m|🚕;scooter|patinete|m|🛴;subway|metrô|m|🚇;canoe|canoa|f|🛶;
      flying saucer|disco voador|m|🛸;cable car|bondinho|m|🚡;pickup truck|caminhonete|f|🛻;race car|carro de corrida|m|🏎️;van|van|f|🚐;
      bus stop|ponto de ônibus|m|🚏;traffic light|semáforo|m|🚦;gas pump|bomba de gasolina|f|⛽;road|estrada|f|🛣️;bridge|ponte|f|🌉`),

    world('Natureza', '🌳', `sun|sol|mt|☀️;moon|lua|ft|🌙;star|estrela|f|⭐;cloud|nuvem|f|☁️;rain|chuva|fu|🌧️;
      rainbow|arco-íris|mt|🌈;tree|árvore|f|🌳;palm tree|palmeira|f|🌴;cactus|cacto|m|🌵;flower|flor|f|🌸;
      rose|rosa|f|🌹;sunflower|girassol|m|🌻;tulip|tulipa|f|🌷;leaf|folha|f|🍃;plant|planta|f|🌱;
      mountain|montanha|f|⛰️;volcano|vulcão|m|🌋;wave|onda|f|🌊;fire|fogo|mu|🔥;drop|gota|f|💧;
      rock|pedra|f|🪨;wood|madeira|fu|🪵;shell|concha|f|🐚;island|ilha|f|🏝️;beach|praia|f|🏖️;
      river|rio|m|🏞️;earth|Terra|ft|🌍;snow|neve|fu|❄️;mushroom|cogumelo|m|🍄;forest|floresta|f|🌲`,
      ['see', 'look', 'big', 'like', 'where', 'small', 'this', 'see', 'look', 'like']),

    world('Clima', '🌤️', `sunny|ensolarado|wadj|☀️;cloudy|nublado|wadj|☁️;rainy|chuvoso|wadj|🌧️;snowy|nevando|wadj|🌨️;windy|ventando|wadj|🌬️;
      stormy|com tempestade|wadj|⛈️;foggy|com neblina|wadj|🌫️;hot|quente|wadj|🥵;cold|frio|wadj|🥶;
      sun|sol|mt|☀️;cloud|nuvem|f|☁️;rain|chuva|fu|🌧️;snow|neve|fu|❄️;wind|vento|mu|🌬️;
      rainbow|arco-íris|mt|🌈;lightning|raio|m|⚡;tornado|tornado|m|🌪️;umbrella|guarda-chuva|m|☔;snowman|boneco de neve|m|⛄;
      thermometer|termômetro|m|🌡️;spring|primavera|ft|🌷;summer|verão|mt|🏖️;autumn|outono|mt|🍂;winter|inverno|mt|⛄;
      day|dia|m|🌅;night|noite|f|🌃`,
      ['itIs', 'todayIs', 'see', 'like', 'itIs', 'todayIs', 'look', 'where', 'itIs', 'see']),

    world('Formas', '🔷', `circle|círculo|m|shape:circle;square|quadrado|m|shape:square;triangle|triângulo|m|shape:triangle;
      rectangle|retângulo|m|shape:rectangle;star|estrela|f|shape:star;heart|coração|m|shape:heart;
      diamond|losango|m|shape:diamond;oval|oval|m|shape:oval;pentagon|pentágono|m|shape:pentagon;
      hexagon|hexágono|m|shape:hexagon;octagon|octógono|m|shape:octagon;cross|cruz|f|shape:cross;
      arrow|seta|f|shape:arrow;crescent|meia-lua|f|shape:crescent;line|linha|f|shape:line;ring|anel|m|shape:ring`,
      ['colorShape', 'see', 'big', 'colorShape', 'small', 'this', 'colorShape', 'where', 'colorShape', 'like']),

    world('Cozinha', '🍳', `fork and knife|garfo e faca|mp|🍴;spoon|colher|f|🥄;knife|faca|f|🔪;plate|prato|m|🍽️;cup|xícara|f|☕;
      glass|copo|m|🥛;teapot|bule|m|🫖;pan|frigideira|f|🍳;pot|panela|f|🍲;chopsticks|pauzinhos|mp|🥢;
      salt|sal|mu|🧂;jar|pote|m|🫙;ice|gelo|mu|🧊;fire|fogo|mu|🔥;bowl|tigela|f|🥣;
      sponge|esponja|f|🧽;baby bottle|mamadeira|f|🍼;soda|refrigerante|mu|🥤;bread|pão|mu|🍞;egg|ovo|m|🥚;
      water|água|fu|🚰;cake|bolo|m|🎂`,
      ['want', 'have', 'where', 'this', 'see', 'look', 'big', 'small', 'my', 'want']),

    world('Quarto e banheiro', '🛁', `bed|cama|f|🛏️;teddy bear|ursinho|m|🧸;bathtub|banheira|f|🛁;shower|chuveiro|m|🚿;toilet|vaso sanitário|m|🚽;
      toothbrush|escova de dentes|f|🪥;soap|sabonete|m|🧼;toilet paper|papel higiênico|mu|🧻;shampoo|xampu|mu|🧴;comb|pente|m|🪮;
      mirror|espelho|m|🪞;sponge|esponja|f|🧽;alarm clock|despertador|m|⏰;light bulb|lâmpada|f|💡;books|livros|mp|📚;
      razor|barbeador|m|🪒;bubbles|bolhas|fp|🫧;laundry basket|cesto de roupa|m|🧺;bucket|balde|m|🪣;socks|meias|fp|🧦;
      bandage|curativo|m|🩹;thermometer|termômetro|m|🌡️;slippers|chinelos|mp|🩴`,
      ['my', 'where', 'have', 'this', 'see', 'want', 'isMy', 'big', 'small', 'look']),

    world('Cidade', '🏙️', `house|casa|f|🏠;school|escola|f|🏫;hospital|hospital|m|🏥;bank|banco|m|🏦;store|loja|f|🏪;
      mall|shopping|m|🏬;hotel|hotel|m|🏨;church|igreja|f|⛪;castle|castelo|m|🏰;factory|fábrica|f|🏭;
      stadium|estádio|m|🏟️;park|parque|m|🏞️;tower|torre|f|🗼;fountain|fonte|f|⛲;circus|circo|m|🎪;
      museum|museu|m|🏛️;post office|correio|m|🏤;gas station|posto de gasolina|m|⛽;building|prédio|m|🏢;statue|estátua|f|🗽;
      bridge|ponte|f|🌉;road|estrada|f|🛣️;traffic light|semáforo|m|🚦;bus stop|ponto de ônibus|m|🚏;mailbox|caixa de correio|f|📮;beach|praia|f|🏖️`,
      ['at', 'goto', 'where', 'see', 'look', 'at', 'goto', 'big', 'small', 'this']),

    world('Profissões', '👩‍⚕️', `doctor|médica|f|👩‍⚕️;firefighter|bombeiro|m|👨‍🚒;teacher|professora|f|👩‍🏫;police officer|policial|m|👮‍♂️;chef|cozinheiro|m|👨‍🍳;
      farmer|fazendeira|f|👩‍🌾;astronaut|astronauta|m|👨‍🚀;pilot|piloto|m|👨‍✈️;painter|pintora|f|👩‍🎨;scientist|cientista|f|👩‍🔬;
      judge|juiz|m|👨‍⚖️;builder|pedreiro|m|👷‍♂️;singer|cantora|f|👩‍🎤;mechanic|mecânico|m|👨‍🔧;cowboy|vaqueiro|m|🤠;
      guard|guarda|m|💂‍♂️;detective|detetive|m|🕵️‍♂️;student|estudante|m|👨‍🎓;factory worker|operária|f|👩‍🏭;office worker|empresário|m|👨‍💼;
      king|rei|m|🤴;queen|rainha|f|👸;ninja|ninja|m|🥷;superhero|super-herói|m|🦸‍♂️;wizard|mago|m|🧙‍♂️`,
      ['heIs', 'wantBe', 'see', 'where', 'heIs', 'wantBe', 'look', 'heIs', 'wantBe', 'this']),

    world('Esportes', '⚽', `soccer|futebol|s|⚽;basketball|basquete|s|🏀;volleyball|vôlei|s|🏐;tennis|tênis|s|🎾;baseball|beisebol|s|⚾;
      football|futebol americano|s|🏈;rugby|rúgbi|s|🏉;ping pong|pingue-pongue|s|🏓;badminton|badminton|s|🏸;boxing|boxe|s|🥊;
      karate|caratê|s|🥋;golf|golfe|s|⛳;bowling|boliche|s|🎳;swimming|natação|s|🏊;cycling|ciclismo|s|🚴;
      surfing|surfe|s|🏄;skiing|esqui|s|⛷️;snowboarding|snowboard|s|🏂;skating|patinação|s|⛸️;fishing|pescaria|s|🎣;
      hockey|hóquei|s|🏒;skateboarding|skate|s|🛹;climbing|escalada|s|🧗;trophy|troféu|m|🏆;medal|medalha|f|🥇;
      goal|gol|m|🥅`,
      ['likeSport', 'loveSport', 'doYou', 'likeSport', 'doYou', 'loveSport', 'have', 'see', 'doYou', 'likeSport']),

    world('Música', '🎸', `guitar|violão|m|🎸|play;piano|piano|m|🎹|play;drum|tambor|m|🥁|play;trumpet|trompete|m|🎺|play;violin|violino|m|🎻|play;
      saxophone|saxofone|m|🎷|play;banjo|banjo|m|🪕|play;accordion|sanfona|f|🪗|play;flute|flauta|f|🪈|play;maracas|chocalhos|mp|🪇|play;
      microphone|microfone|m|🎤;headphones|fones de ouvido|mp|🎧;radio|rádio|m|📻;music|música|fu|🎵;song|canção|f|🎶;
      sheet music|partitura|f|🎼;bell|sino|m|🔔;speaker|caixa de som|f|🔊;singer|cantora|f|👩‍🎤;dancer|dançarina|f|💃;
      CD|CD|m|💿;phone|celular|m|📱`,
      ['play', 'this', 'see', 'like', 'play', 'have', 'want', 'play', 'where', 'big']),

    world('Sentimentos', '😀', `happy|feliz|adj|😀;sad|triste|adj|😢;angry|bravo|adj|😠|brava;scared|assustado|adj|😨|assustada;sleepy|com sono|adj|😴;
      surprised|surpreso|adj|😲|surpresa;tired|cansado|adj|🥱|cansada;sick|doente|adj|🤒;calm|calmo|adj|😌|calma;excited|animado|adj|🤩|animada;
      shy|com vergonha|adj|😳;hot|com calor|adj|🥵;cold|com frio|adj|🥶;hungry|com fome|adj|😋;thirsty|com sede|adj|🥤;
      laughing|rindo|adj|😂;crying|chorando|adj|😭;cool|tranquilo|adj|😎|tranquila;confused|confuso|adj|😕|confusa;worried|preocupado|adj|😟|preocupada;
      in love|apaixonado|adj|🥰|apaixonada;thinking|pensando|adj|🤔;silly|brincalhão|adj|🤪|brincalhona;proud|orgulhoso|adj|😊|orgulhosa;nervous|nervoso|adj|😬|nervosa`,
      ['iAm', 'youAre', 'heFeels', 'sheFeels', 'notAm', 'iAm', 'youAre', 'heFeels', 'sheFeels', 'notAm']),

    world('Ações', '🏃', `run|correr|v|🏃|eu corro;walk|andar|v|🚶|eu ando;swim|nadar|v|🏊|eu nado;dance|dançar|v|💃|eu danço;sleep|dormir|v|😴|eu durmo;
      eat|comer|v|🍽️|eu como;drink|beber|v|🥤|eu bebo;read|ler|v|📖|eu leio;write|escrever|v|✍️|eu escrevo;sing|cantar|v|🎤|eu canto;
      paint|pintar|v|🎨|eu pinto;draw|desenhar|v|🖍️|eu desenho;clap|bater palmas|v|👏|eu bato palmas;hug|abraçar|v|🤗|eu abraço;laugh|rir|v|😂|eu rio;
      cry|chorar|v|😭|eu choro;cook|cozinhar|v|🍳|eu cozinho;fish|pescar|v|🎣|eu pesco;surf|surfar|v|🏄|eu surfo;ski|esquiar|v|⛷️|eu esquio;
      climb|escalar|v|🧗|eu escalo;study|estudar|v|📚|eu estudo;play|brincar|v|🧸|eu brinco;jump|pular|v|🤸|eu pulo;ride a bike|andar de bicicleta|v|🚴|eu ando de bicicleta;
      talk|conversar|v|🗣️|eu converso;think|pensar|v|🤔|eu penso;listen|escutar|v|👂|eu escuto;look|olhar|v|👀|eu olho;clean|limpar|v|🧹|eu limpo`,
      ['can', 'likeTo', 'lets', 'wantTo', 'iDo', 'can', 'likeTo', 'lets', 'wantTo', 'iDo']),

    world('Verduras e legumes', '🥕', `carrot|cenoura|f|🥕;potato|batata|f|🥔;corn|milho|mu|🌽;cucumber|pepino|m|🥒;broccoli|brócolis|mu|🥦;
      lettuce|alface|fu|🥬;onion|cebola|f|🧅;garlic|alho|mu|🧄;eggplant|berinjela|f|🍆;chili|pimenta|f|🌶️;
      pepper|pimentão|m|🫑;mushroom|cogumelo|m|🍄;beans|feijão|mu|🫘;pumpkin|abóbora|f|🎃;sweet potato|batata-doce|f|🍠;
      salad|salada|fu|🥗;tomato|tomate|m|🍅;avocado|abacate|m|🥑;peas|ervilhas|fp|🫛;ginger|gengibre|mu|🫚;
      olive|azeitona|f|🫒;herb|erva|f|🌿;rice|arroz|mu|🌾;peanuts|amendoins|mp|🥜`,
      ['like', 'want', 'see', 'this', 'where', 'have', 'look', 'like', 'want', 'big']),

    world('Espaço', '🚀', `rocket|foguete|m|🚀;Earth|Terra|ft|🌍;moon|lua|ft|🌙;sun|sol|mt|☀️;star|estrela|f|⭐;
      planet|planeta|m|🪐;comet|cometa|m|☄️;astronaut|astronauta|m|👨‍🚀;flying saucer|disco voador|m|🛸;alien|alienígena|m|👽;
      telescope|telescópio|m|🔭;satellite|satélite|m|🛰️;galaxy|galáxia|f|🌌;shooting star|estrela cadente|f|🌠;robot|robô|m|🤖;
      Mercury|Mercúrio|mt|planet:mercury;Venus|Vênus|ft|planet:venus;Mars|Marte|mt|planet:mars;Jupiter|Júpiter|mt|planet:jupiter;Saturn|Saturno|mt|planet:saturn;
      Uranus|Urano|mt|planet:uranus;Neptune|Netuno|mt|planet:neptune;full moon|lua cheia|ft|🌕`,
      ['see', 'look', 'where', 'like', 'see', 'look', 'big', 'small', 'where', 'this']),

    world('Ferramentas', '🔨', `hammer|martelo|m|🔨;screwdriver|chave de fenda|f|🪛;wrench|chave inglesa|f|🔧;saw|serrote|m|🪚;pickaxe|picareta|f|⛏️;
      axe|machado|m|🪓;bolt|parafuso|m|🔩;gear|engrenagem|f|⚙️;toolbox|caixa de ferramentas|f|🧰;ladder|escada|f|🪜;
      magnet|ímã|m|🧲;flashlight|lanterna|f|🔦;scissors|tesoura|f|✂️;ruler|régua|f|📏;hook|gancho|m|🪝;
      chain|corrente|f|⛓️;brick|tijolo|m|🧱;bucket|balde|m|🪣;broom|vassoura|f|🧹;plug|tomada|f|🔌;
      battery|pilha|f|🔋;light bulb|lâmpada|f|💡;key|chave|f|🔑;lock|cadeado|m|🔒;knot|nó|m|🪢;
      thread|linha|f|🧵;needle|agulha|f|🪡`,
      ['have', 'want', 'where', 'this', 'see', 'look', 'my', 'big', 'small', 'have']),

    world('Festas', '🎉', `birthday cake|bolo de aniversário|m|🎂;balloon|balão|m|🎈;gift|presente|m|🎁;party|festa|f|🎉;candle|vela|f|🕯️;
      Christmas tree|árvore de Natal|f|🎄;Santa Claus|Papai Noel|mt|🎅;pumpkin|abóbora|f|🎃;ghost|fantasma|m|👻;fireworks|fogos|mp|🎆;
      bunny|coelhinho|m|🐰;egg|ovo|m|🥚;confetti|confete|mu|🎊;mask|máscara|f|🎭;clown|palhaço|m|🤡;
      witch|bruxa|f|🧙‍♀️;snowman|boneco de neve|m|⛄;bell|sino|m|🔔;star|estrela|f|🌟;bow|laço|m|🎀;
      candy|bala|f|🍬;crown|coroa|f|👑;letter|carta|f|💌;heart|coração|m|❤️;music|música|fu|🎶`,
      ['see', 'want', 'have', 'like', 'look', 'where', 'this', 'my', 'see', 'like']),

    world('Dias e meses', '📅', `Monday|segunda-feira|day|cal:SEG|f;Tuesday|terça-feira|day|cal:TER|f;Wednesday|quarta-feira|day|cal:QUA|f;
      Thursday|quinta-feira|day|cal:QUI|f;Friday|sexta-feira|day|cal:SEX|f;Saturday|sábado|day|cal:SÁB|m;Sunday|domingo|day|cal:DOM|m;
      January|janeiro|month|cal:JAN:1;February|fevereiro|month|cal:FEV:2;March|março|month|cal:MAR:3;April|abril|month|cal:ABR:4;
      May|maio|month|cal:MAI:5;June|junho|month|cal:JUN:6;July|julho|month|cal:JUL:7;August|agosto|month|cal:AGO:8;
      September|setembro|month|cal:SET:9;October|outubro|month|cal:OUT:10;November|novembro|month|cal:NOV:11;December|dezembro|month|cal:DEZ:12;
      yesterday|ontem|x|cal:ONTEM;today|hoje|x|cal:HOJE;tomorrow|amanhã|x|cal:AMANHÃ;weekend|fim de semana|x|cal:SÁB+DOM;
      morning|manhã|x|🌅;afternoon|tarde|x|🌇;night|noite|x|🌃`,
      ['todayDay', 'onDay', 'inMonth', 'likeDay', 'birthday', 'seeYou', 'inMonth', 'todayDay', 'birthday', 'onDay']),

    world('Cumprimentos', '👋', `hello|olá|x|fox:happy:👋;hi|oi|x|fox:happy:🙋;goodbye|tchau|x|fox:happy:🚪;good morning|bom dia|x|fox:cheer:🌅;good afternoon|boa tarde|x|fox:happy:🌇;
      good night|boa noite|x|fox:happy:🌙;please|por favor|x|fox:try:🙏;thank you|obrigado|x|fox:happy:🎁;sorry|desculpa|x|fox:try:💔;excuse me|com licença|x|fox:try:🚶;
      yes|sim|x|fox:cheer:✅;no|não|x|fox:try:❌;welcome|bem-vindo|x|fox:cheer:🏠;help|socorro|x|fox:try:🆘;stop|pare|x|fox:try:✋;
      go|vai|x|fox:cheer:🟢;wait|espera|x|fox:try:⏳;come here|vem cá|x|fox:happy:👇;sit down|senta|x|fox:happy:🪑;stand up|levanta|x|fox:cheer:🧍;
      let's go|vamos|x|fox:cheer:🚀;good job|bom trabalho|x|fox:cheer:👍;well done|muito bem|x|fox:cheer:🏆;good luck|boa sorte|x|fox:cheer:🍀;happy birthday|feliz aniversário|x|fox:cheer:🎂;
      I love you|eu te amo|x|fox:happy:❤️;friend|amigo|x|fox:happy:🤝;of course|claro|x|fox:cheer:👌;congratulations|parabéns|x|fox:cheer:🎉;bye bye|tchauzinho|x|fox:happy:👋`,
      ['more'], { extra: `How are you?|Como você está?|fox:happy:❓;I am fine|Estou bem|fox:cheer:👍;Nice to meet you|Prazer em conhecer|fox:happy:🤝;
      See you tomorrow|Até amanhã|fox:happy:📅;See you later|Até mais|fox:happy:⏰;Thank you very much|Muito obrigado|fox:cheer:🎁;You are welcome|De nada|fox:happy:😊;
      What is your name?|Qual é o seu nome?|fox:happy:📛;Have a nice day|Tenha um bom dia|fox:cheer:☀️;Sweet dreams|Bons sonhos|fox:happy:💤;
      Help me, please|Me ajuda, por favor|fox:try:🆘;I am hungry|Estou com fome|fox:try:🍽️;I am thirsty|Estou com sede|fox:try:💧;I do not know|Eu não sei|fox:try:🤷;
      I understand|Eu entendi|fox:cheer:💡;May I go?|Posso ir?|fox:try:🚪;Me too|Eu também|fox:happy:🙋;Very good|Muito bom|fox:cheer:⭐;
      Be careful|Cuidado|fox:try:⚠️;Let's play|Vamos brincar|fox:cheer:⚽;I am sorry|Me desculpa|fox:try:💔;Good to see you|Que bom te ver|fox:cheer:👀;
      Come with me|Vem comigo|fox:happy:🚶;Wait for me|Me espera|fox:try:⏳` }),

    world('Minha rotina', '⏰', `wake up|acordar|r|⏰|eu acordo;get up|levantar|r|🛏️|eu levanto;wash my face|lavar o rosto|r|🧼|eu lavo o rosto;brush my teeth|escovar os dentes|r|🪥|eu escovo os dentes;take a shower|tomar banho|r|🚿|eu tomo banho;
      get dressed|me vestir|r|👕|eu me visto;comb my hair|pentear o cabelo|r|🪮|eu penteio o cabelo;eat breakfast|tomar café da manhã|r|🥞|eu tomo café da manhã;drink milk|beber leite|r|🥛|eu bebo leite;go to school|ir para a escola|r|🏫|eu vou para a escola;
      study|estudar|r|📚|eu estudo;write|escrever|r|✏️|eu escrevo;have lunch|almoçar|r|🍽️|eu almoço;go home|ir para casa|r|🏠|eu vou para casa;do my homework|fazer a lição|r|📝|eu faço a lição;
      play|brincar|r|⚽|eu brinco;watch TV|assistir TV|r|📺|eu assisto TV;feed my pet|dar comida ao bichinho|r|🐶|eu dou comida ao bichinho;help my mom|ajudar minha mãe|r|🧹|eu ajudo minha mãe;take a bath|tomar banho de banheira|r|🛁|eu tomo banho de banheira;
      wash my hands|lavar as mãos|r|🚰|eu lavo as mãos;have dinner|jantar|r|🍲|eu janto;read a book|ler um livro|r|📖|eu leio um livro;go to bed|ir para a cama|r|🌙|eu vou para a cama;sleep|dormir|r|😴|eu durmo`,
      ['iDo', 'timeTo', 'likeTo', 'wantTo', 'iDo', 'timeTo', 'likeTo', 'wantTo', 'iDo', 'timeTo']),
  ];

  // ---------- Montagem das fases ----------
  const parse = (text) => text.split(';').map((line) => line.trim()).filter(Boolean).map((line) => {
    const [say, pt, g, a, x] = line.split('|');
    // formas e cores sem cor definida no desenho ganham a cor padrão
    return { say, pt, g, a: a.startsWith('shape:') && a.split(':').length === 2 ? `${a}:#6C63FF` : a.startsWith('color:') ? `color:${HEX[a.slice(6)]}` : a, x, base: true };
  });

  const cache = {};
  function get(id) {
    if (cache[id]) return cache[id];
    const source = WORLDS[id - 1];
    const words = parse(source.words);
    let size = words.length >= 44 ? 5 : words.length >= 30 ? 4 : 3;
    while (Math.floor(words.length / size) > 12) size++;
    // reparte por igual, pra nenhuma fase ficar com uma ou duas palavras
    const total = Math.floor(words.length / size), base = Math.floor(words.length / total);
    const groups = [];
    for (let i = 0, at = 0; i < total; i++) {
      const length = base + (i < words.length % total ? 1 : 0);
      groups.push(words.slice(at, at + length));
      at += length;
    }
    const extra = (source.extra || '').split(';').map((l) => l.trim()).filter(Boolean).map((l) => { const [say, pt, a] = l.split('|'); return { say, pt, a }; });
    const phrases = source.tpl.map((key) => {
      if (key === 'more') return { name: 'Frases', icon: '💬', items: extra };
      if (LISTS[key]) return { name: LISTS[key].name, icon: LISTS[key].icon, items: LISTS[key].list() };
      return { name: T[key].name, icon: T[key].icon, items: words.map(T[key].make).filter(Boolean) };
    }).filter((p) => p.items.length >= 3);
    const reviews = PHASES - 2 - groups.length - (phrases.length ? PHRASE_PHASES : 0);
    cache[id] = { id, name: source.name, icon: source.icon, words, groups, groupNames: source.groups, phrases, reviews };
    return cache[id];
  }

  function kind(w, n) {
    if (n <= w.groups.length) return 'new';
    if (n <= w.groups.length + w.reviews) return 'review';
    if (n <= PHASES - 2) return 'phrase';
    return n === PHASES - 1 ? 'train' : 'final';
  }
  const phraseSet = (w, n) => w.phrases[(n - w.groups.length - w.reviews - 1) % w.phrases.length];

  function phaseInfo(id, n) {
    const w = get(id);
    switch (kind(w, n)) {
      case 'new': return { name: w.groupNames?.[n - 1] || `Palavras ${n}`, art: w.groups[n - 1][0].a };
      case 'review': return { name: 'Revisão', art: '🔁' };
      case 'phrase': return { name: phraseSet(w, n).name, art: phraseSet(w, n).icon };
      case 'train': return { name: 'Treino', art: '💪' };
      default: return { name: 'Desafio final', art: '🏆' };
    }
  }

  function phaseItems(id, n, missedList = []) {
    const w = get(id);
    const missed = shuffle(w.words.filter((word) => missedList.includes(word.say)));
    // as palavras erradas voltam primeiro, completando com outras sorteadas
    const mix = (pool, total, maxMissed) => {
      const first = missed.slice(0, maxMissed);
      return shuffle(first.concat(shuffle(pool.filter((word) => !first.includes(word))).slice(0, total - first.length)));
    };
    switch (kind(w, n)) {
      case 'new': return w.groups[n - 1].slice();
      case 'review': {
        const k = n - w.groups.length - 1, g = w.groups.length;
        return mix(w.groups[(2 * k) % g].concat(w.groups[(2 * k + 1) % g]), 8, 3);
      }
      case 'phrase': {
        const k = n - w.groups.length - w.reviews - 1;
        const set = phraseSet(w, n).items;
        const start = (Math.floor(k / w.phrases.length) * 6 + k * 2) % set.length;
        return shuffle(Array.from({ length: Math.min(6, set.length) }, (_, i) => set[(start + i) % set.length]));
      }
      case 'train': return mix(w.words, Math.max(8, Math.min(10, missed.length)), 10);
      default: return mix(w.words, 10, 3);
    }
  }

  window.SpeakData = { PHASES, total: WORLDS.length, world: get, list: () => WORLDS.map((w, i) => ({ id: i + 1, name: w.name, icon: w.icon })), phaseInfo, phaseItems };
})();
