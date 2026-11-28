/**
 * COMMUNITY BULLETIN BOARD - COMMENTS & NESTED REPLIES (comments.js)
 * Interactive discussion threads with nested replies, live updates, edit, and delete
 */

const Comments = {
  // Render comments for a specific post container
  renderPostComments(postId, containerEl) {
    if (!containerEl) return;

    const currentUser = window.StorageManager.getCurrentUser();
    const allComments = window.StorageManager.getCommentsByPost(postId);

    // Separate top-level comments and replies
    const topLevelComments = allComments.filter(c => !c.parentCommentId);
    const repliesMap = {};

    allComments.forEach(c => {
      if (c.parentCommentId) {
        if (!repliesMap[c.parentCommentId]) {
          repliesMap[c.parentCommentId] = [];
        }
        repliesMap[c.parentCommentId].push(c);
      }
    });

    // Render form for adding new top-level comment
    const userAvatar = currentUser ? currentUser.profileImage : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80';

    let html = `
      <div class="add-comment-box">
        <img class="avatar avatar-sm" src="${userAvatar}" alt="You">
        <div class="comment-input-wrapper">
          <input type="text" class="comment-input" id="newCommentInput_${postId}" placeholder="Write a constructive comment..." autocomplete="off">
          <button class="btn btn-primary btn-sm btn-submit-comment" data-post-id="${postId}">
            <i class="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
      <div class="comments-thread-list" id="threadList_${postId}">
    `;

    if (topLevelComments.length === 0) {
      html += `<p class="muted" style="font-size: 0.85rem; text-align: center; padding: 12px 0;">No comments yet. Be the first to share your thoughts!</p>`;
    } else {
      topLevelComments.forEach(comment => {
        html += this.buildCommentHTML(comment, currentUser, repliesMap[comment.id] || [], postId);
      });
    }

    html += `</div>`;
    containerEl.innerHTML = html;

    // Attach listeners
    this.bindCommentEvents(postId, containerEl);
  },

  buildCommentHTML(comment, currentUser, replies, postId) {
    const author = window.StorageManager.getUserById(comment.userId) || {
      name: 'Community Member',
      username: 'member',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
    };

    const isAuthor = currentUser && currentUser.id === comment.userId;
    const isAdmin = currentUser && currentUser.role === 'admin';
    const canModify = isAuthor || isAdmin;

    let repliesHtml = '';
    if (replies.length > 0) {
      repliesHtml = `
        <div class="comment-replies-container">
          ${replies.map(reply => this.buildReplyHTML(reply, currentUser, postId)).join('')}
        </div>
      `;
    }

    return `
      <div class="comment-item" id="comment_${comment.id}">
        <img class="avatar avatar-sm" src="${author.profileImage}" alt="${escapeHTML(author.name)}">
        <div class="comment-bubble">
          <div class="comment-header-row">
            <div>
              <span class="comment-author-name">${escapeHTML(author.name)}</span>
              <span class="muted" style="font-size: 0.75rem; margin-left: 4px;">@${escapeHTML(author.username)}</span>
            </div>
            <span class="comment-time">${formatRelativeTime(comment.createdAt)}</span>
          </div>
          <div class="comment-body-text" id="commentText_${comment.id}">${escapeHTML(comment.content)}</div>
          
          <div class="comment-footer-actions">
            <button class="btn-comment-action btn-reply-toggle" data-comment-id="${comment.id}" data-author="${escapeHTML(author.username)}">
              <i class="fas fa-reply"></i> Reply
            </button>
            ${canModify ? `
              <button class="btn-comment-action btn-edit-comment" data-comment-id="${comment.id}">Edit</button>
              <button class="btn-comment-action danger btn-delete-comment" data-comment-id="${comment.id}" data-post-id="${postId}">Delete</button>
            ` : ''}
          </div>

          <!-- Inline Reply Box -->
          <div class="reply-input-box" id="replyBox_${comment.id}">
            <input type="text" class="comment-input" id="replyInput_${comment.id}" placeholder="Reply to @${escapeHTML(author.username)}...">
            <button class="btn btn-primary btn-sm btn-submit-reply" data-parent-id="${comment.id}" data-post-id="${postId}">Reply</button>
            <button class="btn btn-outline btn-sm btn-cancel-reply" data-comment-id="${comment.id}">Cancel</button>
          </div>

          ${repliesHtml}
        </div>
      </div>
    `;
  },

  buildReplyHTML(reply, currentUser, postId) {
    const author = window.StorageManager.getUserById(reply.userId) || {
      name: 'Community Member',
      username: 'member',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
    };

    const isAuthor = currentUser && currentUser.id === reply.userId;
    const isAdmin = currentUser && currentUser.role === 'admin';
    const canModify = isAuthor || isAdmin;

    return `
      <div class="comment-item reply-item" id="comment_${reply.id}">
        <img class="avatar avatar-xs" src="${author.profileImage}" alt="${escapeHTML(author.name)}">
        <div class="comment-bubble" style="background: #FAFAFC;">
          <div class="comment-header-row">
            <div>
              <span class="comment-author-name">${escapeHTML(author.name)}</span>
              <span class="muted" style="font-size: 0.75rem; margin-left: 4px;">@${escapeHTML(author.username)}</span>
            </div>
            <span class="comment-time">${formatRelativeTime(reply.createdAt)}</span>
          </div>
          <div class="comment-body-text" id="commentText_${reply.id}">${escapeHTML(reply.content)}</div>
          
          <div class="comment-footer-actions">
            ${canModify ? `
              <button class="btn-comment-action btn-edit-comment" data-comment-id="${reply.id}">Edit</button>
              <button class="btn-comment-action danger btn-delete-comment" data-comment-id="${reply.id}" data-post-id="${postId}">Delete</button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  },

  bindCommentEvents(postId, containerEl) {
    const currentUser = window.StorageManager.getCurrentUser();

    // Submit new top-level comment
    const submitBtn = containerEl.querySelector(`.btn-submit-comment[data-post-id="${postId}"]`);
    const input = containerEl.querySelector(`#newCommentInput_${postId}`);

    const handleNewComment = () => {
      if (!currentUser) {
        window.showToast('Please sign in to join the conversation', 'warning');
        return;
      }
      const content = input.value.trim();
      if (!content) {
        window.showToast('Comment cannot be empty', 'warning');
        return;
      }

      const newComment = {
        id: 'comm_' + Date.now(),
        postId: postId,
        userId: currentUser.id,
        content: content,
        parentCommentId: null,
        createdAt: new Date().toISOString()
      };

      window.StorageManager.saveComment(newComment);
      input.value = '';
      this.renderPostComments(postId, containerEl);
      this.updatePostCardCommentCount(postId);
      window.showToast('Comment added!', 'success');
    };

    if (submitBtn) submitBtn.addEventListener('click', handleNewComment);
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleNewComment();
      });
    }

    // Toggle Reply Box
    containerEl.querySelectorAll('.btn-reply-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const commentId = btn.getAttribute('data-comment-id');
        const box = containerEl.querySelector(`#replyBox_${commentId}`);
        if (box) {
          box.classList.toggle('active');
          if (box.classList.contains('active')) {
            const replyInput = box.querySelector('input');
            if (replyInput) replyInput.focus();
          }
        }
      });
    });

    containerEl.querySelectorAll('.btn-cancel-reply').forEach(btn => {
      btn.addEventListener('click', () => {
        const commentId = btn.getAttribute('data-comment-id');
        const box = containerEl.querySelector(`#replyBox_${commentId}`);
        if (box) box.classList.remove('active');
      });
    });

    // Submit Reply
    containerEl.querySelectorAll('.btn-submit-reply').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!currentUser) {
          window.showToast('Please sign in to reply', 'warning');
          return;
        }
        const parentId = btn.getAttribute('data-parent-id');
        const replyInput = containerEl.querySelector(`#replyInput_${parentId}`);
        const content = replyInput ? replyInput.value.trim() : '';

        if (!content) {
          window.showToast('Reply cannot be empty', 'warning');
          return;
        }

        const newReply = {
          id: 'comm_' + Date.now(),
          postId: postId,
          userId: currentUser.id,
          content: content,
          parentCommentId: parentId,
          createdAt: new Date().toISOString()
        };

        window.StorageManager.saveComment(newReply);
        this.renderPostComments(postId, containerEl);
        this.updatePostCardCommentCount(postId);
        window.showToast('Reply posted!', 'success');
      });
    });

    // Edit Comment
    containerEl.querySelectorAll('.btn-edit-comment').forEach(btn => {
      btn.addEventListener('click', () => {
        const commentId = btn.getAttribute('data-comment-id');
        const textEl = containerEl.querySelector(`#commentText_${commentId}`);
        if (!textEl) return;

        const currentText = textEl.textContent.trim();
        const editBox = document.createElement('div');
        editBox.style.marginTop = '8px';
        editBox.innerHTML = `
          <input type="text" class="comment-input" value="${escapeHTML(currentText)}" style="margin-bottom: 6px;">
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-primary btn-sm btn-save-edit">Save</button>
            <button class="btn btn-outline btn-sm btn-cancel-edit">Cancel</button>
          </div>
        `;

        textEl.style.display = 'none';
        textEl.parentNode.insertBefore(editBox, textEl.nextSibling);

        const editInput = editBox.querySelector('input');
        editInput.focus();

        editBox.querySelector('.btn-cancel-edit').addEventListener('click', () => {
          editBox.remove();
          textEl.style.display = 'block';
        });

        editBox.querySelector('.btn-save-edit').addEventListener('click', () => {
          const updatedContent = editInput.value.trim();
          if (!updatedContent) {
            window.showToast('Comment cannot be empty', 'warning');
            return;
          }
          window.StorageManager.updateComment(commentId, updatedContent);
          textEl.textContent = updatedContent;
          editBox.remove();
          textEl.style.display = 'block';
          window.showToast('Comment updated', 'info');
        });
      });
    });

    // Delete Comment
    containerEl.querySelectorAll('.btn-delete-comment').forEach(btn => {
      btn.addEventListener('click', () => {
        const commentId = btn.getAttribute('data-comment-id');
        window.showConfirmModal({
          title: 'Delete Comment',
          message: 'Are you sure you want to remove this comment and its replies?',
          confirmText: 'Delete',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            window.StorageManager.deleteComment(commentId);
            this.renderPostComments(postId, containerEl);
            this.updatePostCardCommentCount(postId);
            window.showToast('Comment deleted', 'info');
          }
        });
      });
    });
  },

  updatePostCardCommentCount(postId) {
    const comments = window.StorageManager.getCommentsByPost(postId);
    const countBadge = document.querySelector(`.post-comment-count[data-post-id="${postId}"]`);
    if (countBadge) {
      countBadge.textContent = comments.length;
    }
  }
};

window.Comments = Comments;
