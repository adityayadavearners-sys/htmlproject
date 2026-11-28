/**
 * COMMUNITY BULLETIN BOARD - NOTIFICATIONS & UI FEEDBACK (notifications.js)
 * Interactive toasts, modal dialogs, and real-time notification center dropdown
 */

// Toast System
function showToast(message, type = 'info', title = null, duration = 4000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  const normalizedType = type === 'error' ? 'danger' : type;
  toast.className = `toast toast-${normalizedType}`;

  const iconMap = {
    success: 'fa-check-circle',
    danger: 'fa-exclamation-circle',
    warning: 'fa-exclamation-triangle',
    info: 'fa-info-circle'
  };

  const defaultTitles = {
    success: 'Success',
    danger: 'Notice',
    warning: 'Attention',
    info: 'Information'
  };

  const iconClass = iconMap[normalizedType] || 'fa-bell';
  const displayTitle = title || defaultTitles[normalizedType] || 'Notification';

  toast.innerHTML = `
    <i class="fas ${iconClass} toast-icon"></i>
    <div class="toast-content">
      <div class="toast-title">${escapeHTML(displayTitle)}</div>
      <div class="toast-message">${escapeHTML(message)}</div>
    </div>
    <button class="toast-close" title="Dismiss">&times;</button>
  `;

  const closeBtn = toast.querySelector('.toast-close');
  const dismiss = () => {
    toast.classList.add('toast-closing');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 250);
  };

  closeBtn.addEventListener('click', dismiss);
  setTimeout(dismiss, duration);

  container.appendChild(toast);
}

// Custom Modal Confirmation Dialog
function showConfirmModal({ title = 'Confirm Action', message, confirmText = 'Confirm', cancelText = 'Cancel', confirmClass = 'btn-primary', onConfirm }) {
  let backdrop = document.getElementById('globalConfirmModal');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'globalConfirmModal';
    backdrop.className = 'modal-backdrop';
    document.body.appendChild(backdrop);
  }

  backdrop.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">${escapeHTML(title)}</h3>
        <button class="modal-close" id="confirmModalClose">&times;</button>
      </div>
      <div class="modal-body">
        <p style="font-size: 0.95rem; color: #4B5563; line-height: 1.5;">${escapeHTML(message)}</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" id="confirmModalCancel">${escapeHTML(cancelText)}</button>
        <button class="btn ${confirmClass}" id="confirmModalConfirm">${escapeHTML(confirmText)}</button>
      </div>
    </div>
  `;

  // Trigger display
  requestAnimationFrame(() => {
    backdrop.classList.add('active');
  });

  const closeModal = () => {
    backdrop.classList.remove('active');
    setTimeout(() => {
      backdrop.innerHTML = '';
    }, 250);
  };

  document.getElementById('confirmModalClose').addEventListener('click', closeModal);
  document.getElementById('confirmModalCancel').addEventListener('click', closeModal);

  document.getElementById('confirmModalConfirm').addEventListener('click', () => {
    closeModal();
    if (typeof onConfirm === 'function') {
      onConfirm();
    }
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
}

// Notification Center Dropdown Manager
const NotificationCenter = {
  init() {
    this.badgeEl = document.getElementById('notificationBadge');
    this.dropdownEl = document.getElementById('notificationDropdown');
    this.btnEl = document.getElementById('notificationBtn');
    this.listEl = document.getElementById('notificationList');
    this.markAllBtn = document.getElementById('markAllNotificationsBtn');

    if (!this.btnEl) return;

    this.btnEl.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleDropdown();
    });

    if (this.markAllBtn) {
      this.markAllBtn.addEventListener('click', () => {
        const user = window.StorageManager.getCurrentUser();
        if (user) {
          window.StorageManager.markAllNotificationsRead(user.id);
          this.render();
          showToast('All notifications marked as read', 'info');
        }
      });
    }

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (this.dropdownEl && !this.dropdownEl.contains(e.target) && e.target !== this.btnEl) {
        this.dropdownEl.classList.remove('active');
      }
    });

    this.render();
  },

  toggleDropdown() {
    if (!this.dropdownEl) return;
    this.dropdownEl.classList.toggle('active');
    if (this.dropdownEl.classList.contains('active')) {
      this.render();
    }
  },

  render() {
    const user = window.StorageManager.getCurrentUser();
    if (!user || !this.listEl) return;

    const notifications = window.StorageManager.getNotifications(user.id);
    const unreadCount = notifications.filter(n => !n.isRead).length;

    // Update Badge Counter
    if (this.badgeEl) {
      if (unreadCount > 0) {
        this.badgeEl.textContent = unreadCount > 9 ? '9+' : unreadCount;
        this.badgeEl.style.display = 'block';
      } else {
        this.badgeEl.style.display = 'none';
      }
    }

    // Render List Items
    if (notifications.length === 0) {
      this.listEl.innerHTML = `
        <li class="notification-empty">
          <i class="far fa-bell-slash" style="font-size: 1.8rem; margin-bottom: 8px; opacity: 0.5;"></i>
          <p>No notifications yet</p>
        </li>
      `;
      return;
    }

    this.listEl.innerHTML = notifications.map(notif => {
      let icon = 'fa-bell';
      let iconBg = '#EFF6FF';
      let iconColor = '#3B82F6';

      if (notif.type === 'like') {
        icon = 'fa-heart';
        iconBg = '#FFE4E6';
        iconColor = '#E11D48';
      } else if (notif.type === 'comment' || notif.type === 'reply') {
        icon = 'fa-comment-dots';
        iconBg = '#F0EEFF';
        iconColor = '#6C63FF';
      } else if (notif.type === 'moderation') {
        icon = 'fa-shield-alt';
        iconBg = '#FEF2F2';
        iconColor = '#EF4444';
      }

      return `
        <li class="notification-item ${notif.isRead ? '' : 'unread'}" data-id="${notif.id}">
          <div class="notification-icon-badge" style="background-color: ${iconBg}; color: ${iconColor};">
            <i class="fas ${icon}"></i>
          </div>
          <div class="notification-body">
            <p class="notification-text">${escapeHTML(notif.message)}</p>
            <span class="notification-time">${formatRelativeTime(notif.createdAt)}</span>
          </div>
        </li>
      `;
    }).join('');

    // Attach click events
    this.listEl.querySelectorAll('.notification-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.getAttribute('data-id');
        window.StorageManager.markNotificationRead(id);
        this.render();
      });
    });
  }
};

// Utilities for Safe Text & Time Formatting
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays}d ago`;
  
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

// Export Globals
window.showToast = showToast;
window.showConfirmModal = showConfirmModal;
window.NotificationCenter = NotificationCenter;
window.escapeHTML = escapeHTML;
window.formatRelativeTime = formatRelativeTime;
