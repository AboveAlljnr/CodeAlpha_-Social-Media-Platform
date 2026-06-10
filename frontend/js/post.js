const ICONS = {
  heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  comment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
};

document.addEventListener('DOMContentLoaded', () => {
  renderSidebar();
  renderRightSidebar();
  loadPost();
});

function getPostId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

async function loadPost() {
  const postId = getPostId();
  const loading = document.getElementById('postLoading');
  const content = document.getElementById('postContent');
  const error = document.getElementById('postError');

  if (!postId) {
    loading.style.display = 'none';
    error.style.display = '';
    return;
  }

  try {
    const data = await apiRequest(`/posts/${postId}`);
    const post = data.post || data;
    loading.style.display = 'none';
    content.style.display = '';
    document.title = `Vibe — Post by ${post.username || 'Unknown'}`;
    renderPost(post);
  } catch (err) {
    loading.style.display = 'none';
    error.style.display = '';
  }
}

function renderPost(post) {
  const container = document.getElementById('postContent');
  const postId = post._id || post.id;
  const authorName = post.username || 'Unknown';
  const authorId = post.user_id || '';
  const content = post.content || '';
  const createdAt = post.createdAt || post.created_at || new Date().toISOString();
  const likeCount = post.likes?.length || post.likeCount || 0;
  const commentCount = post.comments?.length || post.commentCount || 0;
  const isLiked = post.hasLiked || post.isLiked || false;

  container.innerHTML = `
    <div class="post-card" data-post-id="${postId}">
      <div class="post-left">
        <a href="/frontend/profile.html?id=${authorId}" style="text-decoration:none;">
          ${createAvatar(authorName, 'avatar-md', post.avatar_url)}
        </a>
      </div>

      <div class="post-right">
        <div class="post-header">
          <div class="post-author-row">
            <a href="/frontend/profile.html?id=${authorId}" class="post-author-name">${escapeHTML(authorName)}</a>
            <span class="post-author-handle">@${escapeHTML(authorName.toLowerCase())}</span>
            <span class="post-dot">·</span>
            <span class="post-timestamp">${timeAgo(createdAt)}</span>
          </div>
        </div>

        <div class="post-content">${renderPostContent(content)}</div>

        <div class="post-timestamp" style="padding: 12px 0; border-bottom: 1px solid var(--border-color); font-size: var(--font-xs);">
          ${new Date(createdAt).toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} · ${new Date(createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>

        <div class="post-actions" style="padding: 4px 0; border-bottom: 1px solid var(--border-color);">
          <button class="post-action-btn comment-btn" onclick="toggleComments(this, '${postId}')">
            ${ICONS.comment}
            <span class="action-count comment-count-${postId}">${formatCount(commentCount)}</span>
          </button>

          <button class="post-action-btn like-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike(this, '${postId}')">
            ${isLiked ? ICONS.heartFilled : ICONS.heart}
            <span class="action-count">${formatCount(likeCount)}</span>
          </button>
        </div>

        <div class="post-comments-section expanded" id="comments-${postId}">
          <div class="post-comments-inner">
            ${isLoggedIn() ? `
              <div class="comment-input-wrapper">
                ${createAvatar(getUser()?.username, 'avatar-xs', getUser()?.avatar_url)}
                <input type="text" class="comment-input" placeholder="Post your reply" maxlength="500" onkeydown="if(event.key==='Enter') submitComment('${postId}', this)">
                <button class="comment-submit-btn" onclick="submitComment('${postId}', this.previousElementSibling)">Reply</button>
              </div>
            ` : ''}
            <div class="comments-list" id="comments-list-${postId}">
              <div class="loading-container" style="padding: 16px 0;"><div class="spinner spinner-sm"></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  loadComments(postId);
}

async function loadComments(postId) {
  const list = document.getElementById(`comments-list-${postId}`);
  if (!list) return;

  try {
    const data = await apiRequest(`/posts/${postId}/comments`);
    const comments = data.comments || data || [];
    renderComments(postId, comments);
  } catch (error) {
    list.innerHTML = '<div class="comments-empty">Failed to load replies</div>';
  }
}

function renderComments(postId, comments) {
  const list = document.getElementById(`comments-list-${postId}`);
  if (!list) return;

  if (!comments || comments.length === 0) {
    list.innerHTML = '<div class="comments-empty">No replies yet.</div>';
    return;
  }

  list.innerHTML = comments.map(comment => {
    const cAuthor = comment.author || comment.user || {};
    const cName = cAuthor.username || comment.username || 'Unknown';
    const cAuthorId = cAuthor._id || cAuthor.id || comment.user_id || '';
    const cText = comment.content || comment.text || '';
    const cTime = comment.createdAt || comment.created_at || new Date().toISOString();

    return `
      <div class="comment-item">
        <a href="/frontend/profile.html?id=${cAuthorId}">
          ${createAvatar(cName, 'avatar-xs', comment.avatar_url || cAuthor.avatar_url)}
        </a>
        <div class="comment-body">
          <a href="/frontend/profile.html?id=${cAuthorId}" class="comment-author">${escapeHTML(cName)}</a>
          <span class="post-dot" style="margin: 0 4px; color: var(--text-secondary);">·</span>
          <span class="comment-time" style="display:inline;">${timeAgo(cTime)}</span>
          <div class="comment-text">${escapeHTML(cText)}</div>
        </div>
      </div>
    `;
  }).join('');
}

async function toggleLike(btn, postId) {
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

  let rawCount = btn.dataset.rawCount ? parseInt(btn.dataset.rawCount) : parseFormatted(countEl.textContent);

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

function toggleComments(btn, postId) {
  const section = document.getElementById(`comments-${postId}`);
  if (!section) return;
  section.classList.toggle('expanded');
}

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
    const cAuthor = comment.author || comment.user || user;
    const cName = cAuthor.username || user?.username || 'Unknown';
    const cAuthorId = cAuthor._id || cAuthor.id || user?._id || user?.id || '';

    list?.insertAdjacentHTML('beforeend', `
      <div class="comment-item" style="animation: fadeInUp 0.3s ease;">
        <a href="/frontend/profile.html?id=${cAuthorId}">
          ${createAvatar(cName, 'avatar-xs', user?.avatar_url || cAuthor.avatar_url)}
        </a>
        <div class="comment-body">
          <a href="/frontend/profile.html?id=${cAuthorId}" class="comment-author">${escapeHTML(cName)}</a>
          <span class="post-dot" style="margin: 0 4px; color: var(--text-secondary);">·</span>
          <span class="comment-time" style="display:inline;">just now</span>
          <div class="comment-text">${escapeHTML(content)}</div>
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
