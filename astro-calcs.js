/* Астрологические калькуляторы: Западная астрология, Ведическая астрология (Джйотиш), Ба Цзы, Лунный день рождения.
   У каждого — две папки: «Расчёт» и «Ректификация» (если время рождения неизвестно) */
(function (window) {
"use strict";
var C = function () { return window.AstroCore; };
function esc(s) { return C().esc(s); }
function norm(x) { return C().norm(x); }
function pad(n) { return String(n).padStart(2, "0"); }
function I() { return window.HD_INPUT; }
function H1(t) { return '<h1 style="margin-top:0;color:#f6d66c;font-family:PT Serif,Georgia,serif;font-weight:500;">' + t + '</h1>'; }
function note(t) { return '<div style="color:#c9bfa8;font-size:13px;margin:-6px 0 14px;line-height:1.45;">' + t + '</div>'; }
function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }
function err(t) { var e = document.getElementById("dateError"); if (e) e.textContent = t; }
function errBox() { return '<div id="dateError" style="color:#ff9b9b;min-height:22px;margin-bottom:15px;"></div>'; }
function entry(n, t) { return { number: n, text: t }; }
function parseDate(s) {
  var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(s || "").trim()); if (!m) return null;
  var d = +m[1], mo = +m[2], y = +m[3], dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return { d: d, m: mo, y: y, str: m[1] + "." + m[2] + "." + m[3] };
}
function home(title, type, sub1, sub2) {
  var cc = document.getElementById("contentCards");
  if (!cc) { try { sessionStorage.setItem("openAstroHome", type); } catch (e) {} return false; }
  if (window.showWelcome) window.showWelcome();
  if (window.setActiveSection) window.setActiveSection("calculators");
  function card(icon, t, sub, fn) { return '<div class="card method-card" onclick="' + fn + '" role="button" tabindex="0"><div class="card-icon">' + icon + '</div><div class="card-content"><h3>' + t + '</h3><p>' + sub + '</p></div></div>'; }
  cc.className = "cards";
  cc.innerHTML = card(TYPES[type].icon, title + "<br>Калькулятор", sub1, "AstroCalcs.calc('" + type + "')") +
    card("🕰️", title + "<br>Ректификация", sub2 || "Если время рождения неизвестно", "AstroCalcs.rect('" + type + "')");
  return true;
}
function show(blocks, label, dateLabel, type, diagrams) {
  var result = document.getElementById("result");
  result.innerHTML = "";
  window.renderEditableResult(blocks, result, label, dateLabel, type);
  (diagrams || []).slice().reverse().forEach(function (d) { result.insertBefore(d, result.firstChild); });
}
function diagramBox(title, sub, inner) {
  var box = document.createElement("div");
  box.style.cssText = "max-width:700px;margin:0 auto 24px;text-align:center;";
  box.innerHTML = '<div style="color:#f6d66c;font-family:PT Serif,Georgia,serif;font-size:20px;margin-bottom:6px;">' + esc(title) + '</div>' +
    (sub ? '<div style="color:#e9dfc6;font-size:14px;margin-bottom:12px;">' + esc(sub) + '</div>' : "") + inner;
  return box;
}
function baseForm(pre, extra) {
  pre = pre || {};
  return '<label>Имя</label><input id="name" type="text" value="' + esc(pre.name || "") + '" style="' + I() + '">' +
    '<label>Дата рождения</label><input id="birthDate" type="text" placeholder="ДД.ММ.ГГГГ" maxlength="10" inputmode="numeric" oninput="formatBirthDate(this)" value="' + esc(pre.date || "") + '" style="' + I() + '">' +
    C().timeField("acTime", pre.time) + C().placeFields("ac", C().placeFromKey(pre.place)) + (extra || "");
}
function readBase(needTime) {
  var name = val("name"), p = parseDate(val("birthDate")), t = C().parseTime(val("acTime")), place = C().readPlace("ac");
  err("");
  if (!name) { err("Введите имя."); return null; }
  if (!p) { err("Введите корректную дату рождения в формате ДД.ММ.ГГГГ."); return null; }
  if (needTime !== false && !t) { err("Введите время рождения в формате ЧЧ:ММ. Если время неизвестно, пройдите «Ректификацию»."); return null; }
  if (!place) { err("Выберите место рождения или укажите координаты."); return null; }
  return { name: name, p: p, t: t, place: place, utc: t ? C().localToUtc(p.y, p.m, p.d, t.hh, t.mm, place.tz) : null };
}
function btns(fn, back) {
  return '<button onclick="' + fn + '" style="' + window.HD_BTN + '">Рассчитать</button><button onclick="' + (back || "location.reload()") + '" style="' + window.HD_BTN2 + '">Назад</button><div id="result" style="margin-top:30px"></div>';
}

/* ==================== ТЕКСТЫ: ЗАПАДНАЯ АСТРОЛОГИЯ ==================== */
var SIGN_TXT = [
  "энергично, смело и прямо; с инициативой, азартом и желанием быть первым",
  "спокойно, основательно и практично; с любовью к стабильности, комфорту и красоте",
  "живо, любознательно и гибко; через общение, информацию и разнообразие",
  "чувствительно, заботливо и бережно; через семью, дом, память и эмоции",
  "ярко, щедро и с достоинством; через творчество, признание и сердечность",
  "аккуратно, внимательно и разумно; через анализ, порядок, пользу и заботу о деталях",
  "мягко, дипломатично и гармонично; через партнёрство, красоту и справедливость",
  "глубоко, страстно и сосредоточенно; через силу воли, трансформацию и исследование тайного",
  "широко, оптимистично и свободно; через поиск смысла, обучение, путешествия",
  "сдержанно, целеустремлённо и ответственно; через дисциплину, статус и долгосрочные цели",
  "независимо, оригинально и по-дружески; через свободу, идеи и единомышленников",
  "тонко, мечтательно и сострадательно; через интуицию, воображение и служение"
];
var PL_TXT = {
  sun: "Солнце — ваша суть, воля и жизненная сила. Оно проявляется ", moon: "Луна — эмоции, привычки, чувство безопасности. Чувства проявляются ",
  mercury: "Меркурий — мышление, речь и обучение. Вы думаете и общаетесь ", venus: "Венера — любовь, вкус и ценности. В любви и красоте вы проявляетесь ",
  mars: "Марс — энергия, действие и смелость. Вы действуете ", jupiter: "Юпитер — рост, удача и мировоззрение. Возможности приходят, когда вы действуете ",
  saturn: "Сатурн — ответственность, уроки и зрелость. Главные уроки связаны с тем, чтобы действовать ", uranus: "Уран — свобода и перемены (поколенческая планета). Обновление приходит ",
  neptune: "Нептун — мечты, вдохновение и духовность (поколенческая планета). Идеалы проявляются ", pluto: "Плутон — глубинные перемены и сила (поколенческая планета). Трансформация проходит ",
  node: "Северный узел — направление развития. Душе полезно учиться действовать "
};
var HOUSE_TXT = ["личность, внешность, первое впечатление", "деньги, ресурсы, самооценка", "общение, учёба, братья и сёстры, поездки", "дом, семья, корни", "творчество, любовь, дети, радость", "работа, режим, забота о теле", "партнёрство и брак", "кризисы, общие ресурсы, глубинные перемены", "мировоззрение, высшее образование, дальние поездки", "карьера, призвание, статус", "друзья, единомышленники, мечты", "уединение, внутренний мир, тайное"];
var ASP = [[0, "соединение", 8, "сливает энергии планет в одно целое"], [60, "секстиль", 5, "даёт возможность и лёгкое сотрудничество"], [90, "квадрат", 7, "создаёт напряжение, которое толкает к действию и росту"], [120, "трин", 7, "приносит гармонию и природный талант"], [180, "оппозиция", 8, "требует баланса между двумя сторонами жизни"]];
var ASP_COL = { "соединение": "#f6d66c", "секстиль": "#5fb3ff", "квадрат": "#ff6b6b", "трин": "#5fd38a", "оппозиция": "#ff9b4a" };

function westCalc(b) {
  var pos = C().positions(b.utc), an = C().angles(b.utc, b.place.lat, b.place.lon), cusps = C().placidus(an, b.place.lat);
  var keys = C().BODIES.map(function (x) { return x[0]; });
  var asp = [];
  for (var i = 0; i < keys.length; i++) for (var j = i + 1; j < keys.length; j++) {
    if (keys[i] === "node" || keys[j] === "node") continue;
    var dlt = Math.abs(norm(pos[keys[i]].lon - pos[keys[j]].lon + 180) - 180);
    ASP.forEach(function (a) { if (Math.abs(dlt - a[0]) <= a[2]) asp.push({ a: keys[i], b: keys[j], type: a[1], orb: Math.abs(dlt - a[0]), txt: a[3] }); });
  }
  return { pos: pos, an: an, cusps: cusps, asp: asp };
}
function bodyName(k) { return C().BODIES.find(function (x) { return x[0] === k; })[1]; }
function bodyGl(k) { return C().BODIES.find(function (x) { return x[0] === k; })[2]; }
function westBlocks(r) {
  var Cc = C(), b = [];
  b.push({ title: "Асцендент и Середина неба", entries: [
    entry("Асцендент: " + Cc.posStr(r.an.asc), "Асцендент — восходящий знак, то, как вы входите в мир и каким вас видят при первой встрече. Вы проявляетесь " + SIGN_TXT[Cc.signOf(r.an.asc)]),
    entry("Середина неба (MC): " + Cc.posStr(r.an.mc), "MC — вершина карты, призвание и путь к общественной реализации. Карьера складывается, когда вы действуете " + SIGN_TXT[Cc.signOf(r.an.mc)])
  ] });
  b.push({ title: "Планеты в знаках и домах", entries: Cc.BODIES.map(function (x) {
    var p = r.pos[x[0]], h = Cc.houseOf(p.lon, r.cusps);
    return entry(x[1] + ": " + Cc.posStr(p.lon) + (p.retro ? " (ретро)" : "") + ", " + h + " дом", PL_TXT[x[0]] + SIGN_TXT[Cc.signOf(p.lon)] + ". Сфера жизни (" + h + " дом): " + HOUSE_TXT[h - 1] + (p.retro ? ". Ретроградное движение усиливает внутреннюю работу с качествами планеты" : ""));
  }) });
  b.push({ title: "Куспиды домов (Плацидус)", entries: r.cusps.map(function (c, i) { return entry((i + 1) + " дом: " + Cc.posStr(c), HOUSE_TXT[i]); }) });
  b.push({ title: "Аспекты", entries: r.asp.length ? r.asp.sort(function (a, b2) { return a.orb - b2.orb; }).map(function (a) {
    return entry(bodyName(a.a) + " — " + a.type + " — " + bodyName(a.b) + " (орб " + a.orb.toFixed(1) + "°)", "Аспект " + a.txt);
  }) : [entry("Нет", "Точных мажорных аспектов не найдено")] });
  var el = [0, 0, 0, 0], names = ["Огонь", "Земля", "Воздух", "Вода"];
  ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"].forEach(function (k) { el[Cc.signOf(r.pos[k].lon) % 4]++; });
  el[Cc.signOf(r.an.asc) % 4]++;
  b.push({ title: "Баланс стихий", entries: names.map(function (n, i) { return entry(n + ": " + el[i], ["энергия, вдохновение, действие", "практичность, устойчивость, результат", "мысль, общение, идеи", "чувства, интуиция, сопереживание"][i]); }) });
  return b;
}
function wheelSVG(r) {
  var Cc = C(), S = 520, cx = 260, cy = 260, R1 = 250, R2 = 215, R3 = 175, asc = r.an.asc;
  function pt(lon, rad) { var a = (180 + (lon - asc)) * Math.PI / 180; return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)]; }
  var s = '<svg viewBox="0 0 ' + S + ' ' + S + '" style="width:100%;max-width:520px;font-family:Arial">';
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R1 + '" fill="#1b1236" stroke="#d7aa31" stroke-width="2"/><circle cx="' + cx + '" cy="' + cy + '" r="' + R2 + '" fill="#241845" stroke="#d7aa31"/><circle cx="' + cx + '" cy="' + cy + '" r="' + R3 + '" fill="#1b1236" stroke="#8a6fc0"/>';
  var elCol = ["#ff8a5c", "#9ccc65", "#ffe082", "#64b5f6"];
  for (var i = 0; i < 12; i++) {
    var a = pt(i * 30, R1), b = pt(i * 30, R2), m = pt(i * 30 + 15, (R1 + R2) / 2);
    s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="#d7aa31"/>';
    s += '<text x="' + m[0] + '" y="' + (m[1] + 7) + '" text-anchor="middle" font-size="20" fill="' + elCol[i % 4] + '">' + Cc.SIGN_GL[i] + '\uFE0E</text>';
  }
  r.cusps.forEach(function (c, i) {
    var a = pt(c, R2), b = pt(c, 40), isAx = i % 3 === 0, n = pt(c + 4, R3 - 14);
    s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (isAx ? "#f6d66c" : "#5d4a8a") + '" stroke-width="' + (isAx ? 2 : 1) + '"/>';
    s += '<text x="' + n[0] + '" y="' + (n[1] + 4) + '" text-anchor="middle" font-size="11" fill="#9d8fb8">' + (i + 1) + '</text>';
  });
  r.asp.forEach(function (x) {
    if (x.type === "соединение") return;
    var a = pt(r.pos[x.a].lon, 110), b = pt(r.pos[x.b].lon, 110);
    s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + ASP_COL[x.type] + '" stroke-width="1" opacity=".75"/>';
  });
  var placed = [];
  Cc.BODIES.forEach(function (x) {
    var lon = r.pos[x[0]].lon, rad = 195;
    placed.forEach(function (p) { if (Math.abs(norm(p - lon + 180) - 180) < 6) rad -= 18; });
    placed.push(lon);
    var p1 = pt(lon, rad), tick = pt(lon, R2), tick2 = pt(lon, R2 - 6);
    s += '<line x1="' + tick[0] + '" y1="' + tick[1] + '" x2="' + tick2[0] + '" y2="' + tick2[1] + '" stroke="#fff"/>';
    s += '<text x="' + p1[0] + '" y="' + (p1[1] + 6) + '" text-anchor="middle" font-size="17" fill="#fff">' + x[2] + '\uFE0E' + (r.pos[x[0]].retro ? '<tspan font-size="9">R</tspan>' : "") + '</text>';
  });
  var A1 = pt(asc, R2 - 4), M1 = pt(r.an.mc, R1 + 2);
  s += '<text x="' + (A1[0] + 6) + '" y="' + (A1[1] - 6) + '" text-anchor="start" font-size="13" fill="#f6d66c">ASC</text>';
  s += '<text x="' + M1[0] + '" y="' + (M1[1] - 6) + '" text-anchor="middle" font-size="13" fill="#f6d66c">MC</text>';
  return s + '</svg><div style="color:#c9bfa8;font-size:13px;margin-top:6px;">Линии аспектов: <span style="color:#5fd38a">трин</span>, <span style="color:#5fb3ff">секстиль</span>, <span style="color:#ff6b6b">квадрат</span>, <span style="color:#ff9b4a">оппозиция</span></div>';
}
function posTable(rows) {
  return '<table style="width:100%;max-width:560px;margin:14px auto 0;border-collapse:collapse;font-size:14px;text-align:left;">' + rows.map(function (r, i) {
    return '<tr>' + r.map(function (c) { return '<td style="padding:5px 8px;border-bottom:1px solid rgba(215,170,49,.25);color:' + (i === 0 ? "#f6d66c" : "#e9dfc6") + ';">' + c + '</td>'; }).join("") + '</tr>';
  }).join("") + '</table>';
}
function openWest(pre) { window.hdPage(H1("Западная астрология") + baseForm(pre) + note("Время нужно знать с точностью хотя бы до 10–15 минут. Если время неизвестно, вернитесь назад и пройдите «Ректификацию»") + errBox() + btns("AstroCalcs.runWest()", "AstroCalcs.home('western_astro')"), true); }
function runWest() {
  var b = readBase(); if (!b) return;
  var r = westCalc(b), Cc = C();
  var rows = [["Планета", "Положение", "Дом"]].concat(Cc.BODIES.map(function (x) { var p = r.pos[x[0]]; return [x[2] + " " + x[1], Cc.posStr(p.lon) + (p.retro ? " R" : ""), Cc.houseOf(p.lon, r.cusps)]; }));
  rows.push(["ASC", Cc.posStr(r.an.asc), "1"]); rows.push(["MC", Cc.posStr(r.an.mc), "10"]);
  show(westBlocks(r), "Западная астрология - " + b.name, b.p.str + " " + val("acTime"), "western_astro",
    [diagramBox("Натальная карта: " + b.name, b.p.str + ", " + val("acTime") + ", " + b.place.label, wheelSVG(r) + posTable(rows))]);
  window.saveCalculationHistory({ direction: "western_astro", title: "Западная астрология - " + b.name + " - " + b.p.str, personName: b.name, birthDate: b.p.str, birthDate2: val("acTime"), alphabet: b.place.key });
}

/* ==================== ВЕДИЧЕСКАЯ АСТРОЛОГИЯ ==================== */
var RASHI = ["Меша (Овен)", "Вришабха (Телец)", "Митхуна (Близнецы)", "Карка (Рак)", "Симха (Лев)", "Канья (Дева)", "Тула (Весы)", "Вришчика (Скорпион)", "Дхану (Стрелец)", "Макара (Козерог)", "Кумбха (Водолей)", "Мина (Рыбы)"];
var RASHI_SH = ["Ме", "Вр", "Ми", "Ка", "Си", "Кн", "Ту", "Вч", "Дх", "Ма", "Ку", "Мн"];
var NAK = [
  ["Ашвини", "ketu", "быстрота, целительство, новые начинания"], ["Бхарани", "venus", "сила воли, ответственность, творческая энергия"], ["Криттика", "sun", "решительность, ясность, умение отсекать лишнее"],
  ["Рохини", "moon", "красота, плодородие, любовь к комфорту"], ["Мригашира", "mars", "любознательность, поиск, мягкость"], ["Ардра", "rahu", "сильные эмоции, обновление после бури"],
  ["Пунарвасу", "jupiter", "возвращение, восстановление, оптимизм"], ["Пушья", "saturn", "забота, поддержка, благополучие"], ["Ашлеша", "mercury", "проницательность, глубина, сила убеждения"],
  ["Магха", "ketu", "связь с предками, достоинство, лидерство"], ["Пурва Пхалгуни", "venus", "радость, отдых, творчество, отношения"], ["Уттара Пхалгуни", "sun", "надёжность, верность, помощь людям"],
  ["Хаста", "moon", "мастерство рук, практичность, ловкость"], ["Читра", "mars", "красота, созидание, яркость"], ["Свати", "rahu", "независимость, гибкость, торговля"],
  ["Вишакха", "jupiter", "целеустремлённость, достижение цели"], ["Анурадха", "saturn", "дружба, преданность, сотрудничество"], ["Джйештха", "mercury", "старшинство, защита, ответственность"],
  ["Мула", "ketu", "поиск корней и истины, глубокие перемены"], ["Пурва Ашадха", "venus", "непобедимость, вдохновение, очищение"], ["Уттара Ашадха", "sun", "окончательная победа, честность, стойкость"],
  ["Шравана", "moon", "умение слушать, обучение, связь"], ["Дхаништха", "mars", "богатство, ритм, музыка, щедрость"], ["Шатабхиша", "rahu", "исцеление, исследование, уединение"],
  ["Пурва Бхадрапада", "jupiter", "идеализм, преображение, страсть"], ["Уттара Бхадрапада", "saturn", "мудрость, терпение, глубина"], ["Ревати", "mercury", "забота, путешествия, завершение пути"]
];
var GRAHA = { sun: "Сурья (Солнце)", moon: "Чандра (Луна)", mars: "Мангала (Марс)", mercury: "Будха (Меркурий)", jupiter: "Гуру (Юпитер)", venus: "Шукра (Венера)", saturn: "Шани (Сатурн)", rahu: "Раху", ketu: "Кету" };
var GRAHA_SH = { sun: "Су", moon: "Ча", mars: "Ма", mercury: "Бу", jupiter: "Гу", venus: "Шу", saturn: "Ша", rahu: "Ра", ketu: "Ке", asc: "Лг" };
var DASHA = [["ketu", 7], ["venus", 20], ["sun", 6], ["moon", 10], ["mars", 7], ["rahu", 18], ["jupiter", 16], ["saturn", 19], ["mercury", 17]];
var BHAVA = ["тело, личность, здоровье", "семья, речь, накопления", "смелость, младшие братья и сёстры, усилия", "мать, дом, внутренний покой", "дети, творчество, ум, заслуги прошлого", "работа, служение, препятствия и их преодоление", "супруг, партнёрство", "долголетие, тайны, перемены", "удача, учитель, дхарма", "карьера, действия, статус", "доходы, исполнение желаний, друзья", "расходы, уединение, духовное освобождение"];
var GRAHA_TXT = { sun: "душа, уверенность, отец, власть", moon: "ум, чувства, мать, спокойствие", mars: "энергия, смелость, братья, земля", mercury: "интеллект, речь, торговля, обучение", jupiter: "мудрость, удача, учителя, дети", venus: "любовь, красота, брак, комфорт", saturn: "дисциплина, труд, терпение, долговременные результаты", rahu: "желания, необычный путь, иностранное", ketu: "отрешённость, духовность, прошлый опыт" };
function vedicCalc(b) {
  var pos = C().positions(b.utc), an = C().angles(b.utc, b.place.lat, b.place.lon), ay = C().lahiri(b.utc);
  var sid = {}, map = { sun: "sun", moon: "moon", mars: "mars", mercury: "mercury", jupiter: "jupiter", venus: "venus", saturn: "saturn", rahu: "node" };
  Object.keys(map).forEach(function (k) { sid[k] = { lon: norm(pos[map[k]].lon - ay), retro: pos[map[k]].retro }; });
  sid.ketu = { lon: norm(sid.rahu.lon + 180), retro: false };
  var lagna = norm(an.asc - ay), lsign = Math.floor(lagna / 30);
  var moonNak = Math.floor(sid.moon.lon / (360 / 27)), frac = (sid.moon.lon % (360 / 27)) / (360 / 27);
  var lordIdx = moonNak % 9, dashas = [], t = b.utc.getTime(), y0 = DASHA[lordIdx][1] * (1 - frac);
  for (var i = 0; i < 9; i++) {
    var L = DASHA[(lordIdx + i) % 9], yrs = i === 0 ? y0 : L[1], end = t + yrs * 365.25 * 86400000;
    dashas.push({ lord: L[0], from: new Date(t), to: new Date(end), years: yrs }); t = end;
  }
  return { sid: sid, lagna: lagna, lsign: lsign, ay: ay, moonNak: moonNak, pada: Math.floor(frac * 4) + 1, dashas: dashas };
}
function fmtD(d) { return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear(); }
function vedicBlocks(r) {
  var b = [], ORD = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"];
  function sgn(lon) { return Math.floor(lon / 30); }
  b.push({ title: "Лагна (асцендент)", entries: [entry(RASHI[r.lsign] + " " + C().degStr(r.lagna), "Лагна задаёт всю карту: тело, характер и направление жизни. Человек проявляется " + SIGN_TXT[r.lsign] + ". Дома считаются целыми знаками от лагны")] });
  b.push({ title: "Луна и накшатра рождения", entries: [
    entry("Раши Луны: " + RASHI[sgn(r.sid.moon.lon)], "Знак Луны в ведической астрологии особенно важен: он описывает ум и эмоции. Чувства проявляются " + SIGN_TXT[sgn(r.sid.moon.lon)]),
    entry("Накшатра: " + NAK[r.moonNak][0] + ", пада " + r.pada, "Управитель — " + GRAHA[NAK[r.moonNak][1]] + ". Качества накшатры: " + NAK[r.moonNak][2] + ". От накшатры Луны начинается система периодов Вимшоттари-даша")
  ] });
  b.push({ title: "Грахи (планеты) в знаках и домах", entries: ORD.map(function (k) {
    var p = r.sid[k], s = sgn(p.lon), h = (s - r.lsign + 12) % 12 + 1, nk = Math.floor(p.lon / (360 / 27));
    return entry(GRAHA[k] + ": " + RASHI[s] + " " + C().degStr(p.lon) + ", " + h + " дом" + (p.retro ? ", ретро" : ""), "Значения: " + GRAHA_TXT[k] + ". Дом: " + BHAVA[h - 1] + ". Накшатра: " + NAK[nk][0]);
  }) });
  b.push({ title: "Вимшоттари-даша (большие периоды)", entries: r.dashas.map(function (d) {
    return entry(GRAHA[d.lord] + ": " + fmtD(d.from) + " — " + fmtD(d.to), "Период " + GRAHA[d.lord] + " (" + d.years.toFixed(1) + " лет) выводит на первый план темы: " + GRAHA_TXT[d.lord]);
  }) });
  b.push({ title: "Дома (бхавы)", entries: BHAVA.map(function (t, i) { return entry((i + 1) + " дом — " + RASHI[(r.lsign + i) % 12], t); }) });
  b.push({ title: "Расчёт", entries: [entry("Аянамша Лахири: " + r.ay.toFixed(2) + "°", "Ведическая астрология использует сидерический зодиак: положения планет сдвинуты относительно западного (тропического) на величину аянамши")] });
  return b;
}
function signContents(r) {
  var cont = {}; for (var i = 0; i < 12; i++) cont[i] = [];
  cont[r.lsign].push("Лг");
  Object.keys(r.sid).forEach(function (k) { cont[Math.floor(r.sid[k].lon / 30)].push(GRAHA_SH[k] + (r.sid[k].retro ? "R" : "")); });
  return cont;
}
function northSVG(r) {
  var cont = signContents(r), W = 400;
  var centers = [[200, 105], [100, 45], [45, 100], [105, 200], [45, 300], [100, 355], [200, 295], [300, 355], [355, 300], [295, 200], [355, 100], [300, 45]];
  var numPos = [[200, 175], [100, 18], [18, 100], [175, 200], [18, 300], [100, 385], [200, 225], [300, 385], [382, 300], [225, 200], [382, 100], [300, 18]];
  var s = '<svg viewBox="0 0 ' + W + ' ' + W + '" style="width:100%;max-width:380px;font-family:Arial">';
  s += '<rect x="2" y="2" width="396" height="396" fill="#1b1236" stroke="#d7aa31" stroke-width="2"/>';
  s += '<line x1="2" y1="2" x2="398" y2="398" stroke="#d7aa31"/><line x1="398" y1="2" x2="2" y2="398" stroke="#d7aa31"/>';
  s += '<polygon points="200,2 398,200 200,398 2,200" fill="none" stroke="#d7aa31"/>';
  for (var h = 0; h < 12; h++) {
    var sign = (r.lsign + h) % 12, c = centers[h], n = numPos[h], items = cont[sign];
    s += '<text x="' + n[0] + '" y="' + (n[1] + 4) + '" text-anchor="middle" font-size="12" fill="#9d8fb8">' + (sign + 1) + '</text>';
    items.forEach(function (it, i) { s += '<text x="' + c[0] + '" y="' + (c[1] - (items.length - 1) * 8 + i * 16 + 5) + '" text-anchor="middle" font-size="14" fill="' + (it === "Лг" ? "#f6d66c" : "#fff") + '">' + it + '</text>'; });
  }
  return s + '</svg><div style="color:#c9bfa8;font-size:13px;margin-top:6px;">Северо-индийская карта: ромб наверху — 1 дом (лагна), дома идут против часовой стрелки; маленькие числа — номера знаков (1 — Овен … 12 — Рыбы)</div>';
}
function southSVG(r) {
  var cont = signContents(r), cell = 95, s = '<svg viewBox="0 0 384 384" style="width:100%;max-width:380px;font-family:Arial">';
  var layout = { 11: [0, 0], 0: [1, 0], 1: [2, 0], 2: [3, 0], 10: [0, 1], 3: [3, 1], 9: [0, 2], 4: [3, 2], 8: [0, 3], 7: [1, 3], 6: [2, 3], 5: [3, 3] };
  s += '<rect x="2" y="2" width="380" height="380" fill="#1b1236" stroke="#d7aa31" stroke-width="2"/>';
  Object.keys(layout).forEach(function (k) {
    var sg = +k, xy = layout[k], x = 2 + xy[0] * cell, y = 2 + xy[1] * cell, items = cont[sg];
    s += '<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" fill="' + (sg === r.lsign ? "rgba(215,170,49,.18)" : "none") + '" stroke="#d7aa31"/>';
    s += '<text x="' + (x + 6) + '" y="' + (y + 15) + '" font-size="11" fill="#9d8fb8">' + RASHI_SH[sg] + '</text>';
    if (sg === r.lsign) s += '<line x1="' + x + '" y1="' + (y + 22) + '" x2="' + (x + 22) + '" y2="' + y + '" stroke="#f6d66c" stroke-width="2"/>';
    items.filter(function (i) { return i !== "Лг"; }).forEach(function (it, i) { s += '<text x="' + (x + cell / 2) + '" y="' + (y + 38 + i * 16) + '" text-anchor="middle" font-size="14" fill="#fff">' + it + '</text>'; });
  });
  s += '<text x="192" y="185" text-anchor="middle" font-size="16" fill="#f6d66c" font-family="PT Serif,Georgia,serif">Раши</text><text x="192" y="207" text-anchor="middle" font-size="12" fill="#c9bfa8">Лагна: ' + RASHI[r.lsign].split(" ")[0] + '</text>';
  return s + '</svg><div style="color:#c9bfa8;font-size:13px;margin-top:6px;">Южно-индийская карта: знаки зодиака стоят на постоянных местах (Рыбы — слева вверху, далее по часовой стрелке); знак лагны отмечен косой чертой</div>';
}
function openVedic(pre) { window.hdPage(H1("Ведическая астрология") + baseForm(pre) + note("Расчёт в сидерическом зодиаке с аянамшей Лахири. Если время неизвестно, вернитесь назад и пройдите «Ректификацию»") + errBox() + btns("AstroCalcs.runVedic()", "AstroCalcs.home('vedic_astro')"), true); }
function runVedic() {
  var b = readBase(); if (!b) return;
  var r = vedicCalc(b), ORD = ["sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu"];
  var rows = [["Граха", "Знак", "Градус", "Накшатра"]].concat(ORD.map(function (k) { var p = r.sid[k]; return [GRAHA[k], RASHI[Math.floor(p.lon / 30)], C().degStr(p.lon) + (p.retro ? " R" : ""), NAK[Math.floor(p.lon / (360 / 27))][0]]; }));
  rows.unshift(rows.shift()); rows.splice(1, 0, ["Лагна", RASHI[r.lsign], C().degStr(r.lagna), NAK[Math.floor(r.lagna / (360 / 27))][0]]);
  show(vedicBlocks(r), "Ведическая астрология - " + b.name, b.p.str + " " + val("acTime"), "vedic_astro", [
    diagramBox("Раши-чакра (северо-индийская): " + b.name, b.p.str + ", " + val("acTime") + ", " + b.place.label, northSVG(r)),
    diagramBox("Раши-чакра (южно-индийская)", "", southSVG(r) + posTable(rows))
  ]);
  window.saveCalculationHistory({ direction: "vedic_astro", title: "Ведическая астрология - " + b.name + " - " + b.p.str, personName: b.name, birthDate: b.p.str, birthDate2: val("acTime"), alphabet: b.place.key });
}

/* ========================= БА ЦЗЫ ========================= */
var STEMS = [["甲", "Цзя", "Ян Дерево"], ["乙", "И", "Инь Дерево"], ["丙", "Бин", "Ян Огонь"], ["丁", "Дин", "Инь Огонь"], ["戊", "У", "Ян Земля"], ["己", "Цзи", "Инь Земля"], ["庚", "Гэн", "Ян Металл"], ["辛", "Синь", "Инь Металл"], ["壬", "Жэнь", "Ян Вода"], ["癸", "Гуй", "Инь Вода"]];
var BRANCH = [["子", "Цзы", "Крыса", 4], ["丑", "Чоу", "Бык", 2], ["寅", "Инь", "Тигр", 0], ["卯", "Мао", "Кролик", 0], ["辰", "Чэнь", "Дракон", 2], ["巳", "Сы", "Змея", 1], ["午", "У", "Лошадь", 1], ["未", "Вэй", "Коза", 2], ["申", "Шэнь", "Обезьяна", 3], ["酉", "Ю", "Петух", 3], ["戌", "Сюй", "Собака", 2], ["亥", "Хай", "Свинья", 4]];
var HIDDEN = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
var ELN = ["Дерево", "Огонь", "Земля", "Металл", "Вода"], ELC = ["#5fd38a", "#ff6b6b", "#e0b25a", "#d9d9e8", "#5fb3ff"];
var DM_TXT = [
  "Ян Дерево — как высокое дерево: прямота, принципиальность, стремление расти и вести за собой. Нужно учиться гибкости",
  "Инь Дерево — как лиана или цветок: гибкость, дипломатичность, умение приспосабливаться и находить опору",
  "Ян Огонь — как солнце: щедрость, открытость, энтузиазм, желание светить всем. Важно беречь силы",
  "Инь Огонь — как свеча: тонкость, внимательность, тёплое внимание к близким, внутренний свет",
  "Ян Земля — как гора: надёжность, устойчивость, верность. Человек — опора для других, но бывает упрям",
  "Инь Земля — как плодородная почва: заботливость, практичность, умение растить людей и дела",
  "Ян Металл — как меч: решительность, справедливость, прямота, сила характера",
  "Инь Металл — как драгоценность: утончённость, вкус, чувство собственного достоинства, ранимость",
  "Ян Вода — как река или океан: широта, смелость, ум, жажда движения и свободы",
  "Инь Вода — как роса или дождь: мягкость, интуиция, воображение, умение проникать в суть"
];
var GODS = { same: ["Друг (Би Цзянь)", "Соперник (Цзе Цай)"], out: ["Бог еды (Ши Шэнь)", "Повреждающий чиновник (Шан Гуань)"], wealth: ["Непрямое богатство (Пянь Цай)", "Прямое богатство (Чжэн Цай)"], power: ["Семь убийств (Ци Ша)", "Прямой чиновник (Чжэн Гуань)"], res: ["Непрямая печать (Пянь Инь)", "Прямая печать (Чжэн Инь)"] };
function stemEl(s) { return Math.floor(s / 2); }
function tenGod(dm, s) {
  var a = stemEl(dm), b = stemEl(s), same = (dm % 2) === (s % 2) ? 0 : 1, rel = (b - a + 5) % 5;
  return [GODS.same, GODS.out, GODS.wealth, GODS.power, GODS.res][rel][same];
}
function sunLonAt(date) { return window.Astronomy.SunPosition(window.Astronomy.MakeTime(date)).elon; }
function baziCalc(b, gender) {
  var lmtShift = (b.place.lon / 15) * 60 - C().tzOffsetMin(b.place.tz, b.utc.getTime()); // поправка на истинное местное время, минуты
  var solarLocal = new Date(b.utc.getTime() + (C().tzOffsetMin(b.place.tz, b.utc.getTime()) + lmtShift) * 60000);
  var Y = b.p.y, sl = sunLonAt(b.utc);
  if (b.p.m <= 2 && sl >= 270) Y -= 1;
  var ys = ((Y - 4) % 10 + 10) % 10, yb = ((Y - 4) % 12 + 12) % 12;
  var m0 = Math.floor(norm(sl - 315) / 30), mb = (2 + m0) % 12, ms = (((ys % 5) * 2 + 2) + m0) % 10;
  var hh = solarLocal.getUTCHours(), mm = solarLocal.getUTCMinutes();
  var dayDate = Date.UTC(solarLocal.getUTCFullYear(), solarLocal.getUTCMonth(), solarLocal.getUTCDate());
  if (hh >= 23) dayDate += 86400000;
  var dn = Math.round((dayDate - Date.UTC(1900, 0, 1)) / 86400000), di = ((dn + 10) % 60 + 60) % 60, ds = di % 10, db = di % 12;
  var hb = Math.floor(((hh + 1) % 24) / 2), hs = ((ds % 5) * 2 + hb) % 10;
  var pillars = [{ n: "Час", s: hs, b: hb }, { n: "День", s: ds, b: db }, { n: "Месяц", s: ms, b: mb }, { n: "Год", s: ys, b: yb }];
  // столпы удачи
  var fwd = (ys % 2 === 0) === (gender === "m");
  var base = norm(315 + m0 * 30), target = fwd ? norm(base + 30) : base;
  var A = window.Astronomy, tt;
  try { tt = fwd ? A.SearchSunLongitude(target, A.MakeTime(b.utc), 40) : A.SearchSunLongitude(target, A.MakeTime(new Date(b.utc.getTime() - 40 * 86400000)), 40); } catch (e) { tt = null; }
  var days = tt ? Math.abs(tt.date.getTime() - b.utc.getTime()) / 86400000 : 15, startAge = days / 3;
  var luck = [];
  for (var i = 1; i <= 8; i++) { var k = fwd ? i : -i; luck.push({ s: ((ms + k) % 10 + 10) % 10, b: ((mb + k) % 12 + 12) % 12, age: startAge + (i - 1) * 10 }); }
  var cnt = [0, 0, 0, 0, 0];
  pillars.forEach(function (p) { cnt[stemEl(p.s)]++; cnt[BRANCH[p.b][3]]++; });
  return { pillars: pillars, dm: ds, luck: luck, cnt: cnt, fwd: fwd, startAge: startAge, solar: pad(hh) + ":" + pad(mm), lmtShift: lmtShift };
}
function baziTable(r) {
  var cell = "padding:8px 6px;border:1px solid rgba(215,170,49,.45);text-align:center;vertical-align:top;";
  function st(s) { return '<div style="font-size:30px;color:' + ELC[stemEl(s)] + ';">' + STEMS[s][0] + '</div><div style="font-size:12px;color:#e9dfc6;">' + STEMS[s][1] + '<br>' + STEMS[s][2] + '</div>'; }
  function br(b) { return '<div style="font-size:30px;color:' + ELC[BRANCH[b][3]] + ';">' + BRANCH[b][0] + '</div><div style="font-size:12px;color:#e9dfc6;">' + BRANCH[b][1] + ' — ' + BRANCH[b][2] + '<br>' + ELN[BRANCH[b][3]] + '</div>'; }
  var h = '<table style="width:100%;max-width:560px;margin:0 auto;border-collapse:collapse;font-family:Arial;"><tr>' + r.pillars.map(function (p) { return '<td style="' + cell + 'color:#f6d66c;">' + p.n + '</td>'; }).join("") + '</tr>';
  h += '<tr>' + r.pillars.map(function (p, i) { return '<td style="' + cell + 'font-size:11px;color:#c9bfa8;">' + (i === 1 ? "Хозяин дня" : tenGod(r.dm, p.s)) + '</td>'; }).join("") + '</tr>';
  h += '<tr>' + r.pillars.map(function (p) { return '<td style="' + cell + '">' + st(p.s) + '</td>'; }).join("") + '</tr>';
  h += '<tr>' + r.pillars.map(function (p) { return '<td style="' + cell + '">' + br(p.b) + '</td>'; }).join("") + '</tr>';
  h += '<tr>' + r.pillars.map(function (p) { return '<td style="' + cell + 'font-size:12px;color:#e9dfc6;">Скрытые: ' + HIDDEN[p.b].map(function (s) { return '<span style="color:' + ELC[stemEl(s)] + '">' + STEMS[s][0] + '</span>'; }).join(" ") + '</td>'; }).join("") + '</tr></table>';
  h += '<div style="margin:16px auto 0;max-width:560px;">' + ELN.map(function (n, i) { return '<div style="display:flex;align-items:center;gap:8px;margin:4px 0;"><span style="width:70px;text-align:left;color:#e9dfc6;font-size:13px;">' + n + '</span><span style="height:14px;width:' + (r.cnt[i] * 40 + 4) + 'px;background:' + ELC[i] + ';border-radius:4px;"></span><span style="color:#fff;font-size:13px;">' + r.cnt[i] + '</span></div>'; }).join("") + '</div>';
  h += '<div style="margin-top:16px;color:#f6d66c;font-family:PT Serif,Georgia,serif;font-size:17px;">Столпы удачи (по 10 лет)</div><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px;">' +
    r.luck.map(function (l) { return '<div style="border:1px solid rgba(215,170,49,.45);border-radius:8px;padding:6px 8px;min-width:58px;"><div style="color:#c9bfa8;font-size:11px;">с ' + Math.round(l.age) + ' лет</div><div style="font-size:22px;color:' + ELC[stemEl(l.s)] + '">' + STEMS[l.s][0] + '</div><div style="font-size:22px;color:' + ELC[BRANCH[l.b][3]] + '">' + BRANCH[l.b][0] + '</div></div>'; }).join("") + '</div>';
  return h;
}
function baziBlocks(r) {
  var b = [];
  b.push({ title: "Хозяин дня (личный элемент)", entries: [entry(STEMS[r.dm][0] + " " + STEMS[r.dm][1] + " — " + STEMS[r.dm][2], DM_TXT[r.dm])] });
  b.push({ title: "Четыре столпа", entries: r.pillars.slice().reverse().map(function (p) {
    return entry(p.n + ": " + STEMS[p.s][0] + BRANCH[p.b][0] + " — " + STEMS[p.s][2] + ", " + BRANCH[p.b][2], ({ "Год": "Столп года — род, предки, общество, детство. ", "Месяц": "Столп месяца — родители, карьера, молодость; самый сильный по влиянию на элементы карты. ", "День": "Столп дня — вы сами и ваш партнёр. ", "Час": "Столп часа — дети, планы, вторая половина жизни. " })[p.n] + (p.n === "День" ? "" : "Звезда небесного ствола относительно хозяина дня: " + tenGod(r.dm, p.s)));
  }) });
  var strongest = r.cnt.indexOf(Math.max.apply(null, r.cnt)), weak = []; r.cnt.forEach(function (c, i) { if (!c) weak.push(ELN[i]); });
  b.push({ title: "Баланс пяти элементов", entries: ELN.map(function (n, i) { return entry(n + ": " + r.cnt[i], ""); }).concat([entry("Итог", "Сильнее всего выражен элемент " + ELN[strongest] + (weak.length ? ". Отсутствуют: " + weak.join(", ") + " — эти качества полезно развивать и поддерживать в жизни (цвета, занятия, окружение)" : ". Все пять элементов присутствуют"))]) });
  b.push({ title: "Столпы удачи", entries: [entry(r.fwd ? "Прямое движение" : "Обратное движение", "Первый столп удачи начинается примерно в " + r.startAge.toFixed(1) + " лет; каждый длится 10 лет")].concat(r.luck.map(function (l) { return entry("С " + Math.round(l.age) + " лет: " + STEMS[l.s][0] + BRANCH[l.b][0], STEMS[l.s][2] + ", " + BRANCH[l.b][2] + ". Звезда: " + tenGod(r.dm, l.s)); })) });
  b.push({ title: "Как считали", entries: [entry("Истинное солнечное время: " + r.solar, "Час рождения определён по истинному местному времени с учётом долготы места (поправка " + Math.round(r.lmtShift) + " мин). Год начинается в Личунь (около 4 февраля), месяцы — по солнечным сезонам. Новые сутки начинаются в 23:00")] });
  return b;
}
function genderSel(v) { return '<label>Пол (нужен для столпов удачи)</label><select id="acGender" style="' + I() + '"><option value="f"' + (v === "m" ? "" : " selected") + ' style="background:#2a1b40;color:#fff;">Женский</option><option value="m"' + (v === "m" ? " selected" : "") + ' style="background:#2a1b40;color:#fff;">Мужской</option></select>'; }
function openBazi(pre) { pre = pre || {}; window.hdPage(H1("Ба Цзы") + baseForm(pre, genderSel(pre.gender)) + note("Без времени рождения столп часа не определить. Если время неизвестно, вернитесь назад и пройдите «Ректификацию»") + errBox() + btns("AstroCalcs.runBazi()", "AstroCalcs.home('bazi')"), true); }
function runBazi() {
  var b = readBase(); if (!b) return;
  var g = val("acGender"), r = baziCalc(b, g);
  show(baziBlocks(r), "Ба Цзы - " + b.name, b.p.str + " " + val("acTime"), "bazi", [diagramBox("Карта Ба Цзы: " + b.name, b.p.str + ", " + val("acTime") + ", " + b.place.label, baziTable(r))]);
  window.saveCalculationHistory({ direction: "bazi", title: "Ба Цзы - " + b.name + " - " + b.p.str, personName: b.name, birthDate: b.p.str, birthDate2: val("acTime") + "|" + g, alphabet: b.place.key });
}

/* ===================== ЛУННЫЙ ДЕНЬ РОЖДЕНИЯ ===================== */
var LD = [
  ["Светильник", "день замысла и начинаний; человек с сильной интуицией, который всю жизнь что-то начинает и вдохновляет других"],
  ["Рог изобилия", "день щедрости и накопления; человек умеет привлекать ресурсы и делиться ими, важно не переусердствовать с потреблением"],
  ["Леопард", "день энергии и действия; смелость, активность, умение защищать себя и близких"],
  ["Древо познания", "день выбора; тяга к знаниям, традициям, необходимость делать осознанный выбор"],
  ["Единорог", "день преображения; хорошее восприятие, умение перерабатывать опыт и учиться"],
  ["Журавль", "день вдохновения; связь с миром идей, тонкость, мечтательность, любовь к прекрасному"],
  ["Роза ветров", "день слова; сила речи, умение убеждать; важно следить за тем, что говоришь"],
  ["Феникс", "день преображения и очищения; способность обновляться и выходить сильнее из трудностей"],
  ["Летучая мышь", "день иллюзий и проверки; глубина, тяга к тайнам, важно различать правду и обман"],
  ["Фонтан", "день наследия; сильная связь с семьёй и родом, щедрость, жизненная сила"],
  ["Огненный меч (Корона)", "день силы; мощная энергия, лидерство, умение направлять силы на благие цели"],
  ["Сердце (Чаша)", "день милосердия; сострадание, доброта, любовь, умение прощать"],
  ["Колесо", "день движения и обучения; обучаемость, общение, повторение пройденных уроков"],
  ["Труба", "день призыва; умение вести за собой, организаторские способности"],
  ["Змей", "день испытаний; сильные желания, мудрость, приходящая через опыт"],
  ["Бабочка (Голубь)", "день гармонии и чистоты; мягкость, спокойствие, чувство меры"],
  ["Виноградная гроздь", "день радости; жизнелюбие, общительность, умение радоваться и радовать"],
  ["Зеркало", "день отражения; самоанализ, артистичность, умение видеть себя со стороны"],
  ["Паук", "день сетей; сосредоточенность, умение плести связи, важно не запутаться в них"],
  ["Орёл", "день высоты; гордость, стремление к вершинам и духовному росту"],
  ["Табун коней", "день движения и справедливости; энергия, смелость, честность, любовь к свободе"],
  ["Слон", "день мудрости; тяга к знаниям, учительство, способность хранить тайное знание"],
  ["Крокодил", "день силы и защиты; хватка, выносливость, умение отстаивать своё"],
  ["Медведь", "день пробуждения сил; созидательная мощь, творчество, сила рода"],
  ["Черепаха", "день покоя; неспешность, мудрость, умение ждать и созерцать"],
  ["Жаба", "день проверки; рассудительность, умение молчать и не тратить силы впустую"],
  ["Трезубец", "день знаний и путешествий; широта взглядов, интуиция, тяга к дальним странствиям"],
  ["Лотос", "день раскрытия; чистота помыслов, духовная красота, мудрость"],
  ["Гидра (Спрут)", "день очищения и завершения; глубина, умение отпускать старое"],
  ["Золотой лебедь", "день итога и гармонии; светлый, гармоничный человек, завершающий цикл"]
];
function lunarDay(utc, place) {
  var A = window.Astronomy, obs = new A.Observer(place.lat, place.lon, 0);
  var nm = A.SearchMoonPhase(0, A.MakeTime(new Date(utc.getTime() - 31 * 86400000)), 32);
  while (true) { var n2 = A.SearchMoonPhase(0, A.MakeTime(new Date(nm.date.getTime() + 86400000)), 32); if (!n2 || n2.date > utc) break; nm = n2; }
  var day = 1, t = nm, rises = [];
  for (var i = 0; i < 32; i++) {
    var r = A.SearchRiseSet(A.Body.Moon, obs, +1, A.MakeTime(new Date(t.date.getTime() + 60000)), 3);
    if (!r || r.date > utc) { rises.push(r); break; }
    day++; rises.push(r); t = r;
  }
  var next = rises[rises.length - 1];
  return { day: Math.min(day, 30), newMoon: nm.date, start: day === 1 ? nm.date : t.date, end: next ? next.date : null, phase: A.MoonPhase(A.MakeTime(utc)) };
}
function ldBlocks(r, place) {
  var L = LD[r.day - 1], tz = place.tz;
  function loc(d) { if (!d) return "—"; var p = C().utcToLocalParts(d, tz); return pad(p.d) + "." + pad(p.m) + "." + p.y + " " + pad(p.hh) + ":" + pad(p.mm); }
  var phase = r.phase < 180 ? "растущая Луна" : "убывающая Луна";
  return [
    { title: "Лунный день рождения", entries: [entry(r.day + " лунный день — «" + L[0] + "»", "Символ дня — " + L[0] + ": " + L[1])] },
    { title: "Фаза Луны", entries: [entry(phase + " (" + Math.round(r.phase) + "°)", r.phase < 180 ? "Рождённые на растущей Луне больше направлены вовне: на действия, рост, накопление" : "Рождённые на убывающей Луне больше направлены вглубь: на осмысление, отдачу, завершение")] },
    { title: "Границы дня", entries: [entry("Новолуние: " + loc(r.newMoon), "Лунные дни считаются от новолуния; каждый новый день начинается с восхода Луны в месте рождения"), entry("Этот лунный день: с " + loc(r.start) + " до " + loc(r.end), "Если время рождения близко к границе, проверьте его через «Ректификацию»")] }
  ];
}
function phaseSVG(r) {
  var ph = r.phase, s = '<svg viewBox="0 0 200 200" style="width:160px">', k = Math.cos(ph * Math.PI / 180);
  s += '<circle cx="100" cy="100" r="80" fill="#2a2150" stroke="#d7aa31"/>';
  var rx = Math.abs(k) * 80, lit = "#f6e7a8";
  if (ph < 180) s += '<path d="M100,20 A80,80 0 0 1 100,180 A' + rx + ',80 0 0 ' + (k > 0 ? 0 : 1) + ' 100,20" fill="' + lit + '"/>';
  else s += '<path d="M100,20 A80,80 0 0 0 100,180 A' + rx + ',80 0 0 ' + (k > 0 ? 1 : 0) + ' 100,20" fill="' + lit + '"/>';
  return s + '<text x="100" y="112" text-anchor="middle" font-size="34" fill="#5d2789" font-family="PT Serif,Georgia,serif" style="paint-order:stroke" stroke="#f6e7a8" stroke-width="4">' + r.day + '</text></svg>';
}
function openLunar(pre) { window.hdPage(H1("Лунный день рождения") + baseForm(pre) + note("Лунные сутки начинаются с восхода Луны, поэтому важны время и место рождения") + errBox() + btns("AstroCalcs.runLunar()", "AstroCalcs.home('lunar_day')"), true); }
function runLunar() {
  var b = readBase(); if (!b) return;
  var r = lunarDay(b.utc, b.place);
  show(ldBlocks(r, b.place), "Лунный день рождения - " + b.name, b.p.str + " " + val("acTime"), "lunar_day", [diagramBox("Луна в момент рождения: " + b.name, b.p.str + ", " + val("acTime") + ", " + b.place.label, phaseSVG(r))]);
  window.saveCalculationHistory({ direction: "lunar_day", title: "Лунный день рождения - " + b.name + " - " + b.p.str, personName: b.name, birthDate: b.p.str, birthDate2: val("acTime"), alphabet: b.place.key });
}

/* ========================= РЕКТИФИКАЦИЯ ========================= */
function openRect(type, pre) {
  pre = pre || {};
  var Cc = C();
  window.hdPage(H1(TYPES[type].title + ": ректификация") +
    '<div style="color:#e9dfc6;line-height:1.55;margin-bottom:16px;">Ректификация помогает определить время рождения, если оно неизвестно или известно примерно. Программа перебирает время с шагом 4 минуты и сравнивает варианты с вашими ответами о внешности, характере и с датами важных событий жизни. Результат — наиболее вероятные промежутки времени, а не точная минута</div>' +
    '<label>Имя</label><input id="name" type="text" value="' + esc(pre.name || "") + '" style="' + I() + '">' +
    '<label>Дата рождения</label><input id="birthDate" type="text" placeholder="ДД.ММ.ГГГГ" maxlength="10" inputmode="numeric" oninput="formatBirthDate(this)" style="' + I() + '">' +
    Cc.placeFields("ac", {}) +
    (type === "bazi" ? genderSel() : "") +
    Cc.timeField("rFrom", "00:00", "Возможное время рождения: с") + Cc.timeField("rTo", "23:56", "по") +
    note("Если известно хотя бы примерно («утром», «около обеда»), сузьте промежуток — результат будет точнее") +
    Cc.rectQuestionsHtml() + errBox() +
    '<button onclick="AstroCalcs.runRect(\'' + type + '\')" style="' + window.HD_BTN + '">Определить время</button><button onclick="AstroCalcs.home(\'' + type + '\')" style="' + window.HD_BTN2 + '">Назад</button><div id="result" style="margin-top:30px"></div>', true);
}
function runRect(type) {
  var Cc = C(), b = readBase(false); if (!b) return;
  var f = Cc.parseTime(val("rFrom")), t = Cc.parseTime(val("rTo"));
  if (!f || !t) return err("Укажите промежуток времени в формате ЧЧ:ММ.");
  var data = Cc.readRectAnswers();
  if (Object.keys(data.ans).length < 10 && data.ev.length < 3) return err("Ответьте хотя бы на 10 вопросов или укажите 3 события с датами — иначе результат будет случайным.");
  var res = document.getElementById("result");
  res.innerHTML = '<div style="color:#f6d66c;">Идёт расчёт…</div>';
  setTimeout(function () {
    var groups = Cc.rectify(b.p.y, b.p.m, b.p.d, b.place, f.hh * 60 + f.mm, t.hh * 60 + t.mm, data, type === "vedic_astro");
    var top = groups.slice(0, 3), names = type === "vedic_astro" ? RASHI : Cc.SIGNS;
    var html = '<h3 style="color:#f6d66c;font-family:PT Serif,Georgia,serif;font-weight:500;">Наиболее вероятное время рождения</h3>';
    top.forEach(function (g, i) {
      var tm = Cc.fmtMin(g.best.min), extra = "";
      var utc = Cc.localToUtc(b.p.y, b.p.m, b.p.d, Math.floor(g.best.min / 60), g.best.min % 60, b.place.tz);
      if (type === "bazi") { var bz = baziCalc({ p: b.p, place: b.place, utc: utc }, val("acGender")); extra = "Столп часа: " + STEMS[bz.pillars[0].s][0] + BRANCH[bz.pillars[0].b][0] + " (" + BRANCH[bz.pillars[0].b][2] + ")"; }
      if (type === "lunar_day") { var ld = lunarDay(utc, b.place); extra = "Лунный день: " + ld.day + " — «" + LD[ld.day - 1][0] + "»"; }
      html += '<div style="border:1px solid rgba(215,170,49,.5);border-radius:12px;padding:14px;margin:10px 0;background:rgba(0,0,0,.15);">' +
        '<div style="color:#f6d66c;font-size:18px;">' + (i + 1) + '. ' + Cc.fmtMin(g.from) + ' — ' + Cc.fmtMin(g.to + 3) + ' · ' + Math.round(g.score * 100) + '%</div>' +
        '<div style="color:#e9dfc6;margin:6px 0;">' + (type === "vedic_astro" ? "Лагна" : "Асцендент") + ': ' + names[g.sign] + '. Лучшее время внутри промежутка: <b>' + tm + '</b>' + (extra ? "<br>" + extra : "") + '</div>' +
        '<button onclick="AstroCalcs.useTime(\'' + type + '\',\'' + tm + '\')" style="' + window.HD_BTN + 'padding:10px;">Рассчитать с этим временем</button></div>';
    });
    html += '<div style="color:#c9bfa8;font-size:13px;line-height:1.45;margin-top:10px;">Проценты показывают, насколько вариант совпадает с ответами и событиями. Если первые варианты близки, добавьте больше событий с точными датами и повторите расчёт</div>';
    res.innerHTML = html;
    window._rectCtx = { name: b.name, date: b.p.str, place: b.place.key, gender: val("acGender") };
  }, 30);
}
function useTime(type, tm) {
  var c = window._rectCtx || {};
  OPEN[type]({ name: c.name, date: c.date, time: tm, place: c.place, gender: c.gender });
}

/* ========================= Общее ========================= */
var TYPES = {
  western_astro: { title: "Западная астрология", icon: "♈", sub: "Натальная карта, дома, аспекты" },
  vedic_astro: { title: "Ведическая астрология", icon: "🪐", sub: "Раши-чакра, накшатры, даши" },
  bazi: { title: "Ба Цзы", icon: "🏮", sub: "Четыре столпа судьбы" },
  lunar_day: { title: "Лунный день рождения", icon: "🌖", sub: "Лунный день и фаза Луны" }
};
var OPEN = { western_astro: openWest, vedic_astro: openVedic, bazi: openBazi, lunar_day: openLunar };
function goHome(type) {
  if (!home(TYPES[type].title, type, TYPES[type].sub)) location.reload();
}
function rerun(r) {
  var t = r.direction; if (!OPEN[t]) return false;
  var time = r.birth_date2 || "", g = "";
  if (t === "bazi") { var a = time.split("|"); time = a[0]; g = a[1]; }
  OPEN[t]({ name: r.person_name, date: r.birth_date, time: time, place: r.alphabet, gender: g });
  ({ western_astro: runWest, vedic_astro: runVedic, bazi: runBazi, lunar_day: runLunar })[t]();
  return true;
}
window.AstroCalcs = {
  open: function (type) { if (!TYPES[type]) return false; goHome(type); return true; },
  home: goHome, calc: function (type) { OPEN[type](); }, rect: openRect, runRect: runRect, useTime: useTime, rerun: rerun,
  runWest: runWest, runVedic: runVedic, runBazi: runBazi, runLunar: runLunar,
  _test: { westCalc: westCalc, vedicCalc: vedicCalc, baziCalc: baziCalc, lunarDay: lunarDay, northSVG: northSVG, southSVG: southSVG, wheelSVG: wheelSVG, baziTable: baziTable, phaseSVG: phaseSVG }
};
})(window);
