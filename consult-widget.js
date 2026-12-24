// Bottom-right consultation widget: guided service matching + lead form.
// Posts to the same Supabase `leads` table used by service-leads.js and /contact/.
(function () {
  if (window.__mmConsultWidget) return;
  window.__mmConsultWidget = true;

  const SUPABASE_URL = 'https://tbqigevoksabizjogvtm.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_aHlx0Tdu2rhOTBUp3lhkQw_Lv6Awz7a';
  const HIDE_PRICES = location.pathname === '/' || location.pathname === '/index.html';

  const TOPICS = [
    {
      id: 'seo',
      label: 'SEO',
      page: '/seo/',
      pageLabel: 'SEO packages',
      extraPages: [{ href: '/seo/seo-buildout/', label: 'SEO Buildout packages' }],
      categories: ['seo'],
      blurb: 'SEO Buildout packages set up Search Console, Analytics, and keyword-optimized pages so Google understands what you do and where you do it.',
      keywords: ['seo', 'search engine', 'rank', 'ranking', 'organic', 'google search', 'serp', 'keywords', 'search console'],
    },
    {
      id: 'citations',
      label: 'Local citations',
      page: '/seo/local-citations/',
      pageLabel: 'Local citations',
      categories: ['citations'],
      blurb: 'Local citation packages build consistent business listings across trusted directories — a foundation for Google Maps rankings.',
      keywords: ['citation', 'citations', 'nap', 'directory listing', 'directories', 'yelp', 'business listing', 'listings'],
    },
    {
      id: 'gbp',
      label: 'Google Business Profile',
      page: '/google-business-profile/',
      pageLabel: 'Google Business Profile',
      categories: ['gbp'],
      extraCategories: ['plans'],
      extraFilter: (pkg) => pkg.key === 'plan_local_visibility',
      blurb: 'Google Business Profile optimization helps you compete in the Maps pack. The monthly Local Visibility Plan keeps the profile and citations moving.',
      keywords: ['google business', 'gbp', 'gmb', 'maps', 'map pack', 'google maps', 'business profile', 'near me'],
    },
    {
      id: 'backlinks',
      label: 'Backlinks',
      page: '/backlinks/',
      pageLabel: 'Authority backlinks',
      categories: ['backlinks'],
      blurb: 'Authority backlink packages are off-page SEO built around your target keywords, with a report of every link.',
      keywords: ['backlink', 'backlinks', 'link building', 'authority', 'off-page', 'off page'],
    },
    {
      id: 'social',
      label: 'Social media',
      page: '/social-media-marketing/',
      pageLabel: 'Social media management',
      extraPages: [
        { href: '/social-media-marketing/starter-plans/', label: 'Social starter plans' },
        { href: '/social-media-marketing/pro-management/', label: 'Social pro management' },
      ],
      categories: ['social'],
      extraCategories: ['plans'],
      extraFilter: (pkg) => pkg.key === 'plan_social_starter',
      blurb: 'Social media management covers starter posting plans, ongoing pro management, and a monthly Social Starter Plan.',
      keywords: ['social', 'instagram', 'facebook post', 'tiktok', 'linkedin', 'content calendar', 'social media'],
    },
    {
      id: 'google_ads',
      label: 'Google Ads',
      page: '/google-ads-management/',
      pageLabel: 'Google Ads management',
      categories: ['google_ads'],
      blurb: 'Google Ads management builds campaigns on keyword research and conversion tracking so ad spend turns into leads.',
      keywords: ['google ads', 'adwords', 'ppc', 'search ads', 'paid search'],
    },
    {
      id: 'meta_ads',
      label: 'Facebook & Instagram ads',
      page: '/facebook-ads/',
      pageLabel: 'Facebook & Instagram ads',
      categories: ['meta_ads'],
      blurb: 'Facebook and Instagram ads packages cover targeted Meta campaigns, creative, testing, pixel setup, and retargeting.',
      keywords: ['facebook ads', 'instagram ads', 'meta ads', 'meta advertising', 'paid social'],
    },
    {
      id: 'website',
      label: 'Website design',
      page: '/website-design/',
      pageLabel: 'Website design',
      categories: ['website'],
      blurb: 'Website design packages cover a landing page, a 5-page business site, or a 10-page website, blog, or shop.',
      keywords: ['website', 'web design', 'webdesign', 'landing page', 'new site', 'redesign', 'online store', 'shop'],
    },
    {
      id: 'thumbnail',
      label: 'YouTube thumbnails',
      page: '/youtube-thumbnails/',
      pageLabel: 'YouTube thumbnails',
      categories: ['thumbnail'],
      blurb: 'YouTube thumbnail design is a custom, click-worthy thumbnail with unlimited revisions.',
      keywords: ['thumbnail', 'thumbnails', 'youtube'],
    },
    {
      id: 'content',
      label: 'Content marketing',
      page: '/content-marketing/',
      pageLabel: 'Content marketing',
      categories: [],
      blurb: 'Content marketing is scoped after a conversation — blog posts, service pages, and a content plan written to rank and convert. There is no fixed package on that page.',
      keywords: ['content marketing', 'blog', 'blogs', 'copywriting', 'articles', 'service pages'],
    },
    {
      id: 'plans',
      label: 'Monthly plans',
      page: '/monthly-plans/',
      pageLabel: 'Monthly plans',
      categories: ['plans'],
      blurb: 'Monthly plans are month-to-month: Local Visibility for Google Maps, or Social Starter for ongoing posts.',
      keywords: ['monthly', 'retainer', 'ongoing', 'month to month', 'subscription'],
    },
    {
      id: 'unsure',
      label: 'Not sure yet',
      page: '/services/',
      pageLabel: 'All services & pricing',
      categories: [],
      blurb: 'If you are not sure which package fits, start with all services and pricing, or send Dave a note and he will help you pick.',
      keywords: [],
    },
  ];

  const state = {
    open: false,
    view: 'home',
    topic: null,
    query: '',
    packages: [],
    lastFocus: null,
  };

  function topicById(id) {
    return TOPICS.find((t) => t.id === id) || null;
  }

  function formatPrice(pkg) {
    if (HIDE_PRICES || pkg.price == null) return '';
    const n = Number(pkg.price);
    const amount = Number.isInteger(n) ? '$' + n : '$' + n.toFixed(2);
    return pkg.interval === 'month' ? amount + '/mo' : amount;
  }

  function packagesForTopic(topic) {
    if (!topic) return [];
    const cats = topic.categories || [];
    let list = state.packages.filter((pkg) => cats.indexOf(pkg.category) !== -1);
    if (topic.extraCategories && topic.extraFilter) {
      list = list.concat(state.packages.filter((pkg) => topic.extraCategories.indexOf(pkg.category) !== -1 && topic.extraFilter(pkg)));
    }
    return list;
  }

  function matchTopic(text) {
    const q = String(text || '').toLowerCase();
    if (!q.trim()) return topicById('unsure');
    let best = null;
    let bestScore = 0;
    TOPICS.forEach((topic) => {
      if (topic.id === 'unsure') return;
      let score = 0;
      topic.keywords.forEach((kw) => {
        if (q.indexOf(kw) !== -1) score += kw.length > 4 ? 3 : 2;
      });
      if (q.indexOf(topic.label.toLowerCase()) !== -1) score += 4;
      if (score > bestScore) {
        bestScore = score;
        best = topic;
      }
    });
    return bestScore > 0 ? best : topicById('unsure');
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.keys(attrs || {}).forEach((key) => {
      const val = attrs[key];
      if (val == null || val === false) return;
      if (key === 'class') node.className = val;
      else if (key === 'text') node.textContent = val;
      else if (key.slice(0, 2) === 'on' && typeof val === 'function') node.addEventListener(key.slice(2).toLowerCase(), val);
      else node.setAttribute(key, val === true ? '' : String(val));
    });
    (children || []).forEach((child) => {
      if (child == null) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  function svgIcon(pathD) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '22');
    svg.setAttribute('height', '22');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathD);
    svg.appendChild(path);
    return svg;
  }

  const root = el('div', { class: 'mm-consult', id: 'mm-consult-widget' });
  const launcher = el('button', {
    class: 'mm-consult-launcher',
    type: 'button',
    'aria-expanded': 'false',
    'aria-controls': 'mm-consult-panel',
    'aria-label': 'Open consultation chat',
  }, [
    el('span', { class: 'mm-consult-launcher-icon' }, [svgIcon('M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z')]),
    el('span', { class: 'mm-consult-launcher-label', text: 'Ask Dave' }),
  ]);

  const panel = el('div', {
    class: 'mm-consult-panel',
    id: 'mm-consult-panel',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'mm-consult-title',
    hidden: true,
  });

  const header = el('div', { class: 'mm-consult-header' }, [
    el('div', {}, [
      el('p', { class: 'mm-consult-kicker', text: 'Mindful Marketing' }),
      el('h2', { id: 'mm-consult-title', text: 'Quick consultation' }),
    ]),
    el('button', { class: 'mm-consult-close', type: 'button', 'aria-label': 'Close consultation chat' }, [
      svgIcon('M6 6l12 12M18 6L6 18'),
    ]),
  ]);

  const body = el('div', { class: 'mm-consult-body' });
  panel.appendChild(header);
  panel.appendChild(body);
  root.appendChild(panel);
  root.appendChild(launcher);

  function setOpen(open) {
    state.open = open;
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Close consultation chat' : 'Open consultation chat');
    panel.hidden = !open;
    root.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('mm-consult-open', open);
    if (open) {
      state.lastFocus = document.activeElement;
      render();
      const focusable = panel.querySelector('button, a, input, textarea, select');
      if (focusable) focusable.focus();
    } else if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
      state.lastFocus.focus();
    }
  }

  function go(view, extra) {
    state.view = view;
    if (extra) Object.assign(state, extra);
    render();
  }

  function renderHome() {
    const wrap = el('div', { class: 'mm-consult-stack' });
    wrap.appendChild(el('p', { class: 'mm-consult-bot', text: 'Hi — tell me what you need and I will point you to the right Mindful Marketing service. You can also send Dave a note for a quick consultation.' }));

    const chips = el('div', { class: 'mm-consult-chips', role: 'group', 'aria-label': 'Quick topics' });
    TOPICS.forEach((topic) => {
      chips.appendChild(el('button', {
        class: 'mm-consult-chip',
        type: 'button',
        text: topic.label,
        onClick: () => go('recommend', { topic: topic, query: topic.label }),
      }));
    });
    wrap.appendChild(chips);

    const form = el('form', { class: 'mm-consult-ask' });
    const input = el('input', {
      type: 'text',
      name: 'need',
      maxlength: '180',
      placeholder: 'Or describe what you need…',
      'aria-label': 'Describe what you need',
      autocomplete: 'off',
    });
    form.appendChild(input);
    form.appendChild(el('button', { class: 'btn btn-primary btn-sm', type: 'submit', text: 'Match' }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) {
        input.focus();
        return;
      }
      go('recommend', { topic: matchTopic(value), query: value });
    });
    wrap.appendChild(form);

    wrap.appendChild(el('button', {
      class: 'mm-consult-textbtn',
      type: 'button',
      text: 'Skip matching and request a consultation',
      onClick: () => go('form', { topic: topicById('unsure'), query: state.query }),
    }));
    return wrap;
  }

  function renderRecommend() {
    const topic = state.topic || topicById('unsure');
    const wrap = el('div', { class: 'mm-consult-stack' });
    wrap.appendChild(el('button', { class: 'mm-consult-back', type: 'button', text: '← Back', onClick: () => go('home') }));

    if (state.query && state.query !== topic.label) {
      wrap.appendChild(el('p', { class: 'mm-consult-you', text: state.query }));
    }

    wrap.appendChild(el('p', { class: 'mm-consult-bot', text: topic.blurb }));

    const rec = el('div', { class: 'mm-consult-rec' });
    rec.appendChild(el('p', { class: 'mm-consult-rec-label', text: 'Recommended' }));
    rec.appendChild(el('a', { class: 'mm-consult-rec-link', href: topic.page, text: topic.pageLabel || topic.label }));
    (topic.extraPages || []).forEach((page) => {
      rec.appendChild(el('a', { class: 'mm-consult-sublink', href: page.href, text: page.label }));
    });
    wrap.appendChild(rec);

    const pkgs = packagesForTopic(topic);
    if (pkgs.length) {
      const list = el('ul', { class: 'mm-consult-pkgs' });
      pkgs.forEach((pkg) => {
        const item = el('li');
        const link = el('a', { href: pkg.page || topic.page });
        link.appendChild(el('span', { class: 'mm-consult-pkg-name', text: pkg.name }));
        const price = formatPrice(pkg);
        if (price) link.appendChild(el('span', { class: 'mm-consult-pkg-price', text: price }));
        item.appendChild(link);
        list.appendChild(item);
      });
      wrap.appendChild(list);
    } else if (topic.id !== 'content' && topic.id !== 'unsure' && !state.packages.length) {
      wrap.appendChild(el('p', { class: 'mm-consult-note', text: 'Open the service page for current package details.' }));
    }

    const actions = el('div', { class: 'mm-consult-actions' });
    actions.appendChild(el('a', { class: 'btn btn-ghost btn-sm mm-consult-pagebtn', href: topic.page, text: 'View this service' }));
    actions.appendChild(el('button', {
      class: 'btn btn-primary',
      type: 'button',
      text: 'Request a quick consultation',
      onClick: () => go('form'),
    }));
    wrap.appendChild(actions);
    return wrap;
  }

  function fieldError(input, message) {
    const group = input.closest('.mm-consult-field');
    let err = group.querySelector('.mm-consult-field-error');
    if (!err) {
      err = el('p', { class: 'mm-consult-field-error' });
      group.appendChild(err);
    }
    err.textContent = message || '';
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function renderForm() {
    const topic = state.topic || topicById('unsure');
    const wrap = el('div', { class: 'mm-consult-stack' });
    wrap.appendChild(el('button', {
      class: 'mm-consult-back',
      type: 'button',
      text: '← Back',
      onClick: () => go(state.topic ? 'recommend' : 'home'),
    }));
    wrap.appendChild(el('p', { class: 'mm-consult-bot', text: 'Send Dave a short note. He will follow up to figure out the best package for you.' }));

    const form = el('form', { class: 'mm-consult-form', novalidate: true });
    form.appendChild(el('div', { class: 'mm-consult-hp', 'aria-hidden': 'true' }, [
      el('label', { text: 'Company website' }),
      el('input', { type: 'text', name: 'company_website', tabindex: '-1', autocomplete: 'off' }),
    ]));

    function addField(opts) {
      const group = el('div', { class: 'mm-consult-field' });
      const id = 'mm-consult-' + opts.name;
      group.appendChild(el('label', { for: id }, [
        opts.label,
        opts.required ? el('span', { class: 'req', text: ' *' }) : null,
      ]));
      const input = opts.textarea
        ? el('textarea', { id: id, name: opts.name, rows: '3', required: opts.required || null, autocomplete: opts.autocomplete || null })
        : el('input', { id: id, name: opts.name, type: opts.type || 'text', required: opts.required || null, autocomplete: opts.autocomplete || null, placeholder: opts.placeholder || null });
      if (opts.value) input.value = opts.value;
      group.appendChild(input);
      input.addEventListener('input', () => fieldError(input, ''));
      form.appendChild(group);
      return input;
    }

    const nameInput = addField({ name: 'name', label: 'Full name', required: true, autocomplete: 'name' });
    const emailInput = addField({ name: 'email', label: 'Email', type: 'email', required: true, autocomplete: 'email' });
    addField({ name: 'website', label: 'Website or business', placeholder: 'yourbusiness.com', autocomplete: 'url' });
    addField({ name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel' });
    const needDefault = state.query || (topic && topic.id !== 'unsure' ? topic.label : '');
    const needInput = addField({ name: 'need', label: 'What do you need?', required: true, textarea: true, value: needDefault });

    const errorEl = el('div', { class: 'form-error mm-consult-form-error', role: 'alert' });
    const submitBtn = el('button', { class: 'btn btn-primary', type: 'submit', text: 'Send to Dave' });
    const actions = el('div', { class: 'mm-consult-actions' }, [
      submitBtn,
      errorEl,
      el('p', { class: 'mm-consult-privacy' }, [
        'By sending, you agree to our ',
        el('a', { href: '/privacy-policy/', text: 'Privacy Policy' }),
        '.',
      ]),
    ]);
    form.appendChild(actions);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errorEl.style.display = 'none';
      fieldError(nameInput, '');
      fieldError(emailInput, '');
      fieldError(needInput, '');

      const fd = new FormData(form);
      if (String(fd.get('company_website') || '').trim()) {
        go('success');
        return;
      }

      const name = String(fd.get('name') || '').trim();
      const email = String(fd.get('email') || '').trim();
      const need = String(fd.get('need') || '').trim();
      const website = String(fd.get('website') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      let ok = true;
      if (name.length < 2) { fieldError(nameInput, 'Please enter your name.'); ok = false; }
      if (!validEmail(email)) { fieldError(emailInput, 'Please enter a valid email.'); ok = false; }
      if (need.length < 4) { fieldError(needInput, 'Please describe what you need.'); ok = false; }
      if (!ok) return;

      const recs = packagesForTopic(topic).map((pkg) => pkg.name).slice(0, 4).join('; ');
      const payload = {
        site: 'mindfulmarketingagency.net',
        service: 'Consultation Widget',
        tier: topic && topic.id !== 'unsure' ? topic.label : (state.query || 'Quick consultation'),
        name: name,
        email: email,
        phone: phone,
        website: website || null,
        description: need,
        reason: [
          'source=consult-widget',
          'page=' + location.pathname + location.search,
          'url=' + location.href,
          'topic=' + (topic ? topic.label : ''),
          'query=' + (state.query || ''),
          'recommended=' + (topic ? topic.page : '/services/'),
          recs ? 'packages=' + recs : '',
        ].filter(Boolean).join(' | '),
        created_at: new Date().toISOString(),
      };

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      try {
        const res = await fetch(SUPABASE_URL + '/rest/v1/leads', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_KEY,
            Authorization: 'Bearer ' + SUPABASE_KEY,
            Prefer: 'return=minimal',
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Request failed: ' + res.status);
        go('success');
      } catch (err) {
        errorEl.textContent = 'Something went wrong sending your request — please email David@mindfulmarketingagency.net directly.';
        errorEl.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send to Dave';
      }
    });

    wrap.appendChild(form);
    return wrap;
  }

  function renderSuccess() {
    const wrap = el('div', { class: 'mm-consult-stack mm-consult-success' });
    wrap.appendChild(el('p', { class: 'mm-consult-success-mark', text: '✓' }));
    wrap.appendChild(el('h3', { text: 'Message sent' }));
    wrap.appendChild(el('p', { text: 'Thanks — Dave will follow up within two business days to help you pick the right package.' }));
    wrap.appendChild(el('button', { class: 'btn btn-primary', type: 'button', text: 'Close', onClick: () => setOpen(false) }));
    return wrap;
  }

  function render() {
    body.innerHTML = '';
    if (state.view === 'recommend') body.appendChild(renderRecommend());
    else if (state.view === 'form') body.appendChild(renderForm());
    else if (state.view === 'success') body.appendChild(renderSuccess());
    else body.appendChild(renderHome());
    body.scrollTop = 0;
  }

  launcher.addEventListener('click', () => setOpen(!state.open));
  header.querySelector('.mm-consult-close').addEventListener('click', () => setOpen(false));

  document.addEventListener('keydown', (e) => {
    if (!state.open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      return;
    }
    if (e.key !== 'Tab') return;
    const nodes = Array.from(panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled])'))
      .filter((node) => node.offsetParent !== null || node === document.activeElement);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      requestAnimationFrame(() => {
        const navOpen = navMenu.classList.contains('open');
        if (navOpen && state.open) setOpen(false);
        root.classList.toggle('is-nav-open', navOpen);
      });
    });
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => root.classList.remove('is-nav-open'));
    });
  }

  function mount() {
    if (document.getElementById('mm-consult-widget')) return;
    document.body.appendChild(root);
    fetch('/data/packages.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !data.packages) return;
        state.packages = Object.keys(data.packages).map((key) => Object.assign({ key: key }, data.packages[key]));
        if (state.open && state.view === 'recommend') render();
      })
      .catch(() => {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
