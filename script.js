// ===== DEVICE DETECTION =====
const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
const isMobile = window.innerWidth <= 768;

// ===== CURSOR GLOW EFFECT =====
const cursorGlow = document.getElementById('cursorGlow');
let mouseX = 0, mouseY = 0, glowX = 0, glowY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

if (!isTouchDevice && !isMobile) {
    function animateGlow() {
        glowX += (mouseX - glowX) * 0.06;
        glowY += (mouseY - glowY) * 0.06;
        if (cursorGlow) {
            cursorGlow.style.left = glowX + 'px';
            cursorGlow.style.top = glowY + 'px';
        }
        requestAnimationFrame(animateGlow);
    }
    animateGlow();
}

// ===== PARTICLE CANVAS =====
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
const PARTICLE_COUNT = isMobile ? 20 : 50;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.8 + 0.4;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.35 + 0.05;
        this.hue = [262, 329, 189, 45][Math.floor(Math.random() * 4)];
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 180) {
            const force = (180 - dist) / 180;
            this.x -= dx * force * 0.008;
            this.y -= dy * force * 0.008;
        }
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 80%, 65%, ${this.opacity})`;
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
}

function drawLines() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 130) {
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - dist / 130) * 0.06})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// ===== NAVBAR =====
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
});

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
        }
    });
});

// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll(
    '.project-featured, .project-card, .skill-card, .cert-item, .io-card, .about-stat, .contact-link, .about-image-wrapper, .about-text, .cw-left, .cw-right, .section-header'
);

const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const siblings = entry.target.parentElement ? Array.from(entry.target.parentElement.children) : [];
            const idx = siblings.indexOf(entry.target);
            setTimeout(() => entry.target.classList.add('revealed'), idx * 90);
            revealObs.unobserve(entry.target);
        }
    });
}, { threshold: 0.08, rootMargin: '0px 0px -50px 0px' });

revealEls.forEach(el => { el.classList.add('reveal'); revealObs.observe(el); });

// ===== ACTIVE NAV HIGHLIGHTING =====
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function highlightNav() {
    const scrollPos = window.scrollY + 200;
    sections.forEach(section => {
        if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === `#${section.id}`);
            });
        }
    });
}
window.addEventListener('scroll', highlightNav);

// ===== 3D TILT ON PROJECT CARDS (Desktop only) =====
if (!isTouchDevice && !isMobile) {
    const tiltCards = document.querySelectorAll('.project-card, .project-featured');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const rx = (y - cy) / 25;
            const ry = (cx - x) / 25;
            card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ===== MAGNETIC BUTTONS (Desktop only) =====
    document.querySelectorAll('.btn, .social-link, .nav-cta').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });
}

// ===== COUNTER ANIMATION =====
const statNums = document.querySelectorAll('.as-num');
const countObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const text = el.textContent;
            const num = parseInt(text);
            if (!isNaN(num)) {
                let cur = 0;
                const suffix = text.replace(/[0-9]/g, '');
                const step = Math.ceil(num / 30);
                const timer = setInterval(() => {
                    cur += step;
                    if (cur >= num) { cur = num; clearInterval(timer); }
                    el.textContent = cur + suffix;
                }, 35);
            }
            countObs.unobserve(el);
        }
    });
}, { threshold: 0.5 });
statNums.forEach(el => countObs.observe(el));

// ===== HERO PARALLAX (Desktop only) =====
if (!isMobile) {
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const y = window.scrollY;
                const hero = document.querySelector('.hero-content');
                if (hero && y < window.innerHeight) {
                    hero.style.transform = `translateY(${y * 0.12}px)`;
                    hero.style.opacity = 1 - y / (window.innerHeight * 0.75);
                }
                ticking = false;
            });
            ticking = true;
        }
    });
}

// ===== CLICK STAR EFFECT =====
const starColors = [
    'hsl(262, 100%, 65%)', 'hsl(329, 100%, 65%)',
    'hsl(189, 94%, 60%)', 'hsl(45, 100%, 65%)',
    'hsl(160, 100%, 55%)', 'hsl(15, 100%, 65%)',
    'hsl(280, 100%, 70%)', 'hsl(340, 100%, 70%)'
];

document.addEventListener('click', e => {
    const n = isMobile ? Math.floor(Math.random() * 2) + 2 : Math.floor(Math.random() * 3) + 4;
    for (let i = 0; i < n; i++) createStar(e.clientX, e.clientY);
});

function createStar(x, y) {
    const star = document.createElement('div');
    const color = starColors[Math.floor(Math.random() * starColors.length)];
    const size = Math.random() * 18 + 14;
    const ox = (Math.random() - 0.5) * 80;
    const oy = (Math.random() - 0.5) * 80;
    const angle = Math.random() * 360;

    star.className = 'click-shape';
    star.innerHTML = '★';
    star.style.cssText = `left:${x + ox}px;top:${y + oy}px;font-size:${size}px;color:${color};text-shadow:0 0 10px ${color},0 0 20px ${color}`;
    document.body.appendChild(star);

    requestAnimationFrame(() => {
        star.style.opacity = '0';
        star.style.transform = `translateY(-90px) scale(0.15) rotate(${angle}deg)`;
    });

    setTimeout(() => star.remove(), 1400);
}

// ===== CONSOLE MESSAGE =====
console.log('%c👋 Hello!', 'color:#8b5cf6;font-size:24px;font-weight:bold');
console.log('%cBuilt by Sanket Mathapati', 'color:#ec4899;font-size:14px');
console.log('%c📧 sanketmathapati470@gmail.com', 'color:#06b6d4;font-size:14px');
