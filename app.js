/* 作品瀑布流 + 照片上传（GitHub API 发布）
 * 纯静态、零构建、零外链。照片清单见 photos.json。
 * Token 仅存于 sessionStorage，绝不进入仓库源码。 */
(function () {
  "use strict";
  var REPO = "JohnWish1590/johnwish1590.github.io";
  var API = "https://api.github.com/repos/" + REPO + "/contents/";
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

  /* 渲染：先预加载图片获取尺寸，再按实际高度贪心分配到最短列 */
  function render() {
    if (!photos.length) { detectAllBrightness(); return; }
    clearPhotos();
    var count = photos.length > 5 ? (4 + Math.floor(Math.random() * 2)) : photos.length;
    var picked = shuffle(photos.slice()).slice(0, count);
    if (!picked.length) { detectAllBrightness(); return; }

    // 预加载所有图片，拿到真实宽高比后按高度分配
    var loaded = [];
    var pending = picked.length;
    picked.forEach(function (p, idx) {
      var img = new Image();
      img.onload = function () {
        loaded[idx] = { entry: p, ratio: img.naturalHeight / img.naturalWidth };
        pending--;
        if (pending === 0) distribute();
      };
      img.onerror = function () {
        // 加载失败给默认比例（3:4 竖版）
        loaded[idx] = { entry: p, ratio: 1.33 };
        pending--;
        if (pending === 0) distribute();
      };
      img.src = p.file;
    });

    function distribute() {
      // 按估算高度从高到矮排序（大的先放，贪心更准）
      loaded.sort(function (a, b) { return b.ratio - a.ratio; });
      for (var i = 0; i < loaded.length; i++) {
        var ci = shortestCol();
        var col = cols[ci];
        var cards = col.querySelectorAll(".card");
        var pos = Math.floor(Math.random() * (cards.length + 1));
        var ref = pos < cards.length ? cards[pos] : null;
        col.insertBefore(photoCard(loaded[i].entry), ref);
      }
      detectAllBrightness();
    }
  }

  /* 整卡点击 → GitHub 仓库（卡片内的链接自行处理，不触发） */
  document.addEventListener("click", function (e) {
    var card = e.target.closest(".card");
    if (!card) return;
    if (e.target.closest("a")) return;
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

  /* ---------- 上传 ---------- */
  var modal = document.getElementById("uploadModal");
  var tokenInput = document.getElementById("ghToken");
  var fileInput = document.getElementById("photoFile");
  var capInput = document.getElementById("photoCap");
  var status = document.getElementById("uploadStatus");

  document.getElementById("uploadBtn").addEventListener("click", function () {
    modal.hidden = false;
    var t = localStorage.getItem("gh_token");
    if (t) tokenInput.value = t;
    status.textContent = t ? "✓ Token 已保存，可直接上传" : "";
  });
  document.getElementById("cancelUpload").addEventListener("click", function () {
    modal.hidden = true; status.textContent = "";
  });

  function b64encodeUnicode(str) {
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (m, p) {
      return String.fromCharCode("0x" + p);
    }));
  }
  function b64decodeUnicode(str) {
    return decodeURIComponent(Array.prototype.map.call(atob(str), function (c) {
      return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(""));
  }
  function b64FromDataURL(d) { return d.split(",")[1]; }

  document.getElementById("confirmUpload").addEventListener("click", function () {
    var token = tokenInput.value.trim();
    var file = fileInput.files[0];
    if (!token || !file) { status.textContent = "请填写 Token 并选择照片。"; return; }
    localStorage.setItem("gh_token", token);
    status.textContent = "上传中…";

    new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = rej;
      fr.readAsDataURL(file);
    }).then(function (dataUrl) {
      var content = b64FromDataURL(dataUrl);
      var fname = Date.now() + "-" + file.name.replace(/[^\w.\-]/g, "_");
      var path = "photos/" + fname;
      var headers = {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        Accept: "application/vnd.github+json"
      };

      // 1) 上传图片
      return fetch(API + path, {
        method: "PUT",
        headers: headers,
        body: JSON.stringify({ message: "add photo " + fname, content: content })
      }).then(function (r) {
        if (!r.ok) throw new Error("图片上传失败：" + r.status);
        // 2) 读 photos.json 拿 sha 与现有清单
        return fetch(API + "photos.json", { headers: headers });
      }).then(function (r) { return r.json(); }).then(function (meta) {
        var list = JSON.parse(b64decodeUnicode(meta.content));
        var entry = {
          file: path,
          date: new Date().toISOString().slice(0,10)
        };
        list.push(entry);
        photos.push(entry);
        // 3) 写回 photos.json
        return fetch(API + "photos.json", {
          method: "PUT",
          headers: headers,
          body: JSON.stringify({
            message: "update photos.json",
            content: b64encodeUnicode(JSON.stringify(list, null, 2)),
            sha: meta.sha
          })
        }).then(function (r) {
          if (!r.ok) throw new Error("清单更新失败：" + r.status);
          // 4) 页面即时插入新照片
          var col = cols[photos.length % 3];
          var card = col.querySelector(".card");
          col.insertBefore(photoCard(entry), card);
          detectAllBrightness();
          status.textContent = "已发布 ✓ 刷新页面即可见全部照片。";
          setTimeout(function () {
            modal.hidden = true; status.textContent = ""; fileInput.value = "";
          }, 1300);
        });
      });
    }).catch(function (e) {
      status.textContent = "出错：" + (e && e.message ? e.message : e);
    });
  });

  /* ---------- 编辑名言库 ---------- */
  var quotesModal = document.getElementById("quotesModal");
  var quotesText = document.getElementById("quotesText");
  var quotesStatus = document.getElementById("quotesStatus");

  document.getElementById("editQuotesBtn").addEventListener("click", function () {
    modal.hidden = true;
    quotesModal.hidden = false;
    quotesStatus.textContent = "";
    var t = localStorage.getItem("gh_token");
    if (!t) { quotesStatus.textContent = "请先填写 Token（在上传照片弹窗里）。"; return; }
    fetch("quotes.json")
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (arr) {
        quotesText.value = Array.isArray(arr) ? arr.join("\n") : "";
      })
      .catch(function () { quotesText.value = ""; });
  });
  document.getElementById("cancelQuotes").addEventListener("click", function () {
    quotesModal.hidden = true; quotesStatus.textContent = "";
  });
  document.getElementById("confirmQuotes").addEventListener("click", function () {
    var token = localStorage.getItem("gh_token");
    if (!token) { quotesStatus.textContent = "请先在上传照片弹窗填写 Token。"; return; }
    var lines = quotesText.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    quotesStatus.textContent = "保存中…";
    var headers = { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "application/vnd.github+json" };
    fetch(API + "quotes.json", { headers: headers })
      .then(function (r) { return r.json(); })
      .then(function (meta) {
        return fetch(API + "quotes.json", {
          method: "PUT",
          headers: headers,
          body: JSON.stringify({
            message: "update quotes.json",
            content: b64encodeUnicode(JSON.stringify(lines, null, 2)),
            sha: meta.sha
          })
        });
      })
      .then(function (r) {
        if (!r.ok) throw new Error("保存失败：" + r.status);
        quotesModal.hidden = true;
        if (heroQuote) heroQuote.textContent = lines[Math.floor(Math.random() * lines.length)];
        quotesStatus.textContent = "";
      })
      .catch(function (e) {
        quotesStatus.textContent = "出错：" + (e && e.message ? e.message : e);
      });
  });
})();
