# Community Bulletin Board Web Application

A complete, modern, responsive, and interactive digital notice board platform designed for neighborhoods and local communities.

![Community Board Logo](images/logo.svg)

---

## 1. Project Introduction

**Community Bulletin Board** is a centralized, digital community notice platform where local residents can share announcements, organize neighborhood gatherings, exchange pre-loved goods, coordinate lost-and-found rescues, ask for contractor recommendations, and participate in constructive local discussions. 

Unlike global algorithm-driven social networks that optimize for outrage and viral content, Community Bulletin Board is strictly **hyper-local**, **chronological**, and organized into **8 focused community zones** to foster genuine neighborly connection, trust, and civic collaboration.

---

## 2. Problem Statement

Modern neighborhoods face critical communication gaps:
- Important municipal alerts, utility shutdowns, and street clean-up schedules often go unnoticed because paper flyers get lost or weathered.
- Urgent time-sensitive notices (such as a lost pet or emergency assistance for elderly residents) fail to reach nearby neighbors in real time.
- Traditional social media channels suffer from algorithmic interference, clutter, privacy concerns, and non-local distractions.
- Neighbors frequently lack a unified, trustworthy space to trade tools, borrow equipment, or discover local events without shipping fees or impersonal third-party apps.

---

## 3. Project Objectives

1. **Centralize Neighborhood Information**: Provide a single, accessible hub for all local bulletins, news, and services.
2. **Promote Civic Engagement**: Facilitate neighbor-to-neighbor cooperation through events, volunteer drives, and mutual assistance.
3. **Ensure Safe & Moderated Discourse**: Empower residents to flag inappropriate content and provide designated community administrators with comprehensive moderation queues and user controls.
4. **Deliver Responsive UX Without Heavy Frameworks**: Implement pure HTML5, CSS3, and modern vanilla JavaScript architecture that is fast, lightweight, and beginner-friendly.
5. **Architect for Future Scalability**: Maintain modular separation between UI presentation, data stores, session guards, and controllers, allowing seamless transition to backend APIs (e.g. Node.js, Python, or Go) and relational databases.

---

## 4. Key Features

### A. Landing Page & Visual Presentation (`index.html`)
- Engaging hero banner with high-impact value proposition: *"Your Community, One Connected Place."*
- Interactive live feed card preview showcasing community engagement.
- Dynamic neighborhood impact counters (1,850+ members, 4,200+ notices, 100% moderated).
- 6-card feature grid highlighting local announcements, events, lost & found, recommendations, and safe trading.
- 3-step *How It Works* roadmap and real neighbor testimonials.
- Responsive sticky navigation with mobile drawer menu and rich footer.

### B. User Registration & Authentication (`register.html`, `login.html`)
- Real-time client-side field validation (name length, alphanumeric username check, regex email validation, password length, and password match confirmation).
- Prevention of duplicate usernames and duplicate email addresses.
- Avatar picker featuring 4 high-quality presets or custom local image file upload.
- Password visibility toggles (eye icon) on all password fields.
- **1-Click Quick Demo Login** buttons for instant testing as either **Sarah Miller (Member)** or **Alex Vance (Administrator)**.
- "Remember Me" toggle and "Forgot Password" mock interface.
- Automatic account status verification (suspended accounts cannot log in).

### C. Main Community Dashboard (`dashboard.html`)
- **Top Navigation Bar**: Brand logo, live debounced search bar, in-app notification center with unread badge counter, user avatar widget, and dropdown menu with sign-out.
- **Left Sidebar**: Quick navigation across Dashboard, All Posts, My Posts, Saved Posts, Profile, and Admin Portal (role-gated).
- **Community Statistics**: Real-time calculated counters for Total Posts, Registered Members, Community Comments, and Active Categories.
- **Search, Category Filter & Sorting**:
  - Live full-text search matching title, description, location, author name, and hashtags.
  - Interactive category pills (All, Announcements, Events, Education, Lost and Found, Help and Support, Buy and Sell, Jobs, General Discussion).
  - Multi-criteria sorting: *Latest First*, *Oldest First*, *Most Popular (Likes)*, and *Most Commented*.
  - Synchronized category widget in the right rail with active post counters.
- **Dynamic Post Cards**:
  - Author details, relative timestamps ("2h ago", "Yesterday"), category badges, tags, and attached photo preview.
  - Interactive Like toggle with animated heart icon and live counter.
  - Save/Bookmark toggle with dedicated "Saved Posts" filter.
  - Flag / Report button triggering community moderation modal.
  - Contextual 3-dots menu for post authors or administrators (Edit, Delete).

### D. Create Post Functionality (`create-post.html` & Dashboard Modals)
- Dedicated creation page with side-by-side **live card preview**.
- Dynamic category selection from stored categories.
- Interactive tag chip builder (press Enter or comma to create `#tags`).
- Image attachment supporting local file uploads (converted to base64) or 1-click sample community photos.
- Optional location tagging with map pin badge.
- Validation with inline error messages and character safeguards.

### E. Interactive Nested Comments System (`js/comments.js`)
- Collapsible comment trays under each post.
- Top-level commenting with instant count synchronization.
- **Nested replies** indented under parent comments with `@author` handle tagging.
- Author permissions: Edit own comments or delete own comments.
- Administrative permissions: Administrators can delete any comment that violates neighborhood standards.
- Automatic notifications generated for the post author or parent comment author.

### F. User Profile & Personal Post Management (`profile.html`, `my-posts.html`)
- Profile banner displaying large avatar, full name, username, email, bio, join date, and role badge.
- Author metrics: Published Posts count, Total Likes received across all authored posts, and Total Bookmarked posts.
- Modal to update Name, Username (with uniqueness validation), Bio, and Profile Photo.
- Tabbed stream switching between "My Contributions" and "Bookmarked Posts".
- Dedicated `my-posts.html` workspace for rapid post management and deletion.

### G. Moderation & Administrator Portal (`admin.html`)
- Strictly role-gated to users with the `admin` role. Non-administrators are redirected with a security warning.
- Overview metrics: Total Registered Users, Total Posts, Total Comments, and Pending Moderation Reports.
- **Moderation Queue**: Review reported content, inspect reasons (Spam, Inappropriate, Harassment, False info), resolve reports with 1-click post removal, or reject/dismiss invalid flags.
- **User Management**: Searchable member table, view roles and join dates, toggle account status (*Active* vs *Suspended*).
- **Post Management**: Searchable directory of all community posts with direct deletion.
- **Category Management**: View category post counts, Add New Category (name, FontAwesome icon class, custom color picker), Edit existing categories, or delete them.

### H. UI/UX Feedback Systems
- **Non-blocking Toast Notifications**: Animated custom toasts for success, danger, warning, and informational events.
- **Custom Confirmation Dialogs**: Backdrop blur modals before destructive actions (no jarring browser `alert()` or `confirm()`).
- **Empty States**: Engaging illustrations and reset buttons when queries yield zero results.

---

## 5. Technology Stack

- **HTML5**: Semantic elements (`<header>`, `<nav>`, `<aside>`, `<main>`, `<article>`, `<section>`, `<footer>`).
- **CSS3**: Custom design tokens (CSS variables), Flexbox, CSS Grid, smooth transitions, mobile-first media queries.
  - *No Bootstrap, Tailwind CSS, React, Angular, or Vue was used.*
- **Vanilla JavaScript (ES6+)**: Modular scripts, event delegation, DOM manipulation, FileReader API, and safe text escaping (`escapeHTML`).
- **Persistence**: Browser `localStorage` abstraction layer (`StorageManager`).
- **Icons**: [Font Awesome 6.5.1 CDN](https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css).
- **Typography**: [Google Fonts - Plus Jakarta Sans](https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap).

---

## 6. Folder & File Structure

```
project123/
│
├── index.html              # Landing page (hero, features, how it works, testimonials, CTA, footer)
├── login.html              # Login page with demo 1-click accounts & password toggle
├── register.html           # User registration page with real-time validation & avatar selector
├── dashboard.html          # Main community dashboard (sidebar, stats, post feed, comments)
├── create-post.html        # Dedicated post creation page with live card preview
├── my-posts.html           # Personal post management and author engagement analytics
├── profile.html            # User profile view/edit, statistics, and authored/saved post tabs
├── admin.html              # Administrator moderation portal (queue, users, posts, categories)
│
├── css/
│   ├── style.css           # Global theme, CSS variables, typography, buttons, modals, toasts, cards
│   ├── auth.css            # Split-screen auth layout, floating inputs, password toggle
│   ├── dashboard.css       # Top navigation, sidebar, feeds, comments, badges, statistics cards
│   └── responsive.css      # Fluid responsive rules for 1440px, 1024px, 768px, 425px, 375px
│
├── js/
│   ├── storage.js          # LocalStorage persistence manager, schema definitions, seed data
│   ├── notifications.js    # In-app notifications engine, toast system, confirm modals
│   ├── auth.js             # Registration, login, session guard, demo switch, role checks
│   ├── comments.js         # Nested discussion system, comment CRUD, timestamps, reply engine
│   ├── posts.js            # Post CRUD, rendering engine, safe DOM injection, likes & bookmarks
│   ├── dashboard.js        # Dashboard state, stats computation, active filters, layout bindings
│   ├── profile.js          # Profile view/edit, avatar selection, activity summary
│   └── admin.js            # Admin moderation queues, user suspension, category CRUD, reports
│
├── images/
│   ├── logo.svg            # Crisp vector brand logo (speech bubble + community node)
│   └── logo.png            # High-resolution raster brand logo
│
└── README.md               # Comprehensive documentation and installation guide
```

---

## 7. Demo Account Credentials

All demo member profiles have been removed so you can create and test your own member registrations from scratch. Only the pre-configured **System Administrator** account is retained:

| Role | Name | Username | Email | Demo Password |
|---|---|---|---|---|
| **Administrator** | Raj Kommineni | `admin` | `admin@community.local` | `password123` |

> [!NOTE]
> You can log in as Administrator using the 1-click button on `login.html`, or create brand new member accounts via `register.html`!

---

## 8. Installation & How To Run

Because this project uses vanilla HTML5, CSS3, and JavaScript with no build tools or package managers required, running the application is straightforward:

### Option 1: Direct File Opening (Quickest)
1. Navigate to the project root directory (`project123/`).
2. Double click `index.html` or right click and select **Open with Chrome / Firefox / Edge / Safari**.

### Option 2: Local HTTP Server (Recommended)
Running through an HTTP server ensures correct handling of relative assets and browser storage contexts:

**Using Python 3:**
```bash
# Navigate to the project directory
cd project123

# Start Python HTTP server
python -m http.server 8000
```
Open your browser and navigate to: `http://localhost:8000`

**Using Node.js (`npx serve` or `live-server`):**
```bash
# Using npx
npx serve .

# Or using live-server
npx live-server
```

**Using VS Code Live Server Extension:**
Right-click `index.html` inside VS Code and choose **"Open with Live Server"**.

---

## 9. LocalStorage Architecture & Security Limitations

### How LocalStorage Persistence Works
All entities are managed via the `StorageManager` module (`js/storage.js`):
- `cbb_users`: Array of registered member records.
- `cbb_current_user`: The currently active session object.
- `cbb_posts`: Array of community bulletin posts with metadata, like arrays, and bookmark arrays.
- `cbb_comments`: Discussion threads with optional `parentCommentId` linking replies to top-level comments.
- `cbb_categories`: Configurable categories with icons and theme colors.
- `cbb_reports`: Moderation tickets created when users flag content.
- `cbb_notifications`: In-app event alerts (likes, comments, admin notices).

### Prototype Security Note & Limitations
> [!IMPORTANT]
> **Client-Side Prototype Disclaimer:**
> 1. **No Real Multi-User Concurrency**: Browser `localStorage` is scoped to a single browser client. Actions taken in one browser instance will not reflect in another user's machine without an external server or WebSocket sync.
> 2. **Password Storage**: For this prototype, passwords are stored in LocalStorage for demonstration. In a production release, passwords must **never** be stored in plain text or client storage; they must be hashed using `bcrypt` or `Argon2` on a secure backend.
> 3. **Role Checks**: Frontend role validation checks (`user.role === 'admin'`) protect the UI view. In production, authorization must be enforced via cryptographically signed JWTs or HTTP-only session cookies verified on every backend API request.
> 4. **Storage Quota**: Browser LocalStorage has a 5MB to 10MB limit. While suitable for prototypes and text data, production applications require cloud object storage (e.g., AWS S3, Google Cloud Storage) for uploaded media.

---

## 10. Future Enhancements & Backend Roadmap

When expanding this prototype into a full production platform:
1. **Backend API**: Build a REST or GraphQL API using Node.js/Express, Python/FastAPI, or Go.
2. **Database Integration**: Migrate entities to PostgreSQL or MongoDB with proper indexes and foreign key constraints.
3. **Secure Authentication**: Implement OAuth 2.0 (Google, Apple, Email OTP) and bcrypt password hashing.
4. **Real-Time WebSockets**: Deliver live push notifications and instant comment stream updates without page refresh.
5. **Geolocation & Mapping**: Integrate Leaflet / OpenStreetMap or Google Maps for interactive radius-based neighborhood boundaries.
6. **Email & SMS Notifications**: Send digest summaries and emergency neighborhood alerts to registered phone numbers.

---

## 11. Author & License

Developed as a modern, responsive, and accessible community platform showcase.
Licensed under the **MIT License**. Free for educational and community development use.
