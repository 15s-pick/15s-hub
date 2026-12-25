/* 15초 살까말까 허브 — sticky 높이 측정 + 현재 호수 칩 강조 + 즉시 검색 + 접기 목록 + 클릭 이벤트 (쿠키 없음, ~4.6KB) */
(function () {
  var root = document.documentElement;
  var notice = document.getElementById('notice');
  var chips = document.getElementById('chips');
  var chipLinks = chips ? Array.prototype.slice.call(chips.querySelectorAll('.chip')) : [];
  var more = document.getElementById('more');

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

  /* 접기 목록 안의 카드로 이동할 때 펼치기 */
  function reveal(el) {
    if (more && el && more.contains(el) && !more.open) more.open = true;
  }
  function cardOfHash(hash) {
    if (!/^#ep[0-9]+$/.test(hash || '')) return null;
    return document.getElementById(hash.slice(1));
  }
  function goToHash(hash, behavior) {
    var el = cardOfHash(hash);
    if (!el) return false;
    reveal(el);
    try { el.scrollIntoView({ behavior: behavior || 'auto', block: 'start' }); } catch (e) { el.scrollIntoView(); }
    setActive(hash.replace('#ep', ''));
    return true;
  }
  window.addEventListener('hashchange', function () { goToHash(location.hash, 'auto'); });
  if (location.hash) {
    setTimeout(function () { goToHash(location.hash, 'auto'); }, 60);
  }

  /* 번호 또는 상품명 즉시 검색 (최신순 12→1 순서 그대로 필터링) */
  var q = document.getElementById('q');
  var qClear = document.getElementById('q-clear');
  var qStatus = document.getElementById('q-status');
  var qEmpty = document.getElementById('q-empty');
  var autoOpened = false;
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
      var hitInMore = false;
      index.forEach(function (it) {
        var hit = tokens.every(function (t) {
          if (/^[0-9]+$/.test(t)) return it.ep === t;
          return it.text.indexOf(t) !== -1;
        });
        it.el.hidden = !hit;
        if (hit) {
          shown++;
          if (more && more.contains(it.el)) hitInMore = true;
        }
      });
      if (!tokens.length) {
        if (qClear) qClear.hidden = true;
        if (qStatus) qStatus.textContent = '';
        if (qEmpty) qEmpty.hidden = true;
        if (autoOpened && more) { more.open = false; autoOpened = false; }
        return;
      }
      if (qClear) qClear.hidden = false;
      if (qStatus) qStatus.textContent = shown ? '검색 결과 ' + shown + '개' : '';
      if (qEmpty) qEmpty.hidden = shown !== 0;
      if (!shown) setActive('');
      if (more) {
        if (hitInMore && !more.open) { more.open = true; autoOpened = true; }
        else if (!hitInMore && autoOpened && more.open) { more.open = false; autoOpened = false; }
      }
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
  }

  /* 번호 칩: 필터 중이면 먼저 풀고, 접기 목록이면 펼친 뒤 해당 호로 이동 */
  if (chips) {
    chips.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('.chip') : null;
      if (!a) return;
      var target = a.getAttribute('href');
      var el = cardOfHash(target);
      if (!el) return;
      ev.preventDefault();
      if (q && q.value) resetFilter();
      reveal(el);
      try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); }
      try { history.replaceState(null, '', target); } catch (e2) {}
      setActive(target.replace('#ep', ''));
    });
  }

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a.cta[data-ep]') : null;
    if (!a) return;
    try {
      window.dispatchEvent(new CustomEvent('15s:coupang_click', { detail: { ep: a.getAttribute('data-ep'), href: a.href } }));
    } catch (e) {}
  });
})();
