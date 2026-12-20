/* 15초 살까말까 허브 — sticky 높이 측정 + 현재 호수 칩 강조 + 클릭 이벤트 (쿠키 없음, ~1.2KB) */
(function () {
  var root = document.documentElement;
  var notice = document.getElementById('notice');
  var chips = document.getElementById('chips');
  var chipLinks = chips ? Array.prototype.slice.call(chips.querySelectorAll('.chip')) : [];

  function measure() {
    if (notice) root.style.setProperty('--notice-h', notice.offsetHeight + 'px');
    if (chips) root.style.setProperty('--chips-h', chips.offsetHeight + 'px');
  }
  measure();
  window.addEventListener('resize', measure);
  if (window.ResizeObserver && notice) {
    new ResizeObserver(measure).observe(notice);
  }

  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  function setActive(ep) {
    chipLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#ep' + ep;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window && cards.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(e.target.id.replace('ep', ''));
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    cards.forEach(function (c) { io.observe(c); });
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a.cta[data-ep]') : null;
    if (!a) return;
    try {
      window.dispatchEvent(new CustomEvent('15s:coupang_click', { detail: { ep: a.getAttribute('data-ep'), href: a.href } }));
    } catch (e) {}
  });
})();
