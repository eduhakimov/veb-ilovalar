/*!
 * "Veb ilovalarni dasturlash" kursi — (c) Hakimov Bahtiyorjon Muzaffar o'g'li, 2026.
 * Barcha huquqlar himoyalangan. Materiallar faqat ko'rish va o'rganish uchun.
 * Ruxsatsiz ko'chirish, qayta joylash va tarqatish taqiqlanadi.
 */
(function () {
  "use strict";

  // ===== 1. SOZLAMALAR — havolalarni shu yerda o'zgartiring =====
  var SAYT = window.SAYT = {
    asl: "https://eduhakimov.github.io/veb-ilovalar/",
    muallif: "Hakimov Bahtiyorjon Muzaffar o'g'li",
    qisqa: "Hakimov B.M.",
    telegram: "https://t.me/IT_yangi_qadam",
    discord: "https://discord.gg/vdVWnAvY7k", // COMMUNICATION serveri, muddatsiz
    youtube: "https://www.youtube.com/@Bahtiyor_Studio",
    playlist: "https://www.youtube.com/playlist?list=PLKk-oBfVKJgo",
    ilmiy: "https://eduhakimov.github.io/",
    // Dars raqami -> YouTube video ID. Yangi video chiqqanda shu yerga bitta qator qo'shiladi.
    videolar: {},
    // ===== Kurs tuzilishi (boshqa kursga ko'chirilganda faqat shu qism o'zgaradi) =====
    forum: "veb-ilovalar-vazifalari",
    rolNomi: "Veb ilovalarni dasturlash",
    // Tarjimalar tayyor bo'lgach shu ro'yxatga "en", "ru", "zh" qo'shiladi
    tillar: ["uz"],
    // Word/Excel menyu nomlari tarjimasi bu kursda kerak emas
    dasturTil: false,
    // 1_Maruza_darslari/05_... -> 5-ma'ruza; 2_.../05_... -> 5-amaliy mashg‘ulot
    dars: function (yol) {
      var m = yol.match(/\/([123])_[^\/]+\/(\d{2})_[^\/]*$/);
      if (!m) { return null; }
      var n = parseInt(m[2], 10), mz = m[1] === "1";
      if (m[1] === "3" && this.tur3) { return { raqam: n, kalit: "l" + n, post: n + this.tur3.post, fayl: n + this.tur3.fayl }; }
      return { raqam: n, kalit: (mz ? "m" : "a") + n, post: n + (mz ? "-ma’ruza" : "-amaliy mashg‘ulot"), fayl: n + (mz ? "-maruza" : "-amaliy") };
    },
    ichkiRe: /\/[123]_[^\/]+\/\d{2}_/,
    chuqurRe: /\/[123]_[^\/]+\/[^\/]*$/,
    // alohida laboratoriya ro'yxati bor kurslarda qurish.py to'ldiradi: { post: "-laboratoriya ishi", fayl: "-lab" }
    tur3: null,
    blok: { sel: ".widget", teg: ".w-badge", sarl: ".w-title", joy: ".w-head" },
    testSel: 'section.sec[data-toc*="zini tekshirish"], section.sec[data-toc="Yakuniy test"], section.sec[data-toc="Mustahkamlash"]'
  };

  // ===== Tillar: uz / en / ru / zh (sahifa manzilidagi /en/, /ru/, /zh/ papkasidan aniqlanadi) =====
  var TIL = (function () { var m = decodeURIComponent(location.pathname).match(/\/(en|ru|zh)\//); return m ? m[1] : "uz"; })();
  var LUG = {"chop": {"uz": "Bu material mualliflik huquqi bilan himoyalangan. Chop etish taqiqlangan.", "en": "This material is protected by copyright. Printing is not allowed.", "ru": "Материал защищён авторским правом. Печать запрещена.", "zh": "本资料受版权保护，禁止打印。"}, "asl": {"uz": "Asl manba", "en": "Original source", "ru": "Оригинал", "zh": "原始来源"}, "video_dars": {"uz": "Video dars", "en": "Video lesson", "ru": "Видеоурок", "zh": "视频课"}, "videosi": {"uz": "-dars videosi", "en": " — lesson video", "ru": "-й урок — видео", "zh": "课视频"}, "yt_och": {"uz": "YouTube'da ochish", "en": "Open on YouTube", "ru": "Открыть на YouTube", "zh": "在YouTube打开"}, "yopish": {"uz": "Yopish", "en": "Close", "ru": "Закрыть", "zh": "关闭"}, "rol": {"uz": "To‘garak", "en": "To‘garak", "ru": "To‘garak", "zh": "To‘garak"}, "rol_sar": {"uz": "To‘garakda onlayn qatnashmoqchimisiz?", "en": "Want to join the club classes online?", "ru": "Хотите заниматься в кружке онлайн?", "zh": "想在线参加兴趣小组吗？"}, "rol_ol": {"uz": "Discord serverda <b>“%R”</b> rolini oling:", "en": "Get the <b>“%R”</b> role on the Discord server:", "ru": "Получите роль <b>«%R»</b> на Discord-сервере:", "zh": "在Discord服务器上领取<b>“%R”</b>身份组："}, "rol_1": {"uz": "Serverga kiring:", "en": "Join the server:", "ru": "Зайдите на сервер:", "zh": "加入服务器："}, "taklif": {"uz": "taklif havolasi", "en": "invite link", "ru": "ссылка-приглашение", "zh": "邀请链接"}, "rol_2": {"uz": "Chap yuqoridagi server nomini bosing → <b>Channels &amp; Roles</b> (Kanallar va rollar).", "en": "Click the server name in the top-left → <b>Channels &amp; Roles</b>.", "ru": "Нажмите на название сервера слева вверху → <b>Channels &amp; Roles</b> (Каналы и роли).", "zh": "点击左上角的服务器名称 → <b>Channels &amp; Roles</b>（频道与身份组）。"}, "rol_3": {"uz": "Savollarda <b>“%R”</b>ni belgilang — darsxona va vazifa kanallari ochiladi.", "en": "Pick <b>“%R”</b> in the questions — the classroom and homework channels will open.", "ru": "В вопросах отметьте <b>«%R»</b> — откроются каналы класса и заданий.", "zh": "在问题中选择<b>“%R”</b>——课堂和作业频道就会开放。"}, "vz_topsh": {"uz": "Vazifani topshirish", "en": "Submit your task", "ru": "Сдать задание", "zh": "提交作业"}, "saqlandi": {"uz": "✅ Rasm saqlandi:", "en": "✅ Image saved:", "ru": "✅ Снимок сохранён:", "zh": "✅ 图片已保存："}, "yuklab_papka": {"uz": "U kompyuteringizdagi <b>Yuklab olingan fayllar</b> (Downloads) papkasida.", "en": "You'll find it in your <b>Downloads</b> folder.", "ru": "Он в папке <b>Загрузки</b> (Downloads).", "zh": "它在你的<b>下载</b>（Downloads）文件夹里。"}, "qanday": {"uz": "Vazifani qanday topshiraman?", "en": "How do I submit my task?", "ru": "Как сдать задание?", "zh": "如何提交作业？"}, "q1": {"uz": "Har bir tajribani bajaring, keyin tajriba yonidagi <b>📸 Natijani rasmga olish</b> tugmasini bosing.", "en": "Complete each experiment, then press <b>📸 Save result as image</b> next to it.", "ru": "Выполните каждый опыт и нажмите рядом кнопку <b>📸 Сохранить результат</b>.", "zh": "完成每个实验后，点击旁边的<b>📸 保存结果截图</b>按钮。"}, "q2": {"uz": "Rasm darrov qurilmangizga yuklab olinadi.", "en": "The image downloads to your device right away.", "ru": "Снимок сразу скачается на ваше устройство.", "zh": "图片会立即下载到你的设备。"}, "q3": {"uz": "Discord serverdagi <code>%F</code> forumiga kiring va <b>“%N”</b> postini oching.", "en": "On the Discord server open the <code>%F</code> forum and the <b>“%N”</b> post.", "ru": "На Discord-сервере откройте форум <code>%F</code> и пост <b>«%N»</b>.", "zh": "在Discord服务器打开<code>%F</code>论坛中的<b>“%N”</b>帖子。"}, "q4": {"uz": "Rasm(lar)ni shu postga yuboring. Har bir dars rasmi faqat o‘z postiga yuboriladi.", "en": "Post your image(s) there. Each lesson's images go only to that lesson's post.", "ru": "Отправьте снимок(и) в этот пост. Снимки каждого урока — только в его пост.", "zh": "把图片发到这个帖子里。每节课的图片只发到对应的帖子。"}, "post": {"uz": "-dars vazifalari", "en": "-dars vazifalari", "ru": "-dars vazifalari", "zh": "-dars vazifalari"}, "dc_och": {"uz": "Discord'ni ochish", "en": "Open Discord", "ru": "Открыть Discord", "zh": "打开Discord"}, "ism_sar": {"uz": "Ismingizni yozing", "en": "Enter your name", "ru": "Введите своё имя", "zh": "请输入你的名字"}, "ism_izoh": {"uz": "Rasm ustiga ismingiz, dars va sana yoziladi — ustoz kim bajarganini biladi. Bir marta so‘raladi.", "en": "Your name, the lesson and the date are printed on the image so the teacher knows who did it. Asked only once.", "ru": "На снимке будут ваше имя, урок и дата — учитель увидит, кто выполнил. Спрашиваем один раз.", "zh": "图片上会写上你的名字、课程和日期，老师就知道是谁完成的。只问一次。"}, "ism_ph": {"uz": "Ism Familiya", "en": "First and last name", "ru": "Имя Фамилия", "zh": "姓名"}, "bekor": {"uz": "Bekor qilish", "en": "Cancel", "ru": "Отмена", "zh": "取消"}, "davom": {"uz": "Davom etish", "en": "Continue", "ru": "Продолжить", "zh": "继续"}, "tayyor": {"uz": "⏳ Tayyorlanmoqda…", "en": "⏳ Preparing…", "ru": "⏳ Готовим…", "zh": "⏳ 正在生成…"}, "xato": {"uz": "Rasmga olib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.\nYoki klaviaturada Win + Shift + S bosib, ekrandan rasm oling.", "en": "Couldn't create the image. Check your internet and try again.\nOr press Win + Shift + S to take a screenshot.", "ru": "Не удалось сделать снимок. Проверьте интернет и попробуйте ещё раз.\nИли нажмите Win + Shift + S, чтобы сделать скриншот.", "zh": "无法生成图片。请检查网络后重试。\n或按 Win + Shift + S 截图。"}, "tajriba": {"uz": "Tajriba", "en": "Experiment", "ru": "Опыт", "zh": "实验"}, "test_nat": {"uz": "Test natijasi", "en": "Test result", "ru": "Результат теста", "zh": "测试结果"}, "rasm_title": {"uz": "Natijani rasm qilib yuklab olish (Discord'ga yuborish uchun)", "en": "Download the result as an image (to send on Discord)", "ru": "Скачать результат картинкой (для отправки в Discord)", "zh": "将结果下载为图片（用于发送到Discord）"}, "rasm_btn": {"uz": "📸 Natijani rasmga olish", "en": "📸 Save result as image", "ru": "📸 Сохранить результат", "zh": "📸 保存结果截图"}, "ogoh": {"uz": "<b>Bu nusxa ruxsatsiz ko'chirilgan.</b><br>“Veb ilovalarni dasturlash” kursi mualliflik huquqi bilan himoyalangan.<br>Muallif:", "en": "<b>This copy was made without permission.</b><br>This course is protected by copyright.<br>Author:", "ru": "<b>Эта копия сделана без разрешения.</b><br>Этот курс защищён авторским правом.<br>Автор:", "zh": "<b>此副本未经授权。</b><br>本课程受版权保护。<br>作者："}, "panel": {"uz": "Kurs havolalari", "en": "Course links", "ru": "Ссылки курса", "zh": "课程链接"}, "vz_btn": {"uz": "📤 Vazifa topshirish", "en": "📤 Submit task", "ru": "📤 Сдать задание", "zh": "📤 提交作业"}, "kurs": {"uz": ":ik-qadam: Kurs", "en": ":ik-qadam: Course", "ru": ":ik-qadam: Курс", "zh": ":ik-qadam: 课程"}, "muallif": {"uz": "Muallif", "en": "Author", "ru": "Автор", "zh": "作者"}, "yigish": {"uz": "Panelni yig‘ish", "en": "Collapse panel", "ru": "Свернуть панель", "zh": "收起面板"}, "til": {"uz": "Til", "en": "Language", "ru": "Язык", "zh": "语言"}, "dars": {"uz": "-dars", "en": " lesson", "ru": "-й урок", "zh": "课"}, "dt": {"uz": "Dastur", "en": "Apps", "ru": "Программы", "zh": "软件"}, "dt_izoh": {"uz": "Darsdagi dastur nomlari (menyu, tugmalar) qaysi tilda ko‘rsatilsin: kompyuteringizdagi Word/Excel/Windows tiliga moslang", "en": "Language of app names in lessons (menus, buttons): match the language of Word/Excel/Windows on your computer", "ru": "Язык названий в программах (меню, кнопки): выберите язык Word/Excel/Windows на вашем компьютере", "zh": "课程中软件界面名称（菜单、按钮）的语言：请与你电脑上 Word/Excel/Windows 的语言一致"}};
  function t(k) { var x = LUG[k]; return x ? (x[TIL] || x.uz) : k; }

  // ===== 2. Ruxsat etilgan manzillar (boshqa joyga ko'chirilsa ogohlantirish chiqadi) =====
  var host = location.hostname;
  var ruxsat = host === "eduhakimov.github.io" || host === "localhost" || host === "127.0.0.1";

  // Saytni boshqa sayt ichiga (iframe) joylashni taqiqlash
  try { if (window.top !== window.self) { window.top.location = window.self.location.href; } } catch (e) { }

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    for (var k in attrs) { n.setAttribute(k, attrs[k]); }
    if (html != null) { n.innerHTML = html; }
    return n;
  }

  // ===== 3. Himoya uslublari =====
  var css =
    "html,body{-webkit-user-select:none;-moz-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    "input,textarea,select,[contenteditable],[contenteditable] *{-webkit-user-select:text;user-select:text}" +
    "img,svg,video,canvas{-webkit-user-drag:none}" +
    "@media print{body>*{display:none!important}body:after{content:'" + t("chop") + " " + t("asl") + ": " + SAYT.asl.replace(/^https?:\/\//, "").replace(/\/$/, "") + "';display:block;padding:40px;font:18px sans-serif}}" +
    ".ks-suv{position:fixed;inset:0;pointer-events:none;z-index:2147483000;opacity:.045;" +
    "background-image:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='420' height='220'><text x='10' y='120' transform='rotate(-22 210 110)' font-family='Arial' font-size='17' fill='%23888'>%C2%A9 Hakimov B.M. %C2%B7 " + SAYT.asl.replace(/^https?:\/\//, "").replace(/\/$/, "") + "</text></svg>\")}" +
    ".ks-panel{position:fixed;right:14px;bottom:14px;z-index:2147483001;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:calc(100vw - 28px);font:600 13px/1 system-ui,-apple-system,Segoe UI,sans-serif}" +
    ".ks-panel a,.ks-panel button{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;border:1px solid rgba(127,127,127,.35);background:rgba(20,21,23,.86);color:#fff;text-decoration:none;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 2px 10px rgba(0,0,0,.18)}" +
    ".ks-panel a:hover,.ks-panel button:hover{background:#1f5fa8}" +
    ".ks-panel .ks-yt{background:#c4302b;border-color:#c4302b}" +
    ".ks-panel .ks-til{display:inline-flex;flex-wrap:wrap;max-width:100%;gap:2px;padding:2px;border-radius:999px;background:rgba(20,21,23,.86);border:1px solid rgba(127,127,127,.35)}" +
    ".ks-panel .ks-til a{padding:6px 9px;border:0;box-shadow:none;background:transparent}" +
    ".ks-panel .ks-til a[aria-current]{background:#1f5fa8}" +
    ".ks-panel .ks-dt-l{padding:0 6px 0 8px;color:#cfd2d6;font-weight:600;display:inline-flex;align-items:center}" +
    ".ks-panel.ks-yopiq a:not(.ks-tog),.ks-panel.ks-yopiq .ks-til{display:none}" +
    "/*moslash-v1*/img,video,canvas,iframe{max-width:100%}img,video{height:auto}pre{max-width:100%;overflow-x:auto}table{max-width:100%}button{max-width:100%}code,kbd,.menu{overflow-wrap:anywhere}.menu{white-space:normal}figure,.widget,.card{min-width:0;max-width:100%}.widget,figure{overflow-x:auto}@media (max-width:820px){main [style*='width:'],article [style*='width:'],.sec [style*='width:']{max-width:100%}}" +
    "@media (max-width:480px){.ks-panel{right:8px;bottom:8px;max-width:calc(100vw - 16px);gap:4px;font-size:12px}.ks-panel{left:8px}.ks-panel a,.ks-panel button{padding:7px 9px;white-space:normal;max-width:100%;line-height:1.2}.ks-panel .ks-til a{padding:5px 7px}.ks-panel .ks-dt-l{display:none}}" +
    ".ks-oyna{position:fixed;inset:0;z-index:2147483002;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".ks-oyna>div{width:min(960px,100%);background:#141517;border-radius:12px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.5)}" +
    ".ks-oyna iframe{display:block;width:100%;aspect-ratio:16/9;border:0}" +
    ".ks-oyna p{margin:0;padding:10px 14px;color:#cfd2d6;font:13px system-ui,sans-serif;display:flex;justify-content:space-between;gap:10px}" +
    ".ks-oyna p a{color:#7fb2f0}" +
    ".ks-ogoh{position:fixed;inset:0;z-index:2147483646;background:#141517;color:#e8e8e6;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font:16px/1.6 system-ui,sans-serif}" +
    ".ks-ogoh a{color:#7fb2f0}";

  function qoshUslub() {
    var s = el("style", { "data-ks": "1" });
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }
  qoshUslub();

  // ===== 4. Nusxalash, o'ng tugma, saqlash va ko'zdan kechirish qisqa tugmalarini cheklash =====
  function maydonmi(t) {
    // input maydonlari va darsdagi klaviatura mashqlari ([data-keys]) cheklanmaydi
    return t && t.closest && t.closest("input,textarea,select,[contenteditable],[data-keys]");
  }
  document.addEventListener("contextmenu", function (e) { if (!maydonmi(e.target)) { e.preventDefault(); } });
  ["copy", "cut"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!maydonmi(e.target)) { e.preventDefault(); } });
  });
  document.addEventListener("dragstart", function (e) {
    var tg = e.target;
    if (tg && (tg.tagName === "IMG" || tg.tagName === "A" || tg.tagName === "svg")) { e.preventDefault(); }
  });
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    var ctrl = e.ctrlKey || e.metaKey;
    var taqiq =
      k === "f12" ||
      (ctrl && (k === "s" || k === "u" || k === "p")) ||
      (ctrl && e.shiftKey && (k === "i" || k === "j" || k === "c")) ||
      (ctrl && (k === "c" || k === "x" || k === "a") && !maydonmi(e.target));
    if (taqiq) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // ===== 5. Dars raqamini aniqlash =====
  var yol = decodeURIComponent(location.pathname);
  var DARS = SAYT.dars(yol);
  var darsRaqam = DARS ? DARS.raqam : null;
  var ildiz = SAYT.chuqurRe.test(yol) ? "../" : "";
  var ichki = SAYT.ichkiRe.test(yol);

  // Shu sahifaning boshqa tildagi manzili: /savodxonlik/<til>/<modul>/<dars>.html
  function tilManzil(L) {
    var chuqur = ildiz === "../" ? 1 : 0;
    var q = location.pathname.split("/");
    var fayl = q.slice(q.length - 1 - chuqur);
    var bosh = q.slice(0, q.length - 1 - chuqur);
    if (TIL !== "uz") { bosh.pop(); }
    if (L !== "uz") { bosh.push(L); }
    return bosh.concat(fayl).join("/") + location.hash;
  }

  function videoOyna(id) {
    var o = el("div", { "class": "ks-oyna", role: "dialog", "aria-label": t("video_dars") });
    o.innerHTML =
      "<div><iframe src='https://www.youtube-nocookie.com/embed/" + id + "?rel=0&modestbranding=1&autoplay=1&hl=" + TIL + "&cc_lang_pref=" + TIL + "&cc_load_policy=1' allow='autoplay; encrypted-media; picture-in-picture; fullscreen' allowfullscreen title='Video dars'></iframe>" +
      "<p><span>" + darsRaqam + t("videosi") + " · " + SAYT.qisqa + "</span><span><a href='https://youtu.be/" + id + "' target='_blank' rel='noopener'>" + t("yt_och") + "</a> · <a href='#' data-yop='1'>" + t("yopish") + " ✕</a></span></p></div>";
    o.addEventListener("click", function (e) {
      if (e.target === o || (e.target.getAttribute && e.target.getAttribute("data-yop"))) { e.preventDefault(); o.remove(); }
    });
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { o.remove(); document.removeEventListener("keydown", esc); } });
    document.body.appendChild(o);
  }

  // ===== 6. Vazifa topshirish: tajriba natijasini rasmga olish va Discord'ga yuborish =====
  var VZ = {
    forum: SAYT.forum,
    rol: SAYT.rolNomi,
    // html2canvas-pro: zamonaviy CSS ranglarini (color(), oklch) ham tushunadi
    h2c: "https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.8/dist/html2canvas-pro.min.js"
  };
  var vzCss =
    ".ks-rasm{margin-left:auto;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid rgba(127,127,127,.4);background:#1f5fa8;color:#fff;font:600 12.5px/1 system-ui,-apple-system,Segoe UI,sans-serif;cursor:pointer;white-space:nowrap}" +
    ".ks-rasm:hover{background:#2a74c9}.ks-rasm[disabled]{opacity:.6;cursor:wait}" +
    ".ks-rasm-joy{display:flex;justify-content:flex-end;margin:10px 0 0}" +
    ".ks-muhr{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 16px;padding:10px 14px;margin:0 0 12px;border-radius:10px;background:#1f5fa8;color:#fff;font:600 13px/1.4 system-ui,-apple-system,Segoe UI,sans-serif}" +
    ".ks-muhr b{font-weight:800}" +
    ".ks-qadam{position:fixed;inset:0;z-index:2147483003;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".ks-qadam>div{width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#141517;color:#e8e8e6;border-radius:14px;padding:20px 22px;box-shadow:0 10px 40px rgba(0,0,0,.5);font:15px/1.55 system-ui,-apple-system,Segoe UI,sans-serif}" +
    ".ks-qadam h3{margin:0 0 10px;font-size:18px;color:#fff}.ks-qadam ol{margin:0 0 12px;padding-left:22px}.ks-qadam li{margin:4px 0}" +
    ".ks-qadam .ks-ok{background:#1d3b24;border:1px solid #2f6b3c;border-radius:10px;padding:10px 12px;margin:0 0 12px}" +
    ".ks-qadam .ks-rol{background:#232428;border-radius:10px;padding:10px 12px;margin:0 0 12px;font-size:14px}" +
    ".ks-qadam input{width:100%;box-sizing:border-box;margin:6px 0 12px;padding:10px 12px;border-radius:8px;border:1px solid #444;background:#0f1012;color:#fff;font-size:15px}" +
    ".ks-qadam .ks-tg{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}" +
    ".ks-qadam .ks-tg a,.ks-qadam .ks-tg button{padding:9px 14px;border-radius:999px;border:0;font:600 14px system-ui,sans-serif;cursor:pointer;text-decoration:none;color:#fff;background:#3a3c42}" +
    ".ks-qadam .ks-tg .ks-asosiy{background:#5865f2}.ks-qadam .ks-tg .ks-kok{background:#1f5fa8}" +
    ".ks-qadam code{background:#2b2d31;padding:1px 6px;border-radius:5px}";

  function darsNomi() {
    // sarlavha: "20-mashg‘ulot · Raqamli xavfsizlik" / "Lesson 20 · Digital Security"
    return (document.title || "").replace(/\s*[|].*$/, "").trim();
  }
  function ismOl() { try { return localStorage.getItem("ks-ism") || ""; } catch (x) { return ""; } }
  function ismSaqla(v) { try { localStorage.setItem("ks-ism", v); } catch (x) { } }
  function fayl(s) { return s.replace(/[\\\/:*?"<>|]+/g, "").replace(/\s+/g, "_").slice(0, 60); }

  function rolMatni() {
    return "<div class='ks-rol'><b>" + t("rol_sar") + "</b> " + t("rol_ol").replace("%R", VZ.rol) + "" +
      "<ol><li>" + t("rol_1") + " <a href='" + SAYT.discord + "' target='_blank' rel='noopener' style='color:#7fb2f0'>" + t("taklif") + "</a>.</li>" +
      "<li>" + t("rol_2") + "</li>" +
      "<li>" + t("rol_3").replace("%R", VZ.rol) + "</li></ol></div>";
  }

  function yoriqnoma(ok) {
    var o = el("div", { "class": "ks-qadam", role: "dialog", "aria-label": t("vz_topsh") });
    var n = DARS ? DARS.post : "vazifalar";
    o.innerHTML = "<div>" +
      (ok ? "<div class='ks-ok'>" + t("saqlandi") + " <b>" + ok + "</b><br>" + t("yuklab_papka") + "</div>" : "") +
      "<h3>" + t("qanday") + "</h3><ol>" +
      "<li>" + t("q1") + "</li>" +
      "<li>" + t("q2") + "</li>" +
      "<li>" + t("q3").replace("%F", VZ.forum).replace("%N", n) + "</li>" +
      "<li>" + t("q4") + "</li></ol>" +
      rolMatni() +
      "<div class='ks-tg'><button data-yop='1'>" + t("yopish") + "</button><a class='ks-asosiy' href='" + SAYT.discord + "' target='_blank' rel='noopener'>" + t("dc_och") + "</a></div></div>";
    o.addEventListener("click", function (e) {
      if (e.target === o || (e.target.getAttribute && e.target.getAttribute("data-yop"))) { o.remove(); }
    });
    document.body.appendChild(o);
  }

  function ismSora(keyin) {
    var o = el("div", { "class": "ks-qadam", role: "dialog", "aria-label": t("ism_sar") });
    o.innerHTML = "<div><h3>" + t("ism_sar") + "</h3>" +
      "<div style='font-size:14px;color:#b9bcc2'>" + t("ism_izoh") + "</div>" +
      "<input type='text' maxlength='60' placeholder='" + t("ism_ph") + "' value='" + ismOl().replace(/'/g, "&#39;") + "'>" +
      "<div class='ks-tg'><button data-yop='1'>" + t("bekor") + "</button><button class='ks-kok' data-ok='1'>" + t("davom") + "</button></div></div>";
    var inp = o.querySelector("input");
    function ok() { var v = inp.value.trim(); if (v.length < 3) { inp.focus(); return; } ismSaqla(v); o.remove(); keyin(v); }
    o.addEventListener("click", function (e) {
      if (e.target === o || e.target.getAttribute("data-yop")) { o.remove(); }
      if (e.target.getAttribute("data-ok")) { ok(); }
    });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { ok(); } });
    document.body.appendChild(o);
    setTimeout(function () { inp.focus(); }, 30);
  }

  var h2cYuk = null;
  function h2cOl() {
    if (window.html2canvas) { return Promise.resolve(window.html2canvas); }
    if (!h2cYuk) {
      h2cYuk = new Promise(function (ok, xato) {
        var s = el("script", { src: VZ.h2c, crossorigin: "anonymous", referrerpolicy: "no-referrer" });
        s.onload = function () { ok(window.html2canvas); };
        s.onerror = function () { h2cYuk = null; xato(new Error("yuklanmadi")); };
        document.head.appendChild(s);
      });
    }
    return h2cYuk;
  }

  function sana() {
    var d = new Date(), z = function (x) { return (x < 10 ? "0" : "") + x; };
    return { kun: d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()), vaqt: z(d.getHours()) + ":" + z(d.getMinutes()) };
  }

  function rasmgaOl(blok, nomi, tugma) {
    var ism = ismOl();
    if (!ism) { ismSora(function () { rasmgaOl(blok, nomi, tugma); }); return; }
    var s = sana();
    var muhr = el("div", { "class": "ks-muhr" },
      "<span>👤 <b>" + ism.replace(/</g, "&lt;") + "</b></span><span>📘 " + darsNomi().replace(/</g, "&lt;") + " · " + nomi.replace(/</g, "&lt;") + "</span><span>🕒 " + s.kun + " " + s.vaqt + "</span>");
    var eski = tugma.textContent;
    tugma.disabled = true; tugma.textContent = t("tayyor");
    blok.insertBefore(muhr, blok.firstChild);
    var fon = getComputedStyle(document.body).backgroundColor;
    if (!fon || fon === "rgba(0, 0, 0, 0)" || fon === "transparent") { fon = "#141517"; }
    var sozlama = {
      backgroundColor: fon, scale: Math.min(2, window.devicePixelRatio || 1), useCORS: true, logging: false,
      ignoreElements: function (n) { return n.classList && (n.classList.contains("ks-rasm") || n.classList.contains("ks-rasm-joy")); }
    };
    h2cOl().then(function (h2c) {
      // birinchi urinish ba'zan shrift yuklanishi tufayli o'xshamaydi — bir marta qayta urinamiz
      return h2c(blok, sozlama).catch(function () {
        return new Promise(function (r) { setTimeout(r, 600); }).then(function () { return h2c(blok, sozlama); });
      });
    }).then(function (cv) {
      var qisqa = nomi.split(" — ")[0];
      var nom = fayl((DARS ? DARS.fayl + "_" : "") + qisqa + "_" + ism) + "_" + s.kun + ".png";
      cv.toBlob(function (b) {
        var u = URL.createObjectURL(b);
        var a = el("a", { href: u, download: nom });
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
        yoriqnoma(nom);
      }, "image/png");
    }).catch(function () {
      alert(t("xato"));
    }).then(function () {
      muhr.remove(); tugma.disabled = false; tugma.textContent = eski;
    });
  }

  function vazifaTugmalari() {
    if (!darsRaqam) { return; }
    var st = el("style", { "data-ks": "2" }); st.textContent = vzCss; document.head.appendChild(st);
    var bloklar = [];
    [].forEach.call(document.querySelectorAll(SAYT.blok.sel), function (lab) {
      var teg = lab.querySelector(SAYT.blok.teg), sar = lab.querySelector(SAYT.blok.sarl);
      var nomi = ((teg ? teg.textContent.trim() : t("tajriba")) + (sar ? " — " + sar.textContent.trim() : ""));
      bloklar.push({ blok: lab, nomi: nomi, joy: lab.querySelector(SAYT.blok.joy) });
    });
    [].forEach.call(document.querySelectorAll(SAYT.testSel), function (test) {
      var tn = test.getAttribute("data-toc");
      bloklar.push({ blok: test, nomi: tn || t("test_nat"), joy: null });
    });
    bloklar.forEach(function (b) {
      var tb = el("button", { type: "button", "class": "ks-rasm", title: t("rasm_title") }, t("rasm_btn"));
      tb.addEventListener("click", function () { rasmgaOl(b.blok, b.nomi, tb); });
      if (b.joy) { b.joy.style.display = "flex"; b.joy.style.alignItems = "center"; b.joy.style.gap = "10px"; b.joy.appendChild(tb); }
      else { var j = el("div", { "class": "ks-rasm-joy" }); j.appendChild(tb); b.blok.appendChild(j); }
    });
  }

  function qur() {
    if (!ruxsat) {
      var w = el("div", { "class": "ks-ogoh" },
        "<div>" + t("ogoh") + " " + SAYT.muallif + "<br><br>" + t("asl") + ": <a href='" + SAYT.asl + "'>" + SAYT.asl + "</a></div>");
      document.body.appendChild(w);
      return;
    }
    document.body.appendChild(el("div", { "class": "ks-suv", "aria-hidden": "true" }));


    var p = el("nav", { "class": "ks-panel", "aria-label": t("panel") });
    var vid = DARS && SAYT.videolar[DARS.kalit];
    var h = "";
    var TB = { uz: "UZ", en: "EN", ru: "RU", zh: "中文" };
    if ((SAYT.tillar || []).length > 1) {
      h += "<span class='ks-til' role='group' aria-label='" + t("til") + "'>";
      SAYT.tillar.forEach(function (L) { h += "<a href='" + tilManzil(L) + "' hreflang='" + L + "'" + (L === TIL ? " aria-current='true'" : "") + ">" + TB[L] + "</a>"; });
      h += "</span>";
    }
    if (darsRaqam && SAYT.dasturTil !== false) {
      var DT = dasturTili();
      h += "<span class='ks-til ks-dt' role='group' title='" + t("dt_izoh") + "' aria-label='" + t("dt_izoh") + "'><span class='ks-dt-l'>🖥 " + t("dt") + "</span>" +
        "<a href='#' data-dt='en'" + (DT === "en" ? " aria-current='true'" : "") + ">EN</a><a href='#' data-dt='ru'" + (DT === "ru" ? " aria-current='true'" : "") + ">RU</a></span>";
    }
    if (vid) { h += "<a href='#' class='ks-yt' data-video='" + vid + "'>▶ " + t("video_dars") + "</a>"; }
    if (darsRaqam || !ichki) { h += "<a href='#' class='ks-vz' style='background:#5865f2;border-color:#5865f2'>" + t("vz_btn") + "</a>"; }
    // PDF: ../pdf/<m|a|l><NN>.pdf (_pdf/pdf_qurish.py yaratadi)
    var pdfIldiz = ildiz + (TIL !== "uz" ? "../" : "");  // PDF faqat o‘zbekcha: til sahifalarida asosiy pdf/ papkaga
    var pdfId = DARS ? (DARS.kalit.charAt(0) + ("0" + DARS.raqam).slice(-2)) : "";
    var PDF_IK = "<svg viewBox='0 0 24 24' width='15' height='15' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6'/></svg>";
    var YUK_IK = "<svg viewBox='0 0 24 24' width='15' height='15' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M12 4v11M7 10l5 5 5-5M5 20h14'/></svg>";
    if (pdfId) {
      h += "<a class='ks-pdf' href='" + pdfIldiz + "pdf/" + pdfId + ".pdf' target='_blank' rel='noopener' title='PDF ko‘rish'>" + PDF_IK + " PDF</a>";
      h += "<a class='ks-pdf' href='" + pdfIldiz + "pdf/" + pdfId + ".pdf' download title='PDF yuklab olish' aria-label='PDF yuklab olish'>" + YUK_IK + "</a>";
    }
    if (ichki) { h += "<a href='" + ildiz + "index.html'>" + t("kurs") + "</a>"; }
    h += "<a href='" + SAYT.youtube + "' target='_blank' rel='noopener'>YouTube</a>";
    h += "<a href='" + SAYT.telegram + "' target='_blank' rel='noopener'>Telegram</a>";
    if (SAYT.discord) { h += "<a href='" + SAYT.discord + "' target='_blank' rel='noopener'>Discord</a>"; }
    h += "<a href='" + SAYT.ilmiy + "' target='_blank' rel='noopener'>" + t("muallif") + "</a>";
    h += "<a href='#' class='ks-tog' title='" + t("yigish") + "' aria-label='" + t("yigish") + "'>⋯</a>";
    p.innerHTML = h;
    if (pdfId && window.fetch) {
      fetch(pdfIldiz + "pdf/" + pdfId + ".pdf", { method: "HEAD" }).then(function (r) { if (!r.ok) { throw 0; } })
        .catch(function () { [].forEach.call(p.querySelectorAll(".ks-pdf"), function (x) { x.remove(); }); });
    }
    p.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) { return; }
      if (a.getAttribute("data-video")) { e.preventDefault(); videoOyna(a.getAttribute("data-video")); }
      if (a.classList.contains("ks-vz")) { e.preventDefault(); yoriqnoma(""); }
      if (a.getAttribute("data-dt")) {
        e.preventDefault();
        try { localStorage.setItem("ks-dt", a.getAttribute("data-dt")); } catch (x) { }
        location.reload();
      }
      if (a.classList.contains("ks-tog")) {
        e.preventDefault();
        p.classList.toggle("ks-yopiq");
        try { localStorage.setItem("ks-yopiq", p.classList.contains("ks-yopiq") ? "1" : ""); } catch (x) { }
      }
    });
    try { if (localStorage.getItem("ks-yopiq")) { p.classList.add("ks-yopiq"); } } catch (x) { }
    document.body.appendChild(p);
    // Sahifaning o'z "yuqoriga" (↑) tugmasi va boshqa o'ng-past suzuvchi tugmalar panel ostida qolmasin:
    // ularni panel balandligi qadar yuqoriga ko'taramiz (panel yig'ilganda/yoyilganda ham kuzatiladi).
    try {
      var ust = document.createElement("style");
      ust.textContent = ".to-top,#toTop,.back-to-top,.scroll-top{bottom:calc(var(--ks-ph,48px) + 24px)!important}";
      document.head.appendChild(ust);
      var balandlik = function () { document.documentElement.style.setProperty("--ks-ph", Math.ceil(p.getBoundingClientRect().height) + "px"); };
      balandlik();
      if (window.ResizeObserver) { new ResizeObserver(balandlik).observe(p); } else { window.addEventListener("resize", balandlik); }
    } catch (x) { }
    try { vazifaTugmalari(); } catch (x) { }
    if (darsRaqam && SAYT.dasturTil !== false && dasturTili() === "ru") { dasturRu(); }
  }

  // ===== 7. Dastur interfeysi tili: darslardagi menyu/tugma nomlari EN yoki RU (rasmiy Microsoft atamalari) =====
  function dasturTili() { try { return localStorage.getItem("ks-dt") === "ru" ? "ru" : "en"; } catch (x) { return "en"; } }

  function dasturRu() {
    var s = el("script", { src: ildiz + (TIL !== "uz" ? "../" : "") + "dastur-ru.js" });
    s.onload = function () {
      var L = window.KS_DASTUR_RU;
      if (!L) { return; }
      var kalit = Object.keys(L).sort(function (a, b) { return b.length - a.length; });
      var qoch = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
      var re = new RegExp("(^|[^A-Za-z0-9_])(" + kalit.map(qoch).join("|") + ")(?![A-Za-z0-9_])", "g");
      var tegma = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|KBD|CODE|SAMP|NOSCRIPT)$/;
      var MAHSULOT = /\b(?:Adobe\s+)?(?:After Effects|Premiere Pro|Media Encoder|Photoshop|Illustrator|InDesign|Animate|Lightroom|Audition|Character Animator|Substance Painter|CorelDRAW|Corel PHOTO-PAINT|Blender|Autodesk Maya|Maya|3ds Max|Cinema 4D|Unity|Unreal Engine|DaVinci Resolve|Microsoft (?:Word|Excel|PowerPoint|Edge|Teams|Outlook)|Visual Studio Code|Google (?:Chrome|Docs|Drive|Sheets|Slides|Meet)|Windows (?:Explorer|Defender|Security))\b/g;
      var qilingan = new WeakSet();
      function tugun(n) {
        if (qilingan.has(n)) { return; }
        var ota = n.parentNode;
        while (ota && ota !== document.body) {
          if (tegma.test(ota.nodeName) || (ota.classList && (ota.classList.contains("ks-panel") || ota.classList.contains("ks-qadam"))) || (ota.hasAttribute && ota.hasAttribute("data-keys")) || ota.isContentEditable) { return; }
          ota = ota.parentNode;
        }
        var v = n.nodeValue;
        if (!/[A-Za-z]{2}/.test(v)) { return; }
        // Dastur (mahsulot) nomlari hech qachon tarjima qilinmaydi: "After Effects" -> "After Эффекты" bo'lmasin
        var asr = [];
        var vq = v.replace(MAHSULOT, function (m) { asr.push(m); return "\u0001" + (asr.length - 1) + "\u0002"; });
        var y = vq.replace(re, function (m, a, k, o, str) {
          // uzun gap boshidagi bitta so'zni (masalan, "Open the file") almashtirmaymiz
          if (k.indexOf(" ") < 0 && str.length > 40 && /(^|[.!?]\s*)$/.test(str.slice(0, o + a.length))) { return m; }
          return a + L[k];
        }).replace(/\u0001(\d+)\u0002/g, function (m, i) { return asr[+i]; });
        qilingan.add(n);
        if (y !== v) { n.nodeValue = y; }
      }
      function yur(root) {
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
        var r = []; while ((n = w.nextNode())) { r.push(n); }
        r.forEach(tugun);
      }
      yur(document.body);
      // dars ichida keyin chiziladigan qismlar (testlar, simulyatorlar) uchun
      new MutationObserver(function (ms) {
        ms.forEach(function (m) {
          if (m.type === "characterData") { qilingan.delete(m.target); tugun(m.target); }
          [].forEach.call(m.addedNodes || [], function (x) { if (x.nodeType === 3) { tugun(x); } else if (x.nodeType === 1) { yur(x); } });
        });
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    };
    document.head.appendChild(s);
  }

  // ===== Til tanlovini eslab qolish =====
  // Tanlangan til saqlanadi; kursning bosh sahifasiga tashqaridan (boshqa saytdan yoki to'g'ridan-to'g'ri) kirilganda o'sha tilga o'tkaziladi.
  var TIL_KALIT = "eduhakimov:til";
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[hreflang]") : null;
    if (a) { try { localStorage.setItem(TIL_KALIT, a.getAttribute("hreflang")); } catch (x) { } }
  }, true);
  (function () {
    var saqlangan = null; try { saqlangan = localStorage.getItem(TIL_KALIT); } catch (x) { }
    var ichkidan = document.referrer && document.referrer.indexOf(location.origin) === 0;
    if (!ichki && saqlangan && saqlangan !== TIL && (SAYT.tillar || []).indexOf(saqlangan) >= 0 && !ichkidan) {
      location.replace(tilManzil(saqlangan));
    }
  })();

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", qur); } else { qur(); }
})();

/* ===== ikon.js — emojisiz interfeys: emoji va :ik-nom: belgilarini SVG ikonkalarga aylantiradi =====
 * Qoida: saytda emoji ishlatilmaydi. Muallif matnda :ik-nom: yozadi; eski emoji ham shu yerda ikonkaga almashtiriladi.
 * Tahrirlanadigan joylar (textarea, input, kod muharriri qatlami) va <script>/<style> ichiga tegilmaydi.
 * Ikonkalar: 24×24, chiziqli (stroke), rangi matn rangidan (currentColor). Python — rasmiy logotip (Simple Icons, CC0).
 */
(function () {
  "use strict";
  if (window.__ikonJs) { return; } window.__ikonJs = 1;
  var C = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z";
  var I = {
    tekshir: "M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.5 15h9",
    yechim: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z",
    xato: "M9 7a3 3 0 0 1 6 0M8 9h8a1 1 0 0 1 1 1v3a5 5 0 0 1-10 0v-3a1 1 0 0 1 1-1zM12 9v9M3 13h4M17 13h4M4 8l3 2M20 8l-3 2M4 19l3-2M20 19l-3-2",
    maqsad: C + "M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2z",
    kubok: "M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4",
    ok: C + "M8 12l3 3 5-6",
    yoq: C + "M9 9l6 6M15 9l-6 6",
    ogoh: "M12 3 2 20h20zM12 10v4M12 17h.01",
    taqiq: C + "M5.6 5.6l12.8 12.8",
    grafik: "M4 20h16M7 16v-5M12 16V6M17 16v-8",
    asbob: "M3 9h18v10H3zM8 9V6a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18M10 13v2h4v-2",
    telefon: "M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2",
    talaba: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v5",
    kalit: "M7.5 14a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7zM10 15.5 20 5.5M16 9.5l2 2M18 7.5l2 2",
    toj: "M3 19h18M4 16 3 7l5 4 4-6 4 6 5-4-1 9z",
    savat: "M3 4h2l2.5 11h11L21 7H6.5M9 19.5h.01M17 19.5h.01",
    papka: "M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
    tabrik: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z",
    bino: "M3 21h18M4 10h16M12 3l9 5H3zM6 10v8M10 10v8M14 10v8M18 10v8",
    royxat: "M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M8 11h8M8 15h6",
    yuborish: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
    vaqt: "M12 8a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13zM12 11v3.5l2 1.5M10 2h4M12 2v3",
    kutish: "M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9",
    kamera: "M3 8a1 1 0 0 1 1-1h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7z",
    robot: "M5 8h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 4v4M12 3.5h.01M9 13v1M15 13v1M2 12v3M22 12v3",
    tez: "M13 2 4 14h7l-1 8 9-12h-7z",
    qadam: "M4 6h.01M4 12h.01M4 18h.01M8 6h12M8 12h12M8 18h12",
    kitob: "M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z",
    mikrofon: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8",
    qidiruv: "M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13zM15.5 15.5 21 21",
    oyin: "M6 7h12a4 4 0 0 1 4 4v3a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-3a4 4 0 0 1 4-4zM7 10v3M5.5 11.5h3M15 11h.01M18 12h.01",
    miya: "M12 5a3 3 0 0 0-5.5-1.5A3 3 0 0 0 4 8a3 3 0 0 0 0 5 3 3 0 0 0 2.5 4.5A3 3 0 0 0 12 19zM12 5a3 3 0 0 1 5.5-1.5A3 3 0 0 1 20 8a3 3 0 0 1 0 5 3 3 0 0 1-2.5 4.5A3 3 0 0 1 12 19M12 5v14",
    globus: C + "M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18",
    pazl: "M4 8h3.5a2 2 0 1 1 4 0H15v3.5a2 2 0 1 1 0 4V19H4z",
    quti: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
    qalqon: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    qulf: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
    "qulf-ochiq": "M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.5-2",
    karta: "M3 6h18v12H3zM3 10h18M7 15h4",
    tanga: C + "M12 7v10M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5",
    hujjat: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
    kod: "M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",
    server: "M4 4h16v6H4zM4 14h16v6H4zM7 7h.01M7 17h.01",
    baza: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
    tarmoq: "M10 3h4v4h-4zM3 17h4v4H3zM17 17h4v4h-4zM12 7v5M5 17v-5h14v5",
    kompyuter: "M3 4h18v12H3zM8 20h8M12 16v4",
    noutbuk: "M5 5h14v10H5zM2 19h20l-2-4H4z",
    yulduz: "M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 3 1-6.2L3 9.7l6.2-.9z",
    olov: "M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z",
    strelka: "M4 12h16M14 6l6 6-6 6",
    sozlama: "M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1",
    odam: "M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM4 21a8 8 0 0 1 16 0",
    odamlar: "M9 5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7zM2 20a7 7 0 0 1 14 0M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14a7 7 0 0 1 4 6",
    chat: "M4 5h16v11H9l-5 4z",
    xat: "M3 5h18v14H3zM3 6l9 7 9-7",
    kalendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
    uy: "M3 11l9-8 9 8M5 9v12h14V9M10 21v-6h4v6",
    mashina: "M5 17h14v-5l-2-5H7l-2 5zM5 12h14M7 17v2M17 17v2M8 14.5h.01M16 14.5h.01",
    joy: "M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12zM12 6.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z",
    raketa: "M12 2c3 2 5 6 5 10l-2 4H9l-2-4c0-4 2-8 5-10zM12 9a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3zM9 16l-3 4M15 16l3 4M12 17v4",
    bayroq: "M5 21V4M5 4h12l-2 4 2 4H5",
    qalam: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
    eslatma: "M9 3h6l-1 6 3 3H7l3-3zM12 12v9",
    qongiroq: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
    yurak: "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z",
    layk: "M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.8 20H7",
    pul: "M3 6h18v12H3zM12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5zM6 9v.01M18 15v.01",
    saqlash: "M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7",
    havola: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    takror: "M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4",
    aralash: "M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3",
    kubik: "M4 4h16v16H4zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01",
    axlat: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6",
    ijro: "M7 4l13 8-13 8z",
    pauza: "M7 4h3v16H7zM14 4h3v16h-3z",
    toxta: "M6 6h12v12H6z",
    oldinga: "M3 5l9 7-9 7zM12 5l9 7-9 7z",
    xarita: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15",
    kompas: C + "M15.5 8.5l-2 5-5 2 2-5z",
    koz: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z",
    tarozi: "M12 3v18M7 21h10M4 7h16M4 7l-2.5 6a3 3 0 0 0 5 0L4 7M20 7l-2.5 6a3 3 0 0 0 5 0L20 7",
    oy: "M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z",
    quyosh: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5",
    bulut: "M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z",
    soat: C + "M12 7v5l3 2",
    rasm: "M3 5h18v14H3zM8.5 8.5a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3zM21 15l-5-5L5 19",
    video: "M3 5h13v14H3zM16 10l5-3v10l-5-3",
    musiqa: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0zM20 16a3 3 0 1 1-6 0a3 3 0 1 1 6 0z",
    karnay: "M3 10v4h3l7 5V5L6 10zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12",
    wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",
    vilka: "M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5",
    sumka: "M4 8h16v12H4zM9 8V6a3 3 0 0 1 6 0v2",
    avtobus: "M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8 14h.01M16 14h.01",
    daraxt: "M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4",
    olcham: "M3 16 16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2",
    kalkulyator: "M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01",
    osish: "M3 17l6-6 4 4 8-8M15 7h6v6",
    pasayish: "M3 7l6 6 4-4 8 8M15 17h6v-6",
    info: C + "M12 11v6M12 7.5h.01",
    savol: C + "M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7v.5M12 17h.01",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    terminal: "M3 4h18v16H3zM7 9l3 3-3 3M13 15h4",
    klaviatura: "M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10",
    qol: "M8 12V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.5-4.5a1.5 1.5 0 0 1 2.6-1.5L8 14",
    "bosh-suyak": "M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14zM9 11a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3zM15 11a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3zM10 20v-2M14 20v-2",
    "ayg-oqchi": "M4 11h16M6 11l1.5-6h9L18 11M8 16.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0zM21 16.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0zM8 16h8",
    zavod: "M3 21V10l5 3V10l5 3V10l5 3V4h3v17zM7 17h2M12 17h2M17 17h2"
  };
  /* Rasmiy logotiplar (to‘ldirilgan) */
  var LOGO = {
    python: "M14.25.18l.9.2.73.26.59.3.45.32.34.34.25.34.16.33.1.3.04.26.02.2-.01.13V8.5l-.05.63-.13.55-.21.46-.26.38-.3.31-.33.25-.35.19-.35.14-.33.1-.3.07-.26.04-.21.02H8.77l-.69.05-.59.14-.5.22-.41.27-.33.32-.27.35-.2.36-.15.37-.1.35-.07.32-.04.27-.02.21v3.06H3.17l-.21-.03-.28-.07-.32-.12-.35-.18-.36-.26-.36-.36-.35-.46-.32-.59-.28-.73-.21-.88-.14-1.05-.05-1.23.06-1.22.16-1.04.24-.87.32-.71.36-.57.4-.44.42-.33.42-.24.4-.16.36-.1.32-.05.24-.01h.16l.06.01h8.16v-.83H6.18l-.01-2.75-.02-.37.05-.34.11-.31.17-.28.25-.26.31-.23.38-.2.44-.18.51-.15.58-.12.64-.1.71-.06.77-.04.84-.02 1.27.05zm-6.3 1.98l-.23.33-.08.41.08.41.23.34.33.22.41.09.41-.09.33-.22.23-.34.08-.41-.08-.41-.23-.33-.33-.22-.41-.09-.41.09zm13.09 3.95l.28.06.32.12.35.18.36.27.36.35.35.47.32.59.28.73.21.88.14 1.04.05 1.23-.06 1.23-.16 1.04-.24.86-.32.71-.36.57-.4.45-.42.33-.42.24-.4.16-.36.09-.32.05-.24.02-.16-.01h-8.22v.82h5.84l.01 2.76.02.36-.05.34-.11.31-.17.29-.25.25-.31.24-.38.2-.44.17-.51.15-.58.13-.64.09-.71.07-.77.04-.84.01-1.27-.04-1.07-.14-.9-.2-.73-.25-.59-.3-.45-.33-.34-.34-.25-.34-.16-.33-.1-.3-.04-.25-.02-.2.01-.13v-5.34l.05-.64.13-.54.21-.46.26-.38.3-.32.33-.24.35-.2.35-.14.33-.1.3-.06.26-.04.21-.02.13-.01h5.84l.69-.05.59-.14.5-.21.41-.28.33-.32.27-.35.2-.36.15-.36.1-.35.07-.32.04-.28.02-.21V6.07h2.09l.14.01zm-6.47 14.25l-.23.33-.08.41.08.41.23.33.33.23.41.08.41-.08.33-.23.23-.33.08-.41-.08-.41-.23-.33-.33-.23-.41-.08-.41.08z"
  };
  /* emoji → ikonka nomi (ro‘yxatda yo‘q emoji olib tashlanadi) */
  var M = {};
  function q(nom, s) { s.split(" ").forEach(function (e) { if (e) { M[e] = nom; } }); }
  q("ok", "✅ ✔ ☑ ✔️ 🟢 🆗");
  q("yoq", "❌ ✖ ❎ 🔴 🟥 ✖️");
  q("ogoh", "⚠ ⚠️ 🚧 🟡 🟠 🟨 ❗ ‼");
  q("taqiq", "⛔ 🚫 📵 🔇");
  q("tekshir", "🧪 🔬 🧫 🩺 🩻");
  q("yechim", "💡 🔦");
  q("xato", "🐞 🐛 🦠 🕷");
  q("maqsad", "🎯 🏹");
  q("kubok", "🏆 🥇 🥈 🥉 🏅 🎖");
  q("qadam", "👣 📶");
  q("grafik", "📊 📉 📈");
  q("telefon", "📱 📲 📞 ☎ 📟");
  q("talaba", "🎓 🧑‍🎓 👩‍🎓 🏫 🎒");
  q("asbob", "🧰 🛠 🛠️ 🔧 🔨 🪛 ⚒");
  q("toj", "👾 👑 🧙 🦖 ⚔ ⚔️ 🗡");
  q("kalit", "🔑 🗝 🪪 🛂");
  q("tabrik", "🎉 🎊 ✨ 💫 ✦ 🪄 🎁 🎂 🤩");
  q("robot", "🤖 🦾");
  q("royxat", "📋 🗒 🧾 📑 📇 📒 🗳");
  q("tez", "⚡ ⚡️ 🔋 💥");
  q("savat", "🛒 🛍 🛍️ 🏪 🧺");
  q("papka", "📁 📂 🗂 🗂️ 🗃");
  q("karta", "💳 🏧");
  q("qidiruv", "🔍 🔎 🧐 🔭");
  q("pazl", "🧩");
  q("globus", "🌐 🌍 🌎 🌏 🗺 🗺️ 🛰");
  q("qulf", "🔒 🔐 🔏");
  q("qulf-ochiq", "🔓");
  q("bino", "🏛 🏛️ 🏦 🏢 🏬 🏯 🕌 🏥 🏘 🏙 🏗 🏗️");
  q("qalqon", "🛡 🛡️ 🦉");
  q("hujjat", "📄 📃 📜 📰 🖹 📝 🗎");
  q("oyin", "🎮 🕹 🎲 🎰 🎟 🎫");
  q("oldinga", "⏩ ⏭ ⏮ ⏪");
  q("kutish", "⏳ ⌛");
  q("chat", "💬 🗨 🗣 💭");
  q("axlat", "🗑 🗑️ 🧹 🧯");
  q("kitob", "📚 📖 📘 📗 📕 📙 📓 📔");
  q("plus", "➕");
  q("minus", "➖");
  q("bayroq", "🏁 🚩 🏳 🎌");
  q("vaqt", "⏱ ⏲ ⏰");
  q("soat", "🕒 🕘 🕰 🕰️ ⌚ 🕐");
  q("takror", "🔁 🔄 🔃 ♻");
  q("aralash", "🔀");
  q("saqlash", "💾 💽 📀 💿");
  q("havola", "🔗 ⛓");
  q("sozlama", "⚙ ⚙️ 🎛 🔩");
  q("yurak", "❤ ❤️ 💜 🤍 💙 💚 💛 🧡 ♥");
  q("kompyuter", "🖥 🖥️ 💻 🖱 🖨 📺 🪟");
  q("noutbuk", "🧑‍💻 👩‍💻");
  q("ayg-oqchi", "🕵 🕵️ 🕵️‍♂️ 🕵️‍♀️ 🥷");
  q("baza", "🗄 🗄️ 🐘 🐬 🐳 🧮");
  q("yuborish", "📤 📨 📩 📧 📮 📬 ✉ ✉️ 🚀");
  q("xat", "📥 💌");
  q("layk", "👍 👍🏽 👏 💪 🙌 🤝");
  q("yulduz", "⭐ 🌟 ★");
  q("zavod", "🏭 🏗");
  q("pauza", "⏸ ⏯");
  q("toxta", "⏹");
  q("ijro", "▶️ ⏵ 🎬 🎞 📽 🎥");
  q("bosh-suyak", "☠ 💀 ☠️ 👻 😈 ⚰");
  q("miya", "🧠 🧬");
  q("quti", "📦 🧱 🎁");
  q("koz", "👁 👀 🙈 🕶 👓");
  q("uy", "🏠 🏡 🏚");
  q("tarozi", "⚖ ⚖️");
  q("oy", "🌙 🌛 😴");
  q("quyosh", "☀ ☀️ 🌤 ⛅ 🌄 🌦");
  q("bulut", "☁ ☁️ 🌧");
  q("kompas", "🧭");
  q("tanga", "🪙 💰 💲");
  q("pul", "💸 💵 💱 💴 💶 🏧");
  q("odam", "👤 🧑 👩 👨 👦 👧 🙋 🧑‍🏫 👨‍🏫 👩‍💼 👨‍💼 🧑‍💼 🧑‍🔧 💂 👨‍🍳 🤷 🙏");
  q("odamlar", "👥 👨‍👩‍👧 👯");
  q("qol", "👋 ✋ 🖐 ✍ ✍️ 👉 👇 👆 🤞");
  q("info", "ℹ ℹ️ 📌 📍");
  q("savol", "❓ ❔ 🤔 🤨");
  q("qalam", "✏ ✏️ 🖊 🖋 🖍 📐");
  q("olcham", "📏");
  q("rasm", "🖼 🎨 📸 📷");
  q("kamera", "📹");
  q("musiqa", "🎵 🎶 🎧 🎤 🎙");
  q("karnay", "🔊 📣 📢 🔔 🔈 🔉");
  q("qongiroq", "🚨");
  q("vilka", "🔌");
  q("wifi", "📡");
  q("mashina", "🚗 🚕 🏎 🚙");
  q("avtobus", "🚌 🚇 🚆 🚚 🚦 🚂 ✈ ✈️ 🚶");
  q("daraxt", "🌳 🌲 🌱 🌷 🌸 🌾 🍂");
  q("kalendar", "📅 📆 🗓");
  q("sumka", "💼 👔");
  q("olov", "🔥");
  q("osish", "⬆ ⬆️ 🔺");
  q("pasayish", "⬇ ⬇️ 🔻");
  q("terminal", "⌨ ⌨️");
  q("strelka", "➡ ➡️ 🔙 🔜");
  q("kubik", "🧊");
  q("joy", "🗺");
  /* Oddiy tipografik belgilar (emoji emas) — FE0F olib tashlanadi, o‘zi qoladi */
  var MATN = "✓✕✗✘▶◀▸▾▼▲△★●○◇◯▬▭☐◉◎◐❶❷✎©➜➤⏷↺↻☰♡⬛⬜▪○";
  var EMOJI_RE = /(?:[\u{1F1E6}-\u{1F1FF}]{2}|[\u{1F300}-\u{1FAFF}☀-➿⬀-⯿⌀-⏿←-⇿■-◿ℹ‼⁉〰〽©®](?:️|︎)?(?:‍[\u{1F300}-\u{1FAFF}☀-➿♀♂](?:️)?)*[\u{1F3FB}-\u{1F3FF}]?)/gu;
  var TOKEN_RE = /:ik-([a-z-]+):/g;
  var ANY_RE = /:ik-[a-z-]+:|[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}☀-➿⬀-⯿⌀-⏿ℹ‼⁉〰〽️]/u;
  var RANG = { ok: "ik-yashil", yoq: "ik-qizil", taqiq: "ik-qizil", ogoh: "ik-sariq", xato: "ik-qizil", kubok: "ik-sariq", yulduz: "ik-sariq" };
  var NS = "http://www.w3.org/2000/svg";
  function svg(nom) {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
    var p = document.createElementNS(NS, "path");
    if (LOGO[nom]) { s.setAttribute("class", "ik ik-logo"); p.setAttribute("d", LOGO[nom]); }
    else { s.setAttribute("class", "ik ik-" + nom + (RANG[nom] ? " " + RANG[nom] : "")); p.setAttribute("d", I[nom] || I.info); }
    s.appendChild(p); return s;
  }
  function belgiNomi(e) {
    if (M[e]) { return M[e]; }
    var b = e.replace(/[️︎]/g, "").replace(/[\u{1F3FB}-\u{1F3FF}]/gu, "");
    if (M[b]) { return M[b]; }
    if (MATN.indexOf(b) >= 0 || /^[←-⇿■-◿]$/.test(b)) { return "=" + b; }
    if (b === "🐍") { return "python"; }
    return "";
  }
  var TASHQI = { TEXTAREA: 1, INPUT: 1, SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, OPTION: 1, TITLE: 1 };
  function chetla(n) {
    for (var e = n.parentNode; e && e.nodeType === 1; e = e.parentNode) {
      if (TASHQI[e.tagName] || e.isContentEditable) { return true; }
      if (e.classList && (e.classList.contains("pe-hl") || e.classList.contains("ik-yoq-qil"))) { return true; }
      if (e.namespaceURI === NS) { return true; }
    }
    return false;
  }
  function aylantir(t) {
    if (!t.parentNode || !t.isConnected) { return; }  // vidjet matnni shu orada almashtirgan bo'lishi mumkin
    var s = t.data; if (!ANY_RE.test(s)) { return; }
    if (chetla(t)) { return; }
    var re = new RegExp(TOKEN_RE.source + "|" + EMOJI_RE.source, "gu"), m, oxir = 0, fr = document.createDocumentFragment(), ozg = false, buf = "";
    while ((m = re.exec(s))) {
      buf += s.slice(oxir, m.index); oxir = re.lastIndex;
      var nom = m[1] ? m[1] : belgiNomi(m[0]);
      if (nom && nom.charAt(0) === "=") { buf += nom.slice(1); ozg = ozg || nom.slice(1) !== m[0]; continue; }
      ozg = true;
      if (!nom) { if (buf.slice(-1) === " " && s.charAt(oxir) === " ") { oxir++; } continue; }
      if (buf) { fr.appendChild(document.createTextNode(buf)); buf = ""; }
      fr.appendChild(svg(nom));
    }
    if (!ozg) { return; }
    buf += s.slice(oxir); if (buf) { fr.appendChild(document.createTextNode(buf)); }
    t.parentNode.replaceChild(fr, t);
  }
  function aylanib(root) {
    if (!root) { return; }
    if (root.nodeType === 3) { aylantir(root); return; }
    if (root.nodeType !== 1 || TASHQI[root.tagName]) { return; }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), L = [], n;
    while ((n = w.nextNode())) { if (ANY_RE.test(n.data)) { L.push(n); } }
    L.forEach(aylantir);
    svgMatn(root);
    if (root.querySelectorAll) { [].forEach.call(root.querySelectorAll("option"), function (o) { if (ANY_RE.test(o.text)) { var y = tozaMatn(o.text); if (y !== o.text) { o.text = y; } } }); }
    if (root.querySelectorAll) {
      [].forEach.call(root.querySelectorAll("[title],[aria-label],[placeholder]"), atr);
      if (root.hasAttribute && (root.hasAttribute("title") || root.hasAttribute("aria-label"))) { atr(root); }
    }
  }
  function tozaMatn(s) {
    return s.replace(new RegExp(TOKEN_RE.source + "|" + EMOJI_RE.source, "gu"), function (e, nom) { if (nom) { return ""; } var b = belgiNomi(e); return b.charAt(0) === "=" ? b.slice(1) : ""; }).replace(/^\s+/, "").replace(/\s{2,}/g, " ");
  }
  /* SVG <text>/<tspan> ichidagi emoji: yolg‘iz emoji — o‘lchamiga mos ichki SVG ikonka, aralash matnda — emoji olib tashlanadi */
  function svgMatn(root) {
    if (!root || !root.querySelectorAll) { return; }
    var L = root.tagName === "text" ? [root] : [].slice.call(root.querySelectorAll("svg text"));
    L.forEach(function (t) {
      if (!t.isConnected) { return; }
      var s = t.textContent || ""; if (!ANY_RE.test(s)) { return; }
      var q = s.replace(/[️︎]/g, "").trim(), m = q.match(new RegExp("^(?:" + TOKEN_RE.source + "|" + EMOJI_RE.source + ")$", "u"));
      var nom = m ? (m[1] || belgiNomi(m[0])) : "";
      if (nom && nom.charAt(0) !== "=" && t.parentNode) {
        var bx; try { bx = t.getBBox(); } catch (e) { bx = null; }
        if (bx && bx.height) {
          var h = Math.max(bx.height, 8), ik = svg(nom);
          ik.setAttribute("x", bx.x + (bx.width - h) / 2); ik.setAttribute("y", bx.y); ik.setAttribute("width", h); ik.setAttribute("height", h); ik.style.setProperty("width", h + "px", "important"); ik.style.setProperty("height", h + "px", "important");
          var f = t.getAttribute("fill") || getComputedStyle(t).fill; if (f && f !== "none") { ik.style.color = f; }
          t.parentNode.replaceChild(ik, t); return;
        }
      }
      /* matn boshidagi emoji: o‘rniga bo‘sh joy (em-space) qoldirib, ikonkani shu joyga qo‘yamiz */
      var bosh = s.replace(/^\s+/, "").match(new RegExp("^(?:" + TOKEN_RE.source + "|" + EMOJI_RE.source + ")", "u"));
      var bnom = bosh ? (bosh[1] || belgiNomi(bosh[0])) : "";
      if (bnom && bnom.charAt(0) !== "=" && t.parentNode && !t.querySelector("tspan")) {
        var qolgan = tozaMatn(s.replace(/^\s+/, "").slice(bosh[0].length));
        t.textContent = " " + (qolgan ? " " + qolgan : "");
        var b2; try { b2 = t.getBBox(); } catch (e) { b2 = null; }
        if (b2 && b2.height) {
          var h2 = b2.height * 0.85, ik2 = svg(bnom);
          ik2.setAttribute("x", b2.x); ik2.setAttribute("y", b2.y + (b2.height - h2) / 2); ik2.setAttribute("width", h2); ik2.setAttribute("height", h2); ik2.style.setProperty("width", h2 + "px", "important"); ik2.style.setProperty("height", h2 + "px", "important");
          var f2 = t.getAttribute("fill") || getComputedStyle(t).fill; if (f2 && f2 !== "none") { ik2.style.color = f2; }
          t.parentNode.insertBefore(ik2, t);
        } else { t.textContent = qolgan; }
        return;
      }
      var yangi = tozaMatn(s); if (yangi !== s) { t.textContent = yangi; }
    });
  }
  function atr(e) { ["title", "aria-label", "placeholder"].forEach(function (a) { var v = e.getAttribute(a); if (v && ANY_RE.test(v)) { var y = tozaMatn(v); if (y !== v) { e.setAttribute(a, y); } } }); }  // faqat o‘zgarsa — aks holda MutationObserver cheksiz aylanadi
  window.ikonka = function (nom) { return svg(nom); };
  window.ikonkaHTML = function (nom) { var d = document.createElement("div"); d.appendChild(svg(nom)); return d.innerHTML; };
  var css = document.createElement("style");
  css.textContent = ".ik{display:inline-block;width:1.15em!important;height:1.15em!important;max-width:none!important;vertical-align:-.2em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}" +
    ".ik-logo{fill:currentColor;stroke:none}.ik-yashil{color:#16a34a}.ik-qizil{color:#dc2626}.ik-sariq{color:#d97706}" +
    "@media (prefers-color-scheme:dark){.ik-yashil{color:#4ade80}.ik-qizil{color:#f87171}.ik-sariq{color:#fbbf24}}" +
    "[data-theme=dark] .ik-yashil{color:#4ade80}[data-theme=dark] .ik-qizil{color:#f87171}[data-theme=dark] .ik-sariq{color:#fbbf24}" +
    "[data-theme=light] .ik-yashil{color:#16a34a}[data-theme=light] .ik-qizil{color:#dc2626}[data-theme=light] .ik-sariq{color:#d97706}";
  (document.head || document.documentElement).appendChild(css);
  function ishga() {
    if (document.title && ANY_RE.test(document.title)) { document.title = tozaMatn(document.title); }
    aylanib(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "characterData") { var pe = m.target.parentNode; if (pe && pe.namespaceURI === NS) { var tx = pe.closest ? pe.closest("text") : null; if (tx) { svgMatn(tx); } } else { aylantir(m.target); } }
        else { [].forEach.call(m.addedNodes, aylanib); if (m.type === "attributes") { atr(m.target); } }
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["title", "aria-label", "placeholder"] });
  }
  if (document.body) { ishga(); } else { document.addEventListener("DOMContentLoaded", ishga); }
})();

/* ===== tashqi.js — sayt tashqarisiga olib boruvchi havolalar yangi oynada ochiladi (rel="noopener") =====
 * Ichki: joriy host va eduhakimov.github.io. mailto:, tel:, javascript:, # havolalari va download havolalari tegilmaydi.
 * Keyin qo'shilgan havolalar ham (vidjetlar) bosilganda tekshiriladi.
 */
(function () {
  "use strict";
  if (window.__tashqiJs) { return; } window.__tashqiJs = 1;
  var ICHKI = { "eduhakimov.github.io": 1 };
  function tashqimi(a) {
    if (!a || !a.getAttribute) { return false; }
    var h = a.getAttribute("href");
    if (!h || h.charAt(0) === "#" || /^(mailto|tel|javascript|data|blob):/i.test(h) || a.hasAttribute("download")) { return false; }
    if (!/^(https?:)?\/\//i.test(h)) { return false; }
    var host = (a.hostname || "").toLowerCase();
    return !!host && host !== location.hostname.toLowerCase() && !ICHKI[host];
  }
  function belgila(a) {
    if (!tashqimi(a)) { return; }
    if (a.getAttribute("target") !== "_blank") { a.setAttribute("target", "_blank"); }
    var rel = (a.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
    if (rel.indexOf("noopener") < 0) { rel.push("noopener"); a.setAttribute("rel", rel.join(" ")); }
  }
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (a) { belgila(a); }
  }, true);
  function hammasi() { [].forEach.call(document.querySelectorAll("a[href]"), belgila); }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", hammasi); } else { hammasi(); }
})();

/* ===ASBOBLAR=== dars asboblari: taqdimot rejimi, to'liq ekran, tema, ekran pardasi, slaydlar ro'yxati, qisqa tugmalar (uz/en/ru/zh)
 * (c) 2026 Hakimov Bahtiyorjon Muzaffar o'g'li. Manba: savodxonlik-qurish/dars-asboblari.js — bitta umumiy skript, hamma kurslar uchun.
 * Faqat ikkitadan ko'p bo'limli (section.sec) dars sahifalarida ishlaydi. O'z asboblari bor sahifada (#presBtn, savodxonlik) ishlamaydi.
 */
(function () {
  "use strict";
  if (window.__daAsbob) { return; } window.__daAsbob = 1;

  var L = (document.documentElement.lang || "uz").slice(0, 2).toLowerCase();
  var LUG = {
    uz: { taq: "Taqdimot rejimi (P)", full: "To‘liq ekran (F)", tema: "Yorug‘ / qorong‘i (T)", parda: "Ekranni yopish (B)", yordam: "Qisqa tugmalar (?)",
      old: "Oldingi slayd (←)", kel: "Keyingi slayd (→)", royxat: "Slaydlar ro‘yxati (G)", chiq: "Taqdimotdan chiqish (Esc)", katta: "Shriftni kattalashtirish (+)", kichik: "Shriftni kichraytirish (−)",
      slayd: "Slayd", kelDars: "Keyingi dars", pardaM: "Ekran vaqtincha yopilgan. Davom etish uchun istalgan tugmani bosing yoki ekranga teging.",
      uy: "Bosh sahifa · eduhakimov.github.io", yopish: "Yopish", qisqa: "Qisqa tugmalar", bolimlar: "Bo‘limlar",
      q: [["← →", "Oldingi / keyingi bo‘lim (taqdimotda — slayd)"], ["PgUp PgDn", "Oldingi / keyingi slayd (pult)"], ["Home End", "Birinchi / oxirgi slayd"], ["P", "Taqdimot rejimi"], ["F", "To‘liq ekran"], ["T", "Yorug‘ / qorong‘i tema"], ["B", "Ekranni yopish (parda)"], ["G", "Slaydlar ro‘yxati"], ["+ −", "Shrift o‘lchami (taqdimotda)"], ["Esc", "Oynani yopish / taqdimotdan chiqish"], ["?", "Shu yordam oynasi"]] },
    en: { taq: "Presentation mode (P)", full: "Full screen (F)", tema: "Light / dark (T)", parda: "Blank screen (B)", yordam: "Keyboard shortcuts (?)",
      old: "Previous slide (←)", kel: "Next slide (→)", royxat: "Slide list (G)", chiq: "Exit presentation (Esc)", katta: "Larger text (+)", kichik: "Smaller text (−)",
      slayd: "Slide", kelDars: "Next lesson", pardaM: "The screen is blanked. Press any key or tap the screen to continue.",
      uy: "Home page · eduhakimov.github.io", yopish: "Close", qisqa: "Keyboard shortcuts", bolimlar: "Sections",
      q: [["← →", "Previous / next section (slide in presentation)"], ["PgUp PgDn", "Previous / next slide (clicker)"], ["Home End", "First / last slide"], ["P", "Presentation mode"], ["F", "Full screen"], ["T", "Light / dark theme"], ["B", "Blank screen"], ["G", "Slide list"], ["+ −", "Text size (in presentation)"], ["Esc", "Close window / exit presentation"], ["?", "This help window"]] },
    ru: { taq: "Режим презентации (P)", full: "Полный экран (F)", tema: "Светлая / тёмная (T)", parda: "Затемнить экран (B)", yordam: "Горячие клавиши (?)",
      old: "Предыдущий слайд (←)", kel: "Следующий слайд (→)", royxat: "Список слайдов (G)", chiq: "Выйти из презентации (Esc)", katta: "Крупнее текст (+)", kichik: "Мельче текст (−)",
      slayd: "Слайд", kelDars: "Следующий урок", pardaM: "Экран временно затемнён. Нажмите любую клавишу или коснитесь экрана, чтобы продолжить.",
      uy: "Главная страница · eduhakimov.github.io", yopish: "Закрыть", qisqa: "Горячие клавиши", bolimlar: "Разделы",
      q: [["← →", "Предыдущий / следующий раздел (в презентации — слайд)"], ["PgUp PgDn", "Предыдущий / следующий слайд (пульт)"], ["Home End", "Первый / последний слайд"], ["P", "Режим презентации"], ["F", "Полный экран"], ["T", "Светлая / тёмная тема"], ["B", "Затемнить экран"], ["G", "Список слайдов"], ["+ −", "Размер текста (в презентации)"], ["Esc", "Закрыть окно / выйти из презентации"], ["?", "Это окно справки"]] },
    zh: { taq: "演示模式 (P)", full: "全屏 (F)", tema: "浅色 / 深色 (T)", parda: "黑屏 (B)", yordam: "快捷键 (?)",
      old: "上一张 (←)", kel: "下一张 (→)", royxat: "幻灯片列表 (G)", chiq: "退出演示 (Esc)", katta: "放大文字 (+)", kichik: "缩小文字 (−)",
      slayd: "幻灯片", kelDars: "下一课", pardaM: "屏幕已暂时遮挡。按任意键或轻触屏幕继续。",
      uy: "主页 · eduhakimov.github.io", yopish: "关闭", qisqa: "快捷键", bolimlar: "章节",
      q: [["← →", "上一节 / 下一节（演示时为幻灯片）"], ["PgUp PgDn", "上一张 / 下一张（翻页笔）"], ["Home End", "第一张 / 最后一张"], ["P", "演示模式"], ["F", "全屏"], ["T", "浅色 / 深色主题"], ["B", "黑屏"], ["G", "幻灯片列表"], ["+ −", "文字大小（演示时）"], ["Esc", "关闭窗口 / 退出演示"], ["?", "本帮助窗口"]] }
  };
  var T = LUG[L] || LUG.uz;

  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var IK = {
    taq: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8M10 8.5v4l3.5-2z"/>'),
    full: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    fullYop: svg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
    tema: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    parda: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 4l18 16"/>'),
    yordam: svg('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'),
    old: svg('<path d="m15 6-6 6 6 6"/>'),
    kel: svg('<path d="m9 6 6 6-6 6"/>'),
    royxat: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    chiq: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    katta: svg('<path d="M4 18 9 6l5 12M5.8 14h6.4M17 8v6M14 11h6"/>'),
    uy: svg('<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>'),
    kichik: svg('<path d="M4 18 9 6l5 12M5.8 14h6.4M14 11h6"/>')
  };

  var CSS =
    ".da-btn{position:relative}.da-btn svg{width:18px;height:18px}" +
    "@media (max-width:640px){.topbar .da-yor,.topbar .da-fs,.ix-top .da-yor,.ix-top .da-fs{display:none}}.ix-top{gap:10px}.ix-top .brand{min-width:0;flex:1 1 auto}.ix-top .brand>span:last-child{white-space:normal;overflow-wrap:anywhere;min-width:0}.ix-top a.da-btn,.da-suz a.da-btn{display:grid;place-items:center;text-decoration:none;color:inherit}.da-suz a.da-btn{color:#fff}" +
    ".topbar.da-tb>.icon-btn,.topbar.da-tb .actions>*{flex-shrink:0}.topbar.da-tb .brand{min-width:0;overflow:hidden}.topbar.da-tb .brand>span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}" +
    ".da-suz{position:fixed;top:12px;right:12px;z-index:70;display:flex;gap:6px}" +
    ".da-suz .da-btn{width:38px;height:38px;border-radius:11px;border:1px solid rgba(127,127,127,.35);background:rgba(20,22,30,.78);color:#fff;display:grid;place-items:center;cursor:pointer}" +
    "html.da-taq{font-size:calc(100% * var(--da-k,1.15));scroll-padding-top:0}" +
    "body.da-taq .topbar,body.da-taq .toc,body.da-taq .scrim,body.da-taq .ks-panel,body.da-taq .to-top,body.da-taq .da-suz{display:none!important}" +
    "body.da-taq .da-qobiq{display:block!important;max-width:none!important;padding:0!important;margin:0!important;grid-template-columns:1fr!important}" +
    "body.da-taq .da-asos{max-width:min(1240px,94vw)!important;margin:0 auto!important;padding:0!important;font-size:1.05rem}" +
    "body.da-taq .da-asos>:not(.da-slayd):not(.da-ota){display:none!important}" +
    "body.da-taq .da-slayd:not(.da-joriy){display:none!important}" +
    "body.da-taq .da-joriy{margin:0!important;min-height:calc(100vh - 70px);box-sizing:border-box;padding:clamp(18px,4vh,48px) 0 96px!important;animation:da-kir .28s ease both}" +
    "@keyframes da-kir{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}" +
    "@media (prefers-reduced-motion:reduce){body.da-taq .da-joriy{animation:none}}" +
    ".da-pro{position:fixed;left:0;top:0;height:3px;z-index:90;background:var(--accent,#ff6a2b);transition:width .3s;display:none}body.da-taq .da-pro{display:block}" +
    ".da-bar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:90;display:none;align-items:center;gap:4px;padding:6px;border-radius:16px;" +
    "background:rgba(16,18,26,.86);color:#f2f3f7;border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);" +
    "font:500 13px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;max-width:calc(100vw - 16px);transition:opacity .35s}" +
    "body.da-taq .da-bar{display:flex}.da-bar.da-tinch{opacity:.18}.da-bar.da-tinch:hover{opacity:1}" +
    ".da-bar button{flex:none;width:36px;height:36px;border:0;border-radius:11px;background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer;padding:0}" +
    ".da-bar button:hover:not(:disabled){background:rgba(255,255,255,.12)}.da-bar button:disabled{opacity:.3;cursor:default}.da-bar button svg{width:19px;height:19px}" +
    ".da-bar .da-kel{width:auto;min-width:36px;padding:0 6px;gap:4px;display:inline-flex;align-items:center}.da-bar .da-kel span{font-weight:600;white-space:nowrap}" +
    ".da-bar .da-son{padding:0 8px;display:flex;flex-direction:column;align-items:center;min-width:64px;max-width:240px;cursor:pointer;border-radius:10px}" +
    ".da-bar .da-son:hover{background:rgba(255,255,255,.08)}.da-bar .da-son b{font-variant-numeric:tabular-nums;font-size:14px}" +
    ".da-bar .da-son small{opacity:.7;font-size:11px;max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".da-bar .da-ch{width:1px;height:22px;background:rgba(255,255,255,.18);margin:0 3px}" +
    ".da-bar .da-mu{font-size:10.5px;opacity:.55;padding:0 6px;white-space:nowrap}" +
    "@media (max-width:640px){.da-bar .da-son small,.da-bar .da-kk,.da-bar .da-mu,.da-bar .da-ch2,.da-bar .da-kel span{display:none}.da-bar{gap:1px;padding:4px;bottom:8px}.da-bar button{width:34px;height:34px}.da-bar .da-son{min-width:48px;padding:0 4px}}" +
    ".da-oyna{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}" +
    ".da-oyna .da-kar{position:relative;width:min(720px,100%);max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:22px 22px 18px;border-radius:18px;" +
    "background:var(--bg-2,#151821);color:var(--text,#eef0f5);border:1px solid var(--line,rgba(255,255,255,.14));box-shadow:0 20px 60px rgba(0,0,0,.5);font:15px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".da-oyna h3{margin:0 40px 14px 0;font-size:18px}" +
    ".da-oyna .da-x{position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.18));background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer}" +
    ".da-oyna .da-x svg{width:18px;height:18px}" +
    ".da-oyna table{width:100%;border-collapse:collapse}.da-oyna td{padding:7px 6px;border-top:1px solid var(--line,rgba(255,255,255,.1));vertical-align:top}" +
    ".da-oyna kbd{display:inline-block;min-width:22px;padding:2px 7px;margin:0 2px 2px 0;border-radius:6px;border:1px solid var(--line-2,rgba(255,255,255,.25));background:var(--surface,rgba(255,255,255,.06));font:600 12.5px/1.4 ui-monospace,Consolas,monospace;text-align:center}" +
    ".da-ry{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}" +
    ".da-ry button{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--line,rgba(255,255,255,.14));background:var(--surface,rgba(255,255,255,.04));color:inherit;cursor:pointer;font:inherit;font-size:14px;line-height:1.35}" +
    ".da-ry button:hover{border-color:var(--accent,#ff6a2b)}.da-ry button.da-on{border-color:var(--accent,#ff6a2b);background:rgba(255,106,43,.12)}" +
    ".da-ry button b{flex:none;min-width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:var(--surface-2,rgba(255,255,255,.1));font-size:12px}" +
    ".da-parda{position:fixed;inset:0;z-index:110;background:#000;color:rgba(255,255,255,.35);display:grid;place-items:end center;padding:0 16px 28px;font:13px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:center;cursor:pointer}" +
    "@media print{.da-bar,.da-pro,.da-oyna,.da-parda,.da-suz{display:none!important}}";

  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (html != null) { n.innerHTML = html; } return n; }
  function tugma(cls, ik, nom) { var b = el("button", cls, IK[ik]); b.type = "button"; b.title = nom; b.setAttribute("aria-label", nom); return b; }
  function saqla(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function ol(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function ishga() {
    if (document.getElementById("presBtn") || document.querySelector(".da-bar")) { return; } // savodxonlik — o'z asboblari bor
    var asos = document.querySelector("main") || document.body;
    var sl = [].slice.call(asos.querySelectorAll("section.sec"));
    if (sl.length < 2) { sl = [].filter.call(asos.querySelectorAll("section"), function (s) { return s.parentNode === asos; }); }
    sl = sl.filter(function (s) { return !sl.some(function (o) { return o !== s && o.contains(s); }); });
    var BOSH = !/\/[123]_[^\/]+\/[^\/]*$/.test(decodeURIComponent(location.pathname)); // kurs bosh sahifasi (dars emas)
    if (sl.length < 2 && BOSH) { // qo'lda yasalgan bosh sahifalar: bo'limlarni sarlavhalar bo'yicha avtomatik slaydlarga ajratamiz
      var kont = document.querySelector(".ix, body > .wrap, body > .w");
      if (kont) {
        var gr = [], g = null;
        [].slice.call(kont.children).forEach(function (ch) {
          var tg = ch.tagName, c = ch.classList;
          if (/^(SCRIPT|STYLE|FOOTER|NOSCRIPT)$/.test(tg) || c.contains("ix-top") || c.contains("foot2") || c.contains("huquq")) { return; }
          var yangi = /^(H1|H2|HEADER)$/.test(tg) || c.contains("hub-hero") || c.contains("group-h") || c.contains("howto") ||
            (tg === "SECTION" && !(g && g.bosh && /^(H2)$/.test(g.bosh.tagName)));
          if (!g || yangi) { g = { bosh: ch, a: [] }; gr.push(g); }
          g.a.push(ch);
        });
        if (gr.length >= 2) {
          sl = gr.map(function (x) {
            var w = el("section", "da-avto"); x.bosh.parentNode.insertBefore(w, x.bosh);
            x.a.forEach(function (n) { w.appendChild(n); });
            var h = w.querySelector("h1,h2,.group-h,h3"); if (h) { w.setAttribute("data-toc", h.textContent.replace(/\s+/g, " ").trim()); }
            return w;
          });
          asos = kont;
        }
      }
    }
    if (sl.length < 2) { return; }
    var hero = asos.querySelector("header.hero, .hero");
    if (hero && !sl.some(function (s) { return s.contains(hero) || hero.contains(s); }) && (hero.compareDocumentPosition(sl[0]) & 4)) { sl.unshift(hero); }

    var st = el("style"); st.setAttribute("data-da", "1"); st.textContent = CSS; document.head.appendChild(st);
    var html = document.documentElement, body = document.body;
    if (asos !== body) {
      asos.classList.add("da-asos");
      if (asos.parentNode && asos.parentNode !== body) { asos.parentNode.classList.add("da-qobiq"); }
    }
    sl.forEach(function (s) {
      s.classList.add("da-slayd");
      for (var p = s.parentNode; p && p !== asos && p !== body; p = p.parentNode) { p.classList.add("da-ota"); }
    });
    function nomi(s, i) {
      var t = s.getAttribute("data-toc") || s.getAttribute("data-title");
      if (!t) { var h = s.querySelector("h1,h2,h3"); t = h ? h.textContent : ""; }
      t = (t || "").replace(/\s+/g, " ").trim();
      return t || (T.slayd + " " + (i + 1));
    }
    var NOM = sl.map(nomi);
    var temaBtn = document.getElementById("themeBtn") || document.querySelector("[data-theme-toggle]");
    var fsBor = !!(html.requestFullscreen || html.webkitRequestFullscreen);

    // ---- sahifa asboblar paneliga tugmalar (sahifada bor narsani takrorlamaymiz) ----
    var joy = document.querySelector(".topbar .actions, .ix-top .actions");
    if (!joy && document.querySelector(".ix-top")) { // eski bosh sahifa: tugmalar uchun joy yaratamiz
      joy = el("div", "actions"); var it = document.querySelector(".ix-top");
      var tb0 = document.getElementById("themeBtn"); if (tb0 && tb0.parentNode === it) { joy.appendChild(tb0); }
      it.appendChild(joy); joy.style.cssText = "display:flex;gap:8px;flex:none";
    }
    var qutiK = joy ? null : el("div", "da-suz");
    var cls = joy ? "icon-btn da-btn" : "da-btn";
    var bTaq = tugma(cls, "taq", T.taq), bFull = fsBor ? tugma(cls + " da-fs", "full", T.full) : null, bYor = tugma(cls + " da-yor", "yordam", T.yordam);
    var qoshiladi = [bTaq, bFull, bYor].filter(Boolean);
    if (BOSH && !(joy && joy.querySelector("a[href*='eduhakimov.github.io/']"))) { // kurs bosh sahifasi: muallif saytiga "uy" tugmasi
      var uy = el("a", cls, IK.uy); uy.href = "https://eduhakimov.github.io/"; uy.title = T.uy; uy.setAttribute("aria-label", T.uy); qoshiladi.unshift(uy);
    }
    if (joy) {
      if (joy.parentNode && joy.parentNode.classList) { joy.parentNode.classList.add("da-tb"); }
      var oldin = temaBtn && temaBtn.parentNode === joy ? temaBtn : null;
      qoshiladi.forEach(function (b) { joy.insertBefore(b, oldin); });
    } else {
      qoshiladi.forEach(function (b) { qutiK.appendChild(b); });
      body.appendChild(qutiK);
    }

    // ---- taqdimot paneli ----
    var pro = el("div", "da-pro"); body.appendChild(pro);
    var bar = el("div", "da-bar"); bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", T.taq.replace(/\s*\(.*\)$/, ""));
    var pOld = tugma("", "old", T.old), pKel = tugma("da-kel", "kel", T.kel);
    var son = el("div", "da-son", "<b></b><small></small>"); son.title = T.royxat; son.setAttribute("role", "button"); son.tabIndex = 0;
    var pKichik = tugma("da-kk", "kichik", T.kichik), pKatta = tugma("da-kk", "katta", T.katta);
    var pRoy = tugma("", "royxat", T.royxat), pParda = tugma("", "parda", T.parda);
    var pFull = fsBor ? tugma("", "full", T.full) : null, pTema = temaBtn ? tugma("", "tema", T.tema) : null, pChiq = tugma("", "chiq", T.chiq);
    [pOld, son, pKel, el("span", "da-ch"), pKichik, pKatta, el("span", "da-ch da-ch2"), pRoy, pParda, pFull, pTema, pChiq, el("span", "da-mu", "© Hakimov B.M.")]
      .forEach(function (x) { if (x) { bar.appendChild(x); } });
    body.appendChild(bar);

    var keyingi = document.querySelector(".pager a.next, a.next[href], .lnav + .lnav, a[rel=next]");
    var joriy = 0, taq = false, k = parseFloat(ol("da-k")) || 1.15;
    function kQoy(v) { k = Math.max(0.8, Math.min(1.9, Math.round(v * 100) / 100)); html.style.setProperty("--da-k", k); saqla("da-k", String(k)); }
    kQoy(k);

    function tepaga() { try { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); } catch (e) { window.scrollTo(0, 0); } }
    function qaytaChiz() { try { window.dispatchEvent(new Event("resize")); } catch (e) { } }
    function korsat(i, yon) {
      i = Math.max(0, Math.min(sl.length - 1, i));
      sl[joriy].classList.remove("da-joriy");
      joriy = i;
      sl[i].classList.add("da-joriy");
      son.querySelector("b").textContent = (i + 1) + " / " + sl.length;
      son.querySelector("small").textContent = NOM[i];
      pOld.disabled = i === 0;
      var oxir = i === sl.length - 1;
      if (oxir && keyingi) { pKel.disabled = false; pKel.title = T.kelDars; pKel.innerHTML = "<span>" + T.kelDars + "</span>" + IK.kel; }
      else { pKel.disabled = oxir; pKel.title = T.kel; pKel.innerHTML = IK.kel; }
      pro.style.width = ((i + 1) / sl.length * 100) + "%";
      if (yon !== false) { tepaga(); }
      requestAnimationFrame(qaytaChiz);
      uygot();
    }
    function korinadigan() {
      var eng = 0;
      sl.forEach(function (s, i) { if (s.getBoundingClientRect().top <= 120) { eng = i; } });
      return eng;
    }
    function kir(i) {
      if (taq) { return; }
      var bosh = i == null ? korinadigan() : i;
      taq = true; html.classList.add("da-taq"); body.classList.add("da-taq");
      sl.forEach(function (s) { s.classList.remove("da-joriy"); });
      joriy = bosh; korsat(bosh);
    }
    function chiq() {
      if (!taq) { return; }
      taq = false; html.classList.remove("da-taq"); body.classList.remove("da-taq");
      sl[joriy].classList.remove("da-joriy");
      oynaYop();
      requestAnimationFrame(function () { qaytaChiz(); try { sl[joriy].scrollIntoView({ block: "start", behavior: "instant" }); } catch (e) { sl[joriy].scrollIntoView(); } });
    }
    function almashtir() { if (taq) { chiq(); } else { kir(); } }
    function keyingiSlayd() {
      if (joriy < sl.length - 1) { korsat(joriy + 1); }
    }
    function oldingiSlayd() { if (joriy > 0) { korsat(joriy - 1); } }

    // To'liq ekran
    function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
    function fullAlmash() {
      if (!fsBor) { return; }
      if (!fsEl()) { var r = (html.requestFullscreen || html.webkitRequestFullscreen).call(html); if (r && r.catch) { r.catch(function () { }); } }
      else { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
    }
    function fsYangila() { var on = !!fsEl(); [bFull, pFull].forEach(function (b) { if (b) { b.innerHTML = on ? IK.fullYop : IK.full; b.setAttribute("aria-pressed", on ? "true" : "false"); } }); }
    document.addEventListener("fullscreenchange", fsYangila); document.addEventListener("webkitfullscreenchange", fsYangila);

    function tema() { if (temaBtn) { temaBtn.click(); requestAnimationFrame(qaytaChiz); } }

    // Oynalar: yordam, slaydlar ro'yxati, parda
    var oyna = null;
    function oynaYop() { if (oyna) { oyna.remove(); oyna = null; } }
    function oynaOch(sarl, ichi) {
      oynaYop();
      oyna = el("div", "da-oyna"); oyna.setAttribute("role", "dialog"); oyna.setAttribute("aria-modal", "true"); oyna.setAttribute("aria-label", sarl);
      var kar = el("div", "da-kar", "<h3>" + sarl + "</h3>"); var x = tugma("da-x", "chiq", T.yopish);
      x.onclick = oynaYop; kar.appendChild(x); kar.appendChild(ichi); oyna.appendChild(kar);
      oyna.addEventListener("click", function (e) { if (e.target === oyna) { oynaYop(); } });
      body.appendChild(oyna); x.focus();
    }
    function yordam() {
      var t = el("table");
      T.q.forEach(function (r) { var tr = el("tr"); tr.innerHTML = "<td>" + r[0].split(" ").map(function (z) { return "<kbd>" + z + "</kbd>"; }).join(" ") + "</td><td>" + r[1] + "</td>"; t.appendChild(tr); });
      oynaOch(T.qisqa, t);
    }
    function royxat() {
      var g = el("div", "da-ry");
      var on = taq ? joriy : korinadigan();
      NOM.forEach(function (n, i) {
        var b = el("button", i === on ? "da-on" : ""); b.type = "button";
        b.innerHTML = "<b>" + (i + 1) + "</b><span></span>"; b.querySelector("span").textContent = n;
        b.onclick = function () { oynaYop(); if (taq) { korsat(i); } else { kir(i); } };
        g.appendChild(b);
      });
      oynaOch(T.bolimlar, g);
      var a = g.querySelector(".da-on"); if (a) { a.focus(); }
    }
    var parda = null;
    function pardaAlmash() {
      if (parda) { parda.remove(); parda = null; return; }
      parda = el("div", "da-parda"); parda.textContent = T.pardaM; parda.setAttribute("role", "button");
      parda.addEventListener("click", pardaAlmash);
      body.appendChild(parda);
    }

    // Tugmalar
    bTaq.onclick = function () { kir(); };
    if (bFull) { bFull.onclick = fullAlmash; }
    bYor.onclick = yordam;
    pOld.onclick = oldingiSlayd;
    pKel.onclick = function () {
      if (joriy === sl.length - 1 && keyingi) { try { sessionStorage.setItem("da-taq", "1"); } catch (e) { } location.href = keyingi.href; return; }
      keyingiSlayd();
    };
    son.onclick = royxat; son.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); royxat(); } };
    pRoy.onclick = royxat; pParda.onclick = pardaAlmash; pChiq.onclick = chiq;
    pKatta.onclick = function () { kQoy(k + 0.1); qaytaChiz(); };
    pKichik.onclick = function () { kQoy(k - 0.1); qaytaChiz(); };
    if (pFull) { pFull.onclick = fullAlmash; }
    if (pTema) { pTema.onclick = tema; }

    // Panel tinch turganda xiralashadi
    var tT = null;
    function uygot() { bar.classList.remove("da-tinch"); clearTimeout(tT); tT = setTimeout(function () { if (taq && !bar.matches(":hover")) { bar.classList.add("da-tinch"); } }, 3000); }
    document.addEventListener("mousemove", function () { if (taq) { uygot(); } }, { passive: true });

    // Ichki havolalar (#bo'lim) taqdimotda shu slaydni ochadi
    function hashGa() {
      if (!taq || !location.hash) { return; }
      var t = null; try { t = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { }
      if (!t) { return; }
      for (var i = 0; i < sl.length; i++) { if (sl[i] === t || sl[i].contains(t)) { if (i !== joriy) { korsat(i, false); } t.scrollIntoView && t.scrollIntoView(); return; } }
    }
    window.addEventListener("hashchange", hashGa);

    // Klaviatura
    function maydon(n) {
      if (!n || n.nodeType !== 1) { return false; }
      return /^(input|textarea|select)$/i.test(n.tagName) || n.isContentEditable || !!(n.closest && n.closest("[contenteditable=''],[contenteditable=true],[data-keys],[role=slider],[role=textbox],.CodeMirror,.cm-editor,.monaco-editor"));
    }
    document.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) { return; }
      if (parda) { e.preventDefault(); pardaAlmash(); return; }
      var key = e.key;
      if (oyna) { if (key === "Escape") { e.preventDefault(); oynaYop(); } return; }
      if (maydon(e.target)) { return; }
      if (document.querySelector(".ks-ogoh, .ks-video, .ks-oyna, [class*='ks-modal']")) { return; }
      var kk = key.length === 1 ? key.toLowerCase() : key;
      var ish = true;
      if (taq) {
        if (key === "ArrowRight" || key === "PageDown") { keyingiSlayd(); }
        else if (key === "ArrowLeft" || key === "PageUp") { oldingiSlayd(); }
        else if (key === "Home") { korsat(0); }
        else if (key === "End") { korsat(sl.length - 1); }
        else if (key === "Escape") { chiq(); }
        else if (kk === "+" || kk === "=") { kQoy(k + 0.1); qaytaChiz(); }
        else if (kk === "-" || kk === "_") { kQoy(k - 0.1); qaytaChiz(); }
        else { ish = false; }
      } else {
        if (key === "ArrowRight" || key === "ArrowLeft") {
          var i = korinadigan() + (key === "ArrowRight" ? 1 : -1);
          if (key === "ArrowLeft" && sl[korinadigan()].getBoundingClientRect().top < -40) { i += 1; }
          i = Math.max(0, Math.min(sl.length - 1, i));
          sl[i].scrollIntoView({ block: "start", behavior: "smooth" });
        } else { ish = false; }
      }
      if (!ish) {
        ish = true;
        if (kk === "p" || kk === "з" ) { almashtir(); }
        else if (kk === "f" || kk === "а") { fullAlmash(); }
        else if ((kk === "t" || kk === "е") && temaBtn) { tema(); }
        else if (kk === "b" || kk === "и") { pardaAlmash(); }
        else if (kk === "g" || kk === "п") { royxat(); }
        else if (kk === "?" || (kk === "/" && e.shiftKey)) { yordam(); }
        else { ish = false; }
      }
      if (ish) { e.preventDefault(); if (taq) { uygot(); } }
    });

    // Sensorli ekran: taqdimotda chapga/o'ngga surish
    var tx = null, ty = 0;
    document.addEventListener("touchstart", function (e) {
      if (!taq || e.touches.length !== 1 || (e.target.closest && e.target.closest("canvas,input,textarea,select,.widget,.stage,[draggable=true],.da-bar"))) { tx = null; return; }
      tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (tx == null || !taq) { return; }
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) { if (dx < 0) { keyingiSlayd(); } else { oldingiSlayd(); } }
    }, { passive: true });

    // Oldingi darsdan "Keyingi dars" bilan kelinsa — taqdimot davom etadi
    var davom = null; try { davom = sessionStorage.getItem("da-taq"); sessionStorage.removeItem("da-taq"); } catch (e) { }
    if (davom === "1") { kir(0); }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", ishga); } else { ishga(); }
})();
/* ===ASBOBLAR_OXIRI=== */

/* GoatCounter: tashriflar statistikasi (cookie ishlatmaydi) */
(function () {
  if (!/github\.io$/.test(location.hostname) || document.querySelector("script[data-goatcounter]")) return;
  var s = document.createElement("script");
  s.async = true; s.src = "https://gc.zgo.at/count.js";
  s.setAttribute("data-goatcounter", "https://eduhakimov.goatcounter.com/count");
  document.head.appendChild(s);
})();

(function(){var s=document.createElement("script");s.src="https://eduhakimov.github.io/eh-uy.js";s.defer=true;document.head.appendChild(s);})(); /* eh-uy: yagona Bosh sahifa tugmasi */
