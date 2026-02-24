/* =====================================================
   NEXHOME — app.js
   Partículas · Cursor · Scroll reveal · Panel · Form
   ===================================================== */

// ===================== PARTICLE CANVAS =====================
const canvas  = document.getElementById('particleCanvas');
if (canvas) {
  const ctx     = canvas.getContext('2d');
  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  class Particle {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.x  = Math.random() * W;
      this.y  = initial ? Math.random() * H : H + 10;
      this.r  = Math.random() * 1.2 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.25;
      this.vy = -(Math.random() * 0.4 + 0.15);
      this.alpha = Math.random() * 0.4 + 0.05;
      this.life  = 0;
      this.maxLife = Math.random() * 400 + 200;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.life > this.maxLife || this.y < -10) this.reset();
    }
    draw() {
      const frac = this.life / this.maxLife;
      const a = this.alpha * Math.sin(frac * Math.PI);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      // Alternate between gold and cyan
      ctx.fillStyle = this.r > 1 ? '#c9a84c' : '#67e8f9';
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  function drawParticles() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(drawParticles);
  }
  drawParticles();
}

// ===================== NAV SCROLL =====================
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

// ===================== MOBILE MENU =====================
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
});
document.querySelectorAll('.mob-link').forEach(l => {
  l.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    document.body.classList.remove('menu-open');
  });
});

// ===================== SCROLL REVEAL =====================
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// ===================== ACTIVE NAV LINKS =====================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav__links a');
new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const id = e.target.id;
      navLinks.forEach(l => {
        const active = l.getAttribute('href') === `#${id}`;
        l.style.color = active ? 'var(--gold-light)' : '';
      });
    }
  });
}, { rootMargin: '-40% 0px -40% 0px' }).observe;
// Simple version
sections.forEach(sec => {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      navLinks.forEach(l => {
        l.style.color = l.getAttribute('href') === `#${sec.id}` ? 'var(--gold-light)' : '';
      });
    }
  }, { threshold: 0.4 }).observe(sec);
});

// ===================== ROOM CARD TOGGLE =====================
function toggleRoom(card) {
  const toggle = card.querySelector('.room-card__toggle');
  const isOn   = toggle.classList.toggle('on');
  card.classList.toggle('room-card--active', isOn);
  // Update detail text
  const detail = card.querySelector('.room-card__detail');
  const id = card.id;
  const states = {
    rc1: { on: '22°C · Luces al 60%',    off: 'Apagado' },
    rc2: { on: '20°C · Activo',           off: '20°C · Apagado' },
    rc3: { on: 'Refrigerador OK',         off: 'Desconectado' },
    rc4: { on: '4 cámaras · Armado',      off: 'Seguridad apagada' },
  };
  if (states[id]) detail.textContent = isOn ? states[id].on : states[id].off;
}

// ===================== ANIMATED BARS (chart) =====================
const chartObs = new IntersectionObserver(([e]) => {
  if (e.isIntersecting) {
    document.querySelectorAll('.bar').forEach((bar, i) => {
      bar.style.setProperty('--h', '0%');
      const target = bar.style.getPropertyValue('--h-target') || bar.style.cssText.match(/--h:\s*([\d.]+%)/)?.[1] || '50%';
      // Store originals
      if (!bar.dataset.h) {
        bar.dataset.h = getComputedStyle(bar).getPropertyValue('--h').trim() || '50%';
      }
      bar.style.setProperty('--h', '0%');
      setTimeout(() => {
        bar.style.transition = `height 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 80}ms`;
        bar.style.setProperty('--h', bar.dataset.h);
      }, 300);
    });
    chartObs.disconnect();
  }
}, { threshold: 0.5 });
const chartEl = document.querySelector('.panel__chart');
if (chartEl) chartObs.observe(chartEl);

// ===================== CONTACT FORM =====================
const form       = document.getElementById('contactForm');
const submitText = document.getElementById('submitText');

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nombre = document.getElementById('nombre')?.value.trim();
    const tel    = document.getElementById('tel')?.value.trim();
    const tipo   = document.getElementById('tipo')?.value;

    if (!nombre || !tel || !tipo) {
      shakeForm();
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    submitText.textContent = 'Enviando solicitud...';
    btn.disabled = true;
    btn.style.opacity = '0.7';

    setTimeout(() => {
      submitText.textContent = '✓ ¡Recibido! Te contactamos hoy';
      btn.style.background = '#86efac';
      btn.style.color      = '#0a0a0a';
      btn.style.opacity    = '1';
      form.reset();
      setTimeout(() => {
        submitText.textContent = 'Quiero mi visita gratuita';
        btn.style.background   = '';
        btn.style.color        = '';
        btn.disabled           = false;
      }, 4500);
    }, 1400);
  });
}

function shakeForm() {
  const wrap = document.querySelector('.contact-form-wrap');
  if (!wrap) return;
  wrap.classList.add('animate__animated', 'animate__shakeX', 'animate__faster');
  wrap.addEventListener('animationend', () => {
    wrap.classList.remove('animate__animated', 'animate__shakeX', 'animate__faster');
  }, { once: true });
}

// ===================== SMOOTH SCROLL =====================
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + window.pageYOffset - 76, behavior: 'smooth' });
  });
});

// ===================== HERO PARALLAX =====================
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  if (y > window.innerHeight) return;
  const left = document.querySelector('.hero__left');
  const panel = document.querySelector('.hero__panel');
  if (left)  left.style.transform  = `translateY(${y * 0.15}px)`;
  if (panel) panel.style.transform = `translateY(${y * 0.08}px)`;
}, { passive: true });

// ===================== PANEL STATUS CYCLE =====================
const statusMessages = [
  'Todo normal',
  'Temperatura óptima',
  'Sin movimiento',
  'Energía eficiente',
  'Puerta principal: cerrada',
];
let statusIdx = 0;
const statusEl = document.querySelector('.panel__status span:last-child');
if (statusEl) {
  setInterval(() => {
    statusIdx = (statusIdx + 1) % statusMessages.length;
    statusEl.style.opacity = '0';
    statusEl.style.transform = 'translateY(-6px)';
    setTimeout(() => {
      statusEl.textContent = statusMessages[statusIdx];
      statusEl.style.transition = 'all 0.4s ease';
      statusEl.style.opacity = '1';
      statusEl.style.transform = 'translateY(0)';
    }, 300);
  }, 3000);
}

// ===================== BENTO CARD GLOW ON HOVER =====================
document.querySelectorAll('.bento-card, .product-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mx', x + '%');
    card.style.setProperty('--my', y + '%');
  });
});