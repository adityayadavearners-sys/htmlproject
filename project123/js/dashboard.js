/**
 * COMMUNITY BULLETIN BOARD - DASHBOARD CONTROLLER (dashboard.js)
 * Statistics calculation, category pills binding, live search, and feed coordination
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Guard authenticated session
  const currentUser = window.Auth.requireAuth();
  if (!currentUser) return;

  // 2. Initialize Header, Sidebar, and Notifications
  window.Auth.setupHeaderAndSidebar();
  window.NotificationCenter.init();

  // 3. Update Welcome Message
  const welcomeName = document.getElementById('welcomeUserName');
  if (welcomeName) {
    welcomeName.textContent = currentUser.name.split(' ')[0];
  }

  // 4. Calculate and Display Community Stats
  updateCommunityStats();

  // 5. Initialize Category Pills & Sidebar Categories Widget
  initCategories();

  // 6. Bind Search and Sort Controls
  initSearchAndSort();

  // 7. Initial Feed Render
  window.Posts.renderFeed('postFeedContainer');

  // Helper Functions
  function updateCommunityStats() {
    const posts = window.StorageManager.getPosts();
    const users = window.StorageManager.getUsers();
    const comments = window.StorageManager.getComments();
    const categories = window.StorageManager.getCategories();

    const statPosts = document.getElementById('statTotalPosts');
    const statMembers = document.getElementById('statTotalMembers');
    const statComments = document.getElementById('statTotalComments');
    const statCategories = document.getElementById('statTotalCategories');

    if (statPosts) statPosts.textContent = posts.length;
    if (statMembers) statMembers.textContent = users.length;
    if (statComments) statComments.textContent = comments.length;
    if (statCategories) statCategories.textContent = categories.length;
  }

  function initCategories() {
    const categories = window.StorageManager.getCategories();
    const posts = window.StorageManager.getPosts();

    // Render Pills
    const pillsContainer = document.getElementById('categoryPillsContainer');
    if (pillsContainer) {
      let pillsHtml = `
        <button class="category-pill active" data-category="all">
          <i class="fas fa-layer-group"></i> All Posts
        </button>
      `;

      categories.forEach(cat => {
        pillsHtml += `
          <button class="category-pill" data-category="${escapeHTML(cat.name)}">
            <i class="fas ${cat.icon || 'fa-tag'}"></i> ${escapeHTML(cat.name)}
          </button>
        `;
      });

      pillsContainer.innerHTML = pillsHtml;

      // Event listener on category pills
      pillsContainer.querySelectorAll('.category-pill').forEach(pill => {
        pill.addEventListener('click', () => {
          pillsContainer.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
          pill.classList.add('active');

          const selectedCategory = pill.getAttribute('data-category');
          window.Posts.activeCategory = selectedCategory;
          window.Posts.renderFeed('postFeedContainer');
        });
      });
    }

    // Render Right Widget Categories
    const widgetCategoriesList = document.getElementById('widgetCategoriesList');
    if (widgetCategoriesList) {
      widgetCategoriesList.innerHTML = categories.map(cat => {
        const count = posts.filter(p => p.category.toLowerCase() === cat.name.toLowerCase()).length;
        return `
          <li class="widget-category-item" data-category="${escapeHTML(cat.name)}">
            <span><i class="fas ${cat.icon || 'fa-tag'}" style="color: ${cat.color}; margin-right: 8px;"></i> ${escapeHTML(cat.name)}</span>
            <span class="badge badge-neutral">${count}</span>
          </li>
        `;
      }).join('');

      widgetCategoriesList.querySelectorAll('.widget-category-item').forEach(item => {
        item.addEventListener('click', () => {
          const catName = item.getAttribute('data-category');
          window.Posts.activeCategory = catName;

          // Sync pills
          if (pillsContainer) {
            pillsContainer.querySelectorAll('.category-pill').forEach(p => {
              p.classList.toggle('active', p.getAttribute('data-category') === catName);
            });
          }

          window.Posts.renderFeed('postFeedContainer');
        });
      });
    }
  }

  function initSearchAndSort() {
    // Search Input
    const searchInputs = document.querySelectorAll('.topbar-search-input, #feedSearchInput');
    searchInputs.forEach(input => {
      let debounceTimeout;
      input.addEventListener('input', (e) => {
        clearTimeout(debounceTimeout);
        debounceTimeout = setTimeout(() => {
          window.Posts.activeSearchQuery = e.target.value;
          window.Posts.renderFeed('postFeedContainer');
        }, 200);
      });
    });

    // Sort Dropdown
    const sortSelect = document.getElementById('feedSortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        window.Posts.activeSort = e.target.value;
        window.Posts.renderFeed('postFeedContainer');
      });
    }

    // Sidebar Filter Links
    const linkAll = document.getElementById('navLinkAllPosts');
    const linkSaved = document.getElementById('navLinkSavedPosts');
    const linkMy = document.getElementById('navLinkMyPosts');

    if (linkAll) {
      linkAll.addEventListener('click', (e) => {
        e.preventDefault();
        setActiveSidebarNav(linkAll);
        window.Posts.activeFilterType = 'all';
        window.Posts.renderFeed('postFeedContainer');
      });
    }

    if (linkSaved) {
      linkSaved.addEventListener('click', (e) => {
        e.preventDefault();
        setActiveSidebarNav(linkSaved);
        window.Posts.activeFilterType = 'saved';
        window.Posts.renderFeed('postFeedContainer');
      });
    }

    if (linkMy) {
      linkMy.addEventListener('click', (e) => {
        e.preventDefault();
        setActiveSidebarNav(linkMy);
        window.Posts.activeFilterType = 'mine';
        window.Posts.renderFeed('postFeedContainer');
      });
    }

    function setActiveSidebarNav(activeEl) {
      document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
      activeEl.classList.add('active');
    }
  }
});
