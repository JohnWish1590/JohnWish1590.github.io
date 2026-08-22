/* 作品瀑布流（随机错落：软件卡 + 记录卡 + 照片）
 * 纯静态、零构建、零外链。照片清单见 photos.json（最多随机展示 20 张）。
 * 照片上传由站长在对话中代发，不在站点提供自助入口。 */
(function () {
  "use strict";
  var MAX_PHOTOS = 20;
  var cols = [
    document.getElementById("col1"),
    document.getElementById("col2"),
    document.getElementById("col3")
  ];

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function photoCard(p) {
    var d = document.createElement("div");
    d.className = "photo";
    var img = document.createElement("img");
    img.src = p.file;
    img.alt = p.date || "";
    img.loading = "lazy";
    d.appendChild(img);
    if (p.date) {
      var c = document.createElement("div");
      c.className = "cap";
      c.innerHTML = '<span class="date">' + p.date + "</span>";
      d.appendChild(c);
    }
    return d;
  }

  /* 采样图片亮度：亮图用黑字（加 .photo--light），暗图默认白字 */
  function isBright(img, cb) {
    try {
      var w = 64, h = 64;
      var cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      var data = ctx.getImageData(0, 0, w, h).data;
      var sum = 0, n = 0;
      for (var i = 0; i < data.length; i += 4) {
        // 感知亮度权重（人眼对绿敏感）
        var lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        sum += lum; n++;
      }
      cb(n ? sum / n > 145 : false);
    } catch (e) {
      cb(false); // 跨域或异常时默认白字
    }
  }

  function watchBrightness(photoEl) {
    if (photoEl.dataset.brightnessDone) return;
    var img = photoEl.querySelector("img");
    if (!img) return;
    var run = function () {
      if (photoEl.dataset.brightnessDone) return;
      photoEl.dataset.brightnessDone = "1";
      isBright(img, function (bright) {
        if (bright) photoEl.classList.add("photo--light");
      });
    };
    if (img.complete && img.naturalWidth) run();
    else img.addEventListener("load", run);
  }

  function detectAllBrightness() {
    for (var c = 0; c < cols.length; c++) {
      var phs = cols[c].querySelectorAll(".photo");
      for (var k = 0; k < phs.length; k++) watchBrightness(phs[k]);
    }
  }

  var photos = [];

  function clearPhotos() {
    for (var c = 0; c < cols.length; c++) {
      var phs = cols[c].querySelectorAll(".photo");
      for (var k = 0; k < phs.length; k++) phs[k].remove();
    }
  }

  /* 获取列的估算高度（已有内容） */
  function getColHeight(ci) {
    return cols[ci].scrollHeight || cols[ci].offsetHeight || 0;
  }

  /* 找到当前最短的列索引 */
  function shortestCol() {
    var h0 = getColHeight(0), h1 = getColHeight(1), h2 = getColHeight(2);
    return (h0 <= h1 && h0 <= h2) ? 0 : (h1 <= h2 ? 1 : 2);
  }

  /* 渲染：把 HTML 写死的卡片 + 照片统一收集，按 data-h 估算高度，最矮列优先分配 */
  function render() {
    // 1. 收集所有需要动态分配的元素（HTML 写死的卡片 + 照片）
    var items = [];

    // HTML 写死的卡片（含 data-h 标记，全高=2 半高=1）
    for (var c = 0; c < cols.length; c++) {
      var cards = cols[c].querySelectorAll(".card[data-h]");
      for (var k = 0; k < cards.length; k++) {
        items.push({ el: cards[k], h: parseInt(cards[k].getAttribute("data-h"), 10) || 2 });
      }
    }

    // 照片（.photo 无 data-h，按图片真实比例估算高度单位）
    var photoEls = [];
    for (var c2 = 0; c2 < cols.length; c2++) {
      var phs = cols[c2].querySelectorAll(".photo");
      for (var k2 = 0; k2 < phs.length; k2++) photoEls.push(phs[k2]);
    }

    clearPhotos();

    if (!photos.length) { detectAllBrightness(); return; }
    var count = Math.min(photos.length, MAX_PHOTOS);
    var picked = shuffle(photos.slice()).slice(0, count);
    if (!picked.length) { detectAllBrightness(); return; }

    // 预加载图片，拿到真实宽高比后折算成高度单位（全高=2，半高=1）
    var loaded = [];
    var pending = picked.length;
    picked.forEach(function (p, idx) {
      var img = new Image();
      img.onload = function () {
        var ratio = img.naturalHeight / img.naturalWidth;
        loaded[idx] = { entry: p, h: ratio >= 1 ? 2 : 1 };
        pending--;
        if (pending === 0) distribute();
      };
      img.onerror = function () {
        loaded[idx] = { entry: p, h: 2 };
        pending--;
        if (pending === 0) distribute();
      };
      img.src = p.file;
    });

    // 最矮列优先：维护三列高度累加，每次把元素塞到最短列末尾
    var colHeights = [0, 0, 0];

    function placeAt(colIdx, el) {
      cols[colIdx].appendChild(el);
    }

    function shortestCol() {
      var m = Math.min(colHeights[0], colHeights[1], colHeights[2]);
      for (var i = 0; i < 3; i++) if (colHeights[i] === m) return i;
      return 0;
    }

    function distribute() {
      // 卡片 + 照片 混合成一个池，随机洗牌（保持整体随机错落感）
      var pool = items.concat(loaded.map(function (x) {
        return { el: photoCard(x.entry), h: x.h };
      }));
      pool = shuffle(pool);

      // 大的先放，贪心更准
      pool.sort(function (a, b) { return b.h - a.h; });

      for (var i = 0; i < pool.length; i++) {
        var ci = shortestCol();
        placeAt(ci, pool[i].el);
        colHeights[ci] += pool[i].h;
      }
      detectAllBrightness();
    }
  }

  /* 整卡点击：有 data-article 走记录弹窗，有 data-href 跳外链（卡片内链接自行处理） */
  document.addEventListener("click", function (e) {
    if (e.target.closest("a")) return;
    var logCard = e.target.closest(".card--log");
    if (logCard) { openLog(logCard); return; }
    var card = e.target.closest(".card");
    if (!card) return;
    var href = card.getAttribute("data-href");
    if (href) window.open(href, "_blank", "noopener");
  });

  /* 照片点击 → 打开原图灯箱；点击灯箱 → 关闭回到页面 */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  document.addEventListener("click", function (e) {
    var ph = e.target.closest(".photo");
    if (!ph) return;
    if (e.target.closest("a")) return;
    var img = ph.querySelector("img");
    if (!img) return;
    lightboxImg.src = img.src;
    lightbox.hidden = false;
  });
  lightbox.addEventListener("click", function () {
    lightbox.hidden = true;
    lightboxImg.src = "";
  });

  /* 记录卡弹窗：iframe 嵌原文 + 关闭钮 + 右下角日期 */
  var logbox = document.getElementById("logbox");
  var logboxFrame = document.getElementById("logboxFrame");
  var logboxDate = document.getElementById("logboxDate");
  var logboxClose = document.getElementById("logboxClose");
  function openLog(card) {
    var src = card.getAttribute("data-article");
    var date = card.querySelector(".cap .date");
    if (!src) return;
    logboxFrame.src = src;
    logboxDate.textContent = date ? date.textContent : "";
    logbox.hidden = false;
  }
  function closeLog() {
    logbox.hidden = true;
    logboxFrame.src = "";
    logboxDate.textContent = "";
  }
  logboxClose.addEventListener("click", closeLog);

  /* ---------- 随机名言（Hero 区） ---------- */
  var heroQuote = document.getElementById("heroQuote");
  fetch("quotes.json")
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (arr) {
      if (Array.isArray(arr) && arr.length && heroQuote) {
        heroQuote.textContent = arr[Math.floor(Math.random() * arr.length)];
      }
    })
    .catch(function () {});

  fetch("photos.json")
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (data) { photos = Array.isArray(data) ? data : []; render(); })
    .catch(function () { detectAllBrightness(); });
})();
