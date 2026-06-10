/* ============================================
   PROFILE.JS — Profile Page Logic
   ============================================ */

// ── SVG Icons ──
const ICONS = {
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  comment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
};

// ── State ──
let profileUser = null;
let isOwnProfile = false;
let profilePosts = [];
let activeTab = 'posts';

// ── Initialize ──
document.addEventListener('DOMContentLoaded', () => {
  renderNavbar('profile');
  loadProfile();
});

// ── Get Profile User ID ──
function getProfileUserId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

// ── Load Profile ──
async function loadProfile() {
  const loading = document.getElementById('profileLoading');
  const content = document.getElementById('profileContent');
  const userId = getProfileUserId();
  const currentUser = getUser();

  try {
    let endpoint;
    if (userId) {
      endpoint = `/users/${userId}`;
      isOwnProfile = currentUser && (currentUser._id == userId || currentUser.id == userId);
    } else {
      if (!isLoggedIn()) {
        window.location.href = '/frontend/auth.html';
        return;
      }
      endpoint = '/users/me';
      isOwnProfile = true;
    }

    const data = await apiRequest(endpoint);
    profileUser = data.user || data;

    // Update page title
    document.title = `Vibe — ${profileUser.username}`;

    loading.style.display = 'none';
    content.style.display = '';

    renderProfile();
    loadProfilePosts();
  } catch (error) {
    loading.innerHTML = `
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        <h3 class="empty-state-title">Profile not found</h3>
        <p class="empty-state-text">This user doesn't exist or the profile is unavailable.</p>
        <a href="/frontend/index.html" class="btn btn-primary">Back to Feed</a>
      </div>
    `;
  }
}

// ── Render Profile ──
function renderProfile() {
  const content = document.getElementById('profileContent');
  const user = profileUser;
  const currentUser = getUser();

  const followersCount = user.followers?.length || user.followersCount || 0;
  const followingCount = user.following?.length || user.followingCount || 0;
  const postsCount = user.postsCount || user.posts?.length || 0;

  // Determine if current user follows this profile user
  let isFollowing = false;
  if (currentUser && user.followers) {
    isFollowing = user.followers.some(f => {
      const fId = typeof f === 'string' ? f : (f._id || f.id);
      return fId == (currentUser._id || currentUser.id);
    });
  }
  if (user.isFollowing !== undefined) {
    isFollowing = user.isFollowing;
  }

  content.innerHTML = `
    <!-- Profile Header -->
    <div class="profile-header">
      <div class="profile-cover"></div>
      <div class="profile-info">
          <div class="profile-avatar-wrapper">
          ${user.avatar_url
            ? `<img src="${escapeHTML(user.avatar_url)}" alt="${escapeHTML(user.username)}" class="profile-avatar-img">`
            : `<div class="profile-avatar ${getAvatarColor(user.username)}">${getInitial(user.username)}</div>`
          }
        </div>

        <div class="profile-name-section">
          <h1 class="profile-username">${escapeHTML(user.username)}</h1>
          ${user.email ? `<p class="profile-handle">@${escapeHTML(user.username)}</p>` : ''}
          ${user.bio ? `<p class="profile-bio">${escapeHTML(user.bio)}</p>` : isOwnProfile ? `<p class="profile-bio" style="color:var(--text-tertiary);font-style:italic;">Add a bio to tell people about yourself</p>` : ''}
        </div>

        <div class="profile-stats">
          <div class="profile-stat">
            <span class="profile-stat-value" id="postsCountEl">${formatCount(postsCount)}</span>
            <span class="profile-stat-label">Posts</span>
          </div>
          <div class="profile-stat" onclick="showUserList('followers')" style="cursor:pointer;">
            <span class="profile-stat-value" id="followersCountEl">${formatCount(followersCount)}</span>
            <span class="profile-stat-label">Followers</span>
          </div>
          <div class="profile-stat" onclick="showUserList('following')" style="cursor:pointer;">
            <span class="profile-stat-value" id="followingCountEl">${formatCount(followingCount)}</span>
            <span class="profile-stat-label">Following</span>
          </div>
        </div>

        <div class="profile-actions">
          ${isOwnProfile ? `
            <button class="btn btn-secondary edit-profile-btn" onclick="openEditModal()">
              ${ICONS.edit}
              Edit Profile
            </button>
          ` : isLoggedIn() ? `
            <button class="btn ${isFollowing ? 'btn-secondary follow-btn following' : 'btn-primary follow-btn'}" id="followBtn" onclick="toggleFollow()">
              ${isFollowing ? 'Following' : 'Follow'}
            </button>
          ` : `
            <a href="/frontend/auth.html" class="btn btn-primary follow-btn">Log In to Follow</a>
          `}
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="profile-tabs">
      <button class="profile-tab active" onclick="switchProfileTab('posts', this)">Posts</button>
      <button class="profile-tab" onclick="switchProfileTab('followers', this)">Followers</button>
      <button class="profile-tab" onclick="switchProfileTab('following', this)">Following</button>
    </div>

    <!-- Tab Content -->
    <div class="profile-tab-content active" id="tab-posts">
      <div class="profile-posts" id="profilePostsList">
        <div class="loading-container">
          <div class="spinner"></div>
          <span>Loading posts…</span>
        </div>
      </div>
    </div>

    <div class="profile-tab-content" id="tab-followers">
      <div class="user-list" id="followersList">
        <div class="loading-container">
          <div class="spinner"></div>
        </div>
      </div>
    </div>

    <div class="profile-tab-content" id="tab-following">
      <div class="user-list" id="followingList">
        <div class="loading-container">
          <div class="spinner"></div>
        </div>
      </div>
    </div>
  `;
}

// ── Switch Profile Tab ──
function switchProfileTab(tab, btnEl) {
  activeTab = tab;

  // Update tab buttons
  document.querySelectorAll('.profile-tab').forEach(t => t.classList.remove('active'));
  btnEl.classList.add('active');

  // Update tab content
  document.querySelectorAll('.profile-tab-content').forEach(c => c.classList.remove('active'));
  const tabContent = document.getElementById(`tab-${tab}`);
  if (tabContent) {
    tabContent.classList.add('active');
    tabContent.style.animation = 'none';
    tabContent.offsetHeight; // trigger reflow
    tabContent.style.animation = 'fadeInUp 0.3s ease';
  }

  // Load data for tab
  if (tab === 'followers') loadFollowers();
  if (tab === 'following') loadFollowing();
}

// ── Load Profile Posts ──
async function loadProfilePosts() {
  const list = document.getElementById('profilePostsList');
  const userId = profileUser._id || profileUser.id;

  try {
    const data = await apiRequest(`/users/${userId}/posts`);
    const posts = data.posts || data || [];
    profilePosts = posts;

    // Update posts count
    const countEl = document.getElementById('postsCountEl');
    if (countEl) countEl.textContent = formatCount(posts.length);

    if (posts.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <h3 class="empty-state-title">No posts yet</h3>
          <p class="empty-state-text">${isOwnProfile ? 'Share your first post with the community!' : 'This user hasn\'t posted anything yet.'}</p>
          ${isOwnProfile ? `<a href="/frontend/index.html" class="btn btn-primary">Create a Post</a>` : ''}
        </div>
      `;
      return;
    }

    list.innerHTML = '';
    posts.forEach((post, index) => {
      const postEl = createProfilePostCard(post);
      postEl.style.animationDelay = `${index * 0.05}s`;
      list.appendChild(postEl);
    });
  } catch (error) {
    list.innerHTML = `<div class="empty-state"><p class="empty-state-text">Failed to load posts</p></div>`;
  }
}

// ── Create Post Card for Profile (reuses feed design) ──
function createProfilePostCard(post) {
  const div = document.createElement('div');
  div.className = 'post-card';
  div.dataset.postId = post._id || post.id;

  const author = post.author || post.user || profileUser;
  const authorName = author.username || profileUser.username || 'Unknown';
  const authorId = author._id || author.id || profileUser._id || profileUser.id;
  const content = post.content || '';
  const createdAt = post.createdAt || post.created_at || new Date().toISOString();
  const likeCount = post.likes?.length || post.likeCount || post.likesCount || 0;
  const commentCount = post.comments?.length || post.commentCount || post.commentsCount || 0;
  const isLiked = post.hasLiked || post.isLiked || post.liked || false;

  div.innerHTML = `
    <div class="post-header">
      <a href="/frontend/profile.html?id=${authorId}">
        ${createAvatar(authorName, 'avatar-md', post.avatar_url || profileUser?.avatar_url)}
      </a>
      <div class="post-author-info">
        <a href="/frontend/profile.html?id=${authorId}" class="post-author-name">${escapeHTML(authorName)}</a>
        <div class="post-timestamp">${timeAgo(createdAt)}</div>
      </div>
    </div>

    <div class="post-content">${renderPostContent(content)}</div>

    <div class="post-actions">
      <button class="post-action-btn like-btn ${isLiked ? 'liked' : ''}" onclick="togglePostLike(this, '${post._id || post.id}')">
        ${isLiked ? ICONS.heartFilled : ICONS.heart}
        <span class="action-count">${formatCount(likeCount)}</span>
      </button>

      <button class="post-action-btn comment-btn" onclick="togglePostComments(this, '${post._id || post.id}')">
        ${ICONS.comment}
        <span class="action-count comment-count-${post._id || post.id}">${formatCount(commentCount)}</span>
      </button>
    </div>

    <div class="post-comments-section" id="comments-${post._id || post.id}">
      <div class="post-comments-inner">
        ${isLoggedIn() ? `
          <div class="comment-input-wrapper">
            ${createAvatar(getUser()?.username, 'avatar-xs', getUser()?.avatar_url)}
            <input
              type="text"
              class="comment-input"
              placeholder="Write a comment…"
              maxlength="500"
              onkeydown="if(event.key==='Enter') submitProfileComment('${post._id || post.id}', this)"
            >
            <button class="comment-submit-btn" onclick="submitProfileComment('${post._id || post.id}', this.previousElementSibling)">Post</button>
          </div>
        ` : ''}
        <div class="comments-list" id="comments-list-${post._id || post.id}">
          <div class="comments-empty">No comments yet</div>
        </div>
      </div>
    </div>
  `;

  const cardId = post._id || post.id;
  div.addEventListener('click', (e) => {
    if (e.target.closest('.post-action-btn, .post-menu-btn, .post-menu-wrapper, a, .post-comments-section')) return;
    window.location.href = `/frontend/post.html?id=${cardId}`;
  });

  return div;
}

// ── Toggle Like (Profile page) ──
async function togglePostLike(btn, postId) {
  if (!isLoggedIn()) {
    showToast('Log in to like posts', 'info');
    return;
  }

  const isLiked = btn.classList.contains('liked');
  const countEl = btn.querySelector('.action-count');

  const parseFormatted = (s) => {
    if (!s) return 0;
    s = s.replace(/,/g, '');
    if (s.endsWith('K')) return parseFloat(s) * 1000;
    if (s.endsWith('M')) return parseFloat(s) * 1000000;
    return parseInt(s) || 0;
  };

  let count = btn.dataset.rawCount ? parseInt(btn.dataset.rawCount) : parseFormatted(countEl.textContent);

  btn.classList.toggle('liked');
  btn.classList.add('animate');
  setTimeout(() => btn.classList.remove('animate'), 600);

  if (isLiked) {
    count = Math.max(0, count - 1);
    btn.innerHTML = `${ICONS.heart}<span class="action-count">${formatCount(count)}</span>`;
    btn.classList.remove('liked');
  } else {
    count++;
    btn.innerHTML = `${ICONS.heartFilled}<span class="action-count">${formatCount(count)}</span>`;
    btn.classList.add('liked', 'animate');
    setTimeout(() => btn.classList.remove('animate'), 600);
  }
  btn.dataset.rawCount = count;

  try {
    await apiRequest(`/posts/${postId}/like`, { method: 'POST' });
  } catch (error) {
    btn.classList.toggle('liked');
    showToast(error.message, 'error');
  }
}

// ── Toggle Comments (Profile page) ──
function togglePostComments(btn, postId) {
  const section = document.getElementById(`comments-${postId}`);
  if (!section) return;

  if (section.classList.contains('expanded')) {
    section.classList.remove('expanded');
  } else {
    section.classList.add('expanded');
    const list = document.getElementById(`comments-list-${postId}`);
    if (list && !list.dataset.loaded) {
      loadPostComments(postId);
    }
  }
}

async function loadPostComments(postId) {
  const list = document.getElementById(`comments-list-${postId}`);
  if (!list) return;

  list.innerHTML = `<div class="loading-container" style="padding:12px 0;"><div class="spinner spinner-sm"></div></div>`;

  try {
    const data = await apiRequest(`/posts/${postId}/comments`);
    const comments = data.comments || data || [];
    list.dataset.loaded = 'true';
    renderPostComments(postId, comments);
  } catch {
    list.innerHTML = `<div class="comments-empty">Failed to load comments</div>`;
  }
}

function renderPostComments(postId, comments) {
  const list = document.getElementById(`comments-list-${postId}`);
  if (!list) return;

  if (!comments.length) {
    list.innerHTML = `<div class="comments-empty">No comments yet</div>`;
    return;
  }

  list.innerHTML = comments.map(c => {
    const a = c.author || c.user || {};
    const commentName = a.username || c.username || 'Unknown';
    const commentAuthorId = a._id || a.id || c.user_id || '';
    return `
      <div class="comment-item">
        <a href="/frontend/profile.html?id=${commentAuthorId}">${createAvatar(commentName, 'avatar-xs', c.avatar_url || a.avatar_url)}</a>
        <div class="comment-body">
          <a href="/frontend/profile.html?id=${commentAuthorId}" class="comment-author">${escapeHTML(commentName)}</a>
          <div class="comment-text">${escapeHTML(c.content || c.text || '')}</div>
          <div class="comment-time">${timeAgo(c.createdAt || c.created_at || new Date().toISOString())}</div>
        </div>
      </div>
    `;
  }).join('');
}

async function submitProfileComment(postId, inputEl) {
  if (!isLoggedIn()) {
    showToast('Log in to comment', 'info');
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
    showToast('Comment added!', 'success');

    const list = document.getElementById(`comments-list-${postId}`);
    const empty = list?.querySelector('.comments-empty');
    if (empty) empty.remove();

    const user = getUser();
    const comment = data.comment || data;
    const cAuthor = comment.author || comment.user || user;

    list?.insertAdjacentHTML('beforeend', `
      <div class="comment-item" style="animation:fadeInUp 0.3s ease;">
        <a href="/frontend/profile.html?id=${cAuthor._id || cAuthor.id || ''}">${createAvatar(cAuthor.username || user?.username, 'avatar-xs', cAuthor.avatar_url || user?.avatar_url)}</a>
        <div class="comment-body">
          <a href="/frontend/profile.html?id=${cAuthor._id || cAuthor.id || ''}" class="comment-author">${escapeHTML(cAuthor.username || user?.username || 'You')}</a>
          <div class="comment-text">${escapeHTML(content)}</div>
          <div class="comment-time">just now</div>
        </div>
      </div>
    `);

    const countEl = document.querySelector(`.comment-count-${postId}`);
    if (countEl) {
      let c = parseInt(countEl.textContent) || 0;
      countEl.textContent = formatCount(c + 1);
    }
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    inputEl.disabled = false;
    inputEl.focus();
  }
}

// ── Toggle Follow ──
async function toggleFollow() {
  if (!isLoggedIn()) {
    showToast('Log in to follow users', 'info');
    return;
  }

  const btn = document.getElementById('followBtn');
  const isFollowing = btn.classList.contains('following');
  const userId = profileUser._id || profileUser.id;

  // Optimistic update
  const followersEl = document.getElementById('followersCountEl');
  let followersCount = parseInt(followersEl?.textContent) || 0;

  if (isFollowing) {
    btn.classList.remove('following', 'btn-secondary');
    btn.classList.add('btn-primary');
    btn.textContent = 'Follow';
    if (followersEl) followersEl.textContent = formatCount(Math.max(0, followersCount - 1));
  } else {
    btn.classList.add('following', 'btn-secondary');
    btn.classList.remove('btn-primary');
    btn.textContent = 'Following';
    if (followersEl) followersEl.textContent = formatCount(followersCount + 1);
  }

  try {
    await apiRequest(`/users/${userId}/follow`, { method: 'POST' });
  } catch (error) {
    // Revert
    if (isFollowing) {
      btn.classList.add('following', 'btn-secondary');
      btn.classList.remove('btn-primary');
      btn.textContent = 'Following';
      if (followersEl) followersEl.textContent = formatCount(followersCount);
    } else {
      btn.classList.remove('following', 'btn-secondary');
      btn.classList.add('btn-primary');
      btn.textContent = 'Follow';
      if (followersEl) followersEl.textContent = formatCount(followersCount);
    }
    showToast(error.message, 'error');
  }
}

// ── Load Followers ──
async function loadFollowers() {
  const list = document.getElementById('followersList');
  if (!list || list.dataset.loaded) return;

  const userId = profileUser._id || profileUser.id;

  try {
    const data = await apiRequest(`/users/${userId}/followers`);
    const users = data.followers || data || [];
    list.dataset.loaded = 'true';
    renderUserList(list, users, 'followers');
  } catch {
    list.innerHTML = `<div class="empty-state"><p class="empty-state-text">Failed to load followers</p></div>`;
  }
}

// ── Load Following ──
async function loadFollowing() {
  const list = document.getElementById('followingList');
  if (!list || list.dataset.loaded) return;

  const userId = profileUser._id || profileUser.id;

  try {
    const data = await apiRequest(`/users/${userId}/following`);
    const users = data.following || data || [];
    list.dataset.loaded = 'true';
    renderUserList(list, users, 'following');
  } catch {
    list.innerHTML = `<div class="empty-state"><p class="empty-state-text">Failed to load following</p></div>`;
  }
}

// ── Render User List ──
function renderUserList(container, users, type) {
  if (!users || users.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        <h3 class="empty-state-title">No ${type} yet</h3>
        <p class="empty-state-text">${type === 'followers' ? 'No one is following this user yet.' : 'This user isn\'t following anyone yet.'}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = users.map((user, i) => {
    const u = typeof user === 'string' ? { _id: user, username: 'User' } : user;
    const uId = u._id || u.id;
    const uName = u.username || 'User';
    const uBio = u.bio || '';

    return `
      <div class="user-list-item" style="animation-delay:${i * 0.05}s;" onclick="window.location.href='/frontend/profile.html?id=${uId}'">
        ${createAvatar(uName, 'avatar-sm', u.avatar_url)}
        <div class="user-list-item-info">
          <div class="user-list-item-name">${escapeHTML(uName)}</div>
          ${uBio ? `<div class="user-list-item-bio">${escapeHTML(uBio)}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

// ── Show User List Modal ──
async function showUserList(type) {
  const modal = document.getElementById('userListModal');
  const title = document.getElementById('userListTitle');
  const content = document.getElementById('userListContent');
  const userId = profileUser._id || profileUser.id;

  title.textContent = type === 'followers' ? 'Followers' : 'Following';
  content.innerHTML = `<div class="loading-container"><div class="spinner"></div></div>`;

  modal.classList.add('active');

  try {
    const data = await apiRequest(`/users/${userId}/${type}`);
    const users = data[type] || data || [];

    if (users.length === 0) {
      content.innerHTML = `
        <div class="empty-state" style="padding: var(--space-lg) 0;">
          <p class="empty-state-text">No ${type} yet</p>
        </div>
      `;
      return;
    }

    content.innerHTML = `<div class="user-list"></div>`;
    renderUserList(content.querySelector('.user-list'), users, type);
  } catch {
    content.innerHTML = `<div class="empty-state"><p class="empty-state-text">Failed to load ${type}</p></div>`;
  }
}

function closeUserListModal() {
  document.getElementById('userListModal').classList.remove('active');
}

// ── Edit Profile Modal ──
function openEditModal() {
  const modal = document.getElementById('editProfileModal');
  const bioInput = document.getElementById('editBio');
  const avatarPreview = document.getElementById('editAvatarPreview');

  bioInput.value = profileUser.bio || '';
  if (avatarPreview) {
    if (profileUser.avatar_url) {
      avatarPreview.innerHTML = `<img src="${escapeHTML(profileUser.avatar_url)}" alt="${escapeHTML(profileUser.username)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
      avatarPreview.className = '';
      avatarPreview.style.cssText = 'width:80px;height:80px;margin-bottom:8px;';
    } else {
      avatarPreview.innerHTML = '';
      avatarPreview.className = `profile-avatar ${getAvatarColor(profileUser.username)}`;
      avatarPreview.style.cssText = 'width:80px;height:80px;font-size:28px;margin-bottom:8px;';
      avatarPreview.textContent = getInitial(profileUser.username);
    }
  }
  updateBioCount();
  modal.classList.add('active');

  setTimeout(() => bioInput.focus(), 300);
}

function closeEditModal() {
  document.getElementById('editProfileModal').classList.remove('active');
}

function updateBioCount() {
  const bio = document.getElementById('editBio');
  const counter = document.getElementById('bioCharCount');
  const len = bio.value.length;
  counter.textContent = `${len} / 200`;
  counter.className = 'bio-char-count' + (len > 180 ? ' warning' : '');
}

async function handleEditProfile(e) {
  e.preventDefault();

  const bio = document.getElementById('editBio').value.trim();
  const submitBtn = document.getElementById('editSubmitBtn');

  submitBtn.disabled = true;
  submitBtn.textContent = 'Saving…';

  try {
    const data = await apiRequest('/users/me', {
      method: 'PUT',
      body: JSON.stringify({ bio })
    });

    const updatedUser = data.user || data;
    profileUser.bio = updatedUser.bio || bio;

    // Update stored user too
    const currentUser = getUser();
    if (currentUser) {
      currentUser.bio = profileUser.bio;
      setUser(currentUser);
    }

    closeEditModal();
    renderProfile();
    loadProfilePosts();
    showToast('Profile updated! ✨', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save Changes';
  }
}

// ── Avatar Upload ──
async function handleAvatarUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
    showToast('Only JPEG, PNG, GIF, and WebP images are allowed.', 'error');
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    showToast('Image must be under 2MB.', 'error');
    return;
  }

  const formData = new FormData();
  formData.append('avatar', file);

  try {
    const data = await apiRequest('/upload/avatar', {
      method: 'POST',
      headers: {},
      body: formData
    });

    if (data.avatarUrl) {
      const currentUser = getUser();
      if (currentUser) {
        currentUser.avatar_url = data.avatarUrl;
        setUser(currentUser);
      }
      profileUser.avatar_url = data.avatarUrl;
      renderProfile();
      showToast('Avatar updated!', 'success');
    }
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ── Close Modals on Overlay Click ──
document.getElementById('editProfileModal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeEditModal();
});

document.getElementById('userListModal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeUserListModal();
});

// ── Close Modals on Escape ──
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeEditModal();
    closeUserListModal();
  }
});
