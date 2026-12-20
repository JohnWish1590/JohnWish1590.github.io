const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const photos = [
  ['20260725_193318', '夕阳下，两个人在水边并肩而坐'],
  ['20260710_195947', '晚霞里，一个人撑船经过水面'],
  ['20260715_193002', '夜色里亮起的窗口和水中倒影'],
  ['20260702_080737', '两个孩子并肩穿过清晨的树荫'],
  ['20260802_185132', '云层下一轮红日落向远岸'],
  ['20260708_191238', '红云和远岸的剪影']
].map(([id, alt]) => ({
  src: 'photos/IMG_' + id + '.jpg',
  alt,
  date: [id.slice(0,4),id.slice(4,6),id.slice(6,8)].join('.')
}));

const front = $('.front');
const viewer = $('#viewer');
const cinema = $('#cinema');
const video = cinema.querySelector('video');
const archive = $('#archive');
const pad = n => String(n).padStart(2, '0');
let coverIndex = 0;
let viewIndex = 0;

function showPhoto(index, fullscreen) {
  const i = (index + photos.length) % photos.length;
  const frame = fullscreen ? viewer : $('.exhibit');
  const img = fullscreen ? viewer.querySelector('img') : front.querySelector('img');
  const photo = photos[i];
  img.src = photo.src;
  img.alt = photo.alt;
  frame.querySelector('time').textContent = photo.date;
  frame.querySelector('.count').innerHTML = pad(i+1) + '<b></b><span>' + pad(photos.length) + '</span>';
  if (fullscreen) {
    viewIndex = i;
    if (!viewer.open) viewer.showModal();
  } else {
    coverIndex = i;
    $('.behind img').src = photos[(i+1) % photos.length].src;
    front.classList.toggle('wide', img.naturalWidth > img.naturalHeight);
  }
}

front.querySelector('img').onload = e => {
  front.classList.toggle('wide', e.target.naturalWidth > e.target.naturalHeight);
};
showPhoto(0, false);
function step(delta) {
  if (viewer.open) return showPhoto(viewIndex + delta, true);
  showPhoto(coverIndex + delta, false);
  front.classList.remove('turn');
  requestAnimationFrame(() => front.classList.add('turn'));
}
front.onanimationend = () => front.classList.remove('turn');
front.onclick = () => showPhoto(coverIndex, true);
$('#albumOpen').onclick = () => showPhoto(0, true);
$$('[data-photo]').forEach(btn => {
  btn.onclick = () => showPhoto(Number(btn.dataset.photo), true);
});
$$('[data-move]').forEach(btn => btn.onclick = () => step(Number(btn.dataset.move)));
viewer.querySelector('img').onclick = () => step(1);
document.addEventListener('keydown', e => {
  if (!viewer.open && !e.target.closest('.exhibit')) return;
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});

for (const el of [front, viewer.querySelector('img')]) {
  let start;
  el.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  el.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      e.preventDefault();
      step(dx < 0 ? 1 : -1);
    }
    start = null;
  }, {passive:false});
}

$$('.projects h3 a').forEach(a => $('#workList').append(a.cloneNode(true)));
$('#archiveOpen').onclick = () => archive.showModal();
$$('.monitors button').forEach(screen => {
  screen.onclick = () => screen.setAttribute('aria-pressed', screen.getAttribute('aria-pressed') !== 'true');
});
$$('[data-film]').forEach(btn => {
  btn.onclick = () => {
    video.src = 'works/' + btn.dataset.film + '.mp4';
    cinema.showModal();
    video.play().catch(() => { /* Native controls allow manual playback. */ });
  };
});
cinema.onclose = () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
};
$$('dialog').forEach(dialog => {
  dialog.querySelector('.dismiss').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    const rect = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom)) dialog.close();
  });
});

// Count one view per public homepage load. Local previews and sub-sites are excluded.
if (location.origin === 'https://johnwish1590.github.io' &&
    ['/', '/index.html'].includes(location.pathname)) {
  fetch('https://johnwish-site-visits.johnwish1590.workers.dev/visit', { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true })
    .catch(() => {}); // Statistics must never block the page.
}
