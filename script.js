// 1. Scroll-driven parallax variable (--sy) for hero curved PORTFOLIO text
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let raf = 0;
    const updateScroll = () => {
        raf = 0;
        document.documentElement.style.setProperty('--sy', String(window.scrollY));
    };
    updateScroll();
    window.addEventListener('scroll', () => {
        if (!raf) raf = requestAnimationFrame(updateScroll);
    }, { passive: true });
}

// 2. Procedurally generate ripped/torn-paper edges matching the editorial band style
function buildTornPolygon({ seed = 1, top = true, bottom = true, depth = 14, teeth = 160 }) {
    let state = seed;
    const rand = () => {
        state = (state * 9301 + 49297) % 233280;
        return state / 233280;
    };
    const pts = [];
    if (top) {
        for (let i = 0; i <= teeth; i++) {
            const x = (i / teeth) * 100;
            const y = rand() * rand() * depth;
            pts.push(`${x.toFixed(2)}% ${y.toFixed(1)}px`);
        }
    } else {
        pts.push('0% 0%', '100% 0%');
    }

    if (bottom) {
        for (let i = teeth; i >= 0; i--) {
            const x = (i / teeth) * 100;
            const y = rand() * rand() * depth;
            pts.push(`${x.toFixed(2)}% calc(100% - ${y.toFixed(1)}px)`);
        }
    } else {
        pts.push('100% 100%', '0% 100%');
    }
    return `polygon(${pts.join(',')})`;
}

document.querySelectorAll('[data-torn]').forEach((el) => {
    const seed = Number(el.dataset.seed || 7);
    const depth = Number(el.dataset.depth || 14);
    const top = el.dataset.top !== 'false';
    const bottom = el.dataset.bottom !== 'false';
    el.style.clipPath = buildTornPolygon({ seed, top, bottom, depth });
});

// 3. Mobile navigation toggle
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('#nav-links');

menuToggle?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('.nav-links a, .nav-cta').forEach((link) => {
    link.addEventListener('click', () => {
        navLinks?.classList.remove('is-open');
        menuToggle?.setAttribute('aria-expanded', 'false');
    });
});

// 4. Reveal on scroll + animated section underlines
const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const target = entry.target;
        target.classList.add('in');
        observer.unobserve(target);
        setTimeout(() => target.classList.add('done'), 1600);
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// 5. Active navigation highlight on scroll
const sections = [...document.querySelectorAll('section[id]')];
const navItems = [...document.querySelectorAll('.nav-links a')];
const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navItems.forEach((a) => {
            a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`);
        });
    });
}, { rootMargin: '-35% 0px -55% 0px' });

sections.forEach((sec) => activeObserver.observe(sec));

// 6. Work & Credentials filter tabs
const tabButtons = [...document.querySelectorAll('.tabs button[data-filter]')];
const featuredGrid = document.querySelector('#featured-grid');
const allPolaroids = [...document.querySelectorAll('.polaroid[data-kind]')];

tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        tabButtons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('on', active);
            b.setAttribute('aria-selected', String(active));
        });

        let hasFeatured = false;
        allPolaroids.forEach((card) => {
            const show = filter === 'all' || card.dataset.kind === filter;
            card.hidden = !show;
            if (show) {
                card.classList.add('in', 'done');
                if (featuredGrid?.contains(card)) hasFeatured = true;
            }
        });
        if (featuredGrid) {
            featuredGrid.style.display = hasFeatured ? '' : 'none';
        }
    });
});

// 7. Polaroid Modal Sheet Lightbox
const modal = document.querySelector('#work-modal');
const modalClose = document.querySelector('#modal-close');
const modalMedia = document.querySelector('#modal-media');
const modalImg = document.querySelector('#modal-img');
const modalCat = document.querySelector('#modal-cat');
const modalTitle = document.querySelector('#modal-title');
const modalDesc = document.querySelector('#modal-desc');
const modalTech = document.querySelector('#modal-tech');
const modalLinks = document.querySelector('#modal-links');

function openModal(card) {
    if (!modal) return;
    modalCat.textContent = card.dataset.cat || '';
    modalTitle.textContent = card.dataset.title || '';
    modalDesc.textContent = card.dataset.desc || '';

    if (card.dataset.image) {
        modalImg.src = card.dataset.image;
        modalImg.alt = card.dataset.title || '';
        modalMedia.hidden = false;
    } else {
        modalImg.src = '';
        modalMedia.hidden = true;
    }

    modalTech.innerHTML = '';
    (card.dataset.tech || '').split(',').filter(Boolean).forEach((t) => {
        const em = document.createElement('em');
        em.textContent = t.trim();
        modalTech.appendChild(em);
    });

    modalLinks.innerHTML = '';
    if (card.dataset.link) {
        const a = document.createElement('a');
        a.className = 'btn red';
        a.href = card.dataset.link;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = card.dataset.linkLabel || 'Open link ↗';
        modalLinks.appendChild(a);
    }

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
}

function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
}

allPolaroids.forEach((card) => card.addEventListener('click', () => openModal(card)));
modalClose?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// 7b. Curriculum Vitae & Resume preview-first modal
const DOCS = {
    cv: {
        title: 'Curriculum Vitae — Krishna Yadav',
        preview: 'professional-profile.html',
        pdf: 'Krishna_Yadav_Professional_Profile.pdf',
        filename: 'Krishna_Yadav_CV.pdf'
    },
    resume: {
        title: 'Resume — Krishna Yadav',
        preview: 'resume.html',
        pdf: 'Krishna_Yadav_Resume.pdf',
        filename: 'Krishna_Yadav_Resume.pdf'
    }
};

const docModal = document.querySelector('#doc-modal');
const docTitle = document.querySelector('#doc-modal-title');
const docOpen = document.querySelector('#doc-open');
const docDownload = document.querySelector('#doc-download');
const docFrame = document.querySelector('#doc-frame');
const docClose = document.querySelector('#doc-close');

function openDocModal(key) {
    const doc = DOCS[key];
    if (!doc || !docModal) return;
    docTitle.textContent = doc.title;
    docFrame.src = doc.preview;
    docOpen.href = doc.pdf;
    docDownload.href = doc.pdf;
    docDownload.setAttribute('download', doc.filename);
    docModal.hidden = false;
    document.body.style.overflow = 'hidden';
    docClose?.focus();
}

function closeDocModal() {
    if (!docModal || docModal.hidden) return;
    docModal.hidden = true;
    docFrame.src = '';
    document.body.style.overflow = '';
}

document.querySelectorAll('[data-doc]').forEach((btn) => {
    btn.addEventListener('click', () => openDocModal(btn.dataset.doc));
});
docClose?.addEventListener('click', closeDocModal);
docModal?.addEventListener('click', (e) => {
    if (e.target === docModal) closeDocModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeDocModal();
    }
});

// 8. Lined-paper contact form validation & mailto handoff
const form = document.querySelector('#contact-form');
const formErr = document.querySelector('#form-err');

form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();

    if (!name || !email || !message) {
        formErr.textContent = 'Please fill in all three fields.';
        formErr.hidden = false;
        return;
    }
    formErr.hidden = true;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    window.location.href = `mailto:krishna933042@gmail.com?subject=Portfolio%20enquiry&body=${encodeURIComponent(body)}`;
});
