/* =============================================
   NETFLIX CLONE – JavaScript
   ============================================= */

// ===== TMDB API Configuration =====
const API_KEY = '2dca580c2a14b55200e784d157207b4d';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/';
const BACKDROP_SIZE = 'original';
const POSTER_SIZE = 'w500';

// ===== Category Endpoints =====
const categories = [
    { title: 'Netflix Originals', url: `/discover/tv?api_key=${API_KEY}&with_networks=213`, isLarge: true },
    { title: 'Trending Now', url: `/trending/all/week?api_key=${API_KEY}` },
    { title: 'Top Rated', url: `/movie/top_rated?api_key=${API_KEY}` },
    { title: 'Action Thrillers', url: `/discover/movie?api_key=${API_KEY}&with_genres=28` },
    { title: 'Comedies', url: `/discover/movie?api_key=${API_KEY}&with_genres=35` },
    { title: 'Horror Movies', url: `/discover/movie?api_key=${API_KEY}&with_genres=27` },
    { title: 'Romance', url: `/discover/movie?api_key=${API_KEY}&with_genres=10749` },
    { title: 'Documentaries', url: `/discover/movie?api_key=${API_KEY}&with_genres=99` },
];

// ===== DOM References =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const navbar = $('#navbar');
const heroBackdrop = $('#hero-backdrop');
const heroTitle = $('#hero-title');
const heroDescription = $('#hero-description');
const heroRating = $('#hero-rating');
const mainContent = $('#main-content');
const modal = $('#movie-modal');
const modalOverlay = $('#modal-overlay');
const modalClose = $('#modal-close');
const searchBox = $('#search-box');
const searchBtn = $('#search-btn');
const searchInput = $('#search-input');
const menuBtn = $('#menu-btn');
const navLinks = $('#nav-links');
const infoBtn = $('#info-btn');
const playBtn = $('#play-btn');

// Trailer Player
const trailerPlayer = $('#trailer-player');
const trailerOverlay = $('#trailer-overlay');
const trailerClose = $('#trailer-close');
const trailerContainer = $('#trailer-container');
const trailerTitle = $('#trailer-title');

// ===== State =====
let heroMovie = null;

// =============================================
// FETCH DATA
// =============================================
async function fetchMovies(url) {
    try {
        const res = await fetch(`${BASE_URL}${url}`);
        const data = await res.json();
        return data.results || [];
    } catch (err) {
        console.error('Fetch error:', err);
        return [];
    }
}

// Fetch YouTube trailer key for a movie/TV show
async function fetchTrailerKey(movie) {
    const mediaType = movie.media_type || (movie.first_air_date ? 'tv' : 'movie');
    const id = movie.id;
    try {
        const res = await fetch(`${BASE_URL}/${mediaType}/${id}/videos?api_key=${API_KEY}`);
        const data = await res.json();
        const videos = data.results || [];
        // Prioritize: Official Trailer > Trailer > Teaser > any YouTube video
        const trailer = videos.find(v => v.type === 'Trailer' && v.site === 'YouTube' && v.official)
            || videos.find(v => v.type === 'Trailer' && v.site === 'YouTube')
            || videos.find(v => v.type === 'Teaser' && v.site === 'YouTube')
            || videos.find(v => v.site === 'YouTube');
        return trailer ? trailer.key : null;
    } catch (err) {
        console.error('Trailer fetch error:', err);
        return null;
    }
}

// =============================================
// HERO BANNER
// =============================================
async function initHero() {
    const movies = await fetchMovies(`/trending/all/week?api_key=${API_KEY}`);
    if (!movies.length) return;

    // Pick a random movie with a backdrop
    const candidates = movies.filter(m => m.backdrop_path);
    heroMovie = candidates[Math.floor(Math.random() * candidates.length)];

    const backdrop = `${IMG_BASE}${BACKDROP_SIZE}${heroMovie.backdrop_path}`;
    heroBackdrop.style.backgroundImage = `url(${backdrop})`;

    heroTitle.textContent = heroMovie.title || heroMovie.name || heroMovie.original_name;
    heroDescription.textContent = heroMovie.overview || '';

    // Add rating info
    if (heroMovie.vote_average) {
        const stars = '★'.repeat(Math.round(heroMovie.vote_average / 2));
        heroRating.innerHTML = `
            <span class="hero__maturity">U/A 16+</span>
            <span style="margin-left:10px;color:#ffd700;font-size:0.85rem;">${stars} ${heroMovie.vote_average.toFixed(1)}</span>
        `;
    }
}

// =============================================
// MOVIE ROWS
// =============================================
function createSkeletonRow(title, isLarge = false) {
    const section = document.createElement('section');
    section.className = 'row';
    section.innerHTML = `
        <div class="row__header">
            <h2 class="row__title">${title}</h2>
            <span class="row__explore">Explore All ›</span>
        </div>
        <div class="row__container">
            <div class="row__posters">
                ${Array(8).fill('').map(() => `
                    <div class="skeleton-card ${isLarge ? 'skeleton-card--large' : ''}">
                        <div class="skeleton-card__poster skeleton"></div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    return section;
}

function createMovieCard(movie, isLarge = false) {
    const card = document.createElement('div');
    card.className = `card ${isLarge ? 'card--large' : ''}`;

    const posterPath = isLarge
        ? (movie.backdrop_path || movie.poster_path)
        : (movie.poster_path || movie.backdrop_path);

    if (!posterPath) return null;

    const title = movie.title || movie.name || movie.original_name || 'Untitled';
    const matchPercent = Math.floor(Math.random() * 30 + 70);

    card.innerHTML = `
        <img class="card__poster"
             src="${IMG_BASE}${POSTER_SIZE}${posterPath}"
             alt="${title}"
             loading="lazy">
        <div class="card__info">
            <div class="card__actions">
                <button class="card__action-btn card__action-btn--play" aria-label="Play" data-play-btn="true">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                </button>
                <button class="card__action-btn" aria-label="Add to list">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>
                <button class="card__action-btn" aria-label="Like">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>
                </button>
            </div>
            <p class="card__title-text">${title}</p>
            <div class="card__meta">
                <span class="card__match">${matchPercent}% Match</span>
                <span class="card__maturity">U/A 16+</span>
            </div>
        </div>
    `;

    // Handle image load error
    const img = card.querySelector('.card__poster');
    img.onerror = () => {
        card.style.display = 'none';
    };

    // Click → open modal
    card.addEventListener('click', () => openModal(movie));

    return card;
}

function createMovieRow(title, movies, isLarge = false) {
    const section = document.createElement('section');
    section.className = 'row';

    const postersHTML = movies.reduce((acc, movie) => {
        const card = createMovieCard(movie, isLarge);
        return card ? acc + card.outerHTML : acc;
    }, '');

    section.innerHTML = `
        <div class="row__header">
            <h2 class="row__title">${title}</h2>
            <span class="row__explore">Explore All ›</span>
        </div>
        <div class="row__container">
            <button class="row__arrow row__arrow--left" aria-label="Scroll left">‹</button>
            <div class="row__posters">${postersHTML}</div>
            <button class="row__arrow row__arrow--right" aria-label="Scroll right">›</button>
        </div>
    `;

    // Re-attach click events (innerHTML loses listeners)
    const cards = section.querySelectorAll('.card');
    cards.forEach((card, i) => {
        card.addEventListener('click', () => openModal(movies[i]));
        // Card-level play button → plays trailer directly
        const cardPlayBtn = card.querySelector('[data-play-btn]');
        if (cardPlayBtn) {
            cardPlayBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Don't open modal
                playTrailer(movies[i]);
            });
        }
    });

    // Arrow scroll
    const posters = section.querySelector('.row__posters');
    const leftArrow = section.querySelector('.row__arrow--left');
    const rightArrow = section.querySelector('.row__arrow--right');
    const scrollAmount = 800;

    leftArrow.addEventListener('click', (e) => {
        e.stopPropagation();
        posters.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });

    rightArrow.addEventListener('click', (e) => {
        e.stopPropagation();
        posters.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });

    return section;
}

async function initRows() {
    // Show skeleton loaders first
    categories.forEach(cat => {
        mainContent.appendChild(createSkeletonRow(cat.title, cat.isLarge));
    });

    // Fetch and replace each row
    for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        const movies = await fetchMovies(cat.url);
        if (movies.length) {
            const row = createMovieRow(cat.title, movies, cat.isLarge);
            mainContent.replaceChild(row, mainContent.children[i]);
        }
    }
}

// =============================================
// MODAL
// =============================================
function openModal(movie) {
    const title = movie.title || movie.name || movie.original_name || 'Untitled';
    const backdropPath = movie.backdrop_path || movie.poster_path;
    const backdrop = backdropPath ? `${IMG_BASE}${BACKDROP_SIZE}${backdropPath}` : '';
    const matchPercent = Math.floor(Math.random() * 30 + 70);
    const year = (movie.release_date || movie.first_air_date || '').split('-')[0];

    $('#modal-backdrop-img').style.backgroundImage = `url(${backdrop})`;
    $('#modal-title').textContent = title;
    $('#modal-match').textContent = `${matchPercent}% Match`;
    $('#modal-year').textContent = year;
    $('#modal-overview').textContent = movie.overview || 'No overview available.';
    $('#modal-rating').textContent = movie.vote_average ? `${movie.vote_average.toFixed(1)} / 10` : 'N/A';
    $('#modal-release').textContent = movie.release_date || movie.first_air_date || 'N/A';
    $('#modal-popularity').textContent = movie.popularity ? movie.popularity.toFixed(0) : 'N/A';

    modal.classList.add('modal--active');
    document.body.style.overflow = 'hidden';

    // Wire up modal Play button for this specific movie
    const modalPlayBtn = modal.querySelector('.modal__btn--play');
    const newModalPlayBtn = modalPlayBtn.cloneNode(true);
    modalPlayBtn.parentNode.replaceChild(newModalPlayBtn, modalPlayBtn);
    newModalPlayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeModal();
        playTrailer(movie);
    });
}

function closeModal() {
    modal.classList.remove('modal--active');
    document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (trailerPlayer.classList.contains('trailer-player--active')) {
            closeTrailer();
        } else {
            closeModal();
        }
    }
});

// =============================================
// TRAILER PLAYER
// =============================================
async function playTrailer(movie) {
    const title = movie.title || movie.name || movie.original_name || 'Untitled';
    trailerTitle.textContent = title;
    trailerContainer.innerHTML = '';
    trailerPlayer.classList.add('trailer-player--active', 'trailer-player--loading');
    document.body.style.overflow = 'hidden';

    const key = await fetchTrailerKey(movie);

    trailerPlayer.classList.remove('trailer-player--loading');

    if (key) {
        trailerContainer.innerHTML = `
            <iframe
                src="https://www.youtube.com/embed/${key}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3"
                title="${title} - Trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowfullscreen>
            </iframe>
        `;
    } else {
        trailerContainer.innerHTML = `
            <div class="trailer-player__no-trailer">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z"/>
                    <path d="M21.75 12a9.75 9.75 0 11-19.5 0 9.75 9.75 0 0119.5 0z"/>
                    <line x1="4" y1="4" x2="20" y2="20" stroke-width="2"/>
                </svg>
                <p>No trailer available</p>
                <span>Trailer not found for "${title}"</span>
            </div>
        `;
    }
}

function closeTrailer() {
    trailerPlayer.classList.remove('trailer-player--active', 'trailer-player--loading');
    trailerContainer.innerHTML = '';
    // Only restore scroll if modal isn't also open
    if (!modal.classList.contains('modal--active')) {
        document.body.style.overflow = '';
    }
}

trailerClose.addEventListener('click', closeTrailer);
trailerOverlay.addEventListener('click', closeTrailer);

// =============================================
// NAVBAR SCROLL EFFECT
// =============================================
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (scrollY > 50) {
        navbar.classList.add('navbar--scrolled');
    } else {
        navbar.classList.remove('navbar--scrolled');
    }
    lastScroll = scrollY;
}, { passive: true });

// =============================================
// SEARCH TOGGLE
// =============================================
searchBtn.addEventListener('click', () => {
    searchBox.classList.toggle('active');
    if (searchBox.classList.contains('active')) {
        searchInput.focus();
    }
});

// Close search on click outside
document.addEventListener('click', (e) => {
    if (!searchBox.contains(e.target)) {
        searchBox.classList.remove('active');
    }
});

// =============================================
// MOBILE MENU
// =============================================
menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// =============================================
// INFO BUTTON (Hero)
// =============================================
infoBtn.addEventListener('click', () => {
    if (heroMovie) openModal(heroMovie);
});

// Hero Play button → play trailer
playBtn.addEventListener('click', () => {
    if (heroMovie) playTrailer(heroMovie);
});

// =============================================
// INITIALIZE
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    initHero();
    initRows();
});
