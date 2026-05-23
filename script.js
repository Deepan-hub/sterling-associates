// ── preloader ──
document.body.classList.add('no-scroll');
setTimeout(() => {
  const preloader = document.getElementById('preloader');
  preloader.classList.add('hidden');
  document.body.classList.remove('no-scroll');
  document.body.classList.add('loaded');
}, 1000);

// ── custom cursor (desktop only) ──
(function() {
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (isTouch) return;
  const cursor = document.getElementById('customCursor');
  let mx = -100, my = -100, cx = -100, cy = -100, cursorStarted = false;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (!cursorStarted) { cursorStarted = true; cursor.classList.add('visible'); }
  });
  document.addEventListener('mouseenter', () => cursor.classList.add('visible'));
  document.addEventListener('mouseleave', () => { cursor.classList.remove('visible'); });
  document.querySelectorAll('a, button, .btn, .service-card, .team-card, .testimonial-card, .result-card, .blog-card, .why-card')
    .forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
  function lerp() {
    cx += (mx - cx) * .15;
    cy += (my - cy) * .15;
    cursor.style.left = cx + 'px';
    cursor.style.top = cy + 'px';
    requestAnimationFrame(lerp);
  }
  lerp();
})();

// ── header scroll ──
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
});

// ── hamburger menu ──
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('open');
});
function closeMenu() {
  hamburger.classList.remove('active');
  navLinks.classList.remove('open');
}

// ── active nav highlight ──
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[data-section]');
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.classList.remove('active'));
      const match = document.querySelector(`.nav-links a[data-section="${entry.target.id}"]`);
      if (match) match.classList.add('active');
    }
  });
}, { threshold: .3 });
sections.forEach(s => navObserver.observe(s));

// ── accordion FAQ ──
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.parentElement;
    const answer = item.querySelector('.faq-answer');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(o => {
      if (o !== item) {
        o.classList.remove('open');
        o.querySelector('.faq-answer').style.maxHeight = '0';
      }
    });
    if (isOpen) {
      item.classList.remove('open');
      answer.style.maxHeight = '0';
    } else {
      item.classList.add('open');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });
});

// ── scroll fade-up (Intersection Observer) ──
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: .1 });
document.querySelectorAll('.fade-up').forEach(el => fadeObserver.observe(el));

// ── counter animation ──
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !entry.target.dataset.counted) {
      entry.target.dataset.counted = 'true';
      const target = parseInt(entry.target.dataset.target);
      const duration = 2000;
      const start = performance.now();
      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * target);
        entry.target.textContent = target > 99 ? value.toLocaleString() + '+' : value + (target === 98 ? '%' : '+');
        if (progress < 1) requestAnimationFrame(update);
      }
      requestAnimationFrame(update);
    }
  });
}, { threshold: .5 });
document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));


// ── testimonial carousel ──
(function() {
  const carousel = document.getElementById('testimonialCarousel');
  const grid = document.getElementById('testimonialGrid');
  const bar = document.getElementById('progressBar');
  const dotsContainer = document.getElementById('testimonialDots');
  if (!grid || !bar || !dotsContainer) return;
  const cards = grid.querySelectorAll('.testimonial-card');
  const total = cards.length;
  if (total < 2) return;
  let idx = 0, timer;
  const interval = 3400;
  cards.forEach((c) => { c.style.flex = '0 0 100%'; });
  for (let i = 0; i < total; i++) {
    const dot = document.createElement('button');
    dot.className = 'testimonial-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('data-index', i);
    dot.addEventListener('click', () => { goTo(i); resetAuto(); });
    dotsContainer.appendChild(dot);
  }
  const dots = dotsContainer.querySelectorAll('.testimonial-dot');
  function goTo(i) {
    if (i < 0) i = total - 1;
    if (i >= total) i = 0;
    idx = i;
    grid.style.transform = 'translateX(-' + (idx * 100) + '%)';
    dots.forEach(d => d.classList.remove('active'));
    if (dots[idx]) dots[idx].classList.add('active');
  }
  function startProgress() {
    bar.style.transition = 'none';
    bar.style.width = '0%';
    requestAnimationFrame(() => {
      bar.style.transition = 'width ' + interval + 'ms linear';
      bar.style.width = '100%';
    });
  }
  function stopAuto() { clearInterval(timer); bar.style.transition = 'none'; }
  function startAuto() { stopAuto(); startProgress(); timer = setInterval(() => { goTo(idx + 1); startProgress(); }, interval); }
  function resetAuto() { stopAuto(); startAuto(); }

  // touch / swipe support
  let startX = 0, startY = 0, isDragging = false, moved = false;
  grid.addEventListener('touchstart', function(e) {
    const t = e.touches[0];
    startX = t.clientX; startY = t.clientY; isDragging = true; moved = false;
    stopAuto();
  }, { passive: true });
  grid.addEventListener('touchmove', function(e) {
    if (!isDragging) return;
    const t = e.touches[0];
    const dx = t.clientX - startX, dy = t.clientY - startY;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) { isDragging = false; return; }
    if (Math.abs(dx) > 10) { moved = true; e.preventDefault(); }
    grid.style.transform = 'translateX(calc(-' + (idx * 100) + '% + ' + (dx) + 'px))';
    grid.style.transition = 'none';
  }, { passive: false });
  grid.addEventListener('touchend', function(e) {
    isDragging = false;
    grid.style.transition = '';
    if (moved) {
      const dx = e.changedTouches[0].clientX - startX;
      if (dx < -60) goTo(idx + 1);
      else if (dx > 60) goTo(idx - 1);
      else goTo(idx);
    }
    startAuto();
  }, { passive: true });

  carousel.addEventListener('mouseenter', () => { stopAuto(); bar.style.transition = 'none'; });
  carousel.addEventListener('mouseleave', () => { startAuto(); });
  goTo(0);
  startAuto();
})();

// ── close mobile menu on nav link click ──
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', closeMenu);
});

// ── form validation ──
const form = document.getElementById('consultForm');
const fields = [
  { id: 'name', error: 'nameError', validate: v => v.trim().length > 0 },
  { id: 'email', error: 'emailError', validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
  { id: 'phone', error: 'phoneError', validate: v => v.trim().length > 5 },
  { id: 'matter', error: 'matterError', validate: v => v !== '' },
  { id: 'message', error: 'messageError', validate: v => v.trim().length > 0 }
];
function validateField(field) {
  const input = document.getElementById(field.id);
  const group = input.closest('.form-group');
  const errorEl = document.getElementById(field.error);
  const valid = field.validate(input.value);
  group.classList.remove('input-error', 'input-valid');
  errorEl.classList.remove('show');
  if (!valid) {
    group.classList.add('input-error');
    errorEl.classList.add('show');
  } else {
    group.classList.add('input-valid');
  }
  return valid;
}
fields.forEach(f => {
  const input = document.getElementById(f.id);
  input.addEventListener('blur', () => validateField(f));
  input.addEventListener('input', () => {
    const group = input.closest('.form-group');
    if (group.classList.contains('input-error') || group.classList.contains('input-valid')) {
      validateField(f);
    }
  });
});
form.addEventListener('submit', e => {
  e.preventDefault();
  let allValid = true;
  fields.forEach(f => { if (!validateField(f)) allValid = false; });
  if (allValid) {
    form.style.display = 'none';
    document.getElementById('formSuccess').style.display = 'block';
  } else {
    const firstError = form.querySelector('.input-error');
    if (firstError) firstError.querySelector('input, select, textarea').focus();
  }
});

// ── cookie consent ──
(function() {
  const banner = document.getElementById('cookieBanner');
  if (localStorage.getItem('cookieChoice')) return;
  banner.classList.add('show');
  document.getElementById('cookieAccept').addEventListener('click', () => {
    localStorage.setItem('cookieChoice', 'accepted');
    banner.classList.remove('show');
  });
  document.getElementById('cookieDecline').addEventListener('click', () => {
    localStorage.setItem('cookieChoice', 'declined');
    banner.classList.remove('show');
  });
})();

// ── page title animation ──
(function() {
  const origTitle = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? '👋 Come back! — Sterling & Associates' : origTitle;
  });
})();

// ── practice carousel (mobile only) ──
if (window.innerWidth <= 600) {
  (function() {
    const track = document.getElementById('practiceTrack');
    const bar = document.querySelector('#practiceProgressBar span');
    const dotsContainer = document.getElementById('practiceDots');
    if (!track || !bar || !dotsContainer) return;
    const cards = track.querySelectorAll('.service-card');
    const total = cards.length;
    if (total < 2) return;
    let idx = 0, timer, isPaused = false;
    const interval = 3400;

    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'practice-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => { goTo(i); resetAuto(); });
      dotsContainer.appendChild(dot);
    }
    const dots = dotsContainer.querySelectorAll('.practice-dot');

    function goTo(i) {
      if (i < 0) i = total - 1;
      if (i >= total) i = 0;
      idx = i;
      track.style.transform = 'translateX(-' + (idx * 100) + '%)';
      dots.forEach(d => d.classList.remove('active'));
      if (dots[idx]) dots[idx].classList.add('active');
    }

    function startProgress() {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        bar.style.transition = 'width ' + interval + 'ms linear';
        bar.style.width = '100%';
      });
    }

    function stopAuto() { clearInterval(timer); bar.style.transition = 'none'; }

    function startAuto() { stopAuto(); startProgress(); timer = setInterval(() => { goTo(idx + 1); startProgress(); }, interval); }

    function resetAuto() { stopAuto(); startAuto(); }

    // touch / swipe support
    let startX = 0, startY = 0, isDragging = false, moved = false;
    track.addEventListener('touchstart', function(e) {
      const t = e.touches[0];
      startX = t.clientX; startY = t.clientY; isDragging = true; moved = false;
      stopAuto();
    }, { passive: true });
    track.addEventListener('touchmove', function(e) {
      if (!isDragging) return;
      const t = e.touches[0];
      const dx = t.clientX - startX, dy = t.clientY - startY;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) { isDragging = false; return; }
      if (Math.abs(dx) > 10) { moved = true; e.preventDefault(); }
      track.style.transform = 'translateX(calc(-' + (idx * 100) + '% + ' + (dx) + 'px))';
      track.style.transition = 'none';
    }, { passive: false });
    track.addEventListener('touchend', function(e) {
      isDragging = false;
      track.style.transition = '';
      if (moved) {
        const dx = e.changedTouches[0].clientX - startX;
        if (dx < -60) goTo(idx + 1);
        else if (dx > 60) goTo(idx - 1);
        else goTo(idx);
      }
      startAuto();
    }, { passive: true });

    // pause on hover
    track.addEventListener('mouseenter', () => { stopAuto(); bar.style.transition = 'none'; });
    track.addEventListener('mouseleave', () => { startAuto(); });

    goTo(0);
    startAuto();
  })();
}

// ── why carousel (mobile only) ──
if (window.innerWidth <= 600) {
  (function() {
    const track = document.getElementById('whyTrack');
    const bar = document.querySelector('#whyProgressBar span');
    const dotsContainer = document.getElementById('whyDots');
    if (!track || !bar || !dotsContainer) return;
    const cards = track.querySelectorAll('.why-card');
    const total = cards.length;
    if (total < 2) return;
    let idx = 0, timer;
    const interval = 3400;

    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'why-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => { goTo(i); resetAuto(); });
      dotsContainer.appendChild(dot);
    }
    const dots = dotsContainer.querySelectorAll('.why-dot');

    function goTo(i) {
      if (i < 0) i = total - 1;
      if (i >= total) i = 0;
      idx = i;
      track.style.transform = 'translateX(-' + (idx * 100) + '%)';
      dots.forEach(d => d.classList.remove('active'));
      if (dots[idx]) dots[idx].classList.add('active');
    }

    function startProgress() {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        bar.style.transition = 'width ' + interval + 'ms linear';
        bar.style.width = '100%';
      });
    }

    function stopAuto() { clearInterval(timer); bar.style.transition = 'none'; }

    function startAuto() { stopAuto(); startProgress(); timer = setInterval(() => { goTo(idx + 1); startProgress(); }, interval); }

    function resetAuto() { stopAuto(); startAuto(); }

    // touch / swipe support
    let startX = 0, startY = 0, isDragging = false, moved = false;
    track.addEventListener('touchstart', function(e) {
      const t = e.touches[0];
      startX = t.clientX; startY = t.clientY; isDragging = true; moved = false;
      stopAuto();
    }, { passive: true });
    track.addEventListener('touchmove', function(e) {
      if (!isDragging) return;
      const t = e.touches[0];
      const dx = t.clientX - startX, dy = t.clientY - startY;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) { isDragging = false; return; }
      if (Math.abs(dx) > 10) { moved = true; e.preventDefault(); }
      track.style.transform = 'translateX(calc(-' + (idx * 100) + '% + ' + (dx) + 'px))';
      track.style.transition = 'none';
    }, { passive: false });
    track.addEventListener('touchend', function(e) {
      isDragging = false;
      track.style.transition = '';
      if (moved) {
        const dx = e.changedTouches[0].clientX - startX;
        if (dx < -60) goTo(idx + 1);
        else if (dx > 60) goTo(idx - 1);
        else goTo(idx);
      }
      startAuto();
    }, { passive: true });

    // pause on hover
    track.addEventListener('mouseenter', () => { stopAuto(); bar.style.transition = 'none'; });
    track.addEventListener('mouseleave', () => { startAuto(); });

    goTo(0);
    startAuto();
  })();
}

// ── results carousel (mobile only) ──
if (window.innerWidth <= 600) {
  (function() {
    const track = document.getElementById('resultsTrack');
    const bar = document.querySelector('#resultsProgressBar span');
    const dotsContainer = document.getElementById('resultsDots');
    if (!track || !bar || !dotsContainer) return;
    const cards = track.querySelectorAll('.result-card');
    const total = cards.length;
    if (total < 2) return;
    let idx = 0, timer;
    const interval = 3400;

    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'results-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => { goTo(i); resetAuto(); });
      dotsContainer.appendChild(dot);
    }
    const dots = dotsContainer.querySelectorAll('.results-dot');

    function goTo(i) {
      if (i < 0) i = total - 1;
      if (i >= total) i = 0;
      idx = i;
      track.style.transform = 'translateX(-' + (idx * 100) + '%)';
      dots.forEach(d => d.classList.remove('active'));
      if (dots[idx]) dots[idx].classList.add('active');
    }

    function startProgress() {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        bar.style.transition = 'width ' + interval + 'ms linear';
        bar.style.width = '100%';
      });
    }

    function stopAuto() { clearInterval(timer); bar.style.transition = 'none'; }

    function startAuto() { stopAuto(); startProgress(); timer = setInterval(() => { goTo(idx + 1); startProgress(); }, interval); }

    function resetAuto() { stopAuto(); startAuto(); }

    let startX = 0, startY = 0, isDragging = false, moved = false;
    track.addEventListener('touchstart', function(e) {
      const t = e.touches[0];
      startX = t.clientX; startY = t.clientY; isDragging = true; moved = false;
      stopAuto();
    }, { passive: true });
    track.addEventListener('touchmove', function(e) {
      if (!isDragging) return;
      const t = e.touches[0];
      const dx = t.clientX - startX, dy = t.clientY - startY;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) { isDragging = false; return; }
      if (Math.abs(dx) > 10) { moved = true; e.preventDefault(); }
      track.style.transform = 'translateX(calc(-' + (idx * 100) + '% + ' + (dx) + 'px))';
      track.style.transition = 'none';
    }, { passive: false });
    track.addEventListener('touchend', function(e) {
      isDragging = false;
      track.style.transition = '';
      if (moved) {
        const dx = e.changedTouches[0].clientX - startX;
        if (dx < -60) goTo(idx + 1);
        else if (dx > 60) goTo(idx - 1);
        else goTo(idx);
      }
      startAuto();
    }, { passive: true });

    track.addEventListener('mouseenter', () => { stopAuto(); bar.style.transition = 'none'; });
    track.addEventListener('mouseleave', () => { startAuto(); });

    goTo(0);
    startAuto();
  })();
}

// ── blog modal ──
(function() {
  const blogData = [
    {
      title: 'Navigating SEC Regulatory Changes in 2026',
      date: 'May 12, 2026',
      author: 'James Sterling',
      img: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=780&h=350&fit=crop&auto=format',
      content: `
        <p>The Securities and Exchange Commission has ushered in the most significant wave of regulatory reforms since the Dodd-Frank era. For corporate legal departments and compliance officers, understanding these changes is not optional — it is a fiduciary imperative.</p>
        <p>This comprehensive analysis breaks down the key regulatory shifts, their practical implications, and the strategic steps your organization should take to remain compliant and competitive.</p>

        <img class="blog-inline-img" src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=700&h=350&fit=crop&auto=format" alt="SEC building">

        <h3>1. Enhanced Climate Disclosure Requirements</h3>
        <p>The SEC's final climate disclosure rule now mandates Scope 1, 2, and — for the first time — Scope 3 greenhouse gas emissions reporting for all publicly traded companies with market capitalizations exceeding $500 million. This represents a paradigm shift in how companies must track, verify, and disclose environmental impact data.</p>
        <p>Legal teams should immediately audit existing ESG data collection processes and engage third-party verification services to ensure accuracy ahead of the phased compliance deadlines beginning Q1 2027.</p>

        <h3>2. Cybersecurity Risk Governance</h3>
        <p>New rules under the Cybersecurity Disclosure Act require companies to disclose material cybersecurity incidents within four business days. Beyond disclosure, boards must now demonstrate active oversight of cyber risk management programs, with annual attestation requirements for CISOs and general counsel.</p>
        <p>We recommend conducting a privilege-aware tabletop exercise with your incident response team to ensure your disclosure timeline is both legally defensible and operationally achievable.</p>

        <div class="blog-quote">"The SEC is sending a clear message: regulatory compliance is no longer a back-office function. It is a boardroom priority that demands C-suite attention and resource allocation." — James Sterling</div>

        <h3>3. Private Fund Advisor Reforms</h3>
        <p>Private fund advisors now face quarterly statement requirements, prohibitions on certain preferential treatment of investors, and mandatory annual audits. The SEC's focus on transparency extends to fee Structures, expense allocations, and co-investment opportunities.</p>
        <p>Fund managers should review all existing limited partnership agreements to identify provisions that may conflict with the new requirements, particularly around side-letter arrangements and fee disclosure timing.</p>

        <h3>4. Market Structure Modernization</h3>
        <p>The SEC's market structure proposals aim to shorten the settlement cycle and enhance transparency in alternative trading systems. These changes will require significant operational adjustments for trading desks, clearing brokers, and custodians.</p>
        <p>Compliance departments should begin stress-testing their trade processing systems now to identify potential bottlenecks before the implementation deadlines take effect.</p>

        <div class="blog-divider"></div>

        <h3>Strategic Recommendations</h3>
        <p>We advise all clients to take the following proactive steps:</p>
        <ul>
          <li>Conduct a comprehensive gap analysis comparing current compliance programs against the new SEC requirements.</li>
          <li>Establish a cross-functional regulatory working group including legal, compliance, finance, and operations.</li>
          <li>Engage external counsel to review policies and procedures for privilege-protected compliance assessments.</li>
          <li>Invest in regulatory technology solutions to automate disclosure tracking and reporting workflows.</li>
          <li>Schedule board-level briefings to ensure director awareness of enhanced fiduciary obligations.</li>
        </ul>
        <p>The regulatory landscape is evolving rapidly. Sterling & Associates stands ready to guide your organization through these changes with the depth of experience and strategic insight you deserve.</p>
      `
    },
    {
      title: 'Top 5 Contract Pitfalls Every Startup Should Avoid',
      date: 'April 28, 2026',
      author: 'Sarah Mitchell',
      img: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=780&h=350&fit=crop&auto=format',
      content: `
        <p>At Sterling & Associates, we have reviewed hundreds of startup contracts — from seed-stage incorporation documents to Series C financing agreements. The same mistakes appear consistently, costing founders time, equity, and sometimes their entire business. Here are the five pitfalls we see most often.</p>

        <img class="blog-inline-img" src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=700&h=350&fit=crop&auto=format" alt="Contract review">

        <h3>1. Vague Intellectual Property Assignment</h3>
        <p>The most common and most dangerous mistake is ambiguous IP assignment language in founder agreements and employment contracts. We regularly see "work made for hire" clauses that fail to comply with the Copyright Act's specific requirements, leaving critical IP assets unprotected.</p>
        <p>Every agreement involving IP creation must include explicit, written assignment language that identifies the specific intellectual property being conveyed, the consideration, and the governing law. Verbal agreements and email chains are not sufficient.</p>

        <h3>2. One-Sided Indemnification Provisions</h3>
        <p>Startups often accept broad indemnification obligations that extend far beyond industry norms. A standard mutual indemnification clause with a net loss threshold is appropriate. Unlimited, one-sided indemnification can expose early-stage companies to catastrophic liability.</p>
        <p>Negotiate a basket provision that requires aggregate losses to exceed a specified floor before indemnification obligations arise, and cap liability at the contract value or a reasonable multiple thereof.</p>

        <div class="blog-quote">"A contract is not just a legal document — it is the architectural blueprint of your business relationships. Founders who treat it as boilerplate do so at their peril." — Sarah Mitchell</div>

        <h3>3. Missing or Inadequate Termination Rights</h3>
        <p>Too many startup contracts lack clear termination for convenience provisions, lock-in periods with no exit ramp, or fail to address what happens to data and IP upon termination. A contract that cannot be reasonably exited is not a partnership — it is a trap.</p>
        <p>Ensure every contract includes: termination for convenience on 30-60 days notice, termination for cause provisions, post-termination transition assistance obligations, and a clear process for data retrieval and IP reversion.</p>

        <h3>4. Unclear Scope of Work and Change Order Process</h3>
        <p>Scope creep is the silent killer of startup budgets. Without a clearly defined scope of work and a formal change order process, service providers can expand their work — and their fees — without explicit client consent.</p>
        <p>A robust SOW should include detailed deliverables, acceptance criteria, timelines, pricing for each phase, and a written change order requirement for any scope adjustments. Never allow verbal modifications to a written agreement.</p>

        <h3>5. Neglecting Dispute Resolution Mechanics</h3>
        <p>Many startups adopt standard boilerplate dispute resolution clauses without considering the practical implications. Mandatory arbitration in a distant jurisdiction, waiver of class actions, and extremely short statute of limitations periods can effectively deny a startup access to justice.</p>
        <p>We recommend negotiation of: local venue and governing law, permissive (not mandatory) arbitration, preservation of equitable remedies, and a minimum 12-month statute of limitations for contractual claims.</p>

        <div class="blog-divider"></div>

        <h3>Our Advice for Founders</h3>
        <p>Before signing any significant contract, have it reviewed by experienced counsel. The cost of legal review is a fraction of the cost of litigating a poorly drafted agreement. Sterling & Associates offers fixed-fee contract reviews for early-stage companies to help you build on solid legal ground.</p>
      `
    },
    {
      title: 'The Rise of ESG Litigation: What Boards Need to Know',
      date: 'April 10, 2026',
      author: 'David Chen',
      img: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=780&h=350&fit=crop&auto=format',
      content: `
        <p>Environmental, Social, and Governance (ESG) litigation has emerged as one of the fastest-growing areas of corporate legal exposure. In 2025 alone, ESG-related lawsuits increased by 340% year-over-year, and the trajectory shows no signs of slowing. Boards of directors must understand this landscape to fulfill their fiduciary duties.</p>

        <img class="blog-inline-img" src="https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=700&h=350&fit=crop&auto=format" alt="Board meeting">

        <h3>The Three Pillars of ESG Exposure</h3>
        <p>ESG litigation falls into three broad categories, each presenting unique risk profiles and defense strategies. Climate-related claims dominate the environmental pillar, while human capital management and diversity disclosures drive the social pillar. The governance pillar encompasses everything from board diversity to political spending disclosure.</p>

        <h3>Environmental Claims: Beyond Greenwashing</h3>
        <p>While "greenwashing" cases — lawsuits challenging the accuracy of environmental marketing claims — continue to rise, a new wave of litigation is targeting companies' actual climate impact. Shareholder derivative suits alleging board failure to manage climate risk are increasingly common, with plaintiffs arguing that directors breached their duty of care by ignoring foreseeable climate-related financial risks.</p>
        <p>Boards should ensure that climate risk is explicitly addressed in enterprise risk management frameworks and that board minutes reflect substantive discussion of climate-related risks and mitigation strategies.</p>

        <div class="blog-quote">"The duty of care now includes a duty to understand and oversee ESG risks. Directors who delegate this responsibility without adequate oversight do so at their own liability risk." — David Chen</div>

        <h3>Social Pillar: DEI and Human Capital</h3>
        <p>Diversity, equity, and inclusion initiatives have become a litigation magnet from all sides. Challenges to corporate DEI programs under Title VII and Section 1981 are increasing, while at the same time, activist shareholders are suing companies for insufficient progress on diversity metrics.</p>
        <p>The key to navigating this minefield is ensuring that all DEI programs are carefully designed with legal input to withstand scrutiny from any direction. Programs should focus on expanding the applicant pool and removing bias from evaluation criteria rather than establishing specific outcomes.</p>

        <h3>Governance: Political Spending and Board Oversight</h3>
        <p>Shareholder proposals regarding political spending disclosure are at an all-time high, and several major institutional investors have filed suit to compel disclosure. At the same time, the SEC's enhanced focus on board oversight of cybersecurity and climate risk has created new avenues for derivative litigation.</p>
        <p>We recommend establishing a board-level ESG committee with a written charter that clearly defines oversight responsibilities, meeting cadence, and reporting obligations to the full board.</p>

        <div class="blog-divider"></div>

        <h3>Practical Steps for Boards</h3>
        <ul>
          <li>Ensure board composition includes directors with relevant ESG expertise or provide access to external ESG advisors.</li>
          <li>Document all board-level ESG discussions thoroughly in meeting minutes with specific attention to risk assessment and management decisions.</li>
          <li>Review D&O insurance policies to confirm ESG-related claims are covered and consider purchasing excess coverage for ESG-specific exposures.</li>
          <li>Implement a robust ESG disclosure controls framework to ensure public statements are accurate, consistent, and verifiable.</li>
          <li>Conduct privilege-aware ESG risk assessments with external counsel to identify and address potential litigation exposure areas.</li>
        </ul>
        <p>ESG litigation is not a passing trend — it represents a fundamental shift in the accountability landscape for corporate boards. Sterling & Associates provides board-level ESG counseling and litigation defense to help clients navigate this complex terrain with confidence.</p>
      `
    }
  ];

  const modal = document.getElementById('blogModal');
  const overlay = document.getElementById('blogModalOverlay');
  const closeBtn = document.getElementById('blogModalClose');
  const body = document.getElementById('blogModalBody');
  const openers = document.querySelectorAll('.blog-card');

  function openModal(idx) {
    const post = blogData[idx];
    body.innerHTML = `
      <h2>${post.title}</h2>
      <span class="blog-meta">${post.date} · ${post.author}</span>
      <img class="blog-featured-img" src="${post.img}" alt="${post.title}" loading="lazy">
      ${post.content}
    `;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    body.scrollTop = 0;
  }

  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }

  openers.forEach(card => {
    card.addEventListener('click', function() {
      const idx = parseInt(this.getAttribute('data-blog'));
      if (!isNaN(idx)) openModal(idx);
    });
  });

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', closeModal);
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeModal();
  });
})();

// ── close mobile menu on resize ──
window.addEventListener('resize', () => {
  if (window.innerWidth > 900) closeMenu();
});

// ── mobile CTA hide on contact section ──
const mobileCta = document.getElementById('mobileCta');
const contactSection = document.getElementById('contact');
if (mobileCta && contactSection) {
  const contactObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      mobileCta.classList.toggle('hidden', entry.isIntersecting);
    });
  }, { threshold: 0.1 });
  contactObserver.observe(contactSection);
}