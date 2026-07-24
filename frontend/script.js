/* ============================================================
   EDUCOMPASS AI — SHARED SCRIPT
   Every block below checks the DOM before running, so this one
   file is safe to include on index.html, profile.html,
   analysis.html, and dashboard.html.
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

/* ---- SCATTERED STARS in hero (index.html) ---- */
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

/* ---- HERO PARALLAX: constellation drifts gently with the cursor ---- */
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

/* ---- SCROLL REVEAL (index.html, profile.html) ---- */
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

/* ---- TIMELINE — fill track + light up nodes in sequence (index.html) ---- */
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

/* ---- BUTTON RIPPLE (all pages) ---- */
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

/* ---- CARD TILT, subtle, desktop only (index.html, dashboard.html) ---- */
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
   PROFILE PAGE (profile.html)
   ============================================================ */
const profileForm = document.getElementById('profileForm');
if (profileForm){

  /* floating label state for <select> elements */
  profileForm.querySelectorAll('select').forEach(sel => {
    const syncState = () => sel.classList.toggle('has-value', sel.value !== '');
    sel.addEventListener('change', syncState);
    syncState();
  });

  /* chip toggles — interests & skills (single click = select/deselect) */
  profileForm.querySelectorAll('.chip-group').forEach(group => {
    group.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => chip.classList.toggle('selected'));
    });
  });

  /* simple live validation */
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
    e.preventDefault();
    let allValid = true;
    requiredFields.forEach(field => { if (!validateField(field)) allValid = false; });

    if (!allValid){
      const firstInvalid = profileForm.querySelector('.field.invalid');
      if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const submitBtn = document.getElementById('profileSubmit');
    if (submitBtn){
      submitBtn.textContent = 'Charting your route…';
      submitBtn.disabled = true;
    }
    const data = {
    education_level: document.getElementById("eduLevel").value,
    cgpa: document.getElementById("cgpa").value,
    interests: selectedInterests.join(", "),
    skills: selectedSkills.join(", "),
    preferred_country: document.getElementById("prefCountry").value,
    budget: document.getElementById("budget").value,
    career_goal: document.getElementById("careerGoal").value
};

await fetch("/profile",{
    method:"POST",
    headers:{
        "Content-Type":"application/json"
    },
    body:JSON.stringify(data)
});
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
    'Finding careers…',
    'Matching universities…',
    'Searching scholarships…',
    'Building learning roadmap…',
    'Detecting skill gaps…',
    'Preparing dashboard…'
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

    if (statusEl)
        statusEl.textContent = "Getting AI recommendations...";

    fetch("http://127.0.0.1:5000/recommendation")
        .then(response => response.json())
        .then(data => {

            // Save AI result so dashboard can use it
            sessionStorage.setItem(
                "recommendation",
                JSON.stringify(data)
            );

            window.location.href = "dashboard.html";
        })
        .catch(error => {
            console.error(error);
            alert("Failed to get AI recommendations.");
        });
}
    if (fillEl) fillEl.style.width = pct + '%';
    if (pctEl) pctEl.textContent = Math.floor(pct) + '%';
  }, 400);
}

/* ============================================================
   DASHBOARD (dashboard.html)
   ============================================================ */
const dashSidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
const sidebarClose = document.getElementById('sidebarClose');
if (dashSidebar && menuToggle){
  menuToggle.addEventListener('click', () => dashSidebar.classList.add('open'));
  if (sidebarClose) sidebarClose.addEventListener('click', () => dashSidebar.classList.remove('open'));
}

/* animate circular rings + bars once the dashboard is in view */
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
