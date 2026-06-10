/* ============================================
   API.JS — Shared API Utility Module
   ============================================ */

const API_BASE = '/api';

// ── Token Management ──
function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function removeToken() {
  localStorage.removeItem('token');
}

// ── User Management ──
function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

function removeUser() {
  localStorage.removeItem('user');
}

function isLoggedIn() {
  return !!getToken();
}

function logout() {
  if (!confirm('Are you sure you want to log out?')) return;
  removeToken();
  removeUser();
  window.location.href = '/frontend/auth.html';
}

// ── API Request Wrapper ──
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);

    // Handle empty responses (204 No Content)
    if (response.status === 204) {
      return null;
    }

    let data;
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      if (response.status === 401) {
        removeToken();
        removeUser();
        window.location.href = '/frontend/auth.html';
        return;
      }
      throw new Error(data.message || data.error || `Request failed (${response.status})`);
    }

    return data;
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error('Network error. Please check your connection.');
    }
    throw error;
  }
}

// ── Toast Notification System ──
function ensureToastContainer() {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  return container;
}

function showToast(message, type = 'info') {
  const container = ensureToastContainer();

  const icons = {
    success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    error:   `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info:    `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    warning: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    ${icons[type] || icons.info}
    <span>${escapeHTML(message)}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 4000);

  toast.addEventListener('click', () => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  });
}

// ── Relative Time Formatter ──
function timeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;

  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo`;

  const years = Math.floor(days / 365);
  return `${years}y`;
}

// ── Avatar Color Generator ──
const AVATAR_COLORS = [
  'avatar-blue', 'avatar-purple', 'avatar-pink',
  'avatar-cyan', 'avatar-green', 'avatar-orange', 'avatar-red'
];

function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitial(name) {
  if (!name) return '?';
  return name.charAt(0).toUpperCase();
}

function createAvatar(name, sizeClass = 'avatar-md', avatarUrl = '') {
  if (avatarUrl) {
    return `<div class="avatar ${sizeClass}"><img src="${escapeHTML(avatarUrl)}" alt="${escapeHTML(name || '')}"></div>`;
  }
  const colorClass = getAvatarColor(name);
  const initial = getInitial(name);
  return `<div class="avatar ${sizeClass} ${colorClass}">${initial}</div>`;
}

// ── HTML Escaping ──
function escapeHTML(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderPostContent(content) {
  const escaped = escapeHTML(content);
  return escaped.replace(/#(\w+)/g, '<a href="/frontend/index.html?search=$1" class="post-hashtag" onclick="event.stopPropagation()">#$1</a>');
}

// ── Left Sidebar Rendering ──
function renderSidebar(activePage = '') {
  const user = getUser();
  const loggedIn = isLoggedIn();

  const sidebar = document.getElementById('leftSidebar');
  if (!sidebar) return;

  // SVG icon set
  const icons = {
    home: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`,
    homeOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    explore: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    mail: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`,
    user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    more: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>`,
    moreV: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="6" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="18" r="1.5"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  };

  const navItems = [
    { id: 'feed',    label: 'Home',          icon: icons.homeOutline, href: '/frontend/index.html' },
    { id: 'explore', label: 'Explore',       icon: icons.explore,     href: '/frontend/index.html' },
    { id: 'notif',   label: 'Notifications', icon: icons.bell,        href: '#', disabled: true },
    { id: 'msgs',    label: 'Messages',      icon: icons.mail,        href: '#', disabled: true },
    { id: 'profile', label: 'Profile',       icon: icons.user,        href: loggedIn ? '/frontend/profile.html' : '/frontend/auth.html' },
    { id: 'more',    label: 'More',          icon: icons.more,        href: '#', disabled: true },
  ];

  sidebar.innerHTML = `
    <div class="sidebar-top-row">
      <!-- Logo -->
      <a href="/frontend/index.html" class="sidebar-logo">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#1d9bf0"/>
              <stop offset="100%" style="stop-color:#7856ff"/>
            </linearGradient>
          </defs>
          <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.5 7.5c-.28.4-.6.76-.96 1.08.01.14.01.27.01.4 0 4.05-3.08 8.72-8.72 8.72-1.73 0-3.34-.51-4.7-1.38.24.03.48.04.73.04 1.44 0 2.76-.49 3.81-1.31-1.34-.02-2.47-.91-2.86-2.13.19.04.38.06.58.06.28 0 .55-.04.81-.1-1.4-.28-2.46-1.52-2.46-3v-.04c.41.23.88.37 1.38.39-.82-.55-1.36-1.49-1.36-2.55 0-.56.15-1.09.42-1.54 1.51 1.85 3.77 3.07 6.31 3.2-.05-.23-.08-.46-.08-.7 0-1.69 1.37-3.06 3.06-3.06.88 0 1.68.37 2.24.97.7-.14 1.35-.39 1.94-.74-.23.71-.71 1.31-1.34 1.69z" fill="url(#logoGrad)"/>
        </svg>
        <span class="logo-text">Vibe</span>
      </a>
      <button class="sidebar-mobile-toggle" onclick="toggleMobileSidebar()" aria-label="Toggle menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
        </svg>
      </button>
    </div>

    <!-- Navigation -->
    <nav class="sidebar-nav" id="sidebarNav">
      ${navItems.map(item => item.disabled ? `
        <div class="sidebar-nav-item sidebar-nav-item-disabled" id="navItem-${item.id}" onclick="showToast('${item.label} coming soon', 'info')">
          <span class="sidebar-nav-icon">${item.icon}</span>
          <span class="sidebar-nav-label">${item.label}</span>
        </div>
      ` : `
        <a href="${item.href}" class="sidebar-nav-item${activePage === item.id ? ' active' : ''}" id="navItem-${item.id}">
          <span class="sidebar-nav-icon">${item.icon}</span>
          <span class="sidebar-nav-label">${item.label}</span>
        </a>
      `).join('')}
    </nav>

    <!-- Post Button -->
    <button class="sidebar-post-btn" id="sidebarPostBtn" onclick="scrollToCreatePost()">Post</button>

    <!-- User Section -->
    <div class="sidebar-user-section">
      ${loggedIn && user ? `
        <div class="user-dropdown" id="userDropdown">
          <div class="sidebar-user-btn" onclick="toggleDropdown()">
            ${createAvatar(user.username, 'avatar-sm', user.avatar_url)}
            <div class="sidebar-user-info">
              <span class="sidebar-user-name">${escapeHTML(user.username)}</span>
              <span class="sidebar-user-handle">@${escapeHTML(user.username)}</span>
            </div>
            <span class="sidebar-user-more">${icons.moreV}</span>
          </div>
          <div class="user-dropdown-menu" id="userDropdownMenu">
            <a href="/frontend/profile.html" class="user-dropdown-item">
              ${icons.user}
              View Profile
            </a>
            <div class="user-dropdown-divider"></div>
            <div class="user-dropdown-item danger" onclick="logout()">
              ${icons.logout}
              Log out @${escapeHTML(user.username)}
            </div>
          </div>
        </div>
      ` : `
        <a href="/frontend/auth.html" class="sidebar-post-btn" style="display:block;text-align:center;text-decoration:none;margin-top:8px;">
          Log in
        </a>
      `}
    </div>
  `;
}

// ── Right Sidebar Rendering ──
function renderRightSidebar() {
  const sidebar = document.getElementById('rightSidebar');
  if (!sidebar) return;

  sidebar.innerHTML = `
    <div class="right-search-bar">
      <div class="search-input-wrapper">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input type="text" id="rightSearchInput" placeholder="Search" autocomplete="off"/>
      </div>
    </div>

    <div class="right-panel-card" id="trendsPanel">
      <div class="right-panel-title">Trends for you</div>
      <div id="trendsContent">
        <div class="loading-container" style="padding:16px;">
          <div class="spinner"></div>
        </div>
      </div>
    </div>

    <div class="right-panel-card" id="whoToFollowPanel">
      <div class="right-panel-title">Who to follow</div>
      <div id="whoToFollowContent">
        <div class="loading-container" style="padding:16px;">
          <div class="spinner"></div>
        </div>
      </div>
    </div>

    <div class="right-panel-footer">
      <a href="#">Terms of Service</a>
      <a href="#">Privacy Policy</a>
      <a href="#">Cookie Policy</a>
      <a href="#">Accessibility</a>
      <a href="#">Ads info</a>
      <a href="#">More ···</a>
      <span style="color: var(--text-tertiary); font-size: 0.72rem; width: 100%;">&copy; ${new Date().getFullYear()} Vibe Corp.</span>
    </div>
  `;

  loadTrends();
  loadWhoToFollow();
  wireSearchInput();
}

function wireSearchInput() {
  const input = document.getElementById('rightSearchInput');
  if (!input) return;
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const q = input.value.trim();
      if (q) {
        window.location.href = `/frontend/index.html?search=${encodeURIComponent(q)}`;
      }
    }
  });
}

async function loadTrends() {
  const container = document.getElementById('trendsContent');
  if (!container) return;
  try {
    const data = await apiRequest('/posts/trends');
    if (!data.trends || data.trends.length === 0) {
      container.innerHTML = '<div class="trend-item"><div class="trend-item-left"><span class="trend-category">No trending topics yet</span></div></div>';
      return;
    }
    container.innerHTML = data.trends.map(t => `
      <a href="/frontend/index.html?search=${encodeURIComponent(t.name.replace('#', ''))}" class="trend-item" style="text-decoration:none;">
        <div class="trend-item-left">
          <span class="trend-category">Trending</span>
          <span class="trend-name">${escapeHTML(t.name)}</span>
          <span class="trend-count">${t.count} posts</span>
        </div>
      </a>
    `).join('') + '<a href="/frontend/index.html" class="right-panel-show-more">Show more</a>';
  } catch (err) {
    container.innerHTML = '<div class="trend-item"><div class="trend-item-left"><span class="trend-category" style="color:var(--text-secondary);">Failed to load trends</span></div></div>';
  }
}

async function loadWhoToFollow() {
  const container = document.getElementById('whoToFollowContent');
  if (!container) return;
  if (!isLoggedIn()) {
    container.innerHTML = '<div class="follow-item"><div class="follow-item-info"><span class="follow-item-name">Log in to see suggestions</span></div></div>';
    return;
  }
  try {
    const data = await apiRequest('/users/search');
    if (!data.users || data.users.length === 0) {
      container.innerHTML = '<div class="follow-item"><div class="follow-item-info"><span class="follow-item-name">No suggestions right now</span></div></div>';
      return;
    }
    container.innerHTML = data.users.map(user => `
      <div class="follow-item">
        ${createAvatar(user.username, 'avatar-sm', user.avatar_url)}
        <div class="follow-item-info">
          <span class="follow-item-name">${escapeHTML(user.username)}</span>
          <span class="follow-item-handle">@${escapeHTML(user.username)}</span>
        </div>
        <button class="follow-btn" onclick="followUser(this, ${user.id})">Follow</button>
      </div>
    `).join('') + '<a href="/frontend/index.html" class="right-panel-show-more">Show more</a>';
  } catch (err) {
    container.innerHTML = '<div class="follow-item"><div class="follow-item-info"><span class="follow-item-name" style="color:var(--text-secondary);">Failed to load suggestions</span></div></div>';
  }
}

async function followUser(btn, userId) {
  if (!isLoggedIn()) { window.location.href = '/frontend/auth.html'; return; }
  try {
    const data = await apiRequest(`/users/${userId}/follow`, { method: 'POST' });
    btn.textContent = data.following ? 'Following' : 'Follow';
    if (data.following) {
      showToast('Followed successfully', 'success');
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ── Legacy Navbar (for auth / profile pages) ──
function renderNavbar(activePage = '') {
  // Only call this on pages that don't have the new 3-col layout
  if (document.getElementById('leftSidebar')) {
    renderSidebar(activePage);
    renderRightSidebar();
    return;
  }

  const user = getUser();
  const loggedIn = isLoggedIn();

  const brandIcon = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`;
  const feedIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
  const profileIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
  const chevronIcon = `<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
  const logoutIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`;

  const navbar = document.createElement('nav');
  navbar.className = 'navbar';
  navbar.innerHTML = `
    <div class="navbar-inner">
      <a href="/frontend/index.html" class="navbar-brand">
        <div class="navbar-brand-icon">${brandIcon}</div>
        Vibe
      </a>

      <div class="navbar-links">
        <a href="/frontend/index.html" class="navbar-link ${activePage === 'feed' ? 'active' : ''}">
          ${feedIcon}
          <span>Feed</span>
        </a>
        ${loggedIn ? `
          <a href="/frontend/profile.html" class="navbar-link ${activePage === 'profile' ? 'active' : ''}">
            ${profileIcon}
            <span>Profile</span>
          </a>
        ` : ''}
      </div>

      <div class="navbar-actions">
        ${loggedIn && user ? `
          <div class="user-dropdown" id="userDropdown">
            <div class="user-dropdown-trigger" onclick="toggleDropdown()">
              ${createAvatar(user.username, 'avatar-xs', user.avatar_url)}
              <span class="username">${escapeHTML(user.username)}</span>
              ${chevronIcon}
            </div>
            <div class="user-dropdown-menu">
              <a href="/frontend/profile.html" class="user-dropdown-item">
                ${profileIcon}
                My Profile
              </a>
              <div class="user-dropdown-divider"></div>
              <div class="user-dropdown-item danger" onclick="logout()">
                ${logoutIcon}
                Log Out
              </div>
            </div>
          </div>
        ` : `
          <a href="/frontend/auth.html" class="btn btn-primary btn-sm">Log In</a>
        `}
      </div>
    </div>
  `;

  document.body.prepend(navbar);
}

// ── Dropdown Toggle ──
function toggleDropdown() {
  const dropdown = document.getElementById('userDropdown');
  if (dropdown) {
    dropdown.classList.toggle('open');
  }
}

// Close dropdown on outside click
document.addEventListener('click', (e) => {
  const dropdown = document.getElementById('userDropdown');
  if (dropdown && !dropdown.contains(e.target)) {
    dropdown.classList.remove('open');
  }
});

// ── Mobile Sidebar Toggle ──
function toggleMobileSidebar() {
  const sidebar = document.getElementById('leftSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (!sidebar) return;
  const isOpen = sidebar.classList.contains('mobile-expanded');
  if (isOpen) {
    sidebar.classList.remove('mobile-expanded');
    if (backdrop) backdrop.classList.remove('active');
  } else {
    sidebar.classList.add('mobile-expanded');
    if (!backdrop) {
      const bd = document.createElement('div');
      bd.id = 'sidebarBackdrop';
      bd.className = 'sidebar-backdrop';
      bd.onclick = toggleMobileSidebar;
      document.body.appendChild(bd);
      setTimeout(() => bd.classList.add('active'), 10);
    } else {
      backdrop.classList.add('active');
    }
  }
}

// ── Format Number ──
function formatCount(num) {
  if (!num) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return num.toString();
}
