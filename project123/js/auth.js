/**
 * COMMUNITY BULLETIN BOARD - AUTHENTICATION MODULE (auth.js)
 * Registration, login, validation, role checks, session guards, and demo switcher
 */

const Auth = {
  // Session Guards
  requireAuth() {
    const user = window.StorageManager.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    // Check if account was suspended
    if (user.status === 'suspended') {
      window.StorageManager.logout();
      alert('Your account has been suspended by a community administrator.');
      window.location.href = 'login.html';
      return null;
    }
    return user;
  },

  requireAdmin() {
    const user = this.requireAuth();
    if (!user) return null;
    if (user.role !== 'admin') {
      window.showToast('Access restricted: Administrator permissions required.', 'danger');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1200);
      return null;
    }
    return user;
  },

  // Setup Common Authenticated Layout Elements
  setupHeaderAndSidebar() {
    const user = window.StorageManager.getCurrentUser();
    if (!user) return;

    // Topbar Profile
    const topbarAvatar = document.getElementById('topbarUserAvatar');
    const topbarName = document.getElementById('topbarUserName');
    const userDropdown = document.getElementById('userDropdown');
    const userMenuBtn = document.getElementById('userMenuBtn');

    if (topbarAvatar) {
      topbarAvatar.src = user.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80';
    }
    if (topbarName) {
      topbarName.textContent = user.name;
    }

    if (userMenuBtn && userDropdown) {
      userMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('active');
      });

      document.addEventListener('click', (e) => {
        if (!userDropdown.contains(e.target) && e.target !== userMenuBtn) {
          userDropdown.classList.remove('active');
        }
      });
    }

    // Sidebar User Info
    const sidebarAvatar = document.getElementById('sidebarUserAvatar');
    const sidebarName = document.getElementById('sidebarUserName');
    const sidebarRole = document.getElementById('sidebarUserRole');
    const adminSidebarLink = document.getElementById('adminSidebarLink');

    if (sidebarAvatar) sidebarAvatar.src = user.profileImage || '';
    if (sidebarName) sidebarName.textContent = user.name;
    if (sidebarRole) sidebarRole.textContent = user.role === 'admin' ? 'Administrator' : 'Community Member';

    // Show or hide admin link based on role
    if (adminSidebarLink) {
      if (user.role === 'admin') {
        adminSidebarLink.style.display = 'flex';
      } else {
        adminSidebarLink.style.display = 'none';
      }
    }

    // Bind Logout Buttons
    document.querySelectorAll('.logout-trigger').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.showConfirmModal({
          title: 'Sign Out',
          message: 'Are you sure you want to end your session?',
          confirmText: 'Sign Out',
          confirmClass: 'btn-danger',
          onConfirm: () => {
            window.StorageManager.logout();
            window.location.href = 'login.html';
          }
        });
      });
    });

    // Mobile Sidebar Drawer Toggle
    const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
    const sidebar = document.querySelector('.app-sidebar');
    const backdrop = document.querySelector('.sidebar-backdrop');

    if (sidebarToggleBtn && sidebar) {
      sidebarToggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('sidebar-open');
        if (backdrop) backdrop.classList.toggle('active');
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', () => {
        sidebar.classList.remove('sidebar-open');
        backdrop.classList.remove('active');
      });
    }
  },

  // Password Visibility Toggle Utility
  bindPasswordToggles() {
    document.querySelectorAll('.toggle-password-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const input = document.getElementById(targetId);
        const icon = btn.querySelector('i');
        if (input) {
          if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
          } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
          }
        }
      });
    });
  },

  // Registration Handler
  initRegistration() {
    const form = document.getElementById('registerForm');
    if (!form) return;

    this.bindPasswordToggles();

    // Preset avatar selector
    let selectedAvatar = DEFAULT_AVATARS.preset1 || DEFAULT_AVATARS.admin;
    const previewEl = document.getElementById('avatarPreview');
    const presetButtons = document.querySelectorAll('.avatar-preset-btn');
    const customImageInput = document.getElementById('customAvatarInput');

    presetButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        presetButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedAvatar = btn.getAttribute('data-url');
        if (previewEl) previewEl.src = selectedAvatar;
      });
    });

    // Custom image upload preview
    if (customImageInput) {
      customImageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          if (file.size > 2 * 1024 * 1024) {
            window.showToast('Please select an image smaller than 2MB', 'warning');
            return;
          }
          const reader = new FileReader();
          reader.onload = (event) => {
            selectedAvatar = event.target.result;
            if (previewEl) previewEl.src = selectedAvatar;
            presetButtons.forEach(b => b.classList.remove('active'));
          };
          reader.readAsDataURL(file);
        }
      });
    }

    // Form Submission
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Reset errors
      document.querySelectorAll('.form-error').forEach(el => el.classList.remove('visible'));
      document.querySelectorAll('.form-control').forEach(el => el.classList.remove('is-invalid'));

      const fullName = document.getElementById('fullName').value.trim();
      const username = document.getElementById('username').value.trim().toLowerCase();
      const email = document.getElementById('email').value.trim().toLowerCase();
      const password = document.getElementById('password').value;
      const confirmPassword = document.getElementById('confirmPassword').value;

      let hasError = false;

      // Validate Full Name
      if (fullName.length < 2) {
        showFieldError('fullNameError', 'fullName', 'Please enter your full name (at least 2 characters)');
        hasError = true;
      }

      // Validate Username
      const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
      if (!usernameRegex.test(username)) {
        showFieldError('usernameError', 'username', 'Username must be 3-20 alphanumeric characters or underscores');
        hasError = true;
      } else if (window.StorageManager.getUserByUsername(username)) {
        showFieldError('usernameError', 'username', 'This username is already taken. Please pick another.');
        hasError = true;
      }

      // Validate Email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showFieldError('emailError', 'email', 'Please enter a valid email address');
        hasError = true;
      } else if (window.StorageManager.getUserByEmail(email)) {
        showFieldError('emailError', 'email', 'An account with this email already exists.');
        hasError = true;
      }

      // Validate Password
      if (password.length < 6) {
        showFieldError('passwordError', 'password', 'Password must be at least 6 characters');
        hasError = true;
      }

      // Confirm Password
      if (password !== confirmPassword) {
        showFieldError('confirmPasswordError', 'confirmPassword', 'Passwords do not match');
        hasError = true;
      }

      if (hasError) return;

      // Create new user object (Role strictly defaults to 'user' - no privilege elevation allowed)
      const newUser = {
        id: 'usr_' + Date.now(),
        name: fullName,
        username: username,
        email: email,
        password: password, // Prototype note: plaintext for demo; server hash in prod
        role: 'user',
        bio: 'New community member! Excited to connect and participate in local activities.',
        profileImage: selectedAvatar,
        joinDate: new Date().toISOString(),
        status: 'active'
      };

      window.StorageManager.saveUser(newUser);
      window.StorageManager.setCurrentUser(newUser);

      window.showToast('Account created successfully! Welcome to the community.', 'success', 'Welcome');
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1000);
    });

    function showFieldError(errorElId, inputId, message) {
      const errorEl = document.getElementById(errorElId);
      const input = document.getElementById(inputId);
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('visible');
      }
      if (input) {
        input.classList.add('is-invalid');
      }
    }
  },

  // Login Handler
  initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    this.bindPasswordToggles();

    // Quick Demo Login Buttons
    const demoUserBtn = document.getElementById('demoUserLoginBtn');
    const demoAdminBtn = document.getElementById('demoAdminLoginBtn');

    if (demoUserBtn) {
      demoUserBtn.addEventListener('click', () => {
        const user = window.StorageManager.getUserByUsername('priya_p');
        if (user) {
          window.StorageManager.setCurrentUser(user);
          window.showToast('Logged in as Demo User: Priya Patel', 'success');
          setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
        }
      });
    }

    if (demoAdminBtn) {
      demoAdminBtn.addEventListener('click', () => {
        const admin = window.StorageManager.getUserByUsername('admin');
        if (admin) {
          window.StorageManager.setCurrentUser(admin);
          window.showToast('Logged in as Demo Administrator: Raj Kommineni', 'success');
          setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
        }
      });
    }

    // Forgot Password Mock
    const forgotBtn = document.getElementById('forgotPasswordBtn');
    if (forgotBtn) {
      forgotBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.showConfirmModal({
          title: 'Reset Password (Prototype Demo)',
          message: 'In a production application with a backend, a secure password reset link would be emailed to you. For this demo prototype, you can log in using password "password123" for any seeded account, or register a new one!',
          confirmText: 'Got It',
          cancelText: 'Close',
          confirmClass: 'btn-primary'
        });
      });
    }

    // Login Form Submit
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const identifier = document.getElementById('identifier').value.trim();
      const password = document.getElementById('password').value;
      const errorBox = document.getElementById('loginGeneralError');

      if (errorBox) errorBox.classList.remove('visible');

      if (!identifier || !password) {
        if (errorBox) {
          errorBox.textContent = 'Please enter your username/email and password.';
          errorBox.classList.add('visible');
        }
        return;
      }

      // Find user by username or email
      let user = window.StorageManager.getUserByUsername(identifier);
      if (!user) {
        user = window.StorageManager.getUserByEmail(identifier);
      }

      if (!user || user.password !== password) {
        if (errorBox) {
          errorBox.textContent = 'Invalid credentials. Please verify your login details or use a Quick Demo button.';
          errorBox.classList.add('visible');
        }
        return;
      }

      // Check account suspension
      if (user.status === 'suspended') {
        if (errorBox) {
          errorBox.textContent = 'This account has been suspended by an administrator. Please contact support.';
          errorBox.classList.add('visible');
        }
        return;
      }

      // Success
      window.StorageManager.setCurrentUser(user);
      window.showToast(`Welcome back, ${user.name}!`, 'success');
      setTimeout(() => {
        window.location.href = user.role === 'admin' ? 'dashboard.html' : 'dashboard.html';
      }, 700);
    });
  }
};

window.Auth = Auth;
