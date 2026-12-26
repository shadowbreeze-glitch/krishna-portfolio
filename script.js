// 0. Smart image skeleton shimmer + top red progress bar (no blank black boxes on slow networks)
(() => {
    const progress = document.querySelector('#page-progress');
    const imgs = [...document.querySelectorAll('img')].filter((img) => img.getAttribute('src'));
    const total = Math.max(imgs.length, 1);
    let done = 0;

    const finishProgress = () => {
        if (!progress) return;
        progress.style.transform = 'scaleX(1)';
        setTimeout(() => progress.classList.add('is-done'), 180);
    };

    const tick = (img) => {
        done++;
        const ratio = Math.min(1, 0.1 + (done / total) * 0.9);
        if (progress && done < total) {
            progress.style.transform = `scaleX(${ratio.toFixed(3)})`;
        }
        const wrap = img.closest('.shot, .id-photo, .mini-pol, .cutout-red');
        wrap?.classList.remove('is-loading');
        img.classList.add('is-ready');
        if (done >= total) finishProgress();
    };

    imgs.forEach((img) => {
        // Skip modal image until opened
        if (img.id === 'modal-img') {
            tick(img);
            return;
        }
        const wrap = img.closest('.shot, .id-photo, .mini-pol, .cutout-red');
        if (img.complete && img.naturalWidth > 0) {
            img.classList.add('img-fade', 'is-ready');
            tick(img);
        } else {
            img.classList.add('img-fade');
            wrap?.classList.add('is-loading');
            img.addEventListener('load', () => tick(img), { once: true });
            img.addEventListener('error', () => tick(img), { once: true });
        }
    });

    // Safety net so progress bar never gets stuck on throttled/offline mobile connections
    window.addEventListener('load', finishProgress, { once: true });
    setTimeout(finishProgress, 4500);
})();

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

// 6. Reusable View More / Show Less toggle for Projects, Experience, Achievements & Certificates
document.querySelectorAll('[data-collapsible]').forEach((container) => {
    const items = [...container.querySelectorAll('[data-item]')];
    const initial = Number(container.dataset.initial || 3);
    const label = container.dataset.label || 'item';
    const labelPlural = container.dataset.labelPlural || `${label}s`;
    const section = container.closest('section');
    const moreWrap = section?.querySelector('[data-more-wrap]');
    const moreBtn = section?.querySelector('[data-more-btn]');

    let expanded = false;

    const render = () => {
        const limit = expanded ? items.length : initial;
        items.forEach((item, idx) => {
            const visible = idx < limit;
            item.hidden = !visible;
            if (visible && expanded) item.classList.add('in', 'done');
        });

        const remaining = items.length - initial;
        if (moreWrap && moreBtn) {
            if (remaining > 0) {
                moreWrap.hidden = false;
                moreBtn.setAttribute('aria-expanded', String(expanded));
                moreBtn.textContent = expanded
                    ? 'Show less ↑'
                    : `View ${remaining} more ${remaining === 1 ? label : labelPlural} →`;
            } else {
                moreWrap.hidden = true;
            }
        }
    };

    moreBtn?.addEventListener('click', () => {
        expanded = !expanded;
        render();
    });

    render();
});

const allModalCards = [...document.querySelectorAll('.polaroid[data-title], .exp-card[data-title]')];

// 7. Polaroid Modal Sheet Lightbox
const modal = document.querySelector('#work-modal');
const modalClose = document.querySelector('#modal-close');
const modalMedia = document.querySelector('#modal-media');
const modalImg = document.querySelector('#modal-img');
const modalCat = document.querySelector('#modal-cat');
const modalTitle = document.querySelector('#modal-title');
const modalDesc = document.querySelector('#modal-desc');
const modalDetails = document.querySelector('#modal-details');
const modalTechLabel = document.querySelector('#modal-tech-label');
const modalTech = document.querySelector('#modal-tech');
const modalLinks = document.querySelector('#modal-links');

function appendDetailList(heading, raw) {
    const items = (raw || '').split('|').map((s) => s.trim()).filter(Boolean);
    if (!items.length || !modalDetails) return false;
    const block = document.createElement('div');
    block.className = 'modal-block';
    const h4 = document.createElement('h4');
    h4.textContent = heading;
    const ul = document.createElement('ul');
    items.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        ul.appendChild(li);
    });
    block.appendChild(h4);
    block.appendChild(ul);
    modalDetails.appendChild(block);
    return true;
}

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

    if (modalDetails) {
        modalDetails.innerHTML = '';
        const hasDid = appendDetailList('What I did', card.dataset.did);
        const hasLearned = appendDetailList('What I learned', card.dataset.learned);
        modalDetails.hidden = !(hasDid || hasLearned);
    }

    if (modalTechLabel) {
        modalTechLabel.hidden = !card.hasAttribute('data-exp');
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

allModalCards.forEach((card) => card.addEventListener('click', () => openModal(card)));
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

// 9. Interactive cursor light / spotlight & hover glow (desktop fine pointer only)
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (finePointer && !reducedMotion) {
    const glow = document.querySelector('.cursor-glow');
    const ring = document.querySelector('.cursor-ring');
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let gx = tx, gy = ty;
    let rx = tx, ry = ty;
    let started = false;

    const animateCursor = () => {
        gx += (tx - gx) * 0.14;
        gy += (ty - gy) * 0.14;
        rx += (tx - rx) * 0.28;
        ry += (ty - ry) * 0.28;
        if (glow) glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
        if (ring) ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
        requestAnimationFrame(animateCursor);
    };

    window.addEventListener('pointermove', (e) => {
        tx = e.clientX;
        ty = e.clientY;
        if (!started) {
            started = true;
            gx = rx = tx;
            gy = ry = ty;
            requestAnimationFrame(animateCursor);
        }
        glow?.classList.add('is-active');
        ring?.classList.add('is-active');

        const interactive = e.target.closest('a, button, .polaroid, .tile, input, textarea');
        ring?.classList.toggle('is-hover', Boolean(interactive));
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
        glow?.classList.remove('is-active');
        ring?.classList.remove('is-active');
    });

    // Local spotlight tracking inside polaroids, ID card, service rows, notebook form & contact band
    document.querySelectorAll('.polaroid, .id-card, .exp-card, .index > li, .note, .band.contact').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
            const rect = el.getBoundingClientRect();
            const mx = ((e.clientX - rect.left) / rect.width) * 100;
            const my = ((e.clientY - rect.top) / rect.height) * 100;
            el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
            el.style.setProperty('--my', `${my.toFixed(1)}%`);
            if (el.matches('.band.contact')) el.style.setProperty('--cg-on', '1');
        }, { passive: true });

        el.addEventListener('pointerleave', () => {
            if (el.matches('.band.contact')) el.style.setProperty('--cg-on', '0');
        });
    });

    // Subtle crimson ripple on click
    window.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        const ripple = document.createElement('span');
        ripple.className = 'click-ripple';
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);
        ripple.addEventListener('animationend', () => ripple.remove());
    }, { passive: true });
}
