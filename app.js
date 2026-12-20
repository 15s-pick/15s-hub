/* 15초 살까말까 허브 — sticky 높이 측정 + 현재 호수 칩 강조 + 즉시 검색 + 클릭 이벤트 (쿠키 없음, ~2.6KB) */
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

  /* 번호 또는 상품명 즉시 검색 (최신순 10→1 순서 그대로 필터링) */
  var q = document.getElementById('q');
  var qClear = document.getElementById('q-clear');
  var qStatus = document.getElementById('q-status');
  var qEmpty = document.getElementById('q-empty');
  if (q && cards.length) {
    var index = cards.map(function (c) {
      var ep = (c.id || '').replace('ep', '');
      var text = (c.textContent || '').toLowerCase().replace(/\s+/g, ' ');
      return { el: c, ep: ep, text: text };
    });
    var applyFilter = function () {
      var raw = (q.value || '').trim().toLowerCase();
      var tokens = raw ? raw.split(/\s+/).filter(Boolean) : [];
      var shown = 0;
      index.forEach(function (it) {
        var hit = tokens.every(function (t) {
          if (/^[0-9]+$/.test(t)) return it.ep === t;
          return it.text.indexOf(t) !== -1;
        });
        it.el.hidden = !hit;
        if (hit) shown++;
      });
      if (!tokens.length) {
        if (qClear) qClear.hidden = true;
        if (qStatus) qStatus.textContent = '';
        if (qEmpty) qEmpty.hidden = true;
        return;
      }
      if (qClear) qClear.hidden = false;
      if (qStatus) qStatus.textContent = shown ? '검색 결과 ' + shown + '개' : '';
      if (qEmpty) qEmpty.hidden = shown !== 0;
      if (!shown) setActive('');
    };
    var resetFilter = function () {
      q.value = '';
      applyFilter();
    };
    q.addEventListener('input', applyFilter);
    q.addEventListener('search', applyFilter);
    q.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') resetFilter();
    });
    if (qClear) {
      qClear.addEventListener('click', function () {
        resetFilter();
        q.focus();
      });
    }
    if (chips) {
      /* 필터 중 번호 칩을 누르면 전체 목록으로 돌려 해당 호수로 이동 */
      chips.addEventListener('click', function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest('.chip') : null;
        if (!a) return;
        if (q.value) {
          ev.preventDefault();
          var target = a.getAttribute('href');
          resetFilter();
          var el = document.querySelector(target);
          if (el) {
            el.scrollIntoView();
            try { history.replaceState(null, '', target); } catch (e) {}
            setActive(target.replace('#ep', ''));
          }
        }
      });
    }
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a.cta[data-ep]') : null;
    if (!a) return;
    try {
      window.dispatchEvent(new CustomEvent('15s:coupang_click', { detail: { ep: a.getAttribute('data-ep'), href: a.href } }));
    } catch (e) {}
  });
})();
