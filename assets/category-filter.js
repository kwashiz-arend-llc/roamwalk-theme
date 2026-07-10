(function() {
  var GROUPS = {
    'Tops': ['Long Sleeve T-Shirts','Polos','Shirts (Button Ups)','Short Sleeve T-Shirts','Sweaters & Knitwear','Sweatshirts & Hoodies','Tank Tops & Sleeveless'],
    'Bottoms': ['Casual Pants','Cropped Pants','Denim','Leggings','Overalls & Jumpsuits','Shorts','Sweatpants & Joggers'],
    'Outerwear': ['Bombers','Denim Jackets','Heavy Coats','Leather Jackets','Light Jackets','Parkas','Vests'],
    'Footwear': ['Boots','Casual Leather Shoes','Hi-Top Sneakers','Low-Top Sneakers','Sandals','Slip Ons'],
    'Accessories': ['Bags & Luggage','Belts','Glasses','Gloves & Scarves','Hats','Jewelry & Watches','Miscellaneous','Periodicals','Sunglasses','Ties & Pocketsquares','Wallets'],
    'Tailoring': ['Blazers','Suits']
  };
  var REV = {}, ALL = {};
  Object.keys(GROUPS).forEach(function(p) {
    GROUPS[p].forEach(function(s) { REV[s] = p; ALL[s] = true; });
  });

  function run(root) {
    // Close all filter groups by default (except Category which we manage)
    root.querySelectorAll('.facets__disclosure[open]').forEach(function(det) {
      var lbl = det.querySelector('.facets__summary-label');
      if (!lbl) return;
      var t = lbl.textContent.trim();
      if (t.indexOf('Subcategory') !== 0 && t.indexOf('Category') !== 0) {
        det.removeAttribute('open');
      }
    });

    var allDets = root.querySelectorAll('details');
    for (var i = 0; i < allDets.length; i++) {
      var det = allDets[i];
      var lbl = det.querySelector('.facets__summary-label');
      if (!lbl) continue;
      var lblText = lbl.textContent.trim();
      if (lblText.indexOf('Subcategory') !== 0 && lblText.indexOf('Category') !== 0) continue;

      // Always re-run (remove old flag)
      lbl.childNodes[0].textContent = 'Category';

      // Hide the (0) count next to Category, but show when filters are active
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

      // Check if already grouped
      if (fs.querySelector('.facets__subcategory-group')) return;

      var lis = Array.from(fs.querySelectorAll('li'));
      var grouped = {}, hidden = [];

      lis.forEach(function(li) {
        var t = li.querySelector('.facet-checkbox__text-label');
        if (!t) { hidden.push(li); return; }
        var raw = t.textContent.trim();
        var name = raw;
        if (raw.indexOf('subcategory:') === 0) {
          name = raw.substring(12).trim();
          t.textContent = name;
        }
        if (ALL[name]) {
          var p = REV[name];
          if (!grouped[p]) grouped[p] = [];
          grouped[p].push(li);
        } else {
          hidden.push(li);
        }
      });

      hidden.forEach(function(li) { li.style.display = 'none'; });
      var ul = fs.querySelector('ul');
      if (!ul) return;
      ul.innerHTML = '';

      Object.keys(GROUPS).forEach(function(pName) {
        var items = grouped[pName];
        if (!items || !items.length) return;
        // Calculate total count for this parent category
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
        d.className = 'facets__subcategory-group';
        var s = document.createElement('summary');
        s.className = 'facets__subcategory-summary';
        s.innerHTML = '<span>' + pName + ' <span style="color:rgba(0,0,0,0.5);font-weight:normal;font-size:0.85em">(' + totalCount + ')</span></span> <span class="facets__subcategory-caret"><svg viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" fill="none" stroke-width="1.5"/></svg></span>';
        d.appendChild(s);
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

    // Fix active filter pills: "Subcategory: subcategory:XXX" -> "Category: XXX"
    root.querySelectorAll('.active-facets__button-inner').forEach(function(btn) {
      var text = btn.childNodes[0];
      if (!text || !text.textContent) return;
      var t = text.textContent.trim();
      if (t.indexOf('Subcategory:') === 0) {
        var val = t.replace('Subcategory:', '').trim();
        if (val.indexOf('subcategory:') === 0) {
          val = val.substring(12).trim();
        }
        text.textContent = 'Category: ' + val + ' ';
      }
    });
  }

  var debounceTimer;
  function debouncedRun(root) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function() { run(root); }, 200);
  }

  function init() {
    var f = document.getElementById('main-collection-filters') || document.getElementById('main-search-filters');
    if (f) {
      run(f);
      new MutationObserver(function() {
        debouncedRun(f);
      }).observe(f, { childList: true, subtree: true });
    }

    // Also apply to mobile drawer
    var mobileWrapper = document.querySelector('.mobile-facets__wrapper');
    if (mobileWrapper) {
      // Run when drawer opens
      var disclosure = mobileWrapper.querySelector('.mobile-facets__disclosure');
      if (disclosure) {
        disclosure.addEventListener('toggle', function() {
          if (disclosure.open) {
            setTimeout(function() { runMobile(mobileWrapper); }, 50);
          }
        });
      }
      // Also observe for dynamic changes
      new MutationObserver(function() {
        debouncedRunMobile(mobileWrapper);
      }).observe(mobileWrapper, { childList: true, subtree: true });
    }
  }

  function runMobile(root) {
    // Find Subcategory details in mobile drawer
    var allDets = root.querySelectorAll('.mobile-facets__details');
    for (var i = 0; i < allDets.length; i++) {
      var det = allDets[i];
      var summary = det.querySelector('.mobile-facets__summary');
      if (!summary) continue;
      var labelSpan = summary.querySelector('div > span:first-child');
      if (!labelSpan) continue;
      var lblText = labelSpan.textContent.trim();
      if (lblText.indexOf('Subcategory') !== 0 && lblText.indexOf('Category') !== 0) continue;

      // Rename to Category
      labelSpan.textContent = 'Category';

      // Find the submenu list
      var submenu = det.querySelector('.mobile-facets__submenu');
      if (!submenu) continue;

      // Fix the back button text too
      var backBtn = submenu.querySelector('.mobile-facets__close-button');
      if (backBtn) {
        // The button contains an SVG + text. Replace all text nodes.
        Array.from(backBtn.childNodes).forEach(function(node) {
          if (node.nodeType === 3) {
            var txt = node.textContent.trim();
            if (txt.indexOf('Subcategory') !== -1 || txt === 'Category') {
              node.textContent = '\n            Category\n          ';
            }
          }
        });
        // Also check for span children
        backBtn.querySelectorAll('span').forEach(function(sp) {
          var txt = sp.textContent.trim();
          if (txt.indexOf('Subcategory') !== -1) {
            sp.textContent = 'Category';
          }
        });
      }

      var ul = submenu.querySelector('ul');
      if (!ul) continue;
      // Check if already grouped
      if (ul.querySelector('.facets__subcategory-group')) continue;

      var lis = Array.from(ul.querySelectorAll('li'));
      var grouped = {}, hidden = [];

      lis.forEach(function(li) {
        var t = li.querySelector('.facet-checkbox__text-label');
        if (!t) { hidden.push(li); return; }
        var raw = t.textContent.trim();
        var name = raw;
        if (raw.indexOf('subcategory:') === 0) {
          name = raw.substring(12).trim();
          t.textContent = name;
        }
        if (ALL[name]) {
          var p = REV[name];
          if (!grouped[p]) grouped[p] = [];
          grouped[p].push(li);
        } else {
          hidden.push(li);
        }
      });

      hidden.forEach(function(li) { li.style.display = 'none'; });
      ul.innerHTML = '';

      Object.keys(GROUPS).forEach(function(pName) {
        var items = grouped[pName];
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
        wrap.className = 'mobile-facets__item list-menu__item';
        var d = document.createElement('details');
        d.className = 'facets__subcategory-group';
        var s = document.createElement('summary');
        s.className = 'facets__subcategory-summary';
        s.innerHTML = '<span>' + pName + ' <span style="color:rgba(0,0,0,0.5);font-weight:normal;font-size:0.85em">(' + totalCount + ')</span></span> <span class="facets__subcategory-caret"><svg viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" fill="none" stroke-width="1.5"/></svg></span>';
        d.appendChild(s);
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

      break;
    }

    // Fix active filter pills in mobile too
    root.querySelectorAll('.active-facets__button-inner').forEach(function(btn) {
      var text = btn.childNodes[0];
      if (!text || !text.textContent) return;
      var t = text.textContent.trim();
      if (t.indexOf('Subcategory:') === 0) {
        var val = t.replace('Subcategory:', '').trim();
        if (val.indexOf('subcategory:') === 0) {
          val = val.substring(12).trim();
        }
        text.textContent = 'Category: ' + val + ' ';
      }
    });
  }

  var debounceTimerMobile;
  function debouncedRunMobile(root) {
    clearTimeout(debounceTimerMobile);
    debounceTimerMobile = setTimeout(function() { runMobile(root); }, 200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
