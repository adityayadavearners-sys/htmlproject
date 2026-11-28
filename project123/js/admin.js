/**
 * COMMUNITY BULLETIN BOARD - ADMINISTRATOR DASHBOARD CONTROLLER (admin.js)
 * User management, post moderation, report review queues, category CRUD, and system analytics
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Role Guard - Strictly enforce Admin access
  const currentAdmin = window.Auth.requireAdmin();
  if (!currentAdmin) return;

  // 2. Setup Topbar & Sidebar
  window.Auth.setupHeaderAndSidebar();
  window.NotificationCenter.init();

  // 3. Render Top Metrics
  renderAdminOverviewMetrics();

  // 4. Tab Switching
  initAdminTabs();

  // 5. Initialize Subsections
  renderReportsTable();
  renderUsersTable();
  renderPostsTable();
  renderCategoriesManager();

  // Helper: Overview Metrics
  function renderAdminOverviewMetrics() {
    const users = window.StorageManager.getUsers();
    const posts = window.StorageManager.getPosts();
    const comments = window.StorageManager.getComments();
    const reports = window.StorageManager.getReports();
    const pendingReports = reports.filter(r => r.status === 'pending');

    const elUsers = document.getElementById('adminStatUsers');
    const elPosts = document.getElementById('adminStatPosts');
    const elComments = document.getElementById('adminStatComments');
    const elReports = document.getElementById('adminStatReports');

    if (elUsers) elUsers.textContent = users.length;
    if (elPosts) elPosts.textContent = posts.length;
    if (elComments) elComments.textContent = comments.length;
    if (elReports) {
      elReports.textContent = pendingReports.length;
      if (pendingReports.length > 0) {
        elReports.style.color = '#EF4444';
      }
    }
  }

  // Tab Manager
  function initAdminTabs() {
    const tabButtons = document.querySelectorAll('.admin-tab-btn');
    const tabPanels = document.querySelectorAll('.admin-tab-panel');

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        tabPanels.forEach(p => p.style.display = 'none');

        btn.classList.add('active');
        const targetTab = btn.getAttribute('data-tab');
        const panel = document.getElementById(`panel_${targetTab}`);
        if (panel) panel.style.display = 'block';
      });
    });
  }

  // -------------------------------------------------------------------------
  // 1. REPORT MANAGEMENT
  // -------------------------------------------------------------------------
  function renderReportsTable() {
    const tbody = document.getElementById('adminReportsTableBody');
    if (!tbody) return;

    const reports = window.StorageManager.getReports();

    if (reports.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 30px;">No moderation reports submitted yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = reports.map(r => {
      const post = window.StorageManager.getPostById(r.postId);
      const reporter = window.StorageManager.getUserById(r.reportedBy) || { name: 'Unknown User' };

      const statusBadgeClasses = {
        pending: 'badge-danger',
        reviewed: 'badge-warning',
        resolved: 'badge-success',
        rejected: 'badge-neutral'
      };

      const badgeClass = statusBadgeClasses[r.status] || 'badge-neutral';

      return `
        <tr>
          <td><span style="font-family: monospace; font-weight: 700;">#${escapeHTML(r.id)}</span></td>
          <td>
            <strong>${escapeHTML(r.reason)}</strong>
            <p class="muted" style="font-size: 0.8rem; margin: 2px 0 0;">${escapeHTML(r.description || 'No description provided')}</p>
          </td>
          <td>
            ${post ? `<a href="dashboard.html" style="font-weight: 600;">${escapeHTML(post.title)}</a>` : '<span class="muted">[Post Deleted]</span>'}
          </td>
          <td>${escapeHTML(reporter.name)}</td>
          <td><span class="badge ${badgeClass}">${escapeHTML(r.status)}</span></td>
          <td>
            <div style="display: flex; gap: 6px;">
              ${r.status === 'pending' ? `
                <button class="btn btn-sm btn-success btn-resolve-report" data-id="${r.id}" data-post-id="${r.postId}" title="Resolve report">
                  <i class="fas fa-check"></i> Resolve
                </button>
                <button class="btn btn-sm btn-outline btn-reject-report" data-id="${r.id}" title="Reject invalid report">
                  <i class="fas fa-times"></i> Reject
                </button>
              ` : `
                <span class="muted" style="font-size: 0.8rem;">Reviewed</span>
              `}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Attach actions
    tbody.querySelectorAll('.btn-resolve-report').forEach(btn => {
      btn.addEventListener('click', () => {
        const reportId = btn.getAttribute('data-id');
        const postId = btn.getAttribute('data-post-id');

        window.showConfirmModal({
          title: 'Resolve Report',
          message: 'Would you like to mark this report as Resolved and also delete the offending post?',
          confirmText: 'Resolve & Delete Post',
          cancelText: 'Resolve Only',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            window.StorageManager.updateReportStatus(reportId, 'resolved');
            if (postId) window.StorageManager.deletePost(postId);
            window.showToast('Report resolved and post removed', 'success');
            renderReportsTable();
            renderPostsTable();
            renderAdminOverviewMetrics();
          }
        });
      });
    });

    tbody.querySelectorAll('.btn-reject-report').forEach(btn => {
      btn.addEventListener('click', () => {
        const reportId = btn.getAttribute('data-id');
        window.StorageManager.updateReportStatus(reportId, 'rejected');
        window.showToast('Report marked as rejected / dismissed', 'info');
        renderReportsTable();
        renderAdminOverviewMetrics();
      });
    });
  }

  // -------------------------------------------------------------------------
  // 2. USER MANAGEMENT
  // -------------------------------------------------------------------------
  function renderUsersTable() {
    const tbody = document.getElementById('adminUsersTableBody');
    const searchInput = document.getElementById('searchUsersInput');
    if (!tbody) return;

    function render(filter = '') {
      let users = window.StorageManager.getUsers();
      if (filter) {
        const q = filter.toLowerCase();
        users = users.filter(u => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
      }

      tbody.innerHTML = users.map(u => {
        const isSelf = u.id === currentAdmin.id;
        const isSuspended = u.status === 'suspended';

        return `
          <tr>
            <td>
              <div class="table-user-cell">
                <img class="avatar avatar-sm" src="${u.profileImage}" alt="${escapeHTML(u.name)}">
                <div>
                  <div style="font-weight: 700;">${escapeHTML(u.name)}</div>
                  <div class="muted" style="font-size: 0.775rem;">@${escapeHTML(u.username)}</div>
                </div>
              </div>
            </td>
            <td>${escapeHTML(u.email)}</td>
            <td>
              <span class="badge ${u.role === 'admin' ? 'badge-danger' : 'badge-primary'}">
                ${escapeHTML(u.role)}
              </span>
            </td>
            <td>
              <span class="badge ${isSuspended ? 'badge-danger' : 'badge-success'}">
                ${isSuspended ? 'Suspended' : 'Active'}
              </span>
            </td>
            <td>${new Date(u.joinDate).toLocaleDateString()}</td>
            <td>
              ${isSelf ? `
                <span class="muted" style="font-size: 0.8rem;">(Your Account)</span>
              ` : `
                <button class="btn btn-sm ${isSuspended ? 'btn-success' : 'btn-danger-outline'} btn-toggle-suspend" data-user-id="${u.id}" data-suspended="${isSuspended}">
                  ${isSuspended ? '<i class="fas fa-user-check"></i> Reactivate' : '<i class="fas fa-ban"></i> Suspend'}
                </button>
              `}
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.btn-toggle-suspend').forEach(btn => {
        btn.addEventListener('click', () => {
          const userId = btn.getAttribute('data-user-id');
          const isSuspended = btn.getAttribute('data-suspended') === 'true';
          const user = window.StorageManager.getUserById(userId);

          const action = isSuspended ? 'reactivate' : 'suspend';
          window.showConfirmModal({
            title: `${action.toUpperCase()} User Account`,
            message: `Are you sure you want to ${action} the account for ${user.name}? ${!isSuspended ? 'They will be prevented from logging in and posting.' : ''}`,
            confirmText: isSuspended ? 'Reactivate' : 'Suspend Account',
            confirmClass: isSuspended ? 'btn-success' : 'btn-danger',
            onConfirm: () => {
              user.status = isSuspended ? 'active' : 'suspended';
              window.StorageManager.updateUser(user);
              window.showToast(`User account ${isSuspended ? 'reactivated' : 'suspended'}`, 'info');
              render(searchInput ? searchInput.value : '');
            }
          });
        });
      });
    }

    render();

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        render(e.target.value.trim());
      });
    }
  }

  // -------------------------------------------------------------------------
  // 3. POST MANAGEMENT
  // -------------------------------------------------------------------------
  function renderPostsTable() {
    const tbody = document.getElementById('adminPostsTableBody');
    const searchInput = document.getElementById('searchPostsInput');
    if (!tbody) return;

    function render(filter = '') {
      let posts = window.StorageManager.getPosts();
      if (filter) {
        const q = filter.toLowerCase();
        posts = posts.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
      }

      if (posts.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 30px;">No posts found.</td></tr>`;
        return;
      }

      tbody.innerHTML = posts.map(p => {
        const author = window.StorageManager.getUserById(p.userId) || { name: 'Unknown User' };
        const comments = window.StorageManager.getCommentsByPost(p.id);
        const likesCount = Array.isArray(p.likes) ? p.likes.length : 0;

        return `
          <tr>
            <td>
              <strong style="font-size: 0.9rem;">${escapeHTML(p.title)}</strong>
              <div class="muted" style="font-size: 0.775rem;">${p.location ? '📍 ' + escapeHTML(p.location) : ''}</div>
            </td>
            <td>${escapeHTML(author.name)}</td>
            <td><span class="badge badge-primary">${escapeHTML(p.category)}</span></td>
            <td><i class="fas fa-heart" style="color: #EF4444;"></i> ${likesCount} &nbsp; <i class="fas fa-comment" style="color: var(--primary);"></i> ${comments.length}</td>
            <td>${new Date(p.createdAt).toLocaleDateString()}</td>
            <td>
              <button class="btn btn-sm btn-danger-outline btn-admin-delete-post" data-post-id="${p.id}">
                <i class="fas fa-trash"></i> Delete
              </button>
            </td>
          </tr>
        `;
      }).join('');

      tbody.querySelectorAll('.btn-admin-delete-post').forEach(btn => {
        btn.addEventListener('click', () => {
          const postId = btn.getAttribute('data-post-id');
          window.showConfirmModal({
            title: 'Delete Community Post',
            message: 'Are you sure you want to delete this post? This will remove all associated comments as well.',
            confirmText: 'Delete Post',
            confirmClass: 'btn-danger',
            onConfirm: () => {
              window.StorageManager.deletePost(postId);
              window.showToast('Post removed by administrator', 'info');
              render(searchInput ? searchInput.value : '');
              renderAdminOverviewMetrics();
            }
          });
        });
      });
    }

    render();

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        render(e.target.value.trim());
      });
    }
  }

  // -------------------------------------------------------------------------
  // 4. CATEGORY MANAGEMENT
  // -------------------------------------------------------------------------
  function renderCategoriesManager() {
    const listContainer = document.getElementById('adminCategoriesContainer');
    const addBtn = document.getElementById('btnAddCategory');
    if (!listContainer) return;

    function render() {
      const categories = window.StorageManager.getCategories();
      const posts = window.StorageManager.getPosts();

      listContainer.innerHTML = categories.map(cat => {
        const postCount = posts.filter(p => p.category.toLowerCase() === cat.name.toLowerCase()).length;
        return `
          <div class="card" style="padding: 18px; display: flex; align-items: center; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 14px;">
              <div style="width: 44px; height: 44px; border-radius: 10px; background-color: ${cat.color}15; color: ${cat.color}; display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">
                <i class="fas ${cat.icon || 'fa-tag'}"></i>
              </div>
              <div>
                <h4 style="font-size: 1rem; margin-bottom: 2px;">${escapeHTML(cat.name)}</h4>
                <span class="muted" style="font-size: 0.8rem;">${postCount} active post${postCount === 1 ? '' : 's'}</span>
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="btn btn-sm btn-outline btn-edit-category" data-cat-id="${cat.id}">Edit</button>
              <button class="btn btn-sm btn-danger-outline btn-delete-category" data-cat-id="${cat.id}">Delete</button>
            </div>
          </div>
        `;
      }).join('');

      // Edit Category
      listContainer.querySelectorAll('.btn-edit-category').forEach(btn => {
        btn.addEventListener('click', () => {
          const catId = btn.getAttribute('data-cat-id');
          openCategoryModal(catId);
        });
      });

      // Delete Category
      listContainer.querySelectorAll('.btn-delete-category').forEach(btn => {
        btn.addEventListener('click', () => {
          const catId = btn.getAttribute('data-cat-id');
          window.showConfirmModal({
            title: 'Delete Category',
            message: 'Are you sure you want to delete this category?',
            confirmText: 'Delete Category',
            confirmClass: 'btn-danger',
            onConfirm: () => {
              window.StorageManager.deleteCategory(catId);
              window.showToast('Category deleted', 'info');
              render();
              renderAdminOverviewMetrics();
            }
          });
        });
      });
    }

    render();

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        openCategoryModal(null);
      });
    }

    function openCategoryModal(catId = null) {
      const categories = window.StorageManager.getCategories();
      const existing = catId ? categories.find(c => c.id === catId) : null;

      let modal = document.getElementById('categoryModal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'categoryModal';
        modal.className = 'modal-backdrop';
        document.body.appendChild(modal);
      }

      modal.innerHTML = `
        <div class="modal">
          <div class="modal-header">
            <h3 class="modal-title">${existing ? 'Edit Category' : 'Add New Category'}</h3>
            <button class="modal-close" id="closeCatModal">&times;</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Category Name <span class="required">*</span></label>
              <input type="text" class="form-control" id="catNameInput" value="${existing ? escapeHTML(existing.name) : ''}" required>
            </div>
            <div class="form-group">
              <label class="form-label">FontAwesome Icon Class (e.g., fa-bullhorn, fa-calendar-alt)</label>
              <input type="text" class="form-control" id="catIconInput" value="${existing ? escapeHTML(existing.icon) : 'fa-tag'}">
            </div>
            <div class="form-group">
              <label class="form-label">Theme Color</label>
              <input type="color" class="form-control" id="catColorInput" value="${existing ? existing.color : '#6C63FF'}" style="height: 44px; padding: 4px;">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" id="cancelCatModal">Cancel</button>
            <button class="btn btn-primary" id="saveCatModal">Save Category</button>
          </div>
        </div>
      `;

      requestAnimationFrame(() => modal.classList.add('active'));

      const closeModal = () => {
        modal.classList.remove('active');
        setTimeout(() => { modal.innerHTML = ''; }, 250);
      };

      document.getElementById('closeCatModal').addEventListener('click', closeModal);
      document.getElementById('cancelCatModal').addEventListener('click', closeModal);

      document.getElementById('saveCatModal').addEventListener('click', () => {
        const name = document.getElementById('catNameInput').value.trim();
        const icon = document.getElementById('catIconInput').value.trim() || 'fa-tag';
        const color = document.getElementById('catColorInput').value;

        if (!name) {
          window.showToast('Category name is required', 'warning');
          return;
        }

        if (existing) {
          existing.name = name;
          existing.icon = icon;
          existing.color = color;
          window.StorageManager.updateCategory(existing);
          window.showToast('Category updated successfully!', 'success');
        } else {
          const newCat = {
            id: 'cat_' + Date.now(),
            name: name,
            icon: icon,
            color: color,
            description: 'Custom community category'
          };
          window.StorageManager.saveCategory(newCat);
          window.showToast('New category added!', 'success');
        }

        closeModal();
        render();
        renderAdminOverviewMetrics();
      });
    }
  }
});
