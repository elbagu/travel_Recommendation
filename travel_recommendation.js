// ============================================================
// TRAVEL RECOMMENDATION — travel_recommendation.js
// ============================================================

const API_URL = 'travel_recommendation_api.json';

// ── Fetch all travel data ──────────────────────────────────
async function fetchTravelData() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    console.log('Travel data loaded:', data);
    return data;
  } catch (error) {
    console.error('Error fetching travel data:', error);
    return null;
  }
}

// ── Keyword mapping ────────────────────────────────────────
// Accepts any case + singular/plural variations
function resolveCategory(keyword) {
  const kw = keyword.trim().toLowerCase();

  const beachTerms   = ['beach', 'beaches'];
  const templeTerms  = ['temple', 'temples'];
  const countryTerms = ['country', 'countries'];

  if (beachTerms.includes(kw))   return 'beaches';
  if (templeTerms.includes(kw))  return 'temples';
  if (countryTerms.includes(kw)) return 'countries';

  return null;
}

// ── Normalise data so every entry has { name, imageUrl, description }
//    Countries use a nested cities array — we flatten those out.
function normalisePlaces(data, category) {
  if (category === 'countries') {
    // Flatten: take every city from every country
    return data.countries.flatMap(country => country.cities);
  }
  return data[category]; // beaches / temples are already flat
}

// ── Build a single result card ─────────────────────────────
function buildCard(place) {
  return `
    <div class="result-card">
      <div class="card-img-wrapper">
        <img
          src="${place.imageUrl}"
          alt="${place.name}"
          loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80'"
        />
      </div>
      <div class="card-body">
        <h3 class="card-title">${place.name}</h3>
        <p class="card-desc">${place.description}</p>
        <a href="#" class="card-btn" onclick="return false;">Explore →</a>
      </div>
    </div>
  `;
}

// ── Render results into the DOM ────────────────────────────
function displayResults(places, category) {
  const section  = document.getElementById('results-section');
  const grid     = document.getElementById('results-grid');
  const title    = document.getElementById('results-title');
  const noResult = document.getElementById('no-results');

  if (!section || !grid) return;

  noResult.style.display = 'none';

  if (!places || places.length === 0) {
    grid.innerHTML    = '';
    title.textContent = '';
    noResult.style.display = 'block';
    section.style.display  = 'block';
    return;
  }

  const label = category.charAt(0).toUpperCase() + category.slice(1);
  title.textContent  = `✦ ${label} Recommendations`;
  grid.innerHTML     = places.map(buildCard).join('');
  section.style.display = 'block';

  setTimeout(() => section.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
}

// ── Main search handler ────────────────────────────────────
async function handleSearch() {
  const input   = document.getElementById('search-input');
  const keyword = input ? input.value : '';

  if (!keyword.trim()) {
    showToast('Please enter a keyword — try: beach, temple, or country');
    return;
  }

  const category = resolveCategory(keyword);

  if (!category) {
    showToast(`No results for "${keyword}". Try: beach, temple, or country.`);
    clearResults(false);
    return;
  }

  const data = await fetchTravelData();
  if (!data) {
    showToast('Could not load travel data. Please try again.');
    return;
  }

  const places = normalisePlaces(data, category);
  displayResults(places, category);
}

// ── Reset / Clear ──────────────────────────────────────────
function clearResults(clearInput = true) {
  const section = document.getElementById('results-section');
  const grid    = document.getElementById('results-grid');
  const title   = document.getElementById('results-title');
  const input   = document.getElementById('search-input');

  if (grid)    grid.innerHTML    = '';
  if (title)   title.textContent = '';
  if (section) section.style.display = 'none';
  if (clearInput && input) input.value = '';
}

// ── Toast notification ─────────────────────────────────────
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3200);
}

// ── Contact form submit ────────────────────────────────────
function handleContactForm(e) {
  e.preventDefault();
  const name    = document.getElementById('contact-name')?.value.trim();
  const email   = document.getElementById('contact-email')?.value.trim();
  const message = document.getElementById('contact-message')?.value.trim();

  if (!name || !email || !message) {
    showToast('Please fill in all fields.');
    return;
  }
  showToast(`Thank you, ${name}! We'll be in touch soon.`);
  e.target.reset();
}

// ── Navbar scroll style ────────────────────────────────────
function initNavbar() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('nav-scrolled', window.scrollY > 60);
  });
}

// ── Single-page navigation ─────────────────────────────────
function showPage(pageId) {
  document.querySelectorAll('.page-section').forEach(p => {
    p.style.display = 'none';
  });
  const target = document.getElementById(pageId);
  if (target) {
    target.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.page === pageId);
  });
}

// ── Boot ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();

  // All nav links (navbar + footer)
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      showPage(el.dataset.page);
    });
  });

  // Search button
  const searchBtn = document.getElementById('search-btn');
  if (searchBtn) searchBtn.addEventListener('click', handleSearch);

  // Enter key in search input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') handleSearch();
    });
  }

  // Reset / Clear button
  const resetBtn = document.getElementById('reset-btn');
  if (resetBtn) resetBtn.addEventListener('click', () => clearResults(true));

  // Contact form
  const form = document.getElementById('contact-form');
  if (form) form.addEventListener('submit', handleContactForm);

  // Start on home page
  showPage('page-home');
});