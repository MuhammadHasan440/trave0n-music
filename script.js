document.documentElement.classList.add('js');

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navigationLinks = document.querySelector('.nav-links');

function updateHeader() {
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
}

function closeMenu() {
    if (!menuToggle || !navigationLinks) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    navigationLinks.classList.remove('is-open');
}

if (header) {
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
}

if (menuToggle && navigationLinks) {
    menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', String(!isExpanded));
        menuToggle.setAttribute('aria-label', isExpanded ? 'Open menu' : 'Close menu');
        navigationLinks.classList.toggle('is-open', !isExpanded);
    });

    navigationLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 900) closeMenu();
    });
}

const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-link').forEach((link) => {
    if (link.getAttribute('href') === currentPage) {
        link.setAttribute('aria-current', 'page');
    }
});

const revealElements = document.querySelectorAll('.reveal');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('is-visible'));
} else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach((element) => revealObserver.observe(element));
}

const musicScroller = document.querySelector('.apple-music-scroll');
const musicScrollButtons = [...document.querySelectorAll('.music-scroll-arrow')];

if (musicScroller && musicScrollButtons.length) {
    const updateMusicScrollButtons = () => {
        const maxScroll = musicScroller.scrollWidth - musicScroller.clientWidth;
        musicScrollButtons.forEach((button) => {
            const direction = Number(button.dataset.direction);
            button.disabled = direction < 0
                ? musicScroller.scrollLeft <= 5
                : musicScroller.scrollLeft >= maxScroll - 5;
        });
    };

    musicScrollButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const firstRelease = musicScroller.querySelector('.apple-music-embed');
            const gap = Number.parseFloat(getComputedStyle(musicScroller).gap) || 0;
            const distance = (firstRelease?.getBoundingClientRect().width || musicScroller.clientWidth) + gap;
            musicScroller.scrollBy({
                left: Number(button.dataset.direction) * distance,
                behavior: reducedMotion ? 'auto' : 'smooth'
            });
        });
    });

    musicScroller.addEventListener('scroll', updateMusicScrollButtons, { passive: true });
    window.addEventListener('resize', updateMusicScrollButtons);
    updateMusicScrollButtons();
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60);
    return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

const musicPlayer = document.querySelector('.music-player');
const playerTitle = document.querySelector('[data-player-title]');
const playerArtist = document.querySelector('[data-player-artist]');
const playerArtwork = document.querySelector('[data-player-artwork]');
const playerToggle = document.querySelector('[data-player-toggle]');
const playerClose = document.querySelector('[data-player-close]');
const playerRange = document.querySelector('[data-player-range]');
const playerCurrentTime = document.querySelector('[data-player-current]');
const playerDuration = document.querySelector('[data-player-duration]');
const playerTracks = [...document.querySelectorAll('[data-player-track]')];
let activeTrackIndex = -1;
let elapsedSeconds = 0;
let playbackTimer;
let isPlaying = false;

function updatePlayerToggle() {
    if (!playerToggle) return;
    playerToggle.textContent = isPlaying ? 'Pause' : 'Play';
    playerToggle.setAttribute('aria-label', isPlaying ? 'Pause preview' : 'Play preview');
}

function startPlayerTimer() {
    if (activeTrackIndex < 0 || !playerRange) return;
    const duration = Number(playerRange.max) || 180;
    isPlaying = true;
    updatePlayerToggle();
    window.clearInterval(playbackTimer);
    playbackTimer = window.setInterval(() => {
        elapsedSeconds = Math.min(elapsedSeconds + 1, duration);
        playerRange.value = String(elapsedSeconds);
        playerRange.style.setProperty('--progress', `${(elapsedSeconds / duration) * 100}%`);
        if (playerCurrentTime) playerCurrentTime.textContent = formatTime(elapsedSeconds);
        if (elapsedSeconds >= duration) pausePlayer();
    }, 1000);
}

function pausePlayer() {
    isPlaying = false;
    window.clearInterval(playbackTimer);
    updatePlayerToggle();
}

function playTrack(index) {
    const track = playerTracks[index];
    if (!track || !musicPlayer) return;

    activeTrackIndex = index;
    elapsedSeconds = 0;
    const duration = Number(track.dataset.duration) || 180;
    if (playerTitle) playerTitle.textContent = track.dataset.title || 'TRAVEON';
    if (playerArtist) playerArtist.textContent = 'TRAVEON';
    if (playerDuration) playerDuration.textContent = formatTime(duration);
    if (playerRange) {
        playerRange.max = String(duration);
        playerRange.value = '0';
    }
    if (playerCurrentTime) playerCurrentTime.textContent = '0:00';
    if (playerArtwork && track.dataset.artwork) {
        playerArtwork.src = track.dataset.artwork;
        playerArtwork.alt = `${track.dataset.title || 'TRAVEON'} artwork`;
    }

    musicPlayer.classList.add('is-active');
    document.body.classList.add('player-visible');
    startPlayerTimer();
}

playerTracks.forEach((track, index) => {
    track.addEventListener('click', () => playTrack(index));
});

if (playerToggle) {
    playerToggle.addEventListener('click', () => {
        if (activeTrackIndex < 0) return;
        if (isPlaying) {
            pausePlayer();
            return;
        }
        startPlayerTimer();
    });
}

if (playerRange) {
    playerRange.addEventListener('input', () => {
        elapsedSeconds = Number(playerRange.value);
        if (playerCurrentTime) playerCurrentTime.textContent = formatTime(elapsedSeconds);
        const duration = Number(playerRange.max) || 1;
        playerRange.style.setProperty('--progress', `${(elapsedSeconds / duration) * 100}%`);
    });
}

if (playerClose && musicPlayer) {
    playerClose.addEventListener('click', () => {
        pausePlayer();
        activeTrackIndex = -1;
        musicPlayer.classList.remove('is-active');
        document.body.classList.remove('player-visible');
    });
}

const stats = document.querySelectorAll('[data-count]');
if (stats.length && 'IntersectionObserver' in window) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const element = entry.target;
            const rawValue = element.dataset.count || '';
            const target = Number(rawValue);

            if (!rawValue || rawValue.includes('[') || !Number.isFinite(target) || target <= 0) {
                element.textContent = '—';
                observer.unobserve(element);
                return;
            }

            const suffix = element.dataset.suffix || '';
            const start = performance.now();
            const duration = 1000;
            const animate = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                element.textContent = `${Math.floor(target * progress).toLocaleString()}${suffix}`;
                if (progress < 1 && !reducedMotion) {
                    window.requestAnimationFrame(animate);
                } else {
                    element.textContent = `${target.toLocaleString()}${suffix}`;
                }
            };
            window.requestAnimationFrame(animate);
            observer.unobserve(element);
        });
    }, { threshold: 0.45 });

    stats.forEach((stat) => statsObserver.observe(stat));
} else {
    stats.forEach((stat) => {
        if (!Number.isFinite(Number(stat.dataset.count)) || Number(stat.dataset.count) <= 0) {
            stat.textContent = '—';
        }
    });
}

const upcomingShowsTargets = document.querySelectorAll('[data-upcoming-shows]');
const shows = [
    {
        date: '2026-11-08',
        venue: 'San Bernardino County Fairgrounds',
        city: '[INSERT_CITY]',
        time: '[INSERT_TIME]',
        ticketUrl: '[TICKET_URL]'
    },
    {
        date: '2026-11-14',
        venue: 'San Bernardino County Fairgrounds',
        city: '[INSERT_CITY]',
        time: '[INSERT_TIME]',
        ticketUrl: '[TICKET_URL]'
    }
];

function renderUpcomingShows() {
    if (!upcomingShowsTargets.length) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const upcoming = shows.filter((show) => {
        const eventDate = new Date(`${show.date}T00:00:00`);
        return eventDate >= today;
    });

    if (!upcoming.length) {
        upcomingShowsTargets.forEach((target) => {
            target.innerHTML = '<p class="empty-state">No upcoming shows, stay tuned.</p>';
        });
        return;
    }

    const upcomingMarkup = upcoming.map((show) => {
        const date = new Date(`${show.date}T00:00:00`);
        const month = new Intl.DateTimeFormat('en', { month: 'short' }).format(date);
        const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
        const year = date.getFullYear();
        return `
            <article class="show-card">
                <time class="show-date" datetime="${show.date}">${month} ${day}<small>${year}</small></time>
                <div class="show-details">
                    <h3>TRAVEON Live</h3>
                    <p>${show.venue} · ${show.city} · ${show.time}</p>
                </div>
                <a class="btn btn--secondary" href="${show.ticketUrl}" target="_blank" rel="noopener noreferrer">Get Tickets</a>
            </article>
        `;
    }).join('');
    upcomingShowsTargets.forEach((target) => {
        target.innerHTML = upcomingMarkup;
    });
}

renderUpcomingShows();

const lightbox = document.querySelector('[data-lightbox]');
const lightboxImage = lightbox?.querySelector('img');
const lightboxClose = lightbox?.querySelector('[data-lightbox-close]');

document.querySelectorAll('[data-lightbox-src]').forEach((button) => {
    button.addEventListener('click', () => {
        if (!lightbox || !lightboxImage) return;
        lightboxImage.src = button.dataset.lightboxSrc;
        lightboxImage.alt = button.dataset.lightboxAlt || 'Merchandise photo';
        lightbox.showModal();
    });
});

if (lightbox && lightboxClose) {
    lightboxClose.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('cancel', (event) => {
        event.preventDefault();
        lightbox.close();
    });
    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) lightbox.close();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && lightbox.open) {
            event.preventDefault();
            lightbox.close();
        }
    });
}

const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!contactForm.reportValidity()) return;

        // TODO: Send this validated form to the configured contact endpoint.
        const status = contactForm.querySelector('[data-form-status]');
        if (status) {
            status.textContent = 'Thanks — your message is ready. The contact form endpoint still needs to be connected.';
        }
        contactForm.reset();
    });
}

const newsletterForm = document.querySelector('[data-newsletter-form]');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!newsletterForm.reportValidity()) return;
        const status = newsletterForm.querySelector('[data-form-status]');
        if (status) status.textContent = 'Thanks for your interest. Newsletter signup is not connected yet.';
        newsletterForm.reset();
    });
}
