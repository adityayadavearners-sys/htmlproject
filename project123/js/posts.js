/**
 * COMMUNITY BULLETIN BOARD - POSTS MODULE (posts.js)
 * Post rendering, search, filtering, sorting, likes, bookmarks, reporting, and edit/delete
 */

const Posts = {
  activeCategory: 'all',
  activeSearchQuery: '',
  activeSort: 'latest',
  activeFilterType: 'all', // 'all', 'saved', 'mine'

  // Render a feed of posts into a target container element
  renderFeed(containerId = 'postFeedContainer') {
    const container = document.getElementById(containerId);
    if (!container) return;

    const currentUser = window.StorageManager.getCurrentUser();
    let posts = window.StorageManager.getPosts();

    // 1. Filter by Post Category
    if (this.activeCategory !== 'all') {
      posts = posts.filter(p => p.category.toLowerCase() === this.activeCategory.toLowerCase());
    }

    // 2. Filter by Special Type ('saved', 'mine')
    if (this.activeFilterType === 'saved' && currentUser) {
      posts = posts.filter(p => Array.isArray(p.bookmarks) && p.bookmarks.includes(currentUser.id));
    } else if (this.activeFilterType === 'mine' && currentUser) {
      posts = posts.filter(p => p.userId === currentUser.id);
    }

    // 3. Search Query (Matches Title, Description, Author Name, and Tags)
    if (this.activeSearchQuery.trim()) {
      const q = this.activeSearchQuery.toLowerCase().trim();
      posts = posts.filter(p => {
        const titleMatch = (p.title || '').toLowerCase().includes(q);
        const descMatch = (p.description || '').toLowerCase().includes(q);
        const locMatch = (p.location || '').toLowerCase().includes(q);
        const tagMatch = Array.isArray(p.tags) && p.tags.some(t => t.toLowerCase().includes(q));
        
        const author = window.StorageManager.getUserById(p.userId);
        const authorMatch = author && (author.name.toLowerCase().includes(q) || author.username.toLowerCase().includes(q));

        return titleMatch || descMatch || tagMatch || authorMatch || locMatch;
      });
    }

    // 4. Sorting
    posts.sort((a, b) => {
      if (this.activeSort === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      } else if (this.activeSort === 'popular') {
        const likesA = Array.isArray(a.likes) ? a.likes.length : 0;
        const likesB = Array.isArray(b.likes) ? b.likes.length : 0;
        return likesB - likesA;
      } else if (this.activeSort === 'commented') {
        const commentsA = window.StorageManager.getCommentsByPost(a.id).length;
        const commentsB = window.StorageManager.getCommentsByPost(b.id).length;
        return commentsB - commentsA;
      } else {
        // Default: 'latest' (newest first)
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    // Update Post Count Feedback if present
    const feedCountEl = document.getElementById('feedResultsCount');
    if (feedCountEl) {
      feedCountEl.textContent = `Showing ${posts.length} post${posts.length === 1 ? '' : 's'}`;
    }

    // Handle Empty State
    if (posts.length === 0) {
      let emptyMsg = "There are no posts here yet. Start the conversation by publishing a new post!";
      if (this.activeFilterType === 'saved') {
        emptyMsg = "You haven't bookmarked any posts yet. Click the bookmark icon on any post to save it for later!";
      } else if (this.activeFilterType === 'mine') {
        emptyMsg = "You haven't created any posts yet. Click 'Create New Post' to share an update with your neighborhood!";
      } else if (this.activeSearchQuery) {
        emptyMsg = `No posts found matching "${escapeHTML(this.activeSearchQuery)}". Try another search keyword or clear filters.`;
      }

      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">
            <i class="fas fa-newspaper"></i>
          </div>
          <h3 class="empty-state-title">No Posts Found</h3>
          <p class="empty-state-description">${emptyMsg}</p>
          <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
            ${(this.activeSearchQuery || this.activeCategory !== 'all') ? `
              <button class="btn btn-outline" id="btnResetFilters">
                <i class="fas fa-redo"></i> Reset Filters
              </button>
            ` : ''}
            <a href="create-post.html" class="btn btn-primary">
              <i class="fas fa-plus"></i> Create New Post
            </a>
          </div>
        </div>
      `;

      const resetBtn = document.getElementById('btnResetFilters');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          this.activeSearchQuery = '';
          this.activeCategory = 'all';
          const searchInput = document.querySelector('.topbar-search-input');
          if (searchInput) searchInput.value = '';
          document.querySelectorAll('.category-pill').forEach(p => {
            p.classList.toggle('active', p.getAttribute('data-category') === 'all');
          });
          this.renderFeed(containerId);
        });
      }
      return;
    }

    // Render Posts
    container.innerHTML = posts.map(post => this.buildPostCardHTML(post, currentUser)).join('');

    // Attach card event listeners
    this.bindCardEvents(container, containerId);
  },

  buildPostCardHTML(post, currentUser) {
    const author = window.StorageManager.getUserById(post.userId) || {
      name: 'Community Member',
      username: 'member',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
    };

    const isAuthor = currentUser && currentUser.id === post.userId;
    const isAdmin = currentUser && currentUser.role === 'admin';
    const canModify = isAuthor || isAdmin;

    const likes = Array.isArray(post.likes) ? post.likes : [];
    const bookmarks = Array.isArray(post.bookmarks) ? post.bookmarks : [];
    const isLiked = currentUser && likes.includes(currentUser.id);
    const isSaved = currentUser && bookmarks.includes(currentUser.id);

    const comments = window.StorageManager.getCommentsByPost(post.id);

    // Tags HTML
    let tagsHtml = '';
    if (Array.isArray(post.tags) && post.tags.length > 0) {
      tagsHtml = `
        <div class="post-tags-list">
          ${post.tags.map(t => `<span class="post-tag">#${escapeHTML(t)}</span>`).join('')}
        </div>
      `;
    }

    // Image HTML
    let imageHtml = '';
    if (post.image) {
      imageHtml = `
        <div class="post-media-container">
          <img src="${escapeHTML(post.image)}" alt="${escapeHTML(post.title)}" class="post-media-img" loading="lazy">
        </div>
      `;
    }

    // Location HTML
    let locationHtml = '';
    if (post.location) {
      locationHtml = `
        <div class="post-location-tag">
          <i class="fas fa-map-marker-alt" style="color: var(--primary);"></i>
          <span>${escapeHTML(post.location)}</span>
        </div>
      `;
    }

    return `
      <article class="post-card" id="postCard_${post.id}">
        <!-- Post Header -->
        <header class="post-header">
          <div class="post-author-box">
            <img class="avatar avatar-md" src="${author.profileImage}" alt="${escapeHTML(author.name)}">
            <div class="author-meta">
              <div class="author-name-row">
                <span class="author-name">${escapeHTML(author.name)}</span>
                <span class="author-username">@${escapeHTML(author.username)}</span>
              </div>
              <span class="post-time">${formatRelativeTime(post.createdAt)}</span>
            </div>
          </div>

          <!-- More Options Menu -->
          <div class="post-menu-wrapper">
            <button class="post-menu-btn" data-post-id="${post.id}" title="More options">
              <i class="fas fa-ellipsis-h"></i>
            </button>
            <div class="post-menu-dropdown" id="postMenu_${post.id}">
              ${canModify ? `
                <button class="post-menu-item btn-edit-post" data-post-id="${post.id}">
                  <i class="fas fa-edit"></i> Edit Post
                </button>
                <button class="post-menu-item danger btn-delete-post" data-post-id="${post.id}">
                  <i class="fas fa-trash-alt"></i> Delete Post
                </button>
              ` : ''}
              <button class="post-menu-item btn-report-post" data-post-id="${post.id}">
                <i class="fas fa-flag"></i> Report Post
              </button>
            </div>
          </div>
        </header>

        <!-- Post Content -->
        <div class="post-content">
          <div class="post-category-tag">
            <span class="badge badge-primary">
              <i class="fas fa-folder-open"></i> ${escapeHTML(post.category)}
            </span>
          </div>
          
          <h2 class="post-title">${escapeHTML(post.title)}</h2>
          <div class="post-description">${escapeHTML(post.description)}</div>

          ${locationHtml}
          ${imageHtml}
          ${tagsHtml}
        </div>

        <!-- Post Actions -->
        <footer class="post-actions-bar">
          <div class="post-action-group">
            <button class="btn-post-action ${isLiked ? 'liked' : ''} btn-like" data-post-id="${post.id}">
              <i class="${isLiked ? 'fas' : 'far'} fa-heart"></i>
              <span class="action-text">Like</span>
              <span class="post-like-count">${likes.length}</span>
            </button>
            
            <button class="btn-post-action btn-comment-toggle" data-post-id="${post.id}">
              <i class="far fa-comment-dots"></i>
              <span class="action-text">Comment</span>
              <span class="post-comment-count" data-post-id="${post.id}">${comments.length}</span>
            </button>
          </div>

          <div class="post-action-group">
            <button class="btn-post-action ${isSaved ? 'saved' : ''} btn-bookmark" data-post-id="${post.id}" title="Save / Bookmark">
              <i class="${isSaved ? 'fas' : 'far'} fa-bookmark"></i>
              <span class="action-text">${isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </footer>

        <!-- Comments Container (Collapsible) -->
        <div class="comments-section" id="commentsSection_${post.id}">
          <!-- Comments will load dynamically upon expansion -->
        </div>
      </article>
    `;
  },

  bindCardEvents(container, containerId) {
    const currentUser = window.StorageManager.getCurrentUser();

    // 1. Menu Dropdown Toggles
    container.querySelectorAll('.post-menu-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const postId = btn.getAttribute('data-post-id');
        const dropdown = container.querySelector(`#postMenu_${postId}`);
        // Close other dropdowns
        container.querySelectorAll('.post-menu-dropdown').forEach(d => {
          if (d !== dropdown) d.classList.remove('active');
        });
        if (dropdown) dropdown.classList.toggle('active');
      });
    });

    document.addEventListener('click', () => {
      container.querySelectorAll('.post-menu-dropdown').forEach(d => d.classList.remove('active'));
    });

    // 2. Like Button
    container.querySelectorAll('.btn-like').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!currentUser) {
          window.showToast('Please sign in to like community posts', 'warning');
          return;
        }
        const postId = btn.getAttribute('data-post-id');
        const updatedPost = window.StorageManager.toggleLikePost(postId, currentUser.id);
        if (updatedPost) {
          const isLiked = updatedPost.likes.includes(currentUser.id);
          btn.classList.toggle('liked', isLiked);
          const icon = btn.querySelector('i');
          icon.className = isLiked ? 'fas fa-heart' : 'far fa-heart';
          btn.querySelector('.post-like-count').textContent = updatedPost.likes.length;
        }
      });
    });

    // 3. Bookmark Button
    container.querySelectorAll('.btn-bookmark').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!currentUser) {
          window.showToast('Please sign in to save posts', 'warning');
          return;
        }
        const postId = btn.getAttribute('data-post-id');
        const updatedPost = window.StorageManager.toggleBookmarkPost(postId, currentUser.id);
        if (updatedPost) {
          const isSaved = updatedPost.bookmarks.includes(currentUser.id);
          btn.classList.toggle('saved', isSaved);
          const icon = btn.querySelector('i');
          icon.className = isSaved ? 'fas fa-bookmark' : 'far fa-bookmark';
          const textSpan = btn.querySelector('.action-text');
          if (textSpan) textSpan.textContent = isSaved ? 'Saved' : 'Save';
          window.showToast(isSaved ? 'Post saved to your bookmarks!' : 'Post removed from bookmarks', 'info');

          // If currently in 'saved' filter view, refresh feed
          if (this.activeFilterType === 'saved') {
            this.renderFeed(containerId);
          }
        }
      });
    });

    // 4. Comment Toggle Button
    container.querySelectorAll('.btn-comment-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const postId = btn.getAttribute('data-post-id');
        const section = container.querySelector(`#commentsSection_${postId}`);
        if (section) {
          section.classList.toggle('open');
          if (section.classList.contains('open')) {
            window.Comments.renderPostComments(postId, section);
          }
        }
      });
    });

    // 5. Delete Post Action
    container.querySelectorAll('.btn-delete-post').forEach(btn => {
      btn.addEventListener('click', () => {
        const postId = btn.getAttribute('data-post-id');
        window.showConfirmModal({
          title: 'Delete Post',
          message: 'Are you sure you want to delete this post? This action will permanently remove the post and all its discussions.',
          confirmText: 'Delete Post',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            window.StorageManager.deletePost(postId);
            window.showToast('Post deleted successfully', 'info');
            this.renderFeed(containerId);
          }
        });
      });
    });

    // 6. Edit Post Action
    container.querySelectorAll('.btn-edit-post').forEach(btn => {
      btn.addEventListener('click', () => {
        const postId = btn.getAttribute('data-post-id');
        this.openEditPostModal(postId, containerId);
      });
    });

    // 7. Report Post Action
    container.querySelectorAll('.btn-report-post').forEach(btn => {
      btn.addEventListener('click', () => {
        const postId = btn.getAttribute('data-post-id');
        this.openReportModal(postId);
      });
    });
  },

  // Edit Post Modal
  openEditPostModal(postId, containerId) {
    const post = window.StorageManager.getPostById(postId);
    if (!post) return;

    const categories = window.StorageManager.getCategories();

    let modal = document.getElementById('editPostModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'editPostModal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    const categoriesOptions = categories.map(c => `
      <option value="${escapeHTML(c.name)}" ${post.category === c.name ? 'selected' : ''}>${escapeHTML(c.name)}</option>
    `).join('');

    const tagsStr = Array.isArray(post.tags) ? post.tags.join(', ') : '';

    modal.innerHTML = `
      <div class="modal" style="max-width: 600px;">
        <div class="modal-header">
          <h3 class="modal-title">Edit Community Post</h3>
          <button class="modal-close" id="closeEditPostModal">&times;</button>
        </div>
        <div class="modal-body">
          <form id="editPostForm">
            <div class="form-group">
              <label class="form-label">Post Title <span class="required">*</span></label>
              <input type="text" class="form-control" id="editPostTitle" value="${escapeHTML(post.title)}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Category <span class="required">*</span></label>
              <select class="form-select" id="editPostCategory" required>
                ${categoriesOptions}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Location (Optional)</label>
              <input type="text" class="form-control" id="editPostLocation" value="${escapeHTML(post.location || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Description <span class="required">*</span></label>
              <textarea class="form-control" id="editPostDescription" rows="5" required>${escapeHTML(post.description)}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Tags (separated by comma)</label>
              <input type="text" class="form-control" id="editPostTags" value="${escapeHTML(tagsStr)}">
            </div>
            <div class="form-group">
              <label class="form-label">Image URL (Optional)</label>
              <input type="url" class="form-control" id="editPostImage" value="${escapeHTML(post.image || '')}">
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="cancelEditPostBtn">Cancel</button>
          <button class="btn btn-primary" id="saveEditPostBtn">Save Changes</button>
        </div>
      </div>
    `;

    requestAnimationFrame(() => modal.classList.add('active'));

    const closeModal = () => {
      modal.classList.remove('active');
      setTimeout(() => { modal.innerHTML = ''; }, 250);
    };

    document.getElementById('closeEditPostModal').addEventListener('click', closeModal);
    document.getElementById('cancelEditPostBtn').addEventListener('click', closeModal);

    document.getElementById('saveEditPostBtn').addEventListener('click', () => {
      const title = document.getElementById('editPostTitle').value.trim();
      const category = document.getElementById('editPostCategory').value;
      const location = document.getElementById('editPostLocation').value.trim();
      const description = document.getElementById('editPostDescription').value.trim();
      const tagsInput = document.getElementById('editPostTags').value.trim();
      const image = document.getElementById('editPostImage').value.trim();

      if (!title || !description) {
        window.showToast('Please fill out all required fields', 'warning');
        return;
      }

      const tags = tagsInput
        ? tagsInput.split(',').map(t => t.trim().replace(/^#/, '')).filter(t => t.length > 0)
        : [];

      post.title = title;
      post.category = category;
      post.location = location || null;
      post.description = description;
      post.tags = tags;
      post.image = image || null;
      post.updatedAt = new Date().toISOString();

      window.StorageManager.updatePost(post);
      closeModal();
      window.showToast('Post updated successfully!', 'success');
      this.renderFeed(containerId);
    });
  },

  // Report Modal
  openReportModal(postId) {
    const currentUser = window.StorageManager.getCurrentUser();
    if (!currentUser) {
      window.showToast('Please sign in to report content', 'warning');
      return;
    }

    // Check if current user already reported this post
    const existingReports = window.StorageManager.getReports();
    const alreadyReported = existingReports.some(r => r.postId === postId && r.reportedBy === currentUser.id && r.status === 'pending');

    if (alreadyReported) {
      window.showToast('You have already submitted a pending report for this post. Our moderators are reviewing it.', 'info');
      return;
    }

    let modal = document.getElementById('reportPostModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'reportPostModal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title"><i class="fas fa-flag" style="color: var(--danger); margin-right: 6px;"></i> Report Community Content</h3>
          <button class="modal-close" id="closeReportModal">&times;</button>
        </div>
        <div class="modal-body">
          <p class="muted" style="font-size: 0.85rem; margin-bottom: 16px;">
            Help us maintain a safe, welcoming neighborhood environment. Please select the primary reason for reporting this post:
          </p>

          <form id="reportForm">
            <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 18px;">
              <label class="form-check">
                <input type="radio" name="reportReason" value="Spam" checked>
                <span>Spam or misleading advertising</span>
              </label>
              <label class="form-check">
                <input type="radio" name="reportReason" value="Inappropriate content">
                <span>Inappropriate or offensive content</span>
              </label>
              <label class="form-check">
                <input type="radio" name="reportReason" value="Harassment">
                <span>Harassment or hostile behavior</span>
              </label>
              <label class="form-check">
                <input type="radio" name="reportReason" value="False information">
                <span>False or dangerous neighborhood rumors</span>
              </label>
              <label class="form-check">
                <input type="radio" name="reportReason" value="Other">
                <span>Other policy violation</span>
              </label>
            </div>

            <div class="form-group">
              <label class="form-label">Additional Details (Optional)</label>
              <textarea class="form-control" id="reportDescription" rows="3" placeholder="Provide extra context to assist moderators..."></textarea>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="cancelReportBtn">Cancel</button>
          <button class="btn btn-danger" id="submitReportBtn">Submit Report</button>
        </div>
      </div>
    `;

    requestAnimationFrame(() => modal.classList.add('active'));

    const closeModal = () => {
      modal.classList.remove('active');
      setTimeout(() => { modal.innerHTML = ''; }, 250);
    };

    document.getElementById('closeReportModal').addEventListener('click', closeModal);
    document.getElementById('cancelReportBtn').addEventListener('click', closeModal);

    document.getElementById('submitReportBtn').addEventListener('click', () => {
      const selectedReason = modal.querySelector('input[name="reportReason"]:checked').value;
      const desc = document.getElementById('reportDescription').value.trim();

      const newReport = {
        id: 'rep_' + Date.now(),
        postId: postId,
        reportedBy: currentUser.id,
        reason: selectedReason,
        description: desc,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      window.StorageManager.saveReport(newReport);
      closeModal();
      window.showToast('Thank you! Your report has been submitted to community administrators for review.', 'success');
    });
  }
};

window.Posts = Posts;
