(function () {
  'use strict';

  const QUERY_EXAMPLES = [
    {
      query: 'A purple butterfly',
      img: 'assets/screenshots/big-buck-bunny-search.webp',
      alt: 'Scene Scout search results for A purple butterfly',
      caption: 'Query: A purple butterfly (Big Buck Bunny demo database)',
    },
    {
      query: 'Racing with sparks',
      img: 'assets/screenshots/export-car-scene.webp',
      alt: 'Scene Scout search results for Racing with sparks coming off of car',
      caption: 'Query: Racing with sparks coming off of car',
    },
    {
      query: 'Yellow glowing eye',
      img: 'assets/screenshots/glowing-eye-search.webp',
      alt: 'Scene Scout search results for Yellow glowing eye',
      caption: 'Query: Yellow glowing eye',
    },
    {
      query: 'Wearing a frog costume',
      img: 'assets/screenshots/frog-suit-search.webp',
      alt: 'Scene Scout search results for Wearing a frog costume',
      caption: 'Query: Wearing a frog costume',
    },
    {
      query: 'Blue glowing monitor',
      img: 'assets/screenshots/computer-monitor-search.webp',
      alt: 'Scene Scout search results for Computer monitor with a blue glowing screen',
      caption: 'Query: Computer monitor with a blue glowing screen',
    },
  ];

  /* ------------------------------------------------------------------------
     1. Interactive Query Viewfinder
     ------------------------------------------------------------------------ */
  const queryChips = document.querySelectorAll('.query-chip');
  const activeQueryEl = document.getElementById('active-query-text');
  const viewfinderStage = document.getElementById('viewfinder-stage');
  const viewfinderImg = document.getElementById('viewfinder-img');
  const viewfinderCaptionEl = document.getElementById('viewfinder-caption');

  function selectQuery(index) {
    const item = QUERY_EXAMPLES[index];
    if (!item) return;

    queryChips.forEach((chip) => {
      const isMatch = Number(chip.dataset.index) === index;
      chip.classList.toggle('is-active', isMatch);
      chip.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    if (activeQueryEl) activeQueryEl.textContent = item.query;
    if (viewfinderCaptionEl) viewfinderCaptionEl.textContent = item.caption;

    if (viewfinderImg) {
      viewfinderImg.src = item.img;
      viewfinderImg.alt = item.alt;
    }
    if (viewfinderStage) {
      viewfinderStage.dataset.full = item.img;
      viewfinderStage.dataset.caption = item.caption;
    }
  }

  queryChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectQuery(Number(chip.dataset.index));
    });
  });

  window.addEventListener('load', () => {
    QUERY_EXAMPLES.slice(1).forEach((item) => {
      const img = new Image();
      img.src = item.img;
    });
  });

  /* ------------------------------------------------------------------------
     2. Lightbox Modal
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastTrigger = null;

  function openLightbox(src, alt, caption, triggerEl) {
    if (!lightbox || !lightboxImg || !src) return;
    lastTrigger = triggerEl || null;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || 'Expanded Scene Scout screenshot';
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || '';
    }
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  if (viewfinderStage) {
    viewfinderStage.addEventListener('click', () => {
      openLightbox(
        viewfinderStage.dataset.full || (viewfinderImg && viewfinderImg.src),
        viewfinderImg && viewfinderImg.alt,
        viewfinderStage.dataset.caption,
        viewfinderStage
      );
    });
  }

  document.querySelectorAll('.zoomable-shot').forEach((card) => {
    const triggerOpen = () => {
      const img = card.querySelector('img');
      openLightbox(
        card.dataset.full || (img && img.src),
        img && img.alt,
        card.dataset.caption,
        card
      );
    };

    card.addEventListener('click', triggerOpen);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerOpen();
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ------------------------------------------------------------------------
     3. Copy-to-Clipboard for Install Snippets
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    const originalLabel = btn.textContent;
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      if (!text) return;

      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (err) {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'absolute';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand('copy');
        } catch (err) {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      if (copied) {
        btn.textContent = 'Copied!';
        btn.classList.add('is-copied');
        window.setTimeout(() => {
          btn.textContent = originalLabel;
          btn.classList.remove('is-copied');
        }, 1800);
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Mobile Navigation & Section Scrollspy
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const siteNav = document.getElementById('site-nav');
  const navLinks = document.querySelectorAll('.site-nav .nav-link');

  function setMenuOpen(isOpen) {
    if (!siteNav || !mobileMenuBtn) return;
    siteNav.classList.toggle('is-open', isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  if (mobileMenuBtn && siteNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const nextState = !siteNav.classList.contains('is-open');
      setMenuOpen(nextState);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) setMenuOpen(false);
    });
  }

  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const targetHash = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === targetHash);
          });
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0.05 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     5. GitHub Latest Release Asset Check
     ------------------------------------------------------------------------ */
  const fallbackUrl = 'https://github.com/Mark-Shun/scene-scout/releases/latest';
  const downloadBtns = [
    document.getElementById('hero-download-btn'),
    document.getElementById('nav-download-btn'),
    document.getElementById('install-download-btn'),
  ].filter(Boolean);

  if (downloadBtns.length) {
    fetch('https://api.github.com/repos/Mark-Shun/scene-scout/releases/latest')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('HTTP error'))))
      .then((data) => {
        const assets = Array.isArray(data.assets) ? data.assets : [];
        const hasZip = assets.some((asset) => asset.name === 'scene-scout.zip');
        if (!hasZip) {
          downloadBtns.forEach((btn) => {
            btn.href = fallbackUrl;
          });
        }
      })
      .catch(() => {
        downloadBtns.forEach((btn) => {
          btn.href = fallbackUrl;
        });
      });
  }
})();
