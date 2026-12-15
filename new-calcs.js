/* Новые калькуляторы: Лошу, Личные циклы, Звезда Ки (по дате рождения)
   Интерфейс в стиле калькулятора «Дизайн Человека» (hdPage, HD_INPUT, HD_BTN) */
(function (window) {
"use strict";
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function digitsSum(n) { return String(n).replace(/\D/g, "").split("").reduce(function (a, b) { return a + Number(b); }, 0); }
function root(n) { n = Math.abs(Number(n)); while (n > 9) n = digitsSum(n); return n; }
function rootM(n) { n = Math.abs(Number(n)); while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = digitsSum(n); return n; }
function parseDate(s) {
  var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(s || "").trim());
  if (!m) return null;
  var d = +m[1], mo = +m[2], y = +m[3];
  var dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return { d: d, m: mo, y: y, str: m[1] + "." + m[2] + "." + m[3] };
}
function G() { return window; }
function page(inner) { G().hdPage(inner, false); }
function inp() { return G().HD_INPUT; }
function btn() { return G().HD_BTN; }
function btn2() { return G().HD_BTN2; }
function H1(t) { return '<h1 style="margin-top:0;color:#f6d66c;font-family:PT Serif,Georgia,serif;font-weight:500;">' + t + '</h1>'; }
function note(t) { return '<div style="color:#c9bfa8;font-size:13px;margin:-6px 0 14px;line-height:1.45;">' + t + '</div>'; }
function dateField(id, label, val) {
  return '<label>' + label + '</label><input id="' + id + '" type="text" placeholder="ДД.ММ.ГГГГ" maxlength="10" inputmode="numeric" oninput="formatBirthDate(this)" value="' + esc(val || "") + '" style="' + inp() + '">';
}
function nameField(val) { return '<label>Имя</label><input id="ncName" type="text" value="' + esc(val || "") + '" style="' + inp() + '">'; }
function genderField(val) {
  return '<label>Пол</label><select id="ncGender" style="' + inp() + '"><option value="f"' + (val === "m" ? "" : " selected") + ' style="background:#2a1b40;color:#fff;">Женский</option><option value="m"' + (val === "m" ? " selected" : "") + ' style="background:#2a1b40;color:#fff;">Мужской</option></select>';
}
function yearField(id, label, val) {
  return '<label>' + label + '</label><input id="' + id + '" type="text" value="' + esc(val || new Date().getFullYear()) + '" maxlength="4" inputmode="numeric" oninput="this.value=this.value.replace(/\\D/g,\'\').slice(0,4)" style="' + inp() + '">';
}
function errBox() { return '<div id="dateError" style="color:#ff9b9b;min-height:22px;margin-bottom:15px;"></div>'; }
function buttons(fn) {
  return '<button onclick="' + fn + '" style="' + btn() + '">Рассчитать</button><button onclick="location.reload()" style="' + btn2() + '">Назад</button><div id="result" style="margin-top:30px"></div>';
}
function err(t) { var e = document.getElementById("dateError"); if (e) e.textContent = t; }
function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; }
function diagramBox(title, sub, svg, extra) {
  var box = document.createElement("div");
  box.style.cssText = "max-width:700px;margin:0 auto 24px;text-align:center;";
  box.innerHTML = '<div style="color:#f6d66c;font-family:PT Serif,Georgia,serif;font-size:20px;margin-bottom:6px;">' + esc(title) + '</div>' +
    (sub ? '<div style="color:#e9dfc6;font-size:14px;margin-bottom:12px;">' + esc(sub) + '</div>' : "") + svg + (extra || "");
  return box;
}
function show(blocks, label, dateLabel, type, diagram) {
  var result = document.getElementById("result");
  result.innerHTML = "";
  G().renderEditableResult(blocks, result, label, dateLabel, type);
  if (diagram) result.insertBefore(diagram, result.firstChild);
}
function entry(number, text) { return { number: number, text: text }; }

/* =========================== ЛОШУ =========================== */
var LS_GRID = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
var LS_NUM = {
  1: { name: "Вода, Север — общение и карьера", has: "Умение выражать себя словами, налаживать контакты и двигаться по карьерной лестнице", many: "Много слов и эмоций: человек открыт и разговорчив, но важно учиться слушать и не распыляться", none: "Трудно рассказывать о себе и своих чувствах; помогает практика общения, ведение записей, работа над голосом" },
  2: { name: "Земля, Юго-Запад — чувства и отношения", has: "Чуткость, интуиция, умение быть партнёром и сотрудничать", many: "Высокая чувствительность, человек легко ранится; важно беречь границы и не растворяться в других", none: "Сложнее понимать тонкие чувства людей и доверять интуиции; помогает работа в паре и внимание к ощущениям" },
  3: { name: "Дерево, Восток — воображение и семья", has: "Живое воображение, творческое мышление, связь с семьёй и родом", many: "Богатая фантазия, но склонность витать в облаках и много мечтать вместо действий", none: "Трудно планировать и придумывать новое; помогают творчество, планирование, общение с семьёй" },
  4: { name: "Дерево, Юго-Восток — порядок и достаток", has: "Организованность, практичность, умение работать системно и привлекать достаток", many: "Склонность к перфекционизму и излишнему контролю, много работы «на износ»", none: "Сложнее с порядком и дисциплиной; помогают списки, режим, доведение дел до конца" },
  5: { name: "Земля, Центр — баланс и устойчивость", has: "Внутренний стержень, устойчивость, умение держать равновесие в жизни", many: "Сильная воля и упрямство, желание всё держать в своих руках", none: "Труднее найти опору и баланс; помогают стабильный режим, спорт, умение говорить «нет»" },
  6: { name: "Металл, Северо-Запад — ответственность и помощь", has: "Чувство ответственности, лидерство, умение заботиться о доме и близких", many: "Склонность брать на себя слишком много и беспокоиться за всех", none: "Трудно брать ответственность и просить о помощи; помогают наставники и постепенные обязательства" },
  7: { name: "Металл, Запад — дети, радость и творчество", has: "Аналитический ум, любознательность, интерес к тайнам жизни, радость творчества", many: "Человек много переживает и проходит важные уроки через опыт; полезно делиться и не замыкаться", none: "Уроки жизни приходят через практику; помогают обучение, анализ, творчество" },
  8: { name: "Земля, Северо-Восток — знания и опыт", has: "Тяга к знаниям, рассудительность, умение учиться на опыте", many: "Сильная привязанность к своим взглядам, может не хватать гибкости", none: "Стоит больше уделять внимания учёбе и последовательности; помогают курсы и регулярное чтение" },
  9: { name: "Огонь, Юг — признание и энергия", has: "Энергия, честолюбие, стремление к признанию и помощи людям", many: "Много энергии и идеализма; важно не сгорать и не быть слишком требовательным к другим", none: "Сложнее заявить о себе; помогают публичность, маленькие победы, забота о своей энергии" }
};
var LS_PLANES = [
  { cells: [4, 9, 2], name: "План мысли (верхняя строка 4-9-2)", txt: "Интеллект, идеи, умение мыслить и планировать" },
  { cells: [3, 5, 7], name: "План эмоций (средняя строка 3-5-7)", txt: "Чувства, эмоциональная устойчивость, духовное развитие" },
  { cells: [8, 1, 6], name: "План действия (нижняя строка 8-1-6)", txt: "Практичность, работа, материальная сторона жизни" },
  { cells: [4, 3, 8], name: "План мышления (левый столбец 4-3-8)", txt: "Способность придумывать и запоминать" },
  { cells: [9, 5, 1], name: "План воли (средний столбец 9-5-1)", txt: "Решительность, сила воли, умение добиваться" },
  { cells: [2, 7, 6], name: "План активности (правый столбец 2-7-6)", txt: "Энергия действий, умение воплощать" },
  { cells: [4, 5, 6], name: "Золотая линия (диагональ 4-5-6)", txt: "Линия успеха и достатка: удача в делах и уважение окружающих" },
  { cells: [2, 5, 8], name: "Серебряная линия (диагональ 2-5-8)", txt: "Линия богатства и недвижимости: устойчивость, накопление" }
];
function kua(y, m, d, gender) {
  var yy = (m < 2 || (m === 2 && d < 4)) ? y - 1 : y;
  var r = root(digitsSum(yy));
  var k;
  if (gender === "m") { k = yy < 2000 ? 10 - r : 9 - r; if (k <= 0) k += 9; k = root(k); if (k === 5) k = 2; }
  else { k = yy < 2000 ? r + 5 : r + 6; k = root(k); if (k === 5) k = 8; }
  return k;
}
var KUA_DIR = {
  1: "Восточная группа: благоприятные направления — юго-восток, восток, юг, север",
  2: "Западная группа: благоприятные направления — северо-восток, запад, северо-запад, юго-запад",
  3: "Восточная группа: благоприятные направления — юг, север, юго-восток, восток",
  4: "Восточная группа: благоприятные направления — север, юг, восток, юго-восток",
  6: "Западная группа: благоприятные направления — запад, северо-восток, юго-запад, северо-запад",
  7: "Западная группа: благоприятные направления — северо-запад, юго-запад, северо-восток, запад",
  8: "Западная группа: благоприятные направления — юго-запад, северо-запад, запад, северо-восток",
  9: "Восточная группа: благоприятные направления — восток, юго-восток, север, юг"
};
function loshuCalc(p, gender) {
  var digits = (String(p.d).padStart(2, "0") + String(p.m).padStart(2, "0") + String(p.y)).split("").map(Number).filter(function (x) { return x > 0; });
  var driver = root(p.d), conductor = root(digitsSum(String(p.d) + String(p.m) + String(p.y)));
  var k = kua(p.y, p.m, p.d, gender);
  var all = digits.concat([driver, conductor, k]);
  var cnt = {}; for (var i = 1; i <= 9; i++) cnt[i] = 0;
  all.forEach(function (x) { cnt[x]++; });
  return { digits: digits, driver: driver, conductor: conductor, kua: k, cnt: cnt };
}
function loshuSVG(r) {
  var s = '<svg viewBox="0 0 330 330" style="max-width:330px;width:100%;">';
  for (var row = 0; row < 3; row++) for (var col = 0; col < 3; col++) {
    var n = LS_GRID[row][col], x = 15 + col * 100, y = 15 + row * 100, c = r.cnt[n];
    s += '<rect x="' + x + '" y="' + y + '" width="100" height="100" fill="' + (c ? "rgba(215,170,49,.18)" : "rgba(0,0,0,.25)") + '" stroke="#d7aa31" stroke-width="2"/>';
    s += '<text x="' + (x + 8) + '" y="' + (y + 18) + '" fill="#9d8fb8" font-size="13" font-family="Arial">' + n + '</text>';
    s += '<text x="' + (x + 50) + '" y="' + (y + 62) + '" text-anchor="middle" fill="' + (c ? "#f6d66c" : "#6f6290") + '" font-size="' + (c > 3 ? 22 : 28) + '" font-family="PT Serif,Georgia,serif">' + (c ? new Array(c + 1).join(String(n)) : "—") + '</text>';
  }
  return s + '</svg>';
}
function loshuBlocks(r) {
  var b = [];
  b.push({ title: "Основные числа", entries: [
    entry("Число души (драйвер): " + r.driver, "Сумма дня рождения. Показывает, каким человек видит себя, его внутренние желания и характер в повседневной жизни"),
    entry("Число судьбы (кондуктор): " + r.conductor, "Сумма всей даты рождения. Показывает жизненный путь и то, как жизнь ведёт человека через события"),
    entry("Число Куа: " + r.kua, (KUA_DIR[r.kua] || "") + ". Число Куа используется в фэн-шуй для выбора благоприятных направлений при расстановке рабочего места и места для сна")
  ] });
  var cells = [];
  for (var n = 1; n <= 9; n++) {
    var c = r.cnt[n], t = LS_NUM[n];
    cells.push(entry(n + " — " + t.name + (c ? " (" + c + " шт.)" : " (нет)"), c === 0 ? t.none : (c >= 3 ? t.has + ". " + t.many : t.has)));
  }
  b.push({ title: "Числа в сетке Лошу", entries: cells });
  var pl = LS_PLANES.map(function (p) {
    var full = p.cells.every(function (x) { return r.cnt[x] > 0; });
    var empty = p.cells.every(function (x) { return r.cnt[x] === 0; });
    return entry(p.name + (full ? " — заполнена" : empty ? " — пустая" : " — частично"),
      p.txt + ". " + (full ? "Все числа линии есть — эти качества проявлены сильно" : empty ? "Чисел линии нет — эти качества нужно развивать осознанно" : "Линия заполнена частично — качества есть, но проявляются не всегда"));
  });
  b.push({ title: "Линии (планы)", entries: pl });
  var miss = []; for (var m = 1; m <= 9; m++) if (!r.cnt[m]) miss.push(m);
  b.push({ title: "Недостающие числа", entries: [entry(miss.length ? miss.join(", ") : "Все числа есть", miss.length ? "Недостающие числа показывают качества, которые человеку стоит развивать. Это не недостаток, а направление роста: по каждому числу в разделе «Числа в сетке Лошу» есть подсказки" : "Все девять чисел присутствуют — хороший баланс качеств")] });
  return b;
}
function openLoshu(pre) {
  pre = pre || {};
  page(H1("Лошу") + nameField(pre.name) + dateField("birthDate", "Дата рождения", pre.date) + genderField(pre.gender) +
    note("Пол нужен для расчёта числа Куа") + errBox() + buttons("NewCalcs.calcLoshu()"));
}
function calcLoshu() {
  var name = val("ncName"), p = parseDate(val("birthDate")), g = val("ncGender");
  err("");
  if (!name) return err("Введите имя.");
  if (!p) return err("Введите корректную дату рождения в формате ДД.ММ.ГГГГ.");
  var r = loshuCalc(p, g);
  show(loshuBlocks(r), "Лошу - " + name, p.str, "loshu", diagramBox("Сетка Лошу: " + name, p.str, loshuSVG(r)));
  G().saveCalculationHistory({ direction: "loshu", title: "Лошу - " + name + " - " + p.str, personName: name, birthDate: p.str, alphabet: g });
}

/* ======================= ЛИЧНЫЕ ЦИКЛЫ ======================= */
var PY = {
  1: "Год новых начинаний. Время закладывать фундамент на следующие девять лет: начинать проекты, проявлять инициативу, принимать самостоятельные решения",
  2: "Год терпения и партнёрства. Дела развиваются медленнее, важны сотрудничество, дипломатия, внимание к отношениям и деталям",
  3: "Год самовыражения и общения. Хорошо для творчества, учёбы, новых знакомств, выступлений; важно не распыляться",
  4: "Год труда и порядка. Время строить, систематизировать, наводить порядок в делах, финансах и здоровье. Результат даёт усердие",
  5: "Год перемен и свободы. Возможны переезды, путешествия, смена деятельности. Хорошо пробовать новое, но избегать необдуманных решений",
  6: "Год семьи и ответственности. На первом плане дом, близкие, забота, отношения. Хорошее время для обустройства и примирения",
  7: "Год анализа и внутреннего роста. Время учиться, размышлять, восстанавливать силы. Не лучший год для суеты и рискованных шагов",
  8: "Год достижений и материальных результатов. Время карьеры, финансов, крупных решений. Важно действовать честно и уверенно",
  9: "Год завершения. Подводим итоги девятилетнего цикла, отпускаем лишнее, завершаем начатое и готовимся к новому этапу",
  11: "Год вдохновения и интуиции (мастер-число 11). Высокая чувствительность, яркие идеи, духовный рост; важно беречь нервную систему",
  22: "Год больших свершений (мастер-число 22). Возможность воплотить крупные планы, если действовать практично и последовательно"
};
var PM = {
  1: "Месяц начинаний и инициативы", 2: "Месяц терпения, сотрудничества и мягкости", 3: "Месяц общения, творчества и радости",
  4: "Месяц работы, порядка и дисциплины", 5: "Месяц перемен, поездок и новых впечатлений", 6: "Месяц семьи, дома и заботы",
  7: "Месяц размышлений, учёбы и отдыха", 8: "Месяц деловой активности и финансовых вопросов", 9: "Месяц завершения дел и освобождения от лишнего",
  11: "Месяц вдохновения и интуиции", 22: "Месяц крупных практических дел"
};
var PIN = {
  1: "Самостоятельность, лидерство, умение полагаться на себя", 2: "Сотрудничество, партнёрство, развитие чуткости",
  3: "Самовыражение, творчество, общение", 4: "Труд, построение прочной основы, дисциплина",
  5: "Свобода, перемены, разнообразный опыт", 6: "Семья, ответственность, забота о близких",
  7: "Познание, мудрость, внутренний мир", 8: "Материальные достижения, власть, управление",
  9: "Служение людям, широта взглядов, завершение", 11: "Вдохновение, духовное лидерство", 22: "Воплощение больших замыслов"
};
var CHAL = {
  0: "Испытание выбора: все качества доступны, важно самому определить направление", 1: "Научиться отстаивать себя, не впадая в упрямство",
  2: "Преодолеть чрезмерную чувствительность и зависимость от мнения других", 3: "Научиться выражать себя, не распыляясь и не критикуя",
  4: "Научиться порядку и терпению в труде", 5: "Научиться пользоваться свободой разумно", 6: "Найти баланс между заботой о других и о себе",
  7: "Преодолеть замкнутость и недоверие", 8: "Найти здоровое отношение к деньгам и власти"
};
function cyclesCalc(p, Y, M) {
  var mo = rootM(p.m), da = rootM(p.d), ye = rootM(digitsSum(p.y));
  var lp = rootM(mo + da + ye);
  var lp1 = root(lp);
  var py = rootM(root(p.m) + root(p.d) + root(digitsSum(Y)));
  var months = [];
  for (var i = 1; i <= 12; i++) months.push({ m: i, v: rootM(root(py) + i) });
  var md = root(p.m), dd = root(p.d), yd = root(digitsSum(p.y));
  var p1 = rootM(md + dd), p2 = rootM(dd + yd), p3 = rootM(root(p1) + root(p2)), p4 = rootM(md + yd);
  var end1 = 36 - lp1;
  var c1 = Math.abs(md - dd), c2 = Math.abs(dd - yd), c3 = Math.abs(c1 - c2), c4 = Math.abs(md - yd);
  var days = [];
  var pmM = rootM(root(py) + M), dim = new Date(Y, M, 0).getDate();
  for (var d = 1; d <= dim; d++) days.push({ d: d, v: rootM(root(pmM) + root(d)) });
  return { lp: lp, py: py, months: months, pins: [p1, p2, p3, p4], ends: [end1, end1 + 9, end1 + 18], chal: [c1, c2, c3, c4], days: days, pm: pmM, Y: Y, M: M };
}
var MN = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
function cyclesSVG(r) {
  var w = 640, h = 190, s = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;max-width:640px;">';
  r.months.forEach(function (x, i) {
    var bh = root(x.v) * 14, bx = 20 + i * 51, by = 150 - bh;
    s += '<rect x="' + bx + '" y="' + by + '" width="36" height="' + bh + '" rx="4" fill="#d7aa31" opacity="' + (0.45 + root(x.v) / 18) + '"/>';
    s += '<text x="' + (bx + 18) + '" y="' + (by - 6) + '" text-anchor="middle" fill="#f6d66c" font-size="14" font-family="Arial">' + x.v + '</text>';
    s += '<text x="' + (bx + 18) + '" y="170" text-anchor="middle" fill="#e9dfc6" font-size="11" font-family="Arial">' + MN[i].slice(0, 3) + '</text>';
  });
  return s + '</svg>';
}
function cyclesBlocks(r, p) {
  var b = [];
  b.push({ title: "Число жизненного пути", entries: [entry(String(r.lp), "Сумма всех цифр даты рождения. Определяет главный урок жизни и длину циклов: первая вершина длится до " + r.ends[0] + " лет")] });
  b.push({ title: "Личный год " + r.Y, entries: [entry(String(r.py), PY[r.py] || PY[root(r.py)])] });
  b.push({ title: "Личные месяцы " + r.Y, entries: r.months.map(function (x) { return entry(MN[x.m - 1] + ": " + x.v, PM[x.v] || PM[root(x.v)]); }) });
  b.push({ title: "Личные дни: " + MN[r.M - 1] + " " + r.Y, entries: r.days.map(function (x) { return entry(x.d + " — " + x.v, PM[x.v] ? PM[x.v].replace("Месяц", "День") : ""); }) });
  var ages = ["от рождения до " + r.ends[0] + " лет", "с " + r.ends[0] + " до " + r.ends[1] + " лет", "с " + r.ends[1] + " до " + r.ends[2] + " лет", "с " + r.ends[2] + " лет и до конца жизни"];
  b.push({ title: "Вершины (пики) жизни", entries: r.pins.map(function (v, i) { return entry((i + 1) + "-я вершина: " + v + " (" + ages[i] + ")", PIN[v] || PIN[root(v)]); }) });
  b.push({ title: "Испытания", entries: r.chal.map(function (v, i) { return entry((i + 1) + "-е испытание: " + v + " (" + ages[i] + ")", CHAL[v]); }) });
  return b;
}
function monthOptions(sel) {
  return MN.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (i + 1 === sel ? " selected" : "") + ' style="background:#2a1b40;color:#fff;">' + m + '</option>'; }).join("");
}
function openCycles(pre) {
  pre = pre || {};
  var now = new Date();
  page(H1("Личные циклы") + nameField(pre.name) + dateField("birthDate", "Дата рождения", pre.date) +
    yearField("ncYear", "Год расчёта", pre.year) +
    '<label>Месяц для расчёта личных дней</label><select id="ncMonth" style="' + inp() + '">' + monthOptions(pre.month || now.getMonth() + 1) + '</select>' +
    errBox() + buttons("NewCalcs.calcCycles()"));
}
function calcCycles() {
  var name = val("ncName"), p = parseDate(val("birthDate")), Y = +val("ncYear"), M = +val("ncMonth");
  err("");
  if (!name) return err("Введите имя.");
  if (!p) return err("Введите корректную дату рождения в формате ДД.ММ.ГГГГ.");
  if (!(Y >= 1900 && Y <= 2200)) return err("Введите год расчёта.");
  var r = cyclesCalc(p, Y, M);
  show(cyclesBlocks(r, p), "Личные циклы - " + name, p.str, "personal_cycles", diagramBox("Личные месяцы " + Y + ": " + name, "Личный год " + r.py, cyclesSVG(r)));
  G().saveCalculationHistory({ direction: "personal_cycles", title: "Личные циклы - " + name + " - " + p.str, personName: name, birthDate: p.str, birthDate2: Y + "-" + M });
}

/* ========================= ЗВЕЗДА КИ ========================= */
var KI = {
  1: { name: "1 Белая Вода", el: "Вода", txt: "Глубокий, гибкий и независимый человек. Умеет приспосабливаться к обстоятельствам, хорошо чувствует людей, ценит свободу и внутренний мир. Сила — в мягкой настойчивости, как у воды, которая точит камень. Важно не замыкаться в себе и не копить переживания" },
  2: { name: "2 Чёрная Земля", el: "Земля", txt: "Заботливый, надёжный и трудолюбивый человек. Умеет поддерживать, служить делу и людям, создаёт уют. Сила — в терпении и преданности. Важно учиться заботиться о себе и не растворяться в чужих нуждах" },
  3: { name: "3 Яркое Дерево (Гром)", el: "Дерево", txt: "Энергичный, прямой и устремлённый вперёд человек. Быстро загорается идеями, любит начинать новое, полон оптимизма. Сила — в смелости и энтузиазме. Важно доводить начатое до конца и смягчать резкость" },
  4: { name: "4 Зелёное Дерево (Ветер)", el: "Дерево", txt: "Мягкий, общительный и гибкий человек. Умеет договариваться, тонко чувствует атмосферу, легко находит подход к людям. Сила — в дипломатии. Важно не колебаться слишком долго при принятии решений" },
  5: { name: "5 Жёлтая Земля", el: "Земля", txt: "Сильная личность с центральной энергией. Притягивает людей, умеет быть опорой и лидером, проходит через жизненные перемены и выходит сильнее. Сила — во внутреннем стержне. Важно не стремиться всё контролировать" },
  6: { name: "6 Белый Металл (Небо)", el: "Металл", txt: "Ответственный, организованный и принципиальный человек. Стремится к порядку, справедливости и высоким стандартам, естественный руководитель. Сила — в честности и дисциплине. Важно быть мягче к себе и к другим" },
  7: { name: "7 Красный Металл (Озеро)", el: "Металл", txt: "Обаятельный, общительный и жизнерадостный человек. Любит удовольствия, красоту, общение, умеет убеждать. Сила — в лёгкости и шарме. Важно сохранять глубину и не тратить ресурсы только на удовольствия" },
  8: { name: "8 Белая Земля (Гора)", el: "Земля", txt: "Устойчивый, целеустремлённый и вдумчивый человек. Умеет копить силы и ресурсы, переживает внутренние перемены и обновления. Сила — в настойчивости. Важно не застревать в упрямстве и открываться новому" },
  9: { name: "9 Пурпурный Огонь", el: "Огонь", txt: "Яркий, страстный и вдохновлённый человек. Тянется к признанию, красоте, идеям, умеет зажигать других. Сила — в ясности и харизме. Важно поддерживать постоянство и не зависеть от чужой оценки" }
};
var KI_HOUSE = {
  1: "Дом Севера (Вода): год покоя и накопления сил. Время размышлять, восстанавливаться и планировать, а не рваться вперёд",
  2: "Дом Юго-Запада (Земля): год подготовки. Медленное развитие, трудолюбие, забота о близких и о фундаменте будущих дел",
  3: "Дом Востока (Гром): год ростков. Энергия начинаний, новые идеи и проекты, активность",
  4: "Дом Юго-Востока (Ветер): год развития. Расширение связей, переговоры, рост начатых дел",
  5: "Центральный дом: год поворотный и насыщенный. Много событий и перемен, важно сохранять равновесие и не перегружаться",
  6: "Дом Северо-Запада (Небо): год признания и ответственности. Время руководить, получать заслуженное, укреплять позиции",
  7: "Дом Запада (Озеро): год урожая и радости. Удовольствия, общение, финансовые возможности; важно не расточительствовать",
  8: "Дом Северо-Востока (Гора): год перемен и переоценки. Время пересмотреть направление и обновиться",
  9: "Дом Юга (Огонь): год видимости. Человек на виду: признание, ясность, иногда раскрываются тайны. Важно быть честным"
};
var SOLAR_STARTS = [[2, 4], [3, 6], [4, 5], [5, 6], [6, 6], [7, 7], [8, 8], [9, 8], [10, 8], [11, 7], [12, 7], [1, 6]];
function kiYearNum(y) { var r = root(digitsSum(y)); var n = 11 - r; if (n > 9) n -= 9; return n; }
function kiSolarYear(y, m, d) { return (m < 2 || (m === 2 && d < 4)) ? y - 1 : y; }
function kiSolarMonthIndex(m, d) { // 0 = февраль … 11 = январь (солнечные месяцы)
  if (m === 1) return d >= 6 ? 11 : 10;
  if (m === 2 && d < 4) return 11;
  var idx = 0;
  for (var i = 0; i <= 10; i++) { var s = SOLAR_STARTS[i]; if (m > s[0] || (m === s[0] && d >= s[1])) idx = i; }
  return idx;
}
function kiMonthNum(principal, idx) {
  var start = [1, 4, 7].indexOf(principal) >= 0 ? 8 : [2, 5, 8].indexOf(principal) >= 0 ? 2 : 5;
  var n = start - idx; while (n <= 0) n += 9; return n;
}
function kiThird(P, M) { return ((P - M + 5 - 1) % 9 + 9) % 9 + 1; }
function kiHouse(P, center) { return ((P - center + 5 - 1) % 9 + 9) % 9 + 1; }
function kiCalc(p, Y) {
  var sy = kiSolarYear(p.y, p.m, p.d), P = kiYearNum(sy);
  var M = kiMonthNum(P, kiSolarMonthIndex(p.m, p.d)), T = kiThird(P, M);
  var yc = kiYearNum(Y);
  return { P: P, M: M, T: T, yc: yc, house: kiHouse(P, yc), Y: Y };
}
function kiSVG(r) {
  var s = '<svg viewBox="0 0 330 330" style="max-width:330px;width:100%;">';
  for (var row = 0; row < 3; row++) for (var col = 0; col < 3; col++) {
    var std = LS_GRID[row][col], v = ((std + r.yc - 5 - 1) % 9 + 9) % 9 + 1, x = 15 + col * 100, y = 15 + row * 100, me = v === r.P;
    s += '<rect x="' + x + '" y="' + y + '" width="100" height="100" fill="' + (me ? "rgba(215,170,49,.35)" : "rgba(0,0,0,.25)") + '" stroke="#d7aa31" stroke-width="2"/>';
    s += '<text x="' + (x + 50) + '" y="' + (y + 62) + '" text-anchor="middle" fill="' + (me ? "#fff" : "#f6d66c") + '" font-size="30" font-family="PT Serif,Georgia,serif">' + v + '</text>';
  }
  return s + '</svg><div style="color:#c9bfa8;font-size:13px;">Карта года: в центре — число года, выделена клетка, где находится ваше основное число. Юг вверху, как в традиции</div>';
}
function kiBlocks(r) {
  return [
    { title: "Основное число (взрослая звезда)", entries: [entry(KI[r.P].name, "Стихия: " + KI[r.P].el + ". " + KI[r.P].txt)] },
    { title: "Число характера (детская звезда)", entries: [entry(KI[r.M].name, "Показывает эмоциональную природу, то, каким человек был в детстве и каким становится в близком кругу. " + KI[r.M].txt)] },
    { title: "Энергетическое число (число поведения)", entries: [entry(KI[r.T].name, "Показывает, как человек проявляется в обществе и как его воспринимают со стороны. " + KI[r.T].txt)] },
    { title: "Код звезды", entries: [entry(r.P + "." + r.M + "." + r.T, "Три числа записывают вместе: основное, характер, поведение")] },
    { title: "Год " + r.Y, entries: [entry("Число года: " + r.yc, "Энергия года — " + KI[r.yc].name + ". В этом году ваше основное число находится в доме:"), entry(KI_HOUSE[r.house].split(":")[0], KI_HOUSE[r.house].split(": ")[1])] }
  ];
}
function openKiStar(pre) {
  pre = pre || {};
  page(H1("Звезда Ки") + nameField(pre.name) + dateField("birthDate", "Дата рождения", pre.date) + yearField("ncYear", "Год прогноза", pre.year) +
    note("Год в системе Звезды Ки начинается около 4 февраля: родившиеся в январе и до 4 февраля относятся к предыдущему году") + errBox() + buttons("NewCalcs.calcKiStar()"));
}
function calcKiStar() {
  var name = val("ncName"), p = parseDate(val("birthDate")), Y = +val("ncYear");
  err("");
  if (!name) return err("Введите имя.");
  if (!p) return err("Введите корректную дату рождения в формате ДД.ММ.ГГГГ.");
  if (!(Y >= 1900 && Y <= 2200)) return err("Введите год прогноза.");
  var r = kiCalc(p, Y);
  show(kiBlocks(r), "Звезда Ки - " + name, p.str, "ki_star", diagramBox("Звезда Ки: " + name + " — " + r.P + "." + r.M + "." + r.T, p.str, kiSVG(r)));
  G().saveCalculationHistory({ direction: "ki_star", title: "Звезда Ки - " + name + " - " + p.str, personName: name, birthDate: p.str, birthDate2: String(Y) });
}

/* ========================= Общее ========================= */
var OPEN = { loshu: openLoshu, personal_cycles: openCycles, ki_star: openKiStar };
function rerun(r) {
  var t = r.direction;
  if (t === "loshu") { openLoshu({ name: r.person_name, date: r.birth_date, gender: r.alphabet }); calcLoshu(); return true; }
  if (t === "personal_cycles") { var a = String(r.birth_date2 || "").split("-"); openCycles({ name: r.person_name, date: r.birth_date, year: a[0], month: +a[1] }); calcCycles(); return true; }
  if (t === "ki_star") { openKiStar({ name: r.person_name, date: r.birth_date, year: r.birth_date2 }); calcKiStar(); return true; }
  if (window.AstroCalcs && window.AstroCalcs.rerun) return window.AstroCalcs.rerun(r);
  return false;
}
window.NewCalcs = {
  open: function (type) { if (OPEN[type]) { OPEN[type](); return true; } return window.AstroCalcs ? window.AstroCalcs.open(type) : false; },
  rerun: rerun, calcLoshu: calcLoshu, calcCycles: calcCycles, calcKiStar: calcKiStar,
  _test: { loshuCalc: loshuCalc, cyclesCalc: cyclesCalc, kiCalc: kiCalc, kua: kua, parseDate: parseDate }
};
})(window);
