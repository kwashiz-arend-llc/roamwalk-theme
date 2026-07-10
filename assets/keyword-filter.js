(function() {
  function filterByKeyword(q) {
    var grid = document.getElementById('product-grid');
    if (!grid) return;
    var items = grid.querySelectorAll('.grid__item');
    var visible = 0;
    items.forEach(function(item) {
      if (!q) {
        item.style.display = '';
        visible++;
        return;
      }
      var text = item.textContent.toLowerCase();
      if (text.indexOf(q) !== -1) {
        item.style.display = '';
        visible++;
      } else {
        item.style.display = 'none';
      }
    });
    // Update all product count elements
    var countDesktop = document.getElementById('ProductCountDesktop');
    var countMobileBar = document.getElementById('ProductCountMobileBar');
    var stickyCount = document.getElementById('StickyFilterCount');
    if (q) {
      var label = visible + ' products';
      if (countDesktop) countDesktop.textContent = label;
      if (countMobileBar) countMobileBar.textContent = visible + ' listings';
      if (stickyCount) stickyCount.textContent = visible + ' listings';
    }
    // Update keyword pill
    updateKeywordPill(q);
  }

  function updateKeywordPill(q) {
    // Remove existing keyword pills
    document.querySelectorAll('.keyword-filter-pill').forEach(function(el) {
      el.remove();
    });

    if (!q) return;

    // Find the active facets container (desktop vertical)
    var activeFacets = document.querySelector('.active-facets-desktop');
    if (!activeFacets) return;

    // Show the container if hidden
    activeFacets.style.display = '';

    // Create pill element
    var pill = document.createElement('span');
    pill.className = 'keyword-filter-pill';
    pill.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border:1px solid #000;border-radius:2px;font-size:1.3rem;font-weight:600;cursor:pointer;background:#000;color:#fff;text-transform:uppercase;letter-spacing:0.04em;margin-right:8px;';
    pill.innerHTML = '"' + q.toUpperCase() + '" <span style="margin-left:4px;font-size:1.1em;line-height:1;">×</span>';
    pill.title = 'Clear keyword filter';
    pill.addEventListener('click', function() {
      // Clear keyword
      var desktopInput = document.getElementById('keyword-filter-input');
      var mobileInput = document.getElementById('keyword-filter-input-mobile');
      if (desktopInput) desktopInput.value = '';
      if (mobileInput) mobileInput.value = '';
      filterByKeyword('');
    });

    // Insert pill before the Clear All link
    var clearAll = activeFacets.querySelector('.active-facets__button-wrapper');
    if (clearAll) {
      activeFacets.insertBefore(pill, clearAll);
    } else {
      activeFacets.appendChild(pill);
    }

    // Also add to the listings count area for better visibility
    var countArea = document.querySelector('.facets__product-count, .product-count');
    if (countArea) {
      var countPill = pill.cloneNode(true);
      countPill.className = 'keyword-filter-pill';
      countPill.addEventListener('click', function() {
        var desktopInput = document.getElementById('keyword-filter-input');
        var mobileInput = document.getElementById('keyword-filter-input-mobile');
        if (desktopInput) desktopInput.value = '';
        if (mobileInput) mobileInput.value = '';
        filterByKeyword('');
      });
    }
  }

  function setupInput(input) {
    if (!input || input._keywordFilterBound) return;
    input._keywordFilterBound = true;

    // Restore from URL param
    var params = new URLSearchParams(window.location.search);
    var saved = params.get('keyword') || '';
    if (saved) {
      input.value = saved;
      filterByKeyword(saved.toLowerCase().trim());
    }

    var debounceTimer;
    input.addEventListener('input', function() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function() {
        filterByKeyword(input.value.toLowerCase().trim());
      }, 300);
    });

    // Submit on Enter key
    input.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        filterByKeyword(input.value.toLowerCase().trim());
      }
    });

    // Clear button functionality
    var clearBtn = input.parentElement.querySelector('.keyword-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function() {
        input.value = '';
        input.focus();
        filterByKeyword('');
      });
    }
  }

  function init() {
    var params = new URLSearchParams(window.location.search);
    var keyword = params.get('keyword');
    if (keyword) {
      filterByKeyword(keyword.toLowerCase().trim());
    }
    setupInput(document.getElementById('keyword-filter-input'));
    setupInput(document.getElementById('keyword-filter-input-mobile'));
  }

  // Run on initial load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-initialize after Shopify AJAX filter updates
  var observer = new MutationObserver(function(mutations) {
    for (var i = 0; i < mutations.length; i++) {
      if (mutations[i].target.id === 'product-grid' ||
          mutations[i].target.id === 'FacetsWrapperDesktop' ||
          mutations[i].target.id === 'FacetsWrapperMobile') {
        setTimeout(init, 100);
        break;
      }
    }
  });

  var mainContent = document.getElementById('MainContent') || document.body;
  observer.observe(mainContent, { childList: true, subtree: true });
})();
