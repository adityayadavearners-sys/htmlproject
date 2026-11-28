/**
 * COMMUNITY BULLETIN BOARD - STORAGE MANAGER (storage.js)
 * Robust LocalStorage abstraction with comprehensive schema initialization,
 * CRUD helpers, and seeded Administrator account only.
 */

const STORAGE_KEYS = {
  USERS: 'cbb_users',
  CURRENT_USER: 'cbb_current_user',
  POSTS: 'cbb_posts',
  COMMENTS: 'cbb_comments',
  CATEGORIES: 'cbb_categories',
  REPORTS: 'cbb_reports',
  NOTIFICATIONS: 'cbb_notifications',
  SEEDED: 'cbb_seeded_v4_raj_admin' // Bumped key to automatically update to Raj Kommineni
};

// Default Avatar Presets
const DEFAULT_AVATARS = {
  admin: "images/admin-raj-avatar.jpg",  // Raj Kommineni (Admin)
  preset1: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&h=300&q=80",
  preset2: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&h=300&q=80",
  preset3: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=300&h=300&q=80",
  preset4: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=300&h=300&q=80"
};

// Seed Data Definition: ONLY System Administrator retained
const INITIAL_USERS = [
  {
    id: "usr_admin",
    name: "Raj Kommineni",
    username: "admin",
    email: "admin@community.local",
    password: "password123", // PROTOTYPE DEMO: Server-side hashing required in production
    role: "admin",
    bio: "RWA Secretary & Community Bulletin Board Administrator. Dedicated to keeping our neighborhood clean, green, connected, and safe for all families.",
    profileImage: DEFAULT_AVATARS.admin,
    joinDate: "2024-01-10T09:00:00.000Z",
    status: "active"
  }
];

const INITIAL_CATEGORIES = [
  { id: "cat_announcements", name: "Announcements", icon: "fa-bullhorn", color: "#6C63FF", description: "Official community updates and critical alerts" },
  { id: "cat_events", name: "Events", icon: "fa-calendar-alt", color: "#10B981", description: "Local gatherings, workshops, and festive celebrations" },
  { id: "cat_education", name: "Education", icon: "fa-graduation-cap", color: "#3B82F6", description: "Learning groups, tutoring, and skill swaps" },
  { id: "cat_lost_found", name: "Lost and Found", icon: "fa-search-location", color: "#EF4444", description: "Report missing pets, keys, or personal belongings" },
  { id: "cat_help_support", name: "Help and Support", icon: "fa-hands-helping", color: "#F59E0B", description: "Neighborly assistance, rides, and recommendations" },
  { id: "cat_buy_sell", name: "Buy and Sell", icon: "fa-tags", color: "#8B5CF6", description: "Local marketplace for pre-loved furniture, appliances & goods" },
  { id: "cat_jobs", name: "Jobs and Opportunities", icon: "fa-briefcase", color: "#06B6D4", description: "Local gigs, part-time jobs, and volunteer roles" },
  { id: "cat_general", name: "General Discussion", icon: "fa-comments", color: "#64748B", description: "Ideas, friendly chatter, and neighborhood questions" }
];

// Initial official announcements posted by Administrator
const INITIAL_POSTS = [
  {
    id: "post_1",
    userId: "usr_admin",
    title: "Society Annual Cleanliness Drive & Tree Plantation This Saturday!",
    description: "Namaste neighbors! Our Residential Welfare Association (RWA) is organizing the annual greening and cleanliness drive this Saturday at 8:30 AM at Central Community Park.\n\nSaplings (Neem, Gulmohar, and Tulsi pots), compost bags, and gloves will be provided free of charge.\n\nMasala chai and breakfast snacks sponsored by the clubhouse. Families and children are warmly invited to make our layout greener together!",
    category: "Announcements",
    tags: ["SwachhNeighborhood", "TreePlanting", "RWACommunity"],
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
    location: "Central Community Park, Main Lawn",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    likes: [],
    bookmarks: []
  },
  {
    id: "post_2",
    userId: "usr_admin",
    title: "Weekend Diwali & Festive Handloom Crafts Mela at Community Amphitheater",
    description: "Hello everyone! Don't miss this weekend's festive bazaar featuring authentic organic sweets, hand-painted clay diyas, traditional khadi kurtas, organic spices, and home-baked treats.\n\nLive sitar and classical fusion music from 5:30 PM to 8:00 PM. Entry is free for all residents and their guests. Come say hello and support our talented local home artisans!",
    category: "Events",
    tags: ["DiwaliMela", "HandloomCrafts", "WeekendBazaar"],
    image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=800&q=80",
    location: "Community Amphitheater, Sector 4",
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    likes: [],
    bookmarks: []
  },
  {
    id: "post_3",
    userId: "usr_admin",
    title: "Free Weekend Coding & AI Literacy Workshop for School Students & Seniors",
    description: "We are hosting a free, beginner-friendly workshop at the Resident Clubhouse Library this Sunday at 11:00 AM. We will cover safe UPI payments and cyber-fraud awareness for senior citizens, and introductory Python & Web coding for class 8-12 students.\n\nLaptops will be provided at the library, or bring your own. Please RSVP below in comments so we can prepare adequate seating and tea!",
    category: "Education",
    tags: ["DigitalIndia", "FreeWorkshop", "CodingForStudents"],
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    location: "Clubhouse Library, 2nd Floor",
    createdAt: new Date(Date.now() - 3600000 * 26).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 26).toISOString(),
    likes: [],
    bookmarks: []
  },
  {
    id: "post_4",
    userId: "usr_admin",
    title: "Part-Time Community Clubhouse Activity Coordinator (Flexible Hours)",
    description: "The RWA Committee is inviting applications for a part-time Activity Coordinator (15-20 hours/week) to assist with weekend badminton tournaments, cultural programs, and clubhouse room bookings.\n\nHonorarium provided. Perfect for college students, homemakers, or energetic retired residents looking to contribute. Application details available at RWA office or comment below.",
    category: "Jobs and Opportunities",
    tags: ["Hiring", "PartTime", "CommunityJobs"],
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80",
    location: "RWA Estate Office, Ground Floor",
    createdAt: new Date(Date.now() - 3600000 * 50).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 50).toISOString(),
    likes: [],
    bookmarks: []
  },
  {
    id: "post_5",
    userId: "usr_admin",
    title: "Notice: Neighborhood Rooftop Solar Co-op Discussion",
    description: "The RWA is evaluating residential rooftop solar net-metering schemes. If 15 or more households in our society apply collectively, certified solar EPC providers are offering 20-25% bulk discounts on solar panels and inverters.\n\nResidents interested are invited to an informal meeting this Sunday at 6 PM at the clubhouse gazebo to discuss feasibility.",
    category: "General Discussion",
    tags: ["SolarPower", "Sustainability", "CleanEnergy"],
    image: "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=800&q=80",
    location: "Society Gazebo / Layout Wide",
    createdAt: new Date(Date.now() - 3600000 * 70).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 70).toISOString(),
    likes: [],
    bookmarks: []
  }
];

const INITIAL_COMMENTS = [];
const INITIAL_REPORTS = [];

const INITIAL_NOTIFICATIONS = [
  {
    id: "notif_1",
    recipientId: "usr_admin",
    type: "moderation",
    message: "Welcome to Community Bulletin Board as Administrator. The board is ready for member registrations.",
    relatedPostId: "post_1",
    isRead: false,
    createdAt: new Date().toISOString()
  }
];

/**
 * StorageManager Singleton
 */
const StorageManager = {
  init() {
    try {
      // Auto purge previous users and reset to Admin-only if new key not found
      if (!localStorage.getItem(STORAGE_KEYS.SEEDED)) {
        this.resetToDefaults();
      }
    } catch (e) {
      console.error("Storage initialization failed:", e);
    }
  },

  resetToDefaults() {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(INITIAL_POSTS));
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(INITIAL_COMMENTS));
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(INITIAL_REPORTS));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(INITIAL_NOTIFICATIONS));
    // Default logged in user to Administrator Arjun Sharma
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(INITIAL_USERS[0]));
    localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
  },

  // USERS
  getUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    } catch {
      return [];
    }
  },

  getUserById(id) {
    return this.getUsers().find(u => u.id === id) || null;
  },

  getUserByUsername(username) {
    if (!username) return null;
    return this.getUsers().find(u => u.username.toLowerCase() === username.toLowerCase().trim()) || null;
  },

  getUserByEmail(email) {
    if (!email) return null;
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase().trim()) || null;
  },

  saveUser(newUser) {
    const users = this.getUsers();
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    return newUser;
  },

  updateUser(updatedUser) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === updatedUser.id);
    if (idx !== -1) {
      users[idx] = updatedUser;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

      // Also update current session if the edited user is currently logged in
      const current = this.getCurrentUser();
      if (current && current.id === updatedUser.id) {
        this.setCurrentUser(updatedUser);
      }
      return true;
    }
    return false;
  },

  // CURRENT SESSION
  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) || null;
    } catch {
      return null;
    }
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  // POSTS
  getPosts() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)) || [];
    } catch {
      return [];
    }
  },

  getPostById(id) {
    return this.getPosts().find(p => p.id === id) || null;
  },

  savePost(newPost) {
    const posts = this.getPosts();
    posts.unshift(newPost);
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    return newPost;
  },

  updatePost(updatedPost) {
    const posts = this.getPosts();
    const idx = posts.findIndex(p => p.id === updatedPost.id);
    if (idx !== -1) {
      posts[idx] = updatedPost;
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
      return true;
    }
    return false;
  },

  deletePost(postId) {
    let posts = this.getPosts();
    posts = posts.filter(p => p.id !== postId);
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));

    let comments = this.getComments();
    comments = comments.filter(c => c.postId !== postId);
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));

    return true;
  },

  toggleLikePost(postId, userId) {
    const post = this.getPostById(postId);
    if (!post) return null;

    if (!Array.isArray(post.likes)) post.likes = [];
    const likedIndex = post.likes.indexOf(userId);

    if (likedIndex > -1) {
      post.likes.splice(likedIndex, 1);
    } else {
      post.likes.push(userId);
      if (post.userId !== userId) {
        const liker = this.getUserById(userId);
        this.saveNotification({
          id: 'notif_' + Date.now(),
          recipientId: post.userId,
          type: 'like',
          message: `${liker ? liker.name : 'Someone'} liked your post '${post.title}'`,
          relatedPostId: post.id,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    }

    this.updatePost(post);
    return post;
  },

  toggleBookmarkPost(postId, userId) {
    const post = this.getPostById(postId);
    if (!post) return null;

    if (!Array.isArray(post.bookmarks)) post.bookmarks = [];
    const idx = post.bookmarks.indexOf(userId);

    if (idx > -1) {
      post.bookmarks.splice(idx, 1);
    } else {
      post.bookmarks.push(userId);
    }

    this.updatePost(post);
    return post;
  },

  // COMMENTS
  getComments() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS)) || [];
    } catch {
      return [];
    }
  },

  getCommentsByPost(postId) {
    return this.getComments().filter(c => c.postId === postId);
  },

  saveComment(newComment) {
    const comments = this.getComments();
    comments.push(newComment);
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));

    const post = this.getPostById(newComment.postId);
    const commenter = this.getUserById(newComment.userId);
    const commenterName = commenter ? commenter.name : 'Someone';

    if (post && post.userId !== newComment.userId) {
      this.saveNotification({
        id: 'notif_' + Date.now(),
        recipientId: post.userId,
        type: 'comment',
        message: `${commenterName} commented on your post '${post.title}'`,
        relatedPostId: post.id,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    return newComment;
  },

  updateComment(commentId, updatedContent) {
    const comments = this.getComments();
    const comment = comments.find(c => c.id === commentId);
    if (comment) {
      comment.content = updatedContent;
      comment.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
      return true;
    }
    return false;
  },

  deleteComment(commentId) {
    let comments = this.getComments();
    comments = comments.filter(c => c.id !== commentId && c.parentCommentId !== commentId);
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
    return true;
  },

  // CATEGORIES
  getCategories() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES)) || [];
    } catch {
      return [];
    }
  },

  saveCategory(cat) {
    const categories = this.getCategories();
    categories.push(cat);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return cat;
  },

  updateCategory(cat) {
    const categories = this.getCategories();
    const idx = categories.findIndex(c => c.id === cat.id);
    if (idx !== -1) {
      categories[idx] = cat;
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
      return true;
    }
    return false;
  },

  deleteCategory(catId) {
    let categories = this.getCategories();
    categories = categories.filter(c => c.id !== catId);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    return true;
  },

  // REPORTS
  getReports() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.REPORTS)) || [];
    } catch {
      return [];
    }
  },

  saveReport(report) {
    const reports = this.getReports();
    reports.push(report);
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));

    const admins = this.getUsers().filter(u => u.role === 'admin');
    admins.forEach(admin => {
      this.saveNotification({
        id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
        recipientId: admin.id,
        type: 'moderation',
        message: `New report submitted: ${report.reason}`,
        relatedPostId: report.postId,
        isRead: false,
        createdAt: new Date().toISOString()
      });
    });

    return report;
  },

  updateReportStatus(reportId, newStatus) {
    const reports = this.getReports();
    const rep = reports.find(r => r.id === reportId);
    if (rep) {
      rep.status = newStatus;
      rep.reviewedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
      return true;
    }
    return false;
  },

  // NOTIFICATIONS
  getNotifications(userId) {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || [];
      return all
        .filter(n => n.recipientId === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch {
      return [];
    }
  },

  saveNotification(notif) {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || [];
    all.unshift(notif);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(all));
  },

  markNotificationRead(notifId) {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || [];
    const n = all.find(item => item.id === notifId);
    if (n) {
      n.isRead = true;
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(all));
      return true;
    }
    return false;
  },

  markAllNotificationsRead(userId) {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) || [];
    all.forEach(n => {
      if (n.recipientId === userId) {
        n.isRead = true;
      }
    });
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(all));
    return true;
  }
};

StorageManager.init();
window.StorageManager = StorageManager;
