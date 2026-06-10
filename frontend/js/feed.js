/* ============================================
   FEED.JS — Feed Page Logic
   ============================================ */

// ── SVG Icons ──
const ICONS = {
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  comment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  repost: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  views: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  bookmark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
  share: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
  send: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  gif: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M12 12h4"/><path d="M16 10v4"/><path d="M8 10v4"/><path d="M8 12h2"/></svg>`,
  emoji: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`,
  location: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>`,
};

// ── State ──
let currentPage = 1;
let hasMorePosts = true;
let isLoadingPosts = false;
let currentTab = 'forYou';

// ── Initialize ──
document.addEventListener('DOMContentLoaded', () => {
  renderSidebar('feed');
  renderRightSidebar();
  renderCreatePost();
  const searchQuery = getSearchQuery();
  if (searchQuery) {
    showSearchResults(searchQuery);
  } else {
    loadPosts();
  }
});

function getSearchQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('search') || '';
}

// ── Tab Switcher ──
function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('.feed-tab').forEach(t => t.classList.remove('active'));
  const activeTab = tab === 'forYou' ? document.getElementById('tabForYou') : document.getElementById('tabFollowing');
  if (activeTab) activeTab.classList.add('active');

  const tabs = document.querySelector('.feed-header-tabs');
  if (tabs) tabs.style.display = '';

  // Clear search param when switching tabs
  if (window.location.search) {
    window.history.replaceState({}, '', window.location.pathname);
  }

  const header = document.querySelector('.feed-page-header h2');
  if (header) header.textContent = 'Home';

  // Reset and reload feed
  currentPage = 1;
  hasMorePosts = true;
  const feedPosts = document.getElementById('feedPosts');
  if (feedPosts) feedPosts.innerHTML = '';
  const feedLoading = document.getElementById('feedLoading');
  if (feedLoading) feedLoading.style.display = '';
  loadPosts();
}

// ── Render Create Post Box ──
function renderCreatePost() {
  const section = document.getElementById('createPostSection');
  if (!section) return;

  if (!isLoggedIn()) {
    section.innerHTML = `
      <div class="login-prompt">
        <p class="login-prompt-text">Log in to share your thoughts with the world</p>
        <a href="/frontend/auth.html" class="btn btn-primary">Log In to Post</a>
      </div>
    `;
    return;
  }

  const user = getUser();
  section.innerHTML = `
    <div class="create-post-card">
      ${createAvatar(user?.username, 'avatar-md', user?.avatar_url)}
      <div class="create-post-right">
        <button class="create-post-audience">
          <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93s3.06-7.44 7-7.93v15.86zm2-15.86c1.03.13 2 .45 2.87.93H13v-.93zM13 7h5.24c.25.31.48.65.68 1H13V7zm0 3h6.74c.08.33.15.66.19 1H13v-1zm0 9.93V19h2.87c-.87.48-1.84.8-2.87.93zM18.24 17H13v-1h5.92c-.2.35-.43.69-.68 1zm1.5-3H13v-1h6.93c-.04.34-.11.67-.19 1z"/></svg>
          Everyone
        </button>
        <textarea
          class="create-post-input"
          id="postContent"
          placeholder="What's happening?"
          maxlength="1000"
          oninput="updateCharCount()"
          rows="2"
        ></textarea>
        <div class="create-post-divider"></div>
        <div class="create-post-bottom">
          <div class="create-post-icons">
            <button class="create-post-icon-btn" title="Media" onclick="showToast('Media upload coming soon', 'info')">${ICONS.image}</button>
            <button class="create-post-icon-btn" title="GIF" onclick="showToast('GIF search coming soon', 'info')">${ICONS.gif}</button>
            <button class="create-post-icon-btn" title="Emoji" onclick="showToast('Emoji picker coming soon', 'info')">${ICONS.emoji}</button>
            <button class="create-post-icon-btn" title="Schedule" onclick="showToast('Schedule coming soon', 'info')">${ICONS.clock}</button>
            <button class="create-post-icon-btn" title="Location" onclick="showToast('Location coming soon', 'info')">${ICONS.location}</button>
          </div>
          <div class="create-post-actions">
            <span class="char-count" id="charCount" style="display:none;"></span>
            <button class="create-post-submit" id="postSubmitBtn" onclick="submitPost()" disabled>Post</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Show mobile FAB
  const fab = document.getElementById('mobileFab');
  if (fab) fab.style.display = '';

  // Ctrl+Enter to submit
  const textarea = document.getElementById('postContent');
  if (textarea) {
    textarea.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        submitPost();
      }
    });
  }
}

function updateCharCount() {
  const textarea = document.getElementById('postContent');
  const counter = document.getElementById('charCount');
  const submitBtn = document.getElementById('postSubmitBtn');
  const length = textarea.value.trim().length;
  const total = textarea.value.length;

  if (total > 0) {
    counter.style.display = '';
    counter.textContent = `${total} / 1000`;
    counter.className = 'char-count';
    if (total > 900) counter.classList.add('danger');
    else if (total > 700) counter.classList.add('warning');
  } else {
    counter.style.display = 'none';
  }

  submitBtn.disabled = length === 0;
}

function scrollToCreatePost() {
  const section = document.getElementById('createPostSection');
  if (section) section.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => {
    const textarea = document.getElementById('postContent');
    if (textarea) textarea.focus();
  }, 400);
}

// ── Post Menu ──
function togglePostMenu(btn, postId) {
  const menu = document.getElementById(`postMenu-${postId}`);
  if (!menu) return;
  const isOpen = menu.classList.contains('open');
  closeAllPostMenus();
  if (!isOpen) {
    menu.classList.add('open');
  }
}

function closeAllPostMenus() {
  document.querySelectorAll('.post-menu-dropdown.open').forEach(m => m.classList.remove('open'));
}

async function deletePost(postId) {
  if (!confirm('Delete this post?')) return;
  closeAllPostMenus();
  try {
    await apiRequest(`/posts/${postId}`, { method: 'DELETE' });
    showToast('Post deleted', 'success');
    const card = document.querySelector(`.post-card[data-post-id="${postId}"]`);
    if (card) card.remove();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Close post menu on outside click
document.addEventListener('click', (e) => {
  if (!e.target.closest('.post-menu-wrapper')) {
    closeAllPostMenus();
  }
});

// ── Submit Post ──
async function submitPost() {
  const textarea = document.getElementById('postContent');
  const content = textarea.value.trim();
  if (!content) return;

  const submitBtn = document.getElementById('postSubmitBtn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<div class="spinner spinner-sm" style="border-color:rgba(255,255,255,0.3);border-top-color:white;width:14px;height:14px;border-width:2px;display:inline-block;vertical-align:middle;margin-right:4px;"></div>`;

  try {
    const post = await apiRequest('/posts', {
      method: 'POST',
      body: JSON.stringify({ content })
    });

    textarea.value = '';
    updateCharCount();
    showToast('Post shared! ✨', 'success');

    const feedPosts = document.getElementById('feedPosts');
    const feedEmpty = document.getElementById('feedEmpty');
    feedEmpty.style.display = 'none';
    feedPosts.style.display = '';

    const postEl = createPostCard(post);
    feedPosts.insertBefore(postEl, feedPosts.firstChild);

  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Post';
    updateCharCount();
  }
}

// ── Search ──
async function showSearchResults(query) {
  const header = document.querySelector('.feed-page-header h2');
  if (header) header.textContent = `Search: ${escapeHTML(query)}`;

  const loading = document.getElementById('feedLoading');
  const feedPosts = document.getElementById('feedPosts');
  const feedEmpty = document.getElementById('feedEmpty');
  const loadMoreWrapper = document.getElementById('loadMoreWrapper');
  const tabs = document.querySelector('.feed-header-tabs');
  if (tabs) tabs.style.display = 'none';

  if (loadMoreWrapper) loadMoreWrapper.style.display = 'none';
  feedPosts.style.display = '';
  feedPosts.innerHTML = '';

  loading.style.display = '';
  loading.innerHTML = `<div class="spinner spinner-lg"></div><span>Searching…</span>`;

  try {
    const [userData, postData] = await Promise.all([
      apiRequest(`/users/search?q=${encodeURIComponent(query)}`),
      apiRequest(`/posts?q=${encodeURIComponent(query)}&limit=20`)
    ]);

    loading.style.display = 'none';

    const users = userData.users || [];
    const posts = postData.posts || postData || [];

    if (users.length === 0 && posts.length === 0) {
      feedEmpty.style.display = '';
      feedPosts.style.display = 'none';
      feedEmpty.innerHTML = `
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <h3 class="empty-state-title">No results for "${escapeHTML(query)}"</h3>
        <p class="empty-state-text">Try searching for something else.</p>
      `;
      return;
    }

    if (users.length > 0) {
      const userSection = document.createElement('div');
      userSection.innerHTML = `
        <div style="padding:12px 16px;border-bottom:1px solid var(--border-color);">
          <h3 style="font-size:var(--font-lg);font-weight:700;margin-bottom:8px;">People</h3>
          ${users.map(u => `
            <div class="follow-item" onclick="window.location.href='/frontend/profile.html?id=${u.id}'">
              ${createAvatar(u.username, 'avatar-sm', u.avatar_url)}
              <div class="follow-item-info">
                <span class="follow-item-name">${escapeHTML(u.username)}</span>
                ${u.bio ? `<span class="follow-item-handle">${escapeHTML(u.bio)}</span>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;
      feedPosts.appendChild(userSection);
    }

    if (posts.length > 0) {
      const postSection = document.createElement('div');
      postSection.innerHTML = `
        <div style="padding:4px 16px;border-bottom:1px solid var(--border-color);">
          <h3 style="font-size:var(--font-lg);font-weight:700;margin-bottom:4px;">Posts</h3>
        </div>
      `;
      feedPosts.appendChild(postSection);

      posts.forEach((post, index) => {
        const postEl = createPostCard(post);
        postEl.style.animationDelay = `${index * 0.04}s`;
        feedPosts.appendChild(postEl);
      });
    }
  } catch (error) {
    loading.style.display = 'none';
    feedEmpty.style.display = '';
    feedEmpty.innerHTML = `
      <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
      </svg>
      <h3 class="empty-state-title">Search failed</h3>
      <p class="empty-state-text">${escapeHTML(error.message)}</p>
    `;
  }
}

// ── Load Posts ──
async function loadPosts() {
  if (isLoadingPosts) return;
  isLoadingPosts = true;

  const loading = document.getElementById('feedLoading');
  const feedPosts = document.getElementById('feedPosts');
  const feedEmpty = document.getElementById('feedEmpty');
  const loadMoreWrapper = document.getElementById('loadMoreWrapper');

  try {
    const tabParam = currentTab === 'following' ? '&tab=following' : '';
    const searchQuery = getSearchQuery();
    const searchParam = searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : '';
    const data = await apiRequest(`/posts?page=${currentPage}&limit=10${tabParam}${searchParam}`);
    const posts = data.posts || data || [];

    loading.style.display = 'none';

    if (currentPage === 1 && posts.length === 0) {
      feedEmpty.style.display = '';
      feedPosts.style.display = 'none';
      if (currentTab === 'following') {
        feedEmpty.innerHTML = `
          <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/>
            <path d="M20 8v6"/><path d="M23 11h-6"/>
          </svg>
          <h3 class="empty-state-title">Nothing to see yet</h3>
          <p class="empty-state-text">Follow some people to see their posts here.</p>
        `;
      }
    } else {
      feedPosts.style.display = '';
      feedEmpty.style.display = 'none';

      posts.forEach((post, index) => {
        const postEl = createPostCard(post);
        postEl.style.animationDelay = `${index * 0.04}s`;
        feedPosts.appendChild(postEl);
      });

      hasMorePosts = posts.length >= 10;
      if (data.hasMore !== undefined) hasMorePosts = data.hasMore;
      if (data.totalPages !== undefined) hasMorePosts = currentPage < data.totalPages;

      loadMoreWrapper.style.display = hasMorePosts ? '' : 'none';
    }
  } catch (error) {
    loading.style.display = 'none';
    showToast('Failed to load posts', 'error');
    feedPosts.style.display = '';
  } finally {
    isLoadingPosts = false;
  }
}

async function loadMorePosts() {
  if (!hasMorePosts || isLoadingPosts) return;
  const btn = document.getElementById('loadMoreBtn');
  btn.disabled = true;
  btn.innerHTML = `<div class="spinner spinner-sm" style="border-color:rgba(255,255,255,0.2);border-top-color:var(--accent-blue);width:14px;height:14px;border-width:2px;display:inline-block;vertical-align:middle;margin-right:6px;"></div> Loading…`;
  currentPage++;
  await loadPosts();
  btn.disabled = false;
  btn.innerHTML = 'Show more posts';
}

// ── Create Post Card Element ──
function createPostCard(post) {
  const div = document.createElement('div');
  div.className = 'post-card';
  div.dataset.postId = post._id || post.id;

  const author = post.author || post.user || {};
  const authorName = author.username || post.username || 'Unknown';
  const authorId = author._id || author.id || post.user_id || '';
  const content = post.content || '';
  const createdAt = post.createdAt || post.created_at || new Date().toISOString();
  const likeCount = post.likes?.length || post.likeCount || post.likesCount || 0;
  const commentCount = post.comments?.length || post.commentCount || post.commentsCount || 0;
  // Fake a realistic views count
  const viewCount = post.viewCount || Math.floor(likeCount * 8.5 + commentCount * 12 + Math.random() * 500 + 100);

  const isLiked = post.hasLiked || post.isLiked || post.liked || false;

  div.innerHTML = `
    <div class="post-left">
      <a href="/frontend/profile.html?id=${authorId}" style="text-decoration:none;">
        ${createAvatar(authorName, 'avatar-md', post.avatar_url)}
      </a>
    </div>

    <div class="post-right">
      <div class="post-header">
        <div class="post-author-row">
          <a href="/frontend/profile.html?id=${authorId}" class="post-author-name">${escapeHTML(authorName)}</a>
          <span class="post-author-handle">@${escapeHTML(authorName.toLowerCase().replace(/\s+/g, ''))}</span>
          <span class="post-dot">·</span>
          <span class="post-timestamp">${timeAgo(createdAt)}</span>
        </div>
        <div class="post-menu-wrapper">
          <button class="post-menu-btn" title="More options" onclick="togglePostMenu(this, '${post._id || post.id}')">${ICONS.menu}</button>
          <div class="post-menu-dropdown" id="postMenu-${post._id || post.id}">
            ${isLoggedIn() && (post.user_id == (getUser()?.id || getUser()?._id)) ? `
              <div class="post-menu-item danger" onclick="deletePost('${post._id || post.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                Delete
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <div class="post-content">${renderPostContent(content)}</div>

      <div class="post-actions">
        <button class="post-action-btn comment-btn" onclick="toggleComments(this, '${post._id || post.id}')">
          ${ICONS.comment}
          <span class="action-count comment-count-${post._id || post.id}">${formatCount(commentCount)}</span>
        </button>

        <button class="post-action-btn repost-btn" onclick="showToast('Repost coming soon', 'info')">
          ${ICONS.repost}
          <span class="action-count">${formatCount(Math.floor(likeCount * 0.4))}</span>
        </button>

        <button class="post-action-btn like-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike(this, '${post._id || post.id}')">
          ${isLiked ? ICONS.heartFilled : ICONS.heart}
          <span class="action-count">${formatCount(likeCount)}</span>
        </button>

        <button class="post-action-btn views-btn">
          ${ICONS.views}
          <span class="action-count">${formatCount(viewCount)}</span>
        </button>

        <div class="post-actions-right">
          <button class="post-action-btn bookmark-btn" onclick="showToast('Bookmark coming soon', 'info')">${ICONS.bookmark}</button>
          <button class="post-action-btn share-btn" onclick="showToast('Share coming soon', 'info')">${ICONS.share}</button>
        </div>
      </div>

      <div class="post-comments-section" id="comments-${post._id || post.id}">
        <div class="post-comments-inner">
          ${isLoggedIn() ? `
            <div class="comment-input-wrapper">
              ${createAvatar(getUser()?.username, 'avatar-xs', getUser()?.avatar_url)}
              <input
                type="text"
                class="comment-input"
                placeholder="Post your reply"
                maxlength="500"
                onkeydown="if(event.key==='Enter') submitComment('${post._id || post.id}', this)"
              >
              <button class="comment-submit-btn" onclick="submitComment('${post._id || post.id}', this.previousElementSibling)">Reply</button>
            </div>
          ` : ''}
          <div class="comments-list" id="comments-list-${post._id || post.id}">
            <div class="comments-empty">No replies yet.</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const postId = post._id || post.id;
  div.addEventListener('click', (e) => {
    if (e.target.closest('.post-action-btn, .post-menu-btn, .post-menu-wrapper, a, .post-comments-section')) return;
    window.location.href = `/frontend/post.html?id=${postId}`;
  });

  if (post.comments && post.comments.length > 0) {
    setTimeout(() => renderComments(postId, post.comments), 0);
  }

  return div;
}

// ── Toggle Like ──
async function toggleLike(btn, postId) {
  if (!isLoggedIn()) {
    showToast('Log in to like posts', 'info');
    return;
  }

  const isLiked = btn.classList.contains('liked');
  const countEl = btn.querySelector('.action-count');

  const rawText = countEl.textContent;
  const parseFormatted = (s) => {
    if (!s) return 0;
    s = s.replace(/,/g, '');
    if (s.endsWith('K')) return parseFloat(s) * 1000;
    if (s.endsWith('M')) return parseFloat(s) * 1000000;
    return parseInt(s) || 0;
  };

  let rawCount = btn.dataset.rawCount ? parseInt(btn.dataset.rawCount) : parseFormatted(rawText);

  btn.classList.toggle('liked');
  btn.classList.add('animate');
  setTimeout(() => btn.classList.remove('animate'), 600);

  if (isLiked) {
    rawCount = Math.max(0, rawCount - 1);
    btn.innerHTML = `${ICONS.heart}<span class="action-count">${formatCount(rawCount)}</span>`;
    btn.classList.remove('liked');
  } else {
    rawCount++;
    btn.innerHTML = `${ICONS.heartFilled}<span class="action-count">${formatCount(rawCount)}</span>`;
    btn.classList.add('liked');
    btn.classList.add('animate');
    setTimeout(() => btn.classList.remove('animate'), 600);
  }
  btn.dataset.rawCount = rawCount;

  try {
    await apiRequest(`/posts/${postId}/like`, { method: 'POST' });
  } catch (error) {
    btn.classList.toggle('liked');
    showToast(error.message, 'error');
  }
}

// ── Toggle Comments Section ──
function toggleComments(btn, postId) {
  const section = document.getElementById(`comments-${postId}`);
  if (!section) return;

  const isExpanded = section.classList.contains('expanded');

  if (isExpanded) {
    section.classList.remove('expanded');
  } else {
    section.classList.add('expanded');
    const list = document.getElementById(`comments-list-${postId}`);
    if (list && !list.dataset.loaded) {
      loadComments(postId);
    }
  }
}

// ── Load Comments ──
async function loadComments(postId) {
  const list = document.getElementById(`comments-list-${postId}`);
  if (!list) return;

  list.innerHTML = `<div class="loading-container" style="padding: 16px 0;"><div class="spinner spinner-sm"></div></div>`;

  try {
    const data = await apiRequest(`/posts/${postId}/comments`);
    const comments = data.comments || data || [];
    list.dataset.loaded = 'true';
    renderComments(postId, comments);
  } catch (error) {
    list.innerHTML = `<div class="comments-empty">Failed to load replies</div>`;
  }
}

// ── Render Comments ──
function renderComments(postId, comments) {
  const list = document.getElementById(`comments-list-${postId}`);
  if (!list) return;

  if (!comments || comments.length === 0) {
    list.innerHTML = `<div class="comments-empty">No replies yet.</div>`;
    return;
  }

  list.innerHTML = comments.map(comment => {
    const commentAuthor = comment.author || comment.user || {};
    const commentName = commentAuthor.username || comment.username || 'Unknown';
    const commentAuthorId = commentAuthor._id || commentAuthor.id || comment.user_id || '';
    const commentText = comment.content || comment.text || '';
    const commentTime = comment.createdAt || comment.created_at || new Date().toISOString();

    return `
      <div class="comment-item">
        <a href="/frontend/profile.html?id=${commentAuthorId}">
          ${createAvatar(commentName, 'avatar-xs', comment.avatar_url || comment.author?.avatar_url)}
        </a>
        <div class="comment-body">
          <a href="/frontend/profile.html?id=${commentAuthorId}" class="comment-author">${escapeHTML(commentName)}</a>
          <span class="post-dot" style="margin: 0 4px; color: var(--text-secondary);">·</span>
          <span class="comment-time" style="display:inline;">${timeAgo(commentTime)}</span>
          <div class="comment-text">${escapeHTML(commentText)}</div>
        </div>
      </div>
    `;
  }).join('');
}

// ── Submit Comment ──
async function submitComment(postId, inputEl) {
  if (!isLoggedIn()) {
    showToast('Log in to reply', 'info');
    return;
  }

  const content = inputEl.value.trim();
  if (!content) return;

  inputEl.disabled = true;

  try {
    const data = await apiRequest(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });

    inputEl.value = '';
    showToast('Reply posted!', 'success');

    const list = document.getElementById(`comments-list-${postId}`);
    const empty = list?.querySelector('.comments-empty');
    if (empty) empty.remove();

    const user = getUser();
    const comment = data.comment || data;
    const commentAuthor = comment.author || comment.user || user || {};
    const commentName = commentAuthor.username || user?.username || 'Unknown';
    const commentAuthorId = commentAuthor._id || commentAuthor.id || user?._id || user?.id || '';

    const commentHTML = `
      <div class="comment-item" style="animation: fadeInUp 0.3s ease;">
        <a href="/frontend/profile.html?id=${commentAuthorId}">
          ${createAvatar(commentName, 'avatar-xs', user?.avatar_url || comment.author?.avatar_url)}
        </a>
        <div class="comment-body">
          <a href="/frontend/profile.html?id=${commentAuthorId}" class="comment-author">${escapeHTML(commentName)}</a>
          <span class="post-dot" style="margin: 0 4px; color: var(--text-secondary);">·</span>
          <span class="comment-time" style="display:inline;">just now</span>
          <div class="comment-text">${escapeHTML(content)}</div>
        </div>
      </div>
    `;

    if (list) {
      list.insertAdjacentHTML('beforeend', commentHTML);
    }

    // Update comment count
    const countEl = document.querySelector(`.comment-count-${postId}`);
    if (countEl) {
      let count = parseInt(countEl.textContent) || 0;
      countEl.textContent = formatCount(count + 1);
    }

  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    inputEl.disabled = false;
    inputEl.focus();
  }
}
