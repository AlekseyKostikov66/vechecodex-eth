// ========== Основная логика ==========
(function () {
'use strict';
/* ---------- Тема ---------- */
var root = document.documentElement;
var toggle = document.querySelector('.theme-toggle');
if (toggle) {
toggle.addEventListener('click', function () {
var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
root.setAttribute('data-theme', next);
try { localStorage.setItem('vc-theme', next); } catch (e) {}
});
}
/* ---------- Прогресс чтения ---------- */
var bar = document.getElementById('progress');
function updateProgress() {
if (!bar) return;
var doc = document.documentElement;
var max = doc.scrollHeight - window.innerHeight;
var ratio = max > 0 ? window.scrollY / max : 0;
ratio = Math.min(1, Math.max(0, ratio));
bar.style.transform = 'scaleX(' + ratio + ')';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();
/* ---------- Содержание: текущий раздел ---------- */
var links = Array.prototype.slice.call(document.querySelectorAll('.toc-list a'));
var byId = {};
links.forEach(function (a) {
var href = a.getAttribute('href') || '';
if (href.charAt(0) === '#') byId[href.slice(1)] = a;
});
var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
function setCurrent(id) {
links.forEach(function (a) { a.removeAttribute('aria-current'); });
if (byId[id]) byId[id].setAttribute('aria-current', 'true');
}
var supportsIO = 'IntersectionObserver' in window;
if (supportsIO) {
var spy = new IntersectionObserver(function (entries) {
entries.forEach(function (entry) {
if (entry.isIntersecting) setCurrent(entry.target.id);
});
}, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });
sections.forEach(function (s) { spy.observe(s); });
/* ---------- Появление блоков ---------- */
var reveal = new IntersectionObserver(function (entries) {
entries.forEach(function (entry) {
if (entry.isIntersecting) {
entry.target.classList.add('is-in');
reveal.unobserve(entry.target);
}
});
}, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) {
reveal.observe(el);
});
} else {
Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) {
el.classList.add('is-in');
});
if (sections.length) setCurrent(sections[0].id);
}
/* ---------- Плавный переход к якорю без «прыжка» ---------- */
links.forEach(function (a) {
a.addEventListener('click', function () {
var id = (a.getAttribute('href') || '').slice(1);
if (byId[id]) setCurrent(id);
});
});
})();

// ========== Слайдер VecheCodex ==========
(function() {
const track = document.getElementById('vcSliderTrack');
const slides = document.querySelectorAll('.vc-slide');
const prevBtn = document.getElementById('vcPrev');
const nextBtn = document.getElementById('vcNext');
const dotsContainer = document.getElementById('vcDots');
const counterCurrent = document.getElementById('vcCurrent');
const counterTotal = document.getElementById('vcTotal');
const progressBar = document.getElementById('vcProgress');
const slider = document.getElementById('vcSlider');
const totalSlides = slides.length;
if (!track || !slider || !dotsContainer || !prevBtn || !nextBtn || !counterCurrent || !progressBar || totalSlides === 0) return;
const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
let currentIndex = 0;
const autoplayInterval = 6000;
let autoplayTimer = null;
let progressTimer = null;
let progressWidth = 0;
let isPaused = false;
// Создание точек
for (let i = 0; i < totalSlides; i++) {
const dot = document.createElement('button');
dot.type = 'button';
dot.className = 'vc-dot' + (i === 0 ? ' active' : '');
dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
dot.addEventListener('click', () => goToSlide(i));
dotsContainer.appendChild(dot);
}
const dots = document.querySelectorAll('.vc-dot');
function updateSlider() {
track.style.transform = `translateX(-${currentIndex * 100}%)`;
dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
counterCurrent.textContent = String(currentIndex + 1).padStart(2, '0');
}
function next() {
currentIndex = (currentIndex + 1) % totalSlides;
updateSlider();
resetAutoplay();
}
function prev() {
currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
updateSlider();
resetAutoplay();
}
function goToSlide(index) {
currentIndex = index;
updateSlider();
resetAutoplay();
}
function startAutoplay() {
progressWidth = 0;
progressBar.style.width = '0%';
progressTimer = setInterval(() => {
if (!isPaused) {
progressWidth += (100 / (autoplayInterval / 100));
progressBar.style.width = progressWidth + '%';
}
}, 100);
autoplayTimer = setInterval(() => {
if (!isPaused) next();
}, autoplayInterval);
}
function stopAutoplay() {
clearInterval(autoplayTimer);
clearInterval(progressTimer);
progressBar.style.width = '0%';
}
function resetAutoplay() {
stopAutoplay();
startAutoplay();
}
// События
prevBtn.addEventListener('click', prev);
nextBtn.addEventListener('click', next);
document.addEventListener('keydown', (e) => {
if (!slider.contains(document.activeElement)) return;
if (e.key === 'ArrowLeft') prev();
if (e.key === 'ArrowRight') next();
});
slider.addEventListener('mouseenter', () => isPaused = true);
slider.addEventListener('mouseleave', () => isPaused = false);
// Свайпы (только горизонтальные жесты)
let touchStartX = 0;
let touchStartY = 0;
slider.addEventListener('touchstart', (e) => {
touchStartX = e.changedTouches[0].clientX;
touchStartY = e.changedTouches[0].clientY;
}, { passive: true });
slider.addEventListener('touchend', (e) => {
const dx = touchStartX - e.changedTouches[0].clientX;
const dy = e.changedTouches[0].clientY - touchStartY;
if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) dx > 0 ? next() : prev();
}, { passive: true });
// Пауза автоплея, пока вкладка скрыта
document.addEventListener('visibilitychange', () => {
if (document.hidden) stopAutoplay();
else if (!reduceMotion) startAutoplay();
});
// Инициализация
updateSlider();
if (counterTotal) counterTotal.textContent = String(totalSlides).padStart(2, '0');
if (!reduceMotion) startAutoplay();
})();

// ========== Кнопка "Наверх" ==========
(function() {
const btn = document.getElementById('scrollTopBtn');
if (!btn) return;
window.addEventListener('scroll', function() {
if (window.scrollY > 300) {
btn.classList.add('is-visible');
} else {
btn.classList.remove('is-visible');
}
}, { passive: true });
btn.addEventListener('click', function() {
window.scrollTo({
top: 0,
behavior: 'smooth'
});
});
})();

// ========== Липкое меню для смартфонов ==========
(function () {
var nav   = document.getElementById('mobileNav');
var btn   = document.getElementById('mobileNavToggle');
var panel = document.getElementById('mobileNavPanel');
var list  = document.getElementById('mobileNavList');
var numEl = document.getElementById('mobileNavNum');
var titEl = document.getElementById('mobileNavTitle');
if (!nav || !btn || !list) return;
var source = Array.prototype.slice.call(document.querySelectorAll('.toc-list li'));
if (!source.length) return;
var map = {};
var n = 0;
source.forEach(function (li) {
var a = li.querySelector('a');
if (!a) return;
var id = (a.getAttribute('href') || '').slice(1);
var title = a.textContent.trim();
var num = '';
if (!li.classList.contains('unnumbered')) {
n++;
num = (n < 10 ? '0' : '') + n;
}
var item = document.createElement('li');
var link = document.createElement('a');
link.href = '#' + id;
link.setAttribute('data-num', num);
link.textContent = title;
item.appendChild(link);
list.appendChild(item);
map[id] = { link: link, num: num, title: title };
});
function open()  { nav.classList.add('is-open');    btn.setAttribute('aria-expanded', 'true'); }
function close() { nav.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
btn.addEventListener('click', function () {
nav.classList.contains('is-open') ? close() : open();
});
list.addEventListener('click', function (e) {
if (e.target.tagName === 'A') close();
});
document.addEventListener('click', function (e) {
if (!nav.contains(e.target)) close();
});
document.addEventListener('keydown', function (e) {
if (e.key === 'Escape') close();
});
function setCurrent(id) {
var item = map[id];
if (!item) return;
Object.keys(map).forEach(function (k) { map[k].link.removeAttribute('aria-current'); });
item.link.setAttribute('aria-current', 'true');
numEl.textContent = item.num || '—';
titEl.textContent = item.title;
}
var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
if ('IntersectionObserver' in window) {
var spy = new IntersectionObserver(function (entries) {
entries.forEach(function (entry) {
if (entry.isIntersecting) setCurrent(entry.target.id);
});
}, { rootMargin: '-62px 0px -70% 0px', threshold: 0 });
sections.forEach(function (s) { spy.observe(s); });
}
if (sections.length) setCurrent(sections[0].id);
})();