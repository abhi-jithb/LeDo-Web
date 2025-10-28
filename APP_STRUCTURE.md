# LeDo Web Application Structure

## 📁 Project Overview

**LeDo** is a community task management application built with React, Vite, Tailwind CSS v4, and Firebase.

## 🏗️ Directory Structure

```
ledo-web/
├── public/
│   └── logo.png                    # App logo/favicon
│
├── src/
│   ├── main.jsx                    # Application entry point
│   ├── index.css                   # Global styles with Tailwind CSS v4
│   ├── App.jsx                     # Main application component
│   └── assets/
│       └── react.svg               # React logo asset
│
├── index.html                      # HTML template
├── package.json                    # Dependencies and scripts
├── package-lock.json               # Locked dependency versions
├── vite.config.js                  # Vite configuration
├── eslint.config.js                # ESLint configuration
├── .gitignore                      # Git ignore rules
└── README.md                       # Project documentation
```

## 🔧 Tech Stack

### Frontend Framework

- **React 19.1.1** - UI library
- **Vite 7.1.7** - Build tool and dev server

### Styling

- **Tailwind CSS 4.1.16** - Utility-first CSS framework
- **PostCSS 8.5.6** - CSS processor
- **Autoprefixer 10.4.21** - CSS vendor prefixing

### Backend & Services

- **Firebase 12.4.0** - Backend as a Service
  - Authentication (Anonymous & Custom Token)
  - Firestore Database
  - Real-time listeners

### UI Components & Icons

- **Lucide React 0.548.0** - Icon library

### AI Integration

- **Gemini 2.5 Flash Preview** - AI strategist for event suggestions and community analysis

## 📦 Key Dependencies

```json
{
  "dependencies": {
    "autoprefixer": "^10.4.21",
    "firebase": "^12.4.0",
    "lucide-react": "^0.548.0",
    "postcss": "^8.5.6",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "tailwindcss": "^4.1.16"
  },
  "devDependencies": {
    "@eslint/js": "^9.36.0",
    "@types/react": "^19.1.16",
    "@types/react-dom": "^19.1.9",
    "@vitejs/plugin-react": "^5.0.4",
    "eslint": "^9.36.0",
    "eslint-plugin-react-hooks": "^5.2.0",
    "eslint-plugin-react-refresh": "^0.4.22",
    "globals": "^16.4.0",
    "vite": "^7.1.7"
  }
}
```

## 🎨 Application Architecture

### Main Components (in App.jsx)

1. **App** - Root component managing application state
2. **Sidebar** - Navigation menu with communities and views
3. **TasksView** - Display and manage daily tasks
4. **ChatView** - AI Strategist chat interface
5. **HistoryView** - Completed tasks history
6. **SettingsView** - Community and member management
7. **TaskFormModal** - Task creation/editing modal
8. **AlertBanner** - Deadline and notification alerts

### Custom Hooks

- **useFirebase()** - Firebase initialization and authentication
- **usePublicCollection()** - Fetch public Firestore data
- **usePrivateChatHistory()** - Fetch user's chat history

### Utility Functions

- **getStatusColor()** - Convert task status to Tailwind colors
- **formatTimestamp()** - Format Firebase timestamps
- **debounce()** - Input debouncing
- **callGeminiApi()** - AI API integration

## 🔐 Firebase Structure

```
/artifacts/{appId}/
├── public/
│   └── data/
│       ├── communities/        # Community documents
│       └── tasks/              # Task documents
└── users/{userId}/
    └── chat_history/           # User's AI chat messages
```

## 🚀 Available Scripts

```bash
npm run dev       # Start development server (http://localhost:5173)
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

## 🎯 Key Features

1. **Multi-Community Management** - Create and manage multiple communities
2. **Task Tracking** - Add, edit, delete, and track tasks with statuses
3. **AI Strategist** - Get event suggestions and community insights
4. **Real-time Updates** - Firebase real-time synchronization
5. **Responsive Design** - Mobile and desktop friendly
6. **Smart Alerts** - Deadline reminders and activity notifications
7. **History Log** - Track completed tasks over time
8. **Member Management** - Add/remove community members

## 🎨 Styling System

### Tailwind CSS v4 Configuration

The app uses **Tailwind CSS v4** with the simplified import syntax:

```css
/* src/index.css */
@import "tailwindcss";
```

### Color Scheme

- **Primary**: Indigo (600-800)
- **Success**: Green (500-700)
- **Warning**: Yellow (500-700)
- **Danger**: Red (600-800)
- **Background**: Gray (50-100)

## 🔄 Data Flow

1. **Firebase Authentication** → Anonymous/Custom Token login
2. **Firestore Listeners** → Real-time data sync
3. **State Management** → React hooks (useState, useEffect, useMemo)
4. **UI Updates** → Hot Module Replacement (HMR) via Vite

## 📱 Views

1. **Today's Things** - Current pending tasks by community
2. **AI Strategist Chat** - Interactive AI assistant
3. **History Log** - Completed tasks timeline
4. **Settings** - Community and member configuration

## 🐛 Recent Fixes

### Issue 1: Tailwind CSS Not Loading

**Problem**: Used Tailwind v3 syntax (`@tailwind` directives) with v4 package
**Solution**: Updated to `@import "tailwindcss";` syntax

### Issue 2: HTML Parse Error

**Problem**: Malformed favicon link in index.html
**Solution**: Fixed path from `./public/logo.png` to `/logo.png`

### Issue 3: Infinite Reloads

**Cause**: HTML parsing errors causing Vite to continuously reload
**Fix**: Corrected HTML syntax and public asset paths

## 🌐 Environment Variables

The app expects these global variables (typically injected by Firebase Canvas):

- `__app_id` - Application identifier
- `__firebase_config` - Firebase configuration JSON
- `__initial_auth_token` - Initial authentication token

## 📊 State Management

The application uses React's built-in state management:

- **Local State** - Component-level with `useState`
- **Effects** - Side effects with `useEffect`
- **Memoization** - Performance optimization with `useMemo` and `useCallback`
- **Real-time Sync** - Firestore `onSnapshot` listeners

---

**Last Updated**: October 28, 2025
**Version**: 0.0.0
**Status**: ✅ All issues resolved - Styles loading correctly
