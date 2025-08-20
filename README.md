# 🎉 AHSO Events App

A modern, responsive event management platform built for **All Hallows Seminary Organization (AHSO)** using [Next.js](https://nextjs.org). Designed for both mobile and desktop users, it offers an intuitive interface to explore events and manage them efficiently with enterprise-grade features.

Browse **upcoming**, **past**, or **all** events with dynamic filtering, smart search, smooth animations, enhanced date/time range displays, and seamless calendar integration. Admins have full CRUD capabilities with secure authentication, while general users enjoy a fast, seamless experience with modern UI/UX.

---

## 🚀 Key Features

### 📅 **Enhanced Event Management**
* 🔍 **Advanced Event Browsing** – Filter upcoming, past, or all events with real-time MongoDB data
* � **Smart Date/Time Ranges** – Display start/end dates and times with intelligent formatting
  * Single day events show: "October 15, 2024"
  * Multi-day events show: "Oct 15 - Oct 17, 2024"
  * Time ranges display: "9:00 AM - 5:00 PM" or single times when appropriate
* 🔦 **Advanced Search** – Find events by name, description, or location with debounced input
* 📊 **Event Statistics** – Dashboard with total events, upcoming count, and weekly overview
* �️ **Category Management** – Organized event categorization with visual indicators

### 🎨 **Modern User Interface**
* 🌙 **Enhanced Dark Mode** – Fully implemented dark/light theme with system preference detection
* 💫 **Smooth Page Transitions** – Framer Motion animations with fade and scale effects
* ⚡ **Instant Loading States** – Immediate feedback with branded loading spinners
* 📱 **Responsive Design** – Optimized for all devices with mobile-first approach
* 🖼️ **Rich Event Cards** – Enhanced cards with image overlays, status badges, and hover effects

### 🔐 **Robust Admin System**
* 👤 **Secure Admin Authentication** – 
  * **Admin Signup**: Requires Super Admin Passcode (`adminispowerful`)
  * **Admin Login**: Dual authentication system supporting both Mongoose and raw MongoDB
  * **Password Security**: bcrypt hashing with salt rounds
* ⚙️ **Complete CRUD Operations** – Create, read, update, delete events with validation
* 🛡️ **Role-Based Access Control** – Differentiated permissions for admin and superadmin roles
* 📊 **Admin Dashboard** – Comprehensive event management interface with statistics

### 🔧 **Performance & UX Enhancements**
* 🚀 **Optimized Navigation** – Prefetching and smooth transitions between pages
* 💾 **Smart Caching** – Cache busting for real-time data updates
* � **Background Loading** – Content remains visible while updates load
* � **Debounced Operations** – Optimized search and filtering performance
* 🎯 **Error Handling** – Comprehensive error states with retry functionality

---

## 🛠️ Advanced Tech Stack

* **Frontend**: [Next.js 14](https://nextjs.org), [React 18](https://react.dev), [TailwindCSS 3](https://tailwindcss.com)
* **Animation**: [Framer Motion 10+](https://www.framer.com/motion/) with custom transition presets
* **Backend API**: Next.js API Routes with MongoDB Atlas integration
* **Database**: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) with optimized queries
* **Authentication**: Custom JWT-based auth with bcrypt password hashing
* **State Management**: React Context API with optimized providers
* **Calendar Integration**: Google Calendar API with real-time sync
* **Deployment**: [Vercel](https://vercel.com) with edge functions
* **Development**: ESLint, Prettier, and modern development practices

---

## 📦 Getting Started

### Prerequisites

* Node.js ≥ 16.x
* MongoDB Atlas URI
* Google API credentials for Calendar integration
* (Optional) Firebase Auth or other auth providers

### Installation

1. **Clone the repository**:

   ```bash
   git clone https://github.com/your-username/ahso-events-v2.git
   cd ahso-events-v2
   ```

2. **Install dependencies**:

   ```bash
   pnpm install
   # or
   yarn install
   ```

3. **Create environment file**:

   Create a `.env.local` file and add the following (replace placeholders):

   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/AHSO_Event?retryWrites=true&w=majority
   GOOGLE_CLIENT_ID=<your-google-client-id>
   GOOGLE_CLIENT_SECRET=<your-google-client-secret>
   GOOGLE_REFRESH_TOKEN=<your-google-refresh-token>
   GOOGLE_CALENDAR_ID=<your-google-calendar-id>
   SUPER_ADMIN_PASSCODE=adminispowerful
   ```

4. **Start development server**:

   ```bash
   pnpm run dev
   # or
   yarn dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Enhanced Project Structure

```
pages/
  ├── api/
  │   ├── eventsUpcoming.js         # Fetch upcoming events with pagination
  │   ├── eventsPast.js             # Fetch past events with filtering
  │   ├── eventsAll.js              # Fetch all events with search & cache busting
  │   ├── createEvent.js            # Create new events with validation
  │   ├── addParticipant.js         # Add participants to events
  │   ├── getParticipants.js        # Retrieve event participants
  │   ├── categories.js             # Event category management
  │   ├── migrate-events.js         # Database migration utilities
  │   ├── debug-events.js           # Development debugging endpoint
  │   ├── admin/
  │   │   ├── login.js              # Enhanced admin authentication
  │   │   ├── signup.js             # Admin registration with passcode validation
  │   │   ├── create.js             # Admin creation endpoint
  │   │   ├── manage.js             # Admin management operations
  │   │   └── events/
  │   │       ├── index.js          # Admin event management API
  │   │       └── [id].js           # Individual event CRUD operations
  │   └── events/
  │       └── [id].js               # Public event details API
  ├── admin/
  │   ├── index.js                  # Admin portal landing page
  │   ├── login.js                  # Admin login interface
  │   ├── signup.js                 # Admin registration page
  │   ├── create.js                 # Event creation form
  │   ├── dashboard.js              # Enhanced admin dashboard with statistics
  │   ├── manage.js                 # Event management interface
  │   └── index_new.js              # Alternative admin interface
  ├── events/
  │   └── [id].js                   # Individual event detail pages
  ├── _app.js                       # Enhanced with page transitions & loading states
  ├── _document.js                  # Custom document with meta tags
  ├── index.js                      # Application landing page
  ├── home.js                       # Main dashboard with enhanced UI
  ├── all-events.js                 # All events page with instant loading
  ├── calendar.js                   # Calendar view with Google integration
  ├── create-event.js               # Public event creation
  ├── create-login.js               # Login creation utilities
  ├── create.js                     # General creation page
  └── settings.js                   # User preferences and settings

components/
  ├── Sidebar.js                    # Enhanced navigation with prefetching
  ├── Header.js                     # Responsive header with search
  ├── EventCard.js                  # Rich event cards with date/time ranges
  ├── EventTable.js                 # Admin table with enhanced columns
  ├── EventForm.js                  # Comprehensive event creation/editing
  ├── Footer.js                     # Application footer
  └── CalendarView.js               # Google Calendar integration UI

contexts/
  └── AppContext.js                 # Global state management with theme support

lib/
  ├── dbConnect.js                  # Enhanced MongoDB connection
  ├── mongodb.js                    # Raw MongoDB operations
  └── auth.js                       # Authentication helpers & JWT management

models/
  ├── Event.js                      # Enhanced event schema with date/time ranges
  └── Admin.js                      # Admin model with role management

styles/
  └── globals.css                   # Enhanced styles with custom animations

utils/
  └── translate.js                  # Internationalization utilities
```

---

## 🔧 Comprehensive API Routes

### **Public Event APIs**
* `GET /api/eventsUpcoming` – Fetch upcoming events with pagination and search
* `GET /api/eventsPast` – Fetch past events with date filtering
* `GET /api/eventsAll` – Fetch all events with advanced filtering and cache busting
* `GET /api/events/[id]` – Get individual event details
* `POST /api/createEvent` – Create new events (public creation)
* `POST /api/addParticipant` – Register participants for events
* `GET /api/getParticipants` – Retrieve event participant lists
* `GET /api/categories` – Get available event categories

### **Enhanced Admin APIs**
* `POST /api/admin/login` – Enhanced admin authentication with dual MongoDB support
* `POST /api/admin/signup` – Admin registration with super admin passcode validation
* `POST /api/admin/create` – Create new admin accounts
* `GET /api/admin/manage` – List all admins (without sensitive data)
* `PUT /api/admin/manage` – Update admin details and permissions
* `DELETE /api/admin/manage` – Remove admin accounts (role-protected)

### **Admin Event Management**
* `GET /api/admin/events` – Fetch all events for admin dashboard with statistics
* `POST /api/admin/events` – Create events through admin interface
* `GET /api/admin/events/[id]` – Get event details for editing
* `PUT /api/admin/events/[id]` – Update event details with validation
* `DELETE /api/admin/events/[id]` – Delete events (admin-only)

### **Utility APIs**
* `GET /api/debug-events` – Development debugging and data inspection
* `POST /api/migrate-events` – Database migration and data transformation
* `GET /api/calendar` – Google Calendar integration and sync

---

## 🔐 Enhanced Authentication & Security

### **Multi-Layer Admin Security**
* **Passcode Protection**: New admins require super admin passcode (`adminispowerful`)
* **Dual Authentication**: Supports both Mongoose and raw MongoDB admin queries
* **Role-Based Access**: Differentiated permissions for `admin` and `superadmin` roles
* **Password Security**: bcrypt hashing with configurable salt rounds
* **Session Management**: JWT-based authentication with secure token handling

### **Data Protection**
* **Input Validation**: Comprehensive server-side validation for all inputs
* **SQL Injection Prevention**: MongoDB parameterized queries and sanitization
* **CORS Configuration**: Properly configured cross-origin resource sharing
* **Error Handling**: Secure error messages that don't expose system internals

### **Access Control Features**
* **Protected Routes**: Admin-only pages with authentication middleware
* **Permission Checks**: Role verification for sensitive operations
* **Audit Trail**: Logging of admin actions and changes
* **Session Timeout**: Automatic logout for security compliance

---

## 🎨 Recent Updates & Enhancements

### **🚀 Version 2.0 - Major UI/UX Overhaul (Latest)**

#### **Navigation & Performance**
* ✨ **Smooth Page Transitions**: Implemented Framer Motion transitions with fade and scale effects
* ⚡ **Instant Loading States**: Loading animations now start immediately upon navigation
* 🔄 **Background Loading**: Content remains visible while updates load in the background
* 🚀 **Prefetching**: Enhanced navigation with automatic page prefetching for faster transitions
* 💾 **Cache Busting**: Real-time data updates with timestamp-based cache invalidation

#### **Enhanced Event Display**
* 📅 **Smart Date/Time Ranges**: Intelligent formatting for event dates and times
  * Single events: "October 15, 2024 at 2:00 PM"
  * Multi-day events: "Oct 15 - Oct 17, 2024"
  * Time ranges: "9:00 AM - 5:00 PM"
  * Auto-detection of single vs. range displays
* 🏷️ **Event Status Badges**: Visual indicators for "Multi-day Event", "Extended Event", etc.
* 🖼️ **Enhanced Event Cards**: Rich cards with improved layouts and hover effects

#### **Admin Dashboard Improvements**
* 📊 **Comprehensive Statistics**: Dashboard with event counts, upcoming/past breakdowns
* 🛠️ **Advanced Event Management**: Enhanced table with date/time range columns
* ✏️ **Improved Editing Interface**: Better forms with separate start/end date/time inputs
* 🔄 **Real-time Updates**: Immediate UI reflection of changes without page refresh
* 🛡️ **Security Enhancements**: Fixed 403 errors with proper admin authentication

#### **Performance Optimizations**
* 🎯 **Debounced Operations**: Optimized search and filtering with 300ms debouncing
* 📱 **Mobile-First Design**: Enhanced responsive layouts for all screen sizes
* 🎨 **Smooth Animations**: Consistent animation timing and easing throughout the app
* 🔧 **Error Handling**: Comprehensive error states with retry functionality

### **🔧 Technical Improvements**

#### **Database & API Enhancements**
* 🗄️ **Raw MongoDB Integration**: Converted from Mongoose to raw MongoDB for better compatibility
* 🔒 **Enhanced Authentication**: Fixed admin passcode issues in event operations
* 📡 **API Optimization**: Improved error handling and response formatting
* 🔄 **State Management**: Better React state handling with cache invalidation

#### **Code Quality & Maintainability**
* 📝 **TypeScript-Ready**: Improved type safety and code organization
* 🧹 **Code Cleanup**: Removed deprecated components and optimized imports
* 📚 **Better Documentation**: Enhanced inline comments and function documentation
* 🔍 **Debugging Tools**: Added development endpoints for easier troubleshooting

---

## 🎯 Future Roadmap

### **Planned Features**
* 📧 **Email Notifications**: Automated event reminders and updates
* 📱 **Mobile App**: React Native companion app for iOS and Android
* 🔔 **Push Notifications**: Real-time event updates and announcements
* 📊 **Analytics Dashboard**: Event participation and engagement metrics
* 🌍 **Multi-language Support**: Complete Igbo and English localization
* 🔗 **Social Media Integration**: Share events to Facebook, Twitter, WhatsApp
* 📅 **Advanced Calendar Features**: Recurring events and calendar subscriptions
* 🎫 **QR Code Integration**: Digital tickets and check-in functionality

### **Technical Enhancements**
* ⚡ **Performance**: Further optimization with Next.js 14 App Router
* 🔒 **Security**: Enhanced authentication with OAuth providers
* 📱 **PWA Features**: Offline functionality and app-like experience
* 🌐 **CDN Integration**: Global content delivery for better performance
* 🔄 **Real-time Updates**: WebSocket integration for live event updates

---

## 🌐 Deployment (Vercel)

1. Push your project to GitHub or GitLab
2. Import the repository into [Vercel](https://vercel.com/import)
3. Add your environment variables (`MONGODB_URI`, `SUPER_ADMIN_PASSCODE`, Google API keys, etc.) in Vercel's dashboard
4. Deploy and share your live site!

---

## 🤝 Contributing

Contributions are welcome! Feel free to fork the repository, create a branch, and submit a pull request with improvements, bug fixes, or new features.

---

## 📄 License

Licensed under the **MIT License** – free to use and modify for personal and organizational projects.

---

## 👋 Acknowledgements

Built with ❤️ using [Next.js](https://nextjs.org), [TailwindCSS](https://tailwindcss.com), [MongoDB](https://mongodb.com), and Google Calendar API. Inspired by the need to modernize event engagement for students, parents, staff, and the general public.
