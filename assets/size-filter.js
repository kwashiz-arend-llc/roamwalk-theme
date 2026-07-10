(function() {
  var ALPHA_SIZES = ['XXS','XS','S','M','L','XL','XXL','XXXL'];
  var ACCESSORY_SIZES = ['ONE SIZE','OS','FREE','ONE_SIZE','O/S','ONESIZE','N/A','-'];
  var TAILORING_RE = /^\d{2}[SRL]$/i;  // 34S, 36R, 38L etc.

  function classifySize(val) {
    var upper = val.toUpperCase().trim();
    if (ACCESSORY_SIZES.indexOf(upper) !== -1) return 'Accessories';
    if (ALPHA_SIZES.indexOf(upper) !== -1) return 'Tops / Outerwear';
    if (TAILORING_RE.test(upper)) return 'Tailoring';
    var num = parseFloat(val);
    if (!isNaN(num)) {
      if (num >= 26 && num <= 44) return 'Bottoms';
      if (num >= 4 && num <= 16) return 'Footwear';
    }
    return 'Other';
  }

  var GROUP_ORDER = ['Tops / Outerwear', 'Bottoms', 'Footwear', 'Tailoring', 'Accessories', 'Other'];

  function run(root) {
    var allDets = root.querySelectorAll('details');
    for (var i = 0; i < allDets.length; i++) {
      var det = allDets[i];
      var lbl = det.querySelector('.facets__summary-label');
      if (!lbl) continue;
      var lblText = lbl.textContent.trim();
      if (lblText.indexOf('Size') !== 0) continue;

      // Hide the (0) count next to Size
      var countSpan = det.querySelector('.facets__selected');
      if (countSpan) {
        var countText = countSpan.textContent.trim();
        if (countText === '(0)' || countText === '') {
          countSpan.style.display = 'none';
        } else {
          countSpan.style.display = '';
        }
      }

      var sm = det.querySelector('show-more-button');
      if (sm) sm.remove();
      det.querySelectorAll('[hidden]').forEach(function(e) { e.removeAttribute('hidden'); });
      det.querySelectorAll('.hidden').forEach(function(e) { e.classList.remove('hidden'); });

      var fs = det.querySelector('fieldset');
      if (!fs) return;
      if (fs.querySelector('.facets__size-group')) return;

      var lis = Array.from(fs.querySelectorAll('li'));
      var grouped = {};

      lis.forEach(function(li) {
        var t = li.querySelector('.facet-checkbox__text-label');
        if (!t) return;
        var name = t.textContent.trim();
        var group = classifySize(name);
        if (!grouped[group]) grouped[group] = [];
        grouped[group].push(li);
      });

      var ul = fs.querySelector('ul');
      if (!ul) return;
      ul.innerHTML = '';

      GROUP_ORDER.forEach(function(groupName) {
        var items = grouped[groupName];
        if (!items || !items.length) return;

        var totalCount = 0;
        items.forEach(function(li) {
          var countText = li.querySelector('.facet-checkbox__text');
          if (countText) {
            var match = countText.textContent.match(/\((\d+)\)/);
            if (match) totalCount += parseInt(match[1], 10);
          }
        });

        var wrap = document.createElement('li');
        var d = document.createElement('details');
        d.className = 'facets__size-group facets__subcategory-group';
        var summary = document.createElement('summary');
        summary.className = 'facets__subcategory-summary';
        summary.innerHTML = '<span>' + groupName + ' <span style="color:rgba(0,0,0,0.5);font-weight:normal;font-size:0.85em">(' + totalCount + ')</span></span> <span class="facets__subcategory-caret"><svg viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" fill="none" stroke-width="1.5"/></svg></span>';
        d.appendChild(summary);

        var sub = document.createElement('ul');
        sub.className = 'facets__subcategory-list list-unstyled';
        items.forEach(function(li) {
          li.style.display = '';
          li.removeAttribute('hidden');
          li.classList.remove('hidden');
          sub.appendChild(li);
        });
        d.appendChild(sub);
        wrap.appendChild(d);
        ul.appendChild(wrap);
      });
    }
  }

  var debounceTimer;
  function debouncedRun(root) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function() { run(root); }, 300);
  }

  /* ── Mobile drawer: group sizes inside mobile-facets__submenu ── */
  function runMobile(root) {
    var allDets = root.querySelectorAll('details.mobile-facets__details');
    for (var i = 0; i < allDets.length; i++) {
      var det = allDets[i];
      /* Check if this is the Size filter by id or summary text */
      var detId = (det.id || '').toLowerCase();
      var isSizeFilter = detId.indexOf('size') !== -1;

      if (!isSizeFilter) {
        /* Fallback: check summary text */
        var summaryEl = det.querySelector('.mobile-facets__summary');
        if (summaryEl) {
          var spans = summaryEl.querySelectorAll('div > span');
          for (var s = 0; s < spans.length; s++) {
            if (spans[s].textContent.trim().indexOf('Size') === 0) {
              isSizeFilter = true;
              break;
            }
          }
        }
      }
      if (!isSizeFilter) continue;

      /* Find the submenu container */
      var submenu = det.querySelector('.mobile-facets__submenu');
      if (!submenu) continue;

      var ul = submenu.querySelector('ul');
      if (!ul) continue;
      if (ul.querySelector('.facets__size-group')) continue;

      /* Remove show-more if present */
      var sm = submenu.querySelector('show-more-button');
      if (sm) sm.remove();
      submenu.querySelectorAll('[hidden]').forEach(function(e) { e.removeAttribute('hidden'); });
      submenu.querySelectorAll('.hidden').forEach(function(e) { e.classList.remove('hidden'); });

      var lis = Array.from(ul.querySelectorAll(':scope > li'));
      var grouped = {};

      lis.forEach(function(li) {
        var t = li.querySelector('.facet-checkbox__text-label');
        if (!t) return;
        var name = t.textContent.trim();
        var group = classifySize(name);
        if (!grouped[group]) grouped[group] = [];
        grouped[group].push(li);
      });

      ul.innerHTML = '';

      GROUP_ORDER.forEach(function(groupName) {
        var items = grouped[groupName];
        if (!items || !items.length) return;

        var totalCount = 0;
        items.forEach(function(li) {
          var countText = li.querySelector('.facet-checkbox__text');
          if (countText) {
            var match = countText.textContent.match(/\((\d+)\)/);
            if (match) totalCount += parseInt(match[1], 10);
          }
        });

        var wrap = document.createElement('li');
        wrap.className = 'mobile-facets__item';
        var d = document.createElement('details');
        d.className = 'facets__size-group facets__subcategory-group';
        var summary = document.createElement('summary');
        summary.className = 'facets__subcategory-summary';
        summary.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:1rem 1.5rem;font-weight:600;font-size:1.4rem;cursor:pointer;list-style:none;border-bottom:1px solid #e5e5e5;';
        summary.innerHTML = '<span>' + groupName + ' <span style="color:rgba(0,0,0,0.5);font-weight:normal;font-size:0.85em">(' + totalCount + ')</span></span> <span class="facets__subcategory-caret"><svg viewBox="0 0 10 6" width="12" height="8"><path d="M1 1l4 4 4-4" stroke="currentColor" fill="none" stroke-width="1.5"/></svg></span>';
        d.appendChild(summary);

        var sub = document.createElement('ul');
        sub.className = 'facets__subcategory-list list-unstyled';
        sub.style.cssText = 'padding:0;margin:0;';
        items.forEach(function(li) {
          li.style.display = '';
          li.removeAttribute('hidden');
          li.classList.remove('hidden');
          sub.appendChild(li);
        });
        d.appendChild(sub);
        wrap.appendChild(d);
        ul.appendChild(wrap);
      });
    }
  }

  var debounceTimerMobile;
  function debouncedRunMobile(root) {
    clearTimeout(debounceTimerMobile);
    debounceTimerMobile = setTimeout(function() { runMobile(root); }, 300);
  }

  function init() {
    /* Desktop sidebar */
    var f = document.getElementById('main-collection-filters') || document.getElementById('main-search-filters');
    if (f) {
      run(f);
      new MutationObserver(function() {
        debouncedRun(f);
      }).observe(f, { childList: true, subtree: true });
    }

    /* Mobile drawer — multiple strategies to ensure size grouping runs */
    function tryRunMobile() {
      var mobileForm = document.getElementById('FacetFiltersFormMobile');
      if (mobileForm) runMobile(mobileForm);
    }

    /* Strategy 1: Run immediately */
    tryRunMobile();

    /* Strategy 2: Watch for drawer open via body class change */
    new MutationObserver(function() {
      if (document.body.classList.contains('overflow-hidden-mobile')) {
        setTimeout(tryRunMobile, 100);
        setTimeout(tryRunMobile, 500);
      }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    /* Strategy 3: Watch all click events on mobile-facets summary/buttons
       (catches when user taps into Size submenu) */
    document.addEventListener('click', function(e) {
      var target = e.target.closest('.mobile-facets__summary, .mobile-facets__close-button');
      if (target) {
        setTimeout(tryRunMobile, 150);
        setTimeout(tryRunMobile, 400);
      }
    }, true);

    /* Strategy 4: MutationObserver on the mobile wrapper */
    var mobileWrapper = document.querySelector('.mobile-facets__wrapper');
    if (mobileWrapper) {
      new MutationObserver(function() {
        setTimeout(tryRunMobile, 200);
      }).observe(mobileWrapper, { childList: true, subtree: true, attributes: true });
    }

    /* Strategy 5: Observe main-collection-filters for AJAX re-renders (affects mobile too) */
    var mainFilters = document.getElementById('main-collection-filters');
    if (mainFilters) {
      new MutationObserver(function() {
        setTimeout(tryRunMobile, 200);
      }).observe(mainFilters, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
