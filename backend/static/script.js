/* ============================================================
   EDUCOMPASS AI — SHARED SCRIPT
   ============================================================ */

/* ---- NAV: scroll state + mobile toggle (index.html) ---- */
const nav = document.getElementById('nav');
if (nav){
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  });
}
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks){
  navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));
}

if (navLinks){
  const navAnchorLinks = Array.from(navLinks.querySelectorAll('a[href^="#"]'));
  const navSections = navAnchorLinks
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (navSections.length){
    const setActiveLink = (id) => {
      navAnchorLinks.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
      });
    };
    const navSectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    navSections.forEach(section => navSectionObserver.observe(section));
  }
}

const heroBg = document.querySelector('.hero-bg');
if (heroBg){
  for (let i = 0; i < 50; i++){
    const s = document.createElement('div');
    s.className = 'star';
    const size = Math.random() * 2.2 + 1;
    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.animationDelay = (Math.random() * 4) + 's';
    heroBg.appendChild(s);
  }
}

const constSvg = document.querySelector('.constellation-svg');
const heroEl = document.querySelector('.hero');
if (constSvg && heroEl && window.matchMedia('(hover: hover)').matches){
  heroEl.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 14;
    const y = (e.clientY / window.innerHeight - 0.5) * 14;
    constSvg.style.transform = `translate(${x}px, ${y}px)`;
  });
  heroEl.addEventListener('mouseleave', () => { constSvg.style.transform = ''; });
}

const revealEls = document.querySelectorAll('.reveal');
if (revealEls.length){
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));
}

const tlSteps = document.querySelectorAll('.tl-step');
const tlFill = document.getElementById('tlFill');
if (tlSteps.length && tlFill){
  const timelineObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        tlSteps.forEach((step, i) => {
          setTimeout(() => step.classList.add('is-visible'), i * 220);
        });
        tlFill.style.width = '100%';
        timelineObserver.disconnect();
      }
    });
  }, { threshold: 0.4 });
  const timelineEl = document.querySelector('.timeline');
  if (timelineEl) timelineObserver.observe(timelineEl);
}

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function(e){
    const rect = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
    this.style.position = 'relative';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });
});

if (window.matchMedia('(hover: hover)').matches){
  document.querySelectorAll('.feature-card, .t-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${y * -5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
}

/* ============================================================
   PROFILE PAGE — VIEW ↔ EDIT TOGGLE
   THE FIX (part 2): profile.html now renders a read-only view for
   returning users AND the (hidden) edit form in the same page load.
   This block just shows/hides the two blocks — no page reload, no
   re-fetching, since app.py already sent everything down once.
   ============================================================ */
const editProfileBtn = document.getElementById('editProfileBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const profileViewMode = document.getElementById('profileViewMode');
const profileFormWrap = document.getElementById('profileFormWrap');

if (editProfileBtn && profileViewMode && profileFormWrap){
  editProfileBtn.addEventListener('click', () => {
    profileViewMode.style.display = 'none';
    profileFormWrap.style.display = '';
    profileFormWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
if (cancelEditBtn){
  // Reload rather than just re-hiding the form: this guarantees any
  // unsaved edits the user made are discarded and the view mode goes
  // back to showing exactly what's in the database, not stale DOM
  // values from before Cancel was clicked.
  cancelEditBtn.addEventListener('click', () => {
    window.location.reload();
  });
}

/* ============================================================
   PROFILE PAGE (profile.html) — form behavior
   ============================================================ */
const profileForm = document.getElementById('profileForm');
if (profileForm){

  profileForm.querySelectorAll('select').forEach(sel => {
    const syncState = () => sel.classList.toggle('has-value', sel.value !== '');
    sel.addEventListener('change', syncState);
    syncState();
  });

  const COUNTRIES = [
    "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia",
    "Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium",
    "Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria",
    "Burkina Faso","Burundi","Cabo Verde","Cambodia","Cameroon","Canada","Central African Republic","Chad",
    "Chile","China","Colombia","Comoros","Congo (Republic of the)","Costa Rica","Croatia","Cuba","Cyprus",
    "Czechia","Democratic Republic of the Congo","Denmark","Djibouti","Dominica","Dominican Republic",
    "Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji",
    "Finland","France","Gabon","Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea",
    "Guinea-Bissau","Guyana","Haiti","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq",
    "Ireland","Israel","Italy","Ivory Coast","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati",
    "Kosovo","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein",
    "Lithuania","Luxembourg","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands",
    "Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Morocco",
    "Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands","New Zealand","Nicaragua","Niger",
    "Nigeria","North Korea","North Macedonia","Norway","Oman","Pakistan","Palau","Palestine","Panama",
    "Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia",
    "Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa","San Marino",
    "Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore",
    "Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Korea","South Sudan","Spain",
    "Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania",
    "Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Turkey","Turkmenistan",
    "Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay",
    "Uzbekistan","Vanuatu","Vatican City","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"
  ];

  const customModal = document.getElementById('customEntryModal');
  const customModalTitle = document.getElementById('customEntryModalTitle');
  const customModalLabel = document.getElementById('customEntryModalLabel');
  const customModalInput = document.getElementById('customEntryInput');
  const customModalSave = document.getElementById('customEntrySave');
  const customModalCancel = document.getElementById('customEntryCancel');

  let currentModalSaveHandler = null;

  function openCustomEntryModal(title, labelText, onSave){
    if (!customModal) return;
    customModalTitle.textContent = title;
    customModalLabel.textContent = labelText;
    customModalInput.value = '';
    currentModalSaveHandler = onSave;
    customModal.classList.add('open');
    customModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => customModalInput.focus(), 50);
  }
  function closeCustomEntryModal(){
    if (!customModal) return;
    customModal.classList.remove('open');
    customModal.setAttribute('aria-hidden', 'true');
    currentModalSaveHandler = null;
  }
  if (customModal){
    customModalCancel.addEventListener('click', closeCustomEntryModal);
    customModal.addEventListener('click', (e) => { if (e.target === customModal) closeCustomEntryModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && customModal.classList.contains('open')) closeCustomEntryModal(); });
    customModalSave.addEventListener('click', () => {
      const value = customModalInput.value.trim();
      if (!value) { customModalInput.focus(); return; }
      if (currentModalSaveHandler) currentModalSaveHandler(value);
      closeCustomEntryModal();
    });
    customModalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); customModalSave.click(); }
    });
  }

  function initCountryField(fieldEl){
    const searchInput = fieldEl.querySelector('.country-search-input');
    const hiddenInput = fieldEl.querySelector('input[type="hidden"]');
    const panel = fieldEl.querySelector('.country-dropdown-panel');
    if (!searchInput || !hiddenInput || !panel) return;

    // Pre-fill: profile.html already put the saved value in the hidden
    // input's `value="..."` attribute (for preferred_country). Mirror it
    // into the visible search box too, so edit mode shows it immediately
    // instead of an empty-looking field with a value only underneath.
    if (hiddenInput.value && !searchInput.value){
      searchInput.value = hiddenInput.value;
    }

    function renderOptions(filterText){
      const query = filterText.trim().toLowerCase();
      const matches = query
        ? COUNTRIES.filter(c => c.toLowerCase().includes(query))
        : COUNTRIES;

      let html = '';
      if (matches.length){
        html += matches.map(c => `<div class="country-option" data-value="${c}">${c}</div>`).join('');
      } else {
        html += `<div class="country-option-empty">No matches — try "Other..." below</div>`;
      }
      html += `<div class="country-option country-option-other" data-value="__other__">Other...</div>`;
      panel.innerHTML = html;
    }

    function openPanel(){
      renderOptions(searchInput.value === hiddenInput.value ? '' : searchInput.value);
      fieldEl.classList.add('open');
      searchInput.setAttribute('aria-expanded', 'true');
    }
    function closePanel(){
      fieldEl.classList.remove('open');
      searchInput.setAttribute('aria-expanded', 'false');
      searchInput.value = hiddenInput.value || '';
    }

    function selectCountry(value){
      hiddenInput.value = value;
      searchInput.value = value;
      closePanel();
      searchInput.dispatchEvent(new Event('blur'));
    }

    searchInput.addEventListener('focus', openPanel);
    searchInput.addEventListener('click', openPanel);
    searchInput.addEventListener('input', () => renderOptions(searchInput.value));

    panel.addEventListener('mousedown', (e) => {
      const option = e.target.closest('.country-option');
      if (!option) return;
      e.preventDefault();
      const value = option.dataset.value;

      if (value === '__other__'){
        const fieldLabel = fieldEl.querySelector('label').textContent;
        openCustomEntryModal(`Enter your country`, fieldLabel, (customValue) => {
          selectCountry(customValue);
        });
        closePanel();
        return;
      }
      selectCountry(value);
    });

    document.addEventListener('click', (e) => {
      if (!fieldEl.contains(e.target)) closePanel();
    });
  }

  profileForm.querySelectorAll('.country-field').forEach(initCountryField);

  function initChipGroup(groupEl){
    const kind = groupEl.dataset.chipGroup;
    const hiddenInput = document.getElementById(kind === 'interests' ? 'interestsInput' : 'skillsInput');
    const otherTrigger = groupEl.querySelector('[data-chip-other]');

    function syncHiddenInput(){
      const selected = Array.from(groupEl.querySelectorAll('.chip.selected'))
        .map(c => c.dataset.value || c.textContent.trim())
        .filter(Boolean);
      if (hiddenInput) hiddenInput.value = selected.join(', ');
    }

    function wireChip(chip){
      chip.addEventListener('click', () => {
        chip.classList.toggle('selected');
        syncHiddenInput();
      });
    }

    groupEl.querySelectorAll('.chip:not(.chip-other)').forEach(wireChip);

    // ------------------------------------------------------------
    // THE FIX (part 3): re-create any SAVED skill/interest that isn't
    // one of the built-in chips (e.g. something the user typed in via
    // "+ Other" previously) as a selected, removable custom chip.
    // Without this, editing a profile that has a custom value would
    // silently drop it — it exists in `data-saved` but there'd be no
    // chip in the DOM for it to render as selected.
    // ------------------------------------------------------------
    const savedRaw = groupEl.dataset.saved || '';
    const savedValues = savedRaw.split(',').map(s => s.trim()).filter(Boolean);
    const builtInLabels = Array.from(groupEl.querySelectorAll('.chip:not(.chip-other)'))
      .map(c => c.textContent.trim().toLowerCase());

    savedValues.forEach((value) => {
      if (builtInLabels.includes(value.toLowerCase())) return; // already marked selected server-side
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip selected chip-custom';
      chip.dataset.value = value;
      chip.innerHTML = `<span class="chip-label">${value}</span><span class="chip-remove" aria-label="Remove">&times;</span>`;
      wireChip(chip);
      chip.querySelector('.chip-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        chip.remove();
        syncHiddenInput();
      });
      if (otherTrigger) otherTrigger.insertAdjacentElement('beforebegin', chip);
    });

    if (otherTrigger){
      otherTrigger.addEventListener('click', () => {
        const kindLabel = otherTrigger.dataset.chipOther === 'skill' ? 'Skill' : 'Interest';
        openCustomEntryModal(`Add Custom ${kindLabel}`, `${kindLabel} name`, (value) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'chip selected chip-custom';
          chip.dataset.value = value;
          chip.innerHTML = `<span class="chip-label">${value}</span><span class="chip-remove" aria-label="Remove">&times;</span>`;
          wireChip(chip);
          chip.querySelector('.chip-remove').addEventListener('click', (e) => {
            e.stopPropagation();
            chip.remove();
            syncHiddenInput();
          });
          otherTrigger.insertAdjacentElement('beforebegin', chip);
          syncHiddenInput();
        });
      });
    }

    syncHiddenInput();
  }

  profileForm.querySelectorAll('.chip-group').forEach(initChipGroup);

  const requiredFields = profileForm.querySelectorAll('[data-required]');
  function validateField(field){
    const wrapper = field.closest('.field');
    const value = field.value.trim();
    const valid = value.length > 0;
    wrapper.classList.toggle('invalid', !valid);
    wrapper.classList.toggle('valid', valid);
    return valid;
  }
  requiredFields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.closest('.field').classList.contains('invalid')) validateField(field);
    });
  });

  profileForm.addEventListener('submit', (e) => {
    let allValid = true;
    requiredFields.forEach(field => { if (!validateField(field)) allValid = false; });

    if (!allValid){
      e.preventDefault();
      const firstInvalid = profileForm.querySelector('.field.invalid');
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const submitBtn = document.getElementById('profileSubmit');
    if (submitBtn){
      submitBtn.textContent = typeof PROFILE_ALREADY_EXISTS !== 'undefined' && PROFILE_ALREADY_EXISTS
        ? 'Saving changes…'
        : 'Charting your route…';
      submitBtn.disabled = true;
    }
    // No preventDefault on the happy path — native POST to /profile,
    // which app.py now redirects back to /profile (edit) or /dashboard
    // (first save) once the database write is done.
  });
}

/* ============================================================
   ANALYSIS PAGE (analysis.html)
   ============================================================ */
const neuralCanvas = document.getElementById('neuralCanvas');
if (neuralCanvas){
  const ctx = neuralCanvas.getContext('2d');
  let w, h, particles;

  function resize(){
    w = neuralCanvas.width = neuralCanvas.offsetWidth;
    h = neuralCanvas.height = neuralCanvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COUNT = 60;
  particles = Array.from({ length: COUNT }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3
  }));

  function tick(){
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
    });
    for (let i = 0; i < particles.length; i++){
      for (let j = i + 1; j < particles.length; j++){
        const a = particles[i], b = particles[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 130){
          ctx.strokeStyle = `rgba(224,191,114,${0.14 * (1 - dist / 130)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(224,191,114,0.75)';
      ctx.beginPath();
      ctx.arc(particles[i].x, particles[i].y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();

  const statusEl = document.getElementById('analysisStatus');
  const fillEl = document.getElementById('loadingFill');
  const pctEl = document.getElementById('loadingPct');
  const messages = [
    'Finding careers…', 'Matching universities…', 'Searching scholarships…',
    'Building learning roadmap…', 'Detecting skill gaps…', 'Preparing dashboard…'
  ];
  let msgIndex = 0;
  if (statusEl) statusEl.textContent = messages[0];
  const msgInterval = setInterval(() => {
    msgIndex = (msgIndex + 1) % messages.length;
    if (statusEl){
      statusEl.style.opacity = 0;
      setTimeout(() => { statusEl.textContent = messages[msgIndex]; statusEl.style.opacity = 1; }, 250);
    }
  }, 1300);

  let pct = 0;
  const progressInterval = setInterval(() => {
    pct += Math.random() * 6 + 3;
    if (pct >= 100){
      pct = 100;
      clearInterval(progressInterval);
      clearInterval(msgInterval);
      if (statusEl) statusEl.textContent = 'Done — opening your dashboard…';
      setTimeout(() => { window.location.href = '/dashboard'; }, 500);
    }
    if (fillEl) fillEl.style.width = pct + '%';
    if (pctEl) pctEl.textContent = Math.floor(pct) + '%';
  }, 400);
}

/* ============================================================
   DASHBOARD-SHELL PAGES
   ============================================================ */
const dashSidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
const sidebarClose = document.getElementById('sidebarClose');
if (dashSidebar && menuToggle){
  menuToggle.addEventListener('click', () => dashSidebar.classList.add('open'));
  if (sidebarClose) sidebarClose.addEventListener('click', () => dashSidebar.classList.remove('open'));
}

const ringFills = document.querySelectorAll('.ring-fill');
const barFills = document.querySelectorAll('.bar-fill, .skill-have');
if (ringFills.length || barFills.length){
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      ringFills.forEach(ring => {
        const pct = parseFloat(ring.dataset.pct || '0');
        const circumference = 169.6;
        ring.style.strokeDashoffset = circumference - (circumference * pct / 100);
      });
      barFills.forEach(bar => {
        bar.style.width = (bar.dataset.pct || '0') + '%';
      });
    }, 300);
  });
}

const notifMenu = document.getElementById('notifMenu');
const notifTrigger = document.getElementById('notifTrigger');
const notifDropdown = document.getElementById('notifDropdown');
const notifDot = document.getElementById('notifDot');
const notifList = document.getElementById('notifList');

if (notifMenu && notifTrigger && notifDropdown && notifList){
  let notifData = [];

  function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    }[c]));
  }

  function paintNotifications(){
    if (!notifData.length){
      notifList.innerHTML = `
        <div class="notif-empty">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/><line x1="3" y1="3" x2="21" y2="21"/></svg>
          <p>No new notifications</p>
        </div>`;
      return;
    }
    notifList.innerHTML = notifData.map((n, i) => `
      <div class="notif-item ${n.unread ? 'unread' : 'read'}" data-i="${i}">
        <div class="notif-dot-mark"></div>
        <div class="notif-body">
          <p>${escapeHtml(n.title)}</p>
          ${n.time ? `<div class="notif-time">${escapeHtml(n.time)}</div>` : ''}
        </div>
        ${n.unread ? '<span class="alert-badge">New</span>' : ''}
      </div>
    `).join('');
  }

  function updateBadge(){
    if (!notifDot) return;
    notifDot.hidden = !notifData.some(n => n.unread);
  }

  function markAllRead(){
    if (!notifData.some(n => n.unread)) return;
    notifData = notifData.map(n => ({ ...n, unread: false }));
    paintNotifications();
    updateBadge();
  }

  function renderNotifications(items){
    notifData = (Array.isArray(items) ? items : []).map(n => ({
      title: n.title || n.text || n.message || 'Notification',
      time: n.time || n.posted || n.date || '',
      unread: n.unread !== false
    }));
    paintNotifications();
    updateBadge();
  }

  window.EduCompassNotifications = { render: renderNotifications };

  // ---- THE FIX ----
  // Previously "closed" meant only removing the .open class and
  // trusting CSS (opacity/visibility) to keep the dropdown invisible.
  // That's fragile in a large stylesheet — if any other rule ever wins
  // the cascade against those two properties, the dropdown (and its
  // "No new notifications" text) renders permanently instead of only
  // on click. Toggling the inline `display` here guarantees the
  // closed state regardless of what else is in style.css, while still
  // keeping the existing fade + slide animation: opening sets
  // display:block immediately then adds .open next frame (so the
  // transition has something to animate from); closing removes .open
  // first and waits for that transition to finish before setting
  // display:none, so it still fades/slides out instead of vanishing.
  function openNotifDropdown(){
    notifDropdown.style.display = 'block';
    requestAnimationFrame(() => {
      notifMenu.classList.add('open');
      notifTrigger.setAttribute('aria-expanded', 'true');
    });
    markAllRead();
  }

  function closeNotifDropdown(){
    if (!notifMenu.classList.contains('open')) return;
    notifMenu.classList.remove('open');
    notifTrigger.setAttribute('aria-expanded', 'false');
    const finish = () => { notifDropdown.style.display = 'none'; };
    let finished = false;
    notifDropdown.addEventListener('transitionend', () => {
      if (finished) return;
      finished = true;
      finish();
    }, { once: true });
    // Fallback in case a transitionend never fires (e.g. reduced-motion).
    setTimeout(() => { if (!finished) { finished = true; finish(); } }, 250);
  }

  notifTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (notifMenu.classList.contains('open')) closeNotifDropdown();
    else openNotifDropdown();
  });
  document.addEventListener('click', (e) => {
    if (!notifMenu.contains(e.target)) closeNotifDropdown();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNotifDropdown();
  });

  notifList.addEventListener('click', (e) => {
    const item = e.target.closest('.notif-item');
    if (!item) return;
    const rect = item.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    item.style.position = 'relative';
    item.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });
}

const userMenu = document.getElementById('userMenu');
const userMenuTrigger = document.getElementById('userMenuTrigger');
if (userMenu && userMenuTrigger){
  function closeUserMenu(){
    userMenu.classList.remove('open');
    userMenuTrigger.setAttribute('aria-expanded', 'false');
  }
  function toggleUserMenu(){
    const nowOpen = userMenu.classList.toggle('open');
    userMenuTrigger.setAttribute('aria-expanded', String(nowOpen));
  }
  userMenuTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleUserMenu();
  });
  document.addEventListener('click', (e) => {
    if (!userMenu.contains(e.target)) closeUserMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeUserMenu();
  });
}

/* ============================================================
   FAQ ACCORDION INTERACTIVITY
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionButton = item.querySelector('.faq-question');
    const answerContainer = item.querySelector('.faq-answer');
    
    if (questionButton && answerContainer) {
      questionButton.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Close all open items
        faqItems.forEach(otherItem => {
          otherItem.classList.remove('active');
          const otherAnswer = otherItem.querySelector('.faq-answer');
          if (otherAnswer) {
            otherAnswer.style.maxHeight = null;
          }
        });
        
        if (!isActive) {
          item.classList.add('active');
          answerContainer.style.maxHeight = answerContainer.scrollHeight + 'px';
        }
      });
    }
  });
});
