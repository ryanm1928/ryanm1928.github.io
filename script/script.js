(() => {
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;

    /* ---------- Preloader ---------- */
    document.body.classList.add('loading');
    const hidePreloader = () => {
        $('#preloader').classList.add('hide');
        document.body.classList.remove('loading');
        // reveal hero elements immediately
        $$('#home .reveal').forEach(el => el.classList.add('in'));
    };
    window.addEventListener('load', () => setTimeout(hidePreloader, 500));
    setTimeout(hidePreloader, 4000); // fallback

    $('#year').textContent = new Date().getFullYear();

    /* ---------- Typing effect ---------- */
    if (window.TypeIt) {
        new TypeIt('#text-header', { speed: 70, deleteSpeed: 40, loop: true, lifeLike: true })
            .type('Web Programmer').pause(1800).delete()
            .type('Laravel Developer').pause(1800).delete()
            .type('PHP Enthusiast').pause(1800).delete()
            .type('Lifelong Learner').pause(1800).delete()
            .go();
    } else {
        $('#text-header').textContent = 'Web Programmer';
    }

    /* ---------- Scroll reveal ---------- */
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal, .section-head').forEach(el => {
        if (!el.closest('#home')) revealObserver.observe(el);
    });

    /* ---------- Counters ---------- */
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = +el.dataset.target;
            const start = +(el.dataset.start || 0);
            const duration = 1600;
            const t0 = performance.now();
            const tick = (now) => {
                const p = Math.min((now - t0) / duration, 1);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = Math.round(start + (target - start) * eased);
                if (p < 1) requestAnimationFrame(tick);
            };
            if (!reduceMotion) requestAnimationFrame(tick);
            counterObserver.unobserve(el);
        });
    }, { threshold: 0.6 });
    $$('.counter').forEach(el => counterObserver.observe(el));

    /* ---------- Navbar, progress bar, active link, back-to-top ---------- */
    const navbar = $('#navbar');
    const progress = $('#progress');
    const toTop = $('#to-top');
    const navLinks = $$('.nav-links a');
    const sections = navLinks.map(a => $(a.getAttribute('href')));
    let lastY = 0;

    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        navbar.classList.toggle('scrolled', y > 30);
        navbar.classList.toggle('hidden', y > lastY && y > 400);
        toTop.classList.toggle('show', y > 600);
        lastY = y;

        let current = sections[0];
        sections.forEach(sec => { if (sec && sec.getBoundingClientRect().top <= innerHeight * 0.35) current = sec; });
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current.id));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Cursor glow ---------- */
    const glow = $('#cursor-glow');
    if (canHover && !reduceMotion) {
        let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
        window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
        const loop = () => {
            gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
            glow.style.transform = `translate(${gx - 210}px, ${gy - 210}px)`;
            requestAnimationFrame(loop);
        };
        loop();
    }

    /* ---------- Magnetic buttons ---------- */
    if (canHover && !reduceMotion) {
        $$('.magnetic').forEach(btn => {
            btn.addEventListener('mousemove', e => {
                const r = btn.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2;
                const y = e.clientY - r.top - r.height / 2;
                btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
            });
            btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
        });
    }

    /* ---------- Tilt (photo + project cards) ---------- */
    if (window.VanillaTilt && canHover && !reduceMotion) {
        VanillaTilt.init($('#photo-tilt'), { max: 12, speed: 800, perspective: 900, gyroscope: false });
        VanillaTilt.init($$('.project-card'), { max: 8, speed: 600, glare: true, 'max-glare': 0.15, perspective: 1000 });
    }

    /* ---------- Skill tabs ---------- */
    const tabs = $$('.skill-tab');
    const skills = $$('.skill');
    tabs.forEach(tab => tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        skills.forEach(s => s.classList.remove('active'));
        tab.classList.add('active');
        skills[+tab.dataset.skill].classList.add('active');
        tab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }));

    /* ---------- Project filter ---------- */
    const chips = $$('#project-filter .chip');
    const cards = $$('.project-card');
    chips.forEach(chip => chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const f = chip.dataset.filter;
        cards.forEach((card, i) => {
            const show = f === 'all' || card.dataset.cat === f;
            card.classList.toggle('hide', !show);
            card.classList.remove('pop');
            if (show) {
                card.classList.add('in');
                void card.offsetWidth; // restart animation
                card.style.animationDelay = (i % 4) * 0.07 + 's';
                card.classList.add('pop');
            }
        });
    }));

    /* ---------- Certificate lightbox ---------- */
    const lightbox = $('#lightbox');
    const lbImg = $('img', lightbox);
    const closeLb = () => { lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden', 'true'); };
    $$('.cert').forEach(c => c.addEventListener('click', () => {
        lbImg.src = c.dataset.src;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
    }));
    lightbox.addEventListener('click', e => { if (e.target !== lbImg) closeLb(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

    /* ---------- Toast ---------- */
    const toast = $('#toast');
    let toastTimer;
    const showToast = (msg, type) => {
        toast.className = 'toast ' + type;
        toast.innerHTML = `<i class="fa ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${msg}`;
        requestAnimationFrame(() => toast.classList.add('show'));
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
    };

    /* ---------- Contact form (Google Apps Script) ---------- */
    const scriptURL = 'https://script.google.com/macros/s/AKfycbyltXDVAhaXoPOWShnEvaa-5u6vs43stgaVLEFR-JeCUfKYNelr025oASrhrZeYE9na/exec';
    const form = document.forms['form-contact'];
    const btnSend = $('.btn-send', form);

    form.addEventListener('submit', e => {
        e.preventDefault();
        let valid = true;
        $$('input, textarea', form).forEach(field => {
            const wrap = field.closest('.field');
            wrap.classList.remove('error');
            if (!field.checkValidity()) {
                void wrap.offsetWidth;
                wrap.classList.add('error');
                valid = false;
            }
        });
        if (!valid) { showToast('Mohon lengkapi form dengan benar.', 'error'); return; }

        btnSend.classList.add('sending');
        fetch(scriptURL, { method: 'POST', body: new FormData(form) })
            .then(() => {
                showToast('Pesan berhasil dikirim. Terima kasih!', 'success');
                form.reset();
            })
            .catch(() => showToast('Pesan gagal terkirim, coba lagi.', 'error'))
            .finally(() => btnSend.classList.remove('sending'));
    });
    $$('input, textarea', form).forEach(f => f.addEventListener('input', () => f.closest('.field').classList.remove('error')));

    /* ---------- Particle network background ---------- */
    const canvas = $('#particles');
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];
    const mouse = { x: -999, y: -999 };

    const resize = () => {
        W = canvas.width = innerWidth * devicePixelRatio;
        H = canvas.height = innerHeight * devicePixelRatio;
        canvas.style.width = innerWidth + 'px';
        canvas.style.height = innerHeight + 'px';
        const count = Math.min(70, Math.floor(innerWidth / 22));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * W, y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.3 * devicePixelRatio,
            vy: (Math.random() - 0.5) * 0.3 * devicePixelRatio,
            r: (Math.random() * 1.6 + 0.6) * devicePixelRatio
        }));
    };
    window.addEventListener('mousemove', e => { mouse.x = e.clientX * devicePixelRatio; mouse.y = e.clientY * devicePixelRatio; });

    const draw = () => {
        ctx.clearRect(0, 0, W, H);
        const linkDist = 130 * devicePixelRatio;
        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(160,170,255,0.55)';
            ctx.fill();

            for (let j = i + 1; j < particles.length; j++) {
                const q = particles[j];
                const d = Math.hypot(p.x - q.x, p.y - q.y);
                if (d < linkDist) {
                    ctx.strokeStyle = `rgba(124,92,255,${0.18 * (1 - d / linkDist)})`;
                    ctx.lineWidth = devicePixelRatio * 0.8;
                    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
                }
            }
            const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
            if (dm < linkDist * 1.4) {
                ctx.strokeStyle = `rgba(0,212,255,${0.35 * (1 - dm / (linkDist * 1.4))})`;
                ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
            }
        }
        requestAnimationFrame(draw);
    };

    if (!reduceMotion) {
        resize();
        window.addEventListener('resize', resize);
        draw();
    }
})();
