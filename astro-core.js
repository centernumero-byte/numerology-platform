/* Астрология: общее ядро (города, часовые пояса, положения планет, дома, ректификация)
   Астрономический расчёт — Astronomy Engine (MIT), подключён в human-design-engine.js как window.Astronomy */
(function (window) {
"use strict";
var A = function () { return window.Astronomy; };
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function norm(x) { x %= 360; return x < 0 ? x + 360 : x; }
var D2R = Math.PI / 180, R2D = 180 / Math.PI;

/* ---------- Города: [страна, город, часовой пояс, широта, долгота] ---------- */
var COORDS = {
"Алматы":[43.238,76.946],"Астана":[51.169,71.449],"Шымкент":[42.317,69.596],"Караганда":[49.807,73.088],"Тараз":[42.900,71.367],"Талдыкорган":[45.017,78.373],
"Конаев (Капшагай)":[43.867,77.067],"Туркестан":[43.297,68.252],"Усть-Каменогорск (Оскемен)":[49.948,82.628],"Семей":[50.411,80.227],"Павлодар":[52.287,76.967],
"Экибастуз":[51.723,75.322],"Кокшетау":[53.285,69.377],"Петропавловск":[54.865,69.135],"Жезказган":[47.783,67.767],"Балхаш":[46.844,74.996],"Темиртау":[50.054,72.964],
"Сарыагаш":[41.459,69.168],"Кентау":[43.517,68.517],"Кызылорда":[44.853,65.509],"Байконыр":[45.617,63.317],"Аральск":[46.800,61.667],"Костанай":[53.214,63.625],
"Рудный":[52.959,63.130],"Актобе":[50.283,57.167],"Атырау":[47.117,51.883],"Актау":[43.650,51.150],"Жанаозен":[43.341,52.861],"Уральск (Орал)":[51.233,51.367],
"Ташкент":[41.311,69.280],"Самарканд":[39.655,66.976],"Бухара":[39.768,64.421],"Андижан":[40.783,72.344],"Наманган":[40.998,71.672],"Фергана":[40.384,71.784],"Нукус":[42.460,59.603],
"Бишкек":[42.875,74.590],"Ош":[40.513,72.817],"Душанбе":[38.560,68.774],"Ашхабад":[37.950,58.383],"Баку":[40.409,49.867],"Ереван":[40.177,44.513],"Тбилиси":[41.716,44.783],
"Минск":[53.904,27.562],"Киев":[50.450,30.523],"Харьков":[49.994,36.230],"Одесса":[46.482,30.723],"Днепр":[48.465,35.046],"Кишинёв":[47.011,28.864],"Улан-Батор":[47.886,106.906],
"Москва":[55.756,37.617],"Санкт-Петербург":[59.939,30.316],"Казань":[55.796,49.106],"Нижний Новгород":[56.327,44.006],"Ростов-на-Дону":[47.222,39.720],"Краснодар":[45.035,38.975],
"Сочи":[43.585,39.723],"Воронеж":[51.672,39.184],"Махачкала":[42.983,47.504],"Грозный":[43.317,45.694],"Ставрополь":[45.044,41.969],"Симферополь":[44.952,34.102],
"Калининград":[54.710,20.511],"Самара":[53.195,50.101],"Ижевск":[56.852,53.205],"Саратов":[51.533,46.034],"Волгоград":[48.708,44.513],"Астрахань":[46.348,48.033],
"Ульяновск":[54.314,48.403],"Пенза":[53.195,45.018],"Киров":[58.603,49.668],"Екатеринбург":[56.838,60.605],"Челябинск":[55.160,61.403],"Уфа":[54.735,55.959],
"Пермь":[58.010,56.229],"Тюмень":[57.153,65.534],"Оренбург":[51.768,55.097],"Магнитогорск":[53.407,58.980],"Курган":[55.441,65.344],"Сургут":[61.254,73.396],
"Омск":[54.989,73.369],"Новосибирск":[55.030,82.920],"Барнаул":[53.348,83.780],"Томск":[56.484,84.948],"Новокузнецк":[53.757,87.136],"Кемерово":[55.355,86.087],
"Красноярск":[56.010,92.853],"Иркутск":[52.287,104.305],"Улан-Удэ":[51.834,107.585],"Чита":[52.033,113.500],"Якутск":[62.028,129.733],"Хабаровск":[48.480,135.072],
"Владивосток":[43.116,131.882],"Магадан":[59.568,150.808],"Южно-Сахалинск":[46.959,142.738],"Петропавловск-Камчатский":[53.024,158.643],
"Стамбул":[41.008,28.978],"Анкара":[39.934,32.860],"Анталья":[36.897,30.713],"Дубай":[25.205,55.271],"Пекин":[39.904,116.407],"Урумчи":[43.825,87.617],
"Сеул":[37.567,126.978],"Токио":[35.690,139.692],"Бангкок":[13.756,100.502],"Дели":[28.614,77.209],"Тель-Авив":[32.085,34.782],"Берлин":[52.520,13.405],
"Мюнхен":[48.137,11.575],"Варшава":[52.230,21.012],"Прага":[50.076,14.438],"Вена":[48.208,16.374],"Рим":[41.903,12.496],"Мадрид":[40.417,-3.704],"Париж":[48.857,2.352],
"Амстердам":[52.368,4.904],"Лондон":[51.507,-0.128],"Рига":[56.950,24.105],"Вильнюс":[54.687,25.280],"Таллин":[59.437,24.754],"Хельсинки":[60.170,24.938],
"Афины":[37.984,23.728],"Никосия":[35.186,33.382],"Каир":[30.044,31.236],"Нью-Йорк":[40.713,-74.006],"Чикаго":[41.878,-87.630],"Денвер":[39.739,-104.990],
"Лос-Анджелес":[34.052,-118.244],"Торонто":[43.653,-79.383],"Ванкувер":[49.283,-123.121],"Сидней":[-33.869,151.209]
};
function cities() {
  var base = (window.HumanDesign && window.HumanDesign.data.cities) || [];
  return base.filter(function (c) { return COORDS[c[1]]; }).map(function (c) { return [c[0], c[1], c[2], COORDS[c[1]][0], COORDS[c[1]][1]]; });
}

/* ---------- Время ---------- */
function tzOffsetMin(tz, utcMs) {
  if (/^UTC[+-]/.test(tz)) { var sign = tz[3] === "-" ? -1 : 1, pp = tz.slice(4).split(":"); return sign * ((+pp[0]) * 60 + (+(pp[1] || 0))); }
  var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  var parts = {}; f.formatToParts(new Date(utcMs)).forEach(function (p) { parts[p.type] = p.value; });
  var asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  return Math.round((asUtc - utcMs) / 60000);
}
function localToUtc(y, m, d, hh, mm, tz) {
  var guess = Date.UTC(y, m - 1, d, hh, mm);
  var off = tzOffsetMin(tz, guess), utc = guess - off * 60000, off2 = tzOffsetMin(tz, utc);
  if (off2 !== off) utc = guess - off2 * 60000;
  return new Date(utc);
}
function utcToLocalParts(date, tz) {
  var off = tzOffsetMin(tz, date.getTime()), l = new Date(date.getTime() + off * 60000);
  return { y: l.getUTCFullYear(), m: l.getUTCMonth() + 1, d: l.getUTCDate(), hh: l.getUTCHours(), mm: l.getUTCMinutes(), off: off };
}
function pad(n) { return String(n).padStart(2, "0"); }
function fmtMin(min) { min = ((min % 1440) + 1440) % 1440; return pad(Math.floor(min / 60)) + ":" + pad(Math.round(min % 60)); }

/* ---------- Планеты ---------- */
var BODIES = [
  ["sun", "Солнце", "☉"], ["moon", "Луна", "☽"], ["mercury", "Меркурий", "☿"], ["venus", "Венера", "♀"], ["mars", "Марс", "♂"],
  ["jupiter", "Юпитер", "♃"], ["saturn", "Сатурн", "♄"], ["uranus", "Уран", "♅"], ["neptune", "Нептун", "♆"], ["pluto", "Плутон", "♇"], ["node", "Раху (Сев. узел)", "☊"]
];
var AB = { mercury: "Mercury", venus: "Venus", mars: "Mars", jupiter: "Jupiter", saturn: "Saturn", uranus: "Uranus", neptune: "Neptune", pluto: "Pluto" };
function trueNode(t) {
  var a = A(), s = a.GeoMoonState(t), rot = a.Rotation_EQJ_ECT(t);
  var r = a.RotateVector(rot, new a.Vector(s.x, s.y, s.z, s.t)), v = a.RotateVector(rot, new a.Vector(s.vx, s.vy, s.vz, s.t));
  var hx = r.y * v.z - r.z * v.y, hy = r.z * v.x - r.x * v.z;
  return norm(Math.atan2(hx, -hy) * R2D);
}
function lonOf(key, t) {
  var a = A();
  if (key === "sun") return a.SunPosition(t).elon;
  if (key === "moon") return a.EclipticGeoMoon(t).lon;
  if (key === "node") return trueNode(t);
  return a.Ecliptic(a.GeoVector(a.Body[AB[key]], t, true)).elon;
}
function positions(date) {
  var t = A().MakeTime(date), res = {};
  BODIES.forEach(function (b) {
    var l = lonOf(b[0], t);
    var t2 = A().MakeTime(new Date(date.getTime() + 3600000)), l2 = lonOf(b[0], t2);
    var sp = norm(l2 - l + 180) - 180;
    res[b[0]] = { lon: norm(l), retro: b[0] !== "sun" && b[0] !== "moon" && b[0] !== "node" && sp < 0 };
  });
  return res;
}
function obliquity(date) { var T = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525; return 23.4392911 - 0.0130042 * T; }
function angles(date, lat, lon) {
  var t = A().MakeTime(date), gast = A().SiderealTime(t);
  var ramc = norm((gast + lon / 15) * 15), e = obliquity(date) * D2R, r = ramc * D2R, f = lat * D2R;
  var mc = norm(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) * R2D);
  var asc = norm(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(f) * Math.sin(e))) * R2D);
  return { asc: asc, mc: mc, ramc: ramc, eps: e * R2D };
}
/* Дома Плацидуса (на широте выше 66° — равнодельные от асцендента) */
function placidus(ang, lat) {
  var e = ang.eps * D2R, f = lat * D2R, ramc = ang.ramc;
  if (Math.abs(lat) > 66) { var eq = []; for (var i = 0; i < 12; i++) eq.push(norm(ang.asc + i * 30)); return eq; }
  function cusp(offset, frac, above) {
    var ra = norm(ramc + offset);
    for (var k = 0; k < 50; k++) {
      var lam = norm(Math.atan2(Math.sin(ra * D2R), Math.cos(ra * D2R) * Math.cos(e)) * R2D);
      var dec = Math.asin(Math.sin(e) * Math.sin(lam * D2R));
      var x = Math.tan(f) * Math.tan(dec); x = Math.max(-1, Math.min(1, x));
      var ad = Math.asin(x) * R2D; // восходящая разность
      var sa = above ? 90 + ad : 90 - ad;
      var nra = above ? norm(ramc + frac * sa) : norm(ramc + 180 - frac * sa);
      if (Math.abs(norm(nra - ra + 180) - 180) < 1e-6) { ra = nra; break; }
      ra = nra;
    }
    return norm(Math.atan2(Math.sin(ra * D2R), Math.cos(ra * D2R) * Math.cos(e)) * R2D);
  }
  var c11 = cusp(30, 1 / 3, true), c12 = cusp(60, 2 / 3, true), c2 = cusp(120, 2 / 3, false), c3 = cusp(150, 1 / 3, false);
  var h = [ang.asc, c2, c3, norm(ang.mc + 180), norm(c11 + 180), norm(c12 + 180), norm(ang.asc + 180), norm(c2 + 180), norm(c3 + 180), ang.mc, c11, c12];
  return h;
}
function houseOf(lon, cusps) {
  for (var i = 0; i < 12; i++) {
    var a = cusps[i], b = cusps[(i + 1) % 12], span = norm(b - a);
    if (norm(lon - a) < span) return i + 1;
  }
  return 1;
}
var SIGNS = ["Овен", "Телец", "Близнецы", "Рак", "Лев", "Дева", "Весы", "Скорпион", "Стрелец", "Козерог", "Водолей", "Рыбы"];
var SIGN_GL = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
function signOf(lon) { return Math.floor(norm(lon) / 30); }
function degStr(lon) { var x = norm(lon) % 30, d = Math.floor(x), m = Math.floor((x - d) * 60); return d + "°" + pad(m) + "'"; }
function posStr(lon) { return degStr(lon) + " " + SIGNS[signOf(lon)]; }
/* Аянамша Лахири (приближённо, точность ~0,01°) */
function lahiri(date) { var T = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525; return 23.85305 + 1.396971 * T + 0.000308 * T * T; }

/* ---------- Место рождения (форма) ---------- */
var OPT = 'style="background:#2a1b40;color:#fff;"';
function placeOptions(sel) {
  var groups = {}; cities().forEach(function (c) { (groups[c[0]] = groups[c[0]] || []).push(c); });
  var h = '<option value="" ' + OPT + '>— выберите город —</option>';
  Object.keys(groups).forEach(function (g) {
    h += '<optgroup label="' + esc(g) + '" style="background:#2a1b40;color:#f6d66c;">' + groups[g].map(function (c) {
      var v = c[0] + "|" + c[1]; return '<option value="' + esc(v) + '"' + (v === sel ? " selected" : "") + ' ' + OPT + '>' + esc(c[1]) + '</option>';
    }).join("") + '</optgroup>';
  });
  return h + '<option value="other"' + (sel === "other" ? " selected" : "") + ' ' + OPT + '>Другой город — указать координаты</option>';
}
function offsetOptions(sel) {
  var out = [];
  for (var m = -12 * 60; m <= 14 * 60; m += 30) {
    var s = m < 0 ? "-" : "+", a = Math.abs(m), v = "UTC" + s + pad(Math.floor(a / 60)) + ":" + pad(a % 60);
    out.push('<option value="' + v + '"' + (v === (sel || "UTC+05:00") ? " selected" : "") + ' ' + OPT + '>' + v + '</option>');
  }
  return out.join("");
}
function placeFields(prefix, pre) {
  pre = pre || {};
  var I = window.HD_INPUT, other = pre.place === "other";
  return '<label>Место рождения</label><select id="' + prefix + 'Place" style="' + I + '" onchange="document.getElementById(\'' + prefix + 'Other\').style.display=this.value===\'other\'?\'block\':\'none\'">' + placeOptions(pre.place) + '</select>' +
    '<div id="' + prefix + 'Other" style="display:' + (other ? "block" : "none") + ';">' +
    '<label>Название места</label><input id="' + prefix + 'OName" type="text" value="' + esc(pre.oname || "") + '" style="' + I + '">' +
    '<label>Широта (например 43.24, южная — с минусом)</label><input id="' + prefix + 'Lat" type="text" inputmode="decimal" value="' + esc(pre.lat || "") + '" style="' + I + '">' +
    '<label>Долгота (например 76.95, западная — с минусом)</label><input id="' + prefix + 'Lon" type="text" inputmode="decimal" value="' + esc(pre.lon || "") + '" style="' + I + '">' +
    '<label>Часовой пояс на момент рождения</label><select id="' + prefix + 'Off" style="' + I + '">' + offsetOptions(pre.off) + '</select>' +
    '<div style="color:#c9bfa8;font-size:13px;margin:-6px 0 14px;line-height:1.45;">Координаты города можно посмотреть в Яндекс или Google Картах: нажмите на точку на карте, и появятся два числа — широта и долгота</div></div>';
}
function readPlace(prefix) {
  var v = (document.getElementById(prefix + "Place") || {}).value || "";
  if (!v) return null;
  if (v === "other") {
    var lat = parseFloat(String(document.getElementById(prefix + "Lat").value).replace(",", "."));
    var lon = parseFloat(String(document.getElementById(prefix + "Lon").value).replace(",", "."));
    if (!(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return null;
    var off = document.getElementById(prefix + "Off").value, nm = document.getElementById(prefix + "OName").value.trim() || "Координаты";
    return { key: ["other", nm, lat, lon, off].join("|"), tz: off, lat: lat, lon: lon, label: nm + " (" + lat.toFixed(2) + ", " + lon.toFixed(2) + ", " + off + ")" };
  }
  var c = cities().find(function (x) { return x[0] + "|" + x[1] === v; });
  return c ? { key: v, tz: c[2], lat: c[3], lon: c[4], label: c[1] + " (" + c[0] + ")" } : null;
}
function placeFromKey(key) { // для повтора расчёта из истории
  if (!key) return {};
  var p = String(key).split("|");
  if (p[0] === "other") return { place: "other", oname: p[1], lat: p[2], lon: p[3], off: p[4] };
  return { place: key };
}
function parseTime(s) { var m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(s || "").trim()); return m ? { hh: +m[1], mm: +m[2] } : null; }
function timeField(id, val, label) {
  return '<label>' + (label || "Время рождения (местное)") + '</label><input id="' + id + '" type="text" placeholder="ЧЧ:ММ" maxlength="5" inputmode="numeric" oninput="hdFormatTime(this)" value="' + esc(val || "") + '" style="' + window.HD_INPUT + '">';
}

/* ---------- Ректификация: анкета + события ---------- */
// Вопросы о внешности и характере: s — знаки асцендента (0=Овен … 11=Рыбы), которым ответ «да» соответствует
var RQ = [
  { g: "Внешность", q: "У вас энергичная, быстрая походка и порывистые движения?", s: [0, 4, 8] },
  { g: "Внешность", q: "Черты лица у вас скорее резкие, выразительные, заметные брови или линия лба?", s: [0, 7, 9] },
  { g: "Внешность", q: "У вас плотное, крепкое телосложение и склонность к полноте, если не следить за собой?", s: [1, 3, 8] },
  { g: "Внешность", q: "Вы высокого роста или с удлинёнными пропорциями тела?", s: [2, 8, 10] },
  { g: "Внешность", q: "У вас округлое, мягкое лицо, большие или выразительные глаза?", s: [3, 11, 1] },
  { g: "Внешность", q: "У вас пышные, заметные волосы и «величественная» осанка?", s: [4, 0] },
  { g: "Внешность", q: "Вы выглядите моложе своих лет, у вас аккуратная, «опрятная» внешность?", s: [5, 2, 9] },
  { g: "Внешность", q: "Вас часто называют красивым или привлекательным, у вас пропорциональные, гармоничные черты?", s: [6, 1] },
  { g: "Внешность", q: "У вас пронзительный, тяжёлый или «гипнотический» взгляд?", s: [7, 9] },
  { g: "Внешность", q: "У вас худощавое или сухощавое телосложение, выраженные скулы?", s: [9, 5, 10] },
  { g: "Внешность", q: "Ваш стиль необычный, оригинальный, вас трудно спутать с другими?", s: [10, 4] },
  { g: "Внешность", q: "У вас мягкий, «мечтательный» взгляд и плавные движения?", s: [11, 3, 6] },
  { g: "Первое впечатление", q: "При первой встрече вы производите впечатление решительного, прямолинейного человека?", s: [0, 4, 9] },
  { g: "Первое впечатление", q: "Люди с первых минут чувствуют рядом с вами спокойствие и надёжность?", s: [1, 9, 5] },
  { g: "Первое впечатление", q: "Вы легко заводите разговор с незнакомыми и кажетесь любопытным и подвижным?", s: [2, 8, 6] },
  { g: "Первое впечатление", q: "Вы сначала присматриваетесь к людям и раскрываетесь только в близком кругу?", s: [3, 7, 9] },
  { g: "Первое впечатление", q: "Вы любите быть в центре внимания и вам это даётся естественно?", s: [4, 0, 8] },
  { g: "Первое впечатление", q: "Вы замечаете мелочи, ошибки и беспорядок раньше других?", s: [5, 9, 2] },
  { g: "Первое впечатление", q: "Вы вежливы, тактичны и стараетесь сгладить любой конфликт?", s: [6, 1, 11] },
  { g: "Первое впечатление", q: "Окружающие говорят, что вы закрытый, загадочный человек?", s: [7, 11, 3] },
  { g: "Первое впечатление", q: "Вы оптимист, любите свободу, путешествия и новые горизонты?", s: [8, 10, 0] },
  { g: "Первое впечатление", q: "Вас с юности воспринимают как серьёзного, взрослого и ответственного?", s: [9, 5, 7] },
  { g: "Первое впечатление", q: "Вы независимы, не любите рамки и часто идёте против общего мнения?", s: [10, 0, 8] },
  { g: "Первое впечатление", q: "Вы очень чувствительны к атмосфере и настроению людей вокруг?", s: [11, 3, 7] },
  { g: "Характер", q: "Вы быстро вспыхиваете, но так же быстро остываете?", s: [0, 4] },
  { g: "Характер", q: "Вам важны комфорт, вкусная еда, красивые и качественные вещи?", s: [1, 6, 3] },
  { g: "Характер", q: "Вы нервничаете, если долго нет новой информации, общения или движения?", s: [2, 8, 10] },
  { g: "Характер", q: "Дом и семья для вас — главная опора, вы скучаете по дому в поездках?", s: [3, 1] },
  { g: "Характер", q: "Вам важно, чтобы вас ценили и признавали ваши заслуги?", s: [4, 9] },
  { g: "Характер", q: "Вы любите порядок, планы, списки и всё делать «как следует»?", s: [5, 9] },
  { g: "Характер", q: "Вам трудно принимать решения в одиночку, вы любите советоваться?", s: [6, 11] },
  { g: "Характер", q: "Вы глубоко переживаете, но редко показываете свои чувства?", s: [7, 3, 9] },
  { g: "Характер", q: "Вы прямо говорите то, что думаете, даже если это неудобно?", s: [8, 0, 10] },
  { g: "Характер", q: "Вы готовы долго и упорно трудиться ради далёкой цели?", s: [9, 1, 7] },
  { g: "Характер", q: "Друзья и единомышленники значат для вас больше, чем многие родственные связи?", s: [10, 8] },
  { g: "Характер", q: "Вы часто полагаетесь на интуицию, сны и «знаки»?", s: [11, 7, 3] }
];
var EVENT_TYPES = ["Свадьба", "Рождение ребёнка", "Переезд", "Новая работа или повышение", "Окончание учёбы", "Начало своего дела", "Расставание или развод", "Крупная покупка (жильё, машина)", "Важная поездка за границу", "Тяжёлый период, большая потеря"];
var ANS = [["2", "Да, точно"], ["1", "Скорее да"], ["0", "Не знаю"], ["-1", "Скорее нет"], ["-2", "Нет"]];
function rectQuestionsHtml() {
  var h = "", last = "";
  RQ.forEach(function (q, i) {
    if (q.g !== last) { h += '<h3 style="color:#f6d66c;font-family:PT Serif,Georgia,serif;font-weight:500;margin:22px 0 8px;">' + q.g + '</h3>'; last = q.g; }
    h += '<div style="margin:0 0 12px;"><div style="margin-bottom:6px;">' + (i + 1) + '. ' + esc(q.q) + '</div><select id="rq' + i + '" style="' + window.HD_INPUT + 'margin:0;">' +
      ANS.map(function (a) { return '<option value="' + a[0] + '"' + (a[0] === "0" ? " selected" : "") + ' ' + OPT + '>' + a[1] + '</option>'; }).join("") + '</select></div>';
  });
  h += '<h3 style="color:#f6d66c;font-family:PT Serif,Georgia,serif;font-weight:500;margin:22px 0 8px;">Важные события жизни</h3><div style="color:#c9bfa8;font-size:13px;margin-bottom:10px;line-height:1.45;">Укажите как можно больше событий с точной датой (хотя бы месяц и год: 01.ММ.ГГГГ). Чем больше событий, тем точнее результат. Достаточно 5–10</div>';
  for (var k = 0; k < 10; k++) {
    h += '<div style="display:flex;gap:8px;flex-wrap:wrap;"><select id="ev' + k + 't" style="' + window.HD_INPUT + 'flex:1 1 220px;"><option value="" ' + OPT + '>— событие —</option>' +
      EVENT_TYPES.map(function (t) { return '<option ' + OPT + '>' + t + '</option>'; }).join("") + '</select>' +
      '<input id="ev' + k + 'd" type="text" placeholder="ДД.ММ.ГГГГ" maxlength="10" inputmode="numeric" oninput="formatBirthDate(this)" style="' + window.HD_INPUT + 'flex:1 1 140px;"></div>';
  }
  return h;
}
function readRectAnswers() {
  var ans = {}, ev = [];
  RQ.forEach(function (q, i) { var v = +(document.getElementById("rq" + i) || {}).value; if (v) ans[i] = v; });
  for (var k = 0; k < 10; k++) {
    var t = (document.getElementById("ev" + k + "t") || {}).value, d = ((document.getElementById("ev" + k + "d") || {}).value || "").trim();
    var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(d);
    if (t && m) ev.push({ type: t, date: new Date(Date.UTC(+m[3], +m[2] - 1, +m[1], 12)) });
  }
  return { ans: ans, ev: ev };
}
/* Перебор времени: шаг 4 минуты; оценка = анкета по знаку асцендента + события (транзиты и дирекции солнечной дугой к углам) */
function rectify(y, m, d, place, fromMin, toMin, data, sidereal) {
  var step = 4, cands = [];
  var slow = ["jupiter", "saturn", "uranus", "neptune", "pluto"];
  var evPos = data.ev.map(function (e) { var p = positions(e.date), o = {}; slow.forEach(function (k) { o[k] = p[k].lon; }); return { e: e, p: o }; });
  var natalNoon = positions(localToUtc(y, m, d, 12, 0, place.tz));
  if (toMin < fromMin) toMin += 1440;
  for (var mn = fromMin; mn <= toMin; mn += step) {
    var mm = mn % 1440, utc = localToUtc(y, m, d, Math.floor(mm / 60), mm % 60, place.tz);
    var an = angles(utc, place.lat, place.lon), ayan = sidereal ? lahiri(utc) : 0;
    var asc = norm(an.asc - ayan), sg = signOf(asc);
    var q = 0, qt = 0;
    Object.keys(data.ans).forEach(function (i) { var w = data.ans[i]; qt += Math.abs(w); q += w * (RQ[i].s.indexOf(sg) >= 0 ? 1 : -0.35); });
    var ev = 0;
    evPos.forEach(function (x) {
      var pts = [an.asc, an.mc, norm(an.asc + 180), norm(an.mc + 180)];
      slow.forEach(function (k) { pts.forEach(function (pt) { var dlt = Math.abs(norm(x.p[k] - pt + 180) - 180); if (dlt < 2) ev += (2 - dlt) / 2; }); });
      var age = (x.e.date.getTime() - utc.getTime()) / (365.2422 * 86400000);
      [an.asc, an.mc].forEach(function (pt) {
        var dir = norm(pt + age);
        Object.keys(natalNoon).forEach(function (k) { var dl = Math.abs(norm(natalNoon[k].lon - dir + 180) - 180); if (dl < 1) ev += (1 - dl); });
      });
    });
    var qs = qt ? (q + qt) / (2 * qt) : 0.5, es = evPos.length ? ev / evPos.length : 0;
    cands.push({ min: mm, asc: asc, sign: sg, mc: an.mc, score: qs * 0.55 + Math.min(1, es) * 0.45 });
  }
  // группируем подряд идущие минуты с одним знаком асцендента
  var groups = [];
  cands.forEach(function (c) {
    var g = groups[groups.length - 1];
    if (g && g.sign === c.sign && c.min === (g.to + step) % 1440) { g.to = c.min; g.items.push(c); if (c.score > g.best.score) g.best = c; }
    else groups.push({ sign: c.sign, from: c.min, to: c.min, items: [c], best: c });
  });
  groups.forEach(function (g) { g.score = g.items.reduce(function (s, c) { return s + c.score; }, 0) / g.items.length * 0.4 + g.best.score * 0.6; });
  return groups.sort(function (a, b) { return b.score - a.score; });
}

window.AstroCore = {
  esc: esc, norm: norm, cities: cities, tzOffsetMin: tzOffsetMin, localToUtc: localToUtc, utcToLocalParts: utcToLocalParts, pad: pad, fmtMin: fmtMin,
  BODIES: BODIES, positions: positions, angles: angles, placidus: placidus, houseOf: houseOf, SIGNS: SIGNS, SIGN_GL: SIGN_GL, signOf: signOf,
  degStr: degStr, posStr: posStr, lahiri: lahiri, placeFields: placeFields, readPlace: readPlace, placeFromKey: placeFromKey, parseTime: parseTime,
  timeField: timeField, rectQuestionsHtml: rectQuestionsHtml, readRectAnswers: readRectAnswers, rectify: rectify, RQ: RQ, OPT: OPT
};
})(window);
