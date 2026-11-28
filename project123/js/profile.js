/**
 * COMMUNITY BULLETIN BOARD - USER PROFILE CONTROLLER (profile.js)
 * User profile display, metrics calculation, profile editing, and authored/saved post tabs
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Session Guard
  const currentUser = window.Auth.requireAuth();
  if (!currentUser) return;

  // 2. Setup Shared Layout
  window.Auth.setupHeaderAndSidebar();
  window.NotificationCenter.init();

  // 3. Render Profile Header & Metrics
  renderProfileInfo();

  // 4. Bind Tabs & Feeds
  initProfileTabs();

  // 5. Bind Edit Profile Modal
  initEditProfileModal();

  function renderProfileInfo() {
    const user = window.StorageManager.getUserById(currentUser.id) || currentUser;
    const posts = window.StorageManager.getPosts();
    const userPosts = posts.filter(p => p.userId === user.id);

    // Calculate total likes received across all user's posts
    const totalLikesReceived = userPosts.reduce((acc, p) => acc + (Array.isArray(p.likes) ? p.likes.length : 0), 0);
    const bookmarkedCount = posts.filter(p => Array.isArray(p.bookmarks) && p.bookmarks.includes(user.id)).length;

    // Header Elements
    const avatarEl = document.getElementById('profileAvatar');
    const nameEl = document.getElementById('profileName');
    const usernameEl = document.getElementById('profileUsername');
    const emailEl = document.getElementById('profileEmail');
    const bioEl = document.getElementById('profileBio');
    const joinDateEl = document.getElementById('profileJoinDate');
    const roleBadgeEl = document.getElementById('profileRoleBadge');

    if (avatarEl) avatarEl.src = user.profileImage;
    if (nameEl) nameEl.textContent = user.name;
    if (usernameEl) usernameEl.textContent = `@${user.username}`;
    if (emailEl) emailEl.textContent = user.email;
    if (bioEl) bioEl.textContent = user.bio || 'No bio written yet.';
    if (joinDateEl) {
      const d = new Date(user.joinDate);
      joinDateEl.textContent = d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    }
    if (roleBadgeEl) {
      roleBadgeEl.textContent = user.role === 'admin' ? 'Administrator' : 'Community Member';
      roleBadgeEl.className = `badge ${user.role === 'admin' ? 'badge-danger' : 'badge-primary'}`;
    }

    // Metric Badges
    const countPostsEl = document.getElementById('profileTotalPosts');
    const countLikesEl = document.getElementById('profileTotalLikes');
    const countSavedEl = document.getElementById('profileTotalSaved');

    if (countPostsEl) countPostsEl.textContent = userPosts.length;
    if (countLikesEl) countLikesEl.textContent = totalLikesReceived;
    if (countSavedEl) countSavedEl.textContent = bookmarkedCount;
  }

  function initProfileTabs() {
    const tabPosts = document.getElementById('tabBtnPosts');
    const tabSaved = document.getElementById('tabBtnSaved');
    const feedContainer = 'profilePostsFeed';

    if (tabPosts && tabSaved) {
      tabPosts.addEventListener('click', () => {
        tabPosts.classList.add('active');
        tabSaved.classList.remove('active');
        window.Posts.activeFilterType = 'mine';
        window.Posts.renderFeed(feedContainer);
      });

      tabSaved.addEventListener('click', () => {
        tabSaved.classList.add('active');
        tabPosts.classList.remove('active');
        window.Posts.activeFilterType = 'saved';
        window.Posts.renderFeed(feedContainer);
      });

      // Default: show user's own posts
      window.Posts.activeFilterType = 'mine';
      window.Posts.renderFeed(feedContainer);
    }
  }

  function initEditProfileModal() {
    const editBtn = document.getElementById('btnOpenEditProfile');
    const modal = document.getElementById('editProfileModal');
    if (!editBtn || !modal) return;

    const closeBtn = document.getElementById('closeEditProfileModal');
    const cancelBtn = document.getElementById('cancelEditProfileBtn');
    const saveBtn = document.getElementById('saveEditProfileBtn');

    const nameInput = document.getElementById('editFullName');
    const usernameInput = document.getElementById('editUsername');
    const bioInput = document.getElementById('editBio');
    const avatarPreview = document.getElementById('editAvatarPreview');
    const customAvatarInput = document.getElementById('editCustomAvatar');
    let currentAvatar = currentUser.profileImage;

    editBtn.addEventListener('click', () => {
      const user = window.StorageManager.getUserById(currentUser.id);
      nameInput.value = user.name;
      usernameInput.value = user.username;
      bioInput.value = user.bio || '';
      currentAvatar = user.profileImage;
      if (avatarPreview) avatarPreview.src = currentAvatar;

      modal.classList.add('active');
    });

    const closeModal = () => modal.classList.remove('active');

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    // Preset Avatars in edit modal
    modal.querySelectorAll('.avatar-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modal.querySelectorAll('.avatar-preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentAvatar = btn.getAttribute('data-url');
        if (avatarPreview) avatarPreview.src = currentAvatar;
      });
    });

    if (customAvatarInput) {
      customAvatarInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          if (file.size > 2 * 1024 * 1024) {
            window.showToast('Please select an image smaller than 2MB', 'warning');
            return;
          }
          const reader = new FileReader();
          reader.onload = (event) => {
            currentAvatar = event.target.result;
            if (avatarPreview) avatarPreview.src = currentAvatar;
          };
          reader.readAsDataURL(file);
        }
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const newName = nameInput.value.trim();
        const newUsername = usernameInput.value.trim().toLowerCase();
        const newBio = bioInput.value.trim();

        if (newName.length < 2) {
          window.showToast('Name must be at least 2 characters', 'warning');
          return;
        }

        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        if (!usernameRegex.test(newUsername)) {
          window.showToast('Username must be 3-20 alphanumeric characters or underscores', 'warning');
          return;
        }

        // Check if username taken by someone else
        const existing = window.StorageManager.getUserByUsername(newUsername);
        if (existing && existing.id !== currentUser.id) {
          window.showToast('This username is already taken by another user', 'danger');
          return;
        }

        const user = window.StorageManager.getUserById(currentUser.id);
        user.name = newName;
        user.username = newUsername;
        user.bio = newBio;
        user.profileImage = currentAvatar;

        window.StorageManager.updateUser(user);
        closeModal();
        window.showToast('Profile updated successfully!', 'success');

        // Re-render
        renderProfileInfo();
        window.Auth.setupHeaderAndSidebar();
      });
    }
  }
});
