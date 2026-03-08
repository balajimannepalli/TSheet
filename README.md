# TSheet — Real-time Collaborative Spreadsheet

A production-quality Google Sheets Lite built with **Next.js 14+**, **TypeScript** (strict mode), **Tailwind CSS**, and **Firebase**.

![License](https://img.shields.io/badge/license-MIT-emerald)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![Next.js](https://img.shields.io/badge/Next.js-14+-black)

---

## Features

### Core
- **Document Dashboard** — Create, list, and open spreadsheet documents with real-time updates
- **Spreadsheet Editor** — Scrollable grid with rows (1,2,3...) and columns (A,B,C...)
- **Cell Editing** — Inline editing with formula support and persistent storage
- **Formula Parser** — `=SUM()`, `=AVERAGE()`, `=MIN()`, `=MAX()`, `=COUNT()`, cell references, arithmetic

### Real-time Collaboration
- **Live Updates** — Changes reflect instantly across all tabs/browsers via Firestore listeners
- **Presence System** — See who else is viewing the document with colored avatars
- **Save Indicator** — "Saving..." / "Saved" status feedback
- **Conflict Handling** — Last-write-wins strategy

### Bonus Features
- **Keyboard Navigation** — Arrow keys, Enter, Tab, Shift+Tab
- **Column Resizing** — Drag column borders to resize
- **Cell Formatting** — Bold, italic, text color
- **CSV Export** — Download spreadsheet data as CSV
- **Drag Reordering** — Reorder columns via drag and drop

### Identity
- **Google Sign-in** via Firebase Auth
- **Anonymous Mode** — Enter a display name to start immediately
- Per-user color for presence indicators

---

## Architecture

```
src/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout (fonts, metadata)
│   ├── page.tsx                  # Redirects to /dashboard
│   ├── globals.css               # Tailwind + custom styles
│   ├── dashboard/page.tsx        # Document list & creation
│   └── doc/[id]/page.tsx         # Spreadsheet editor
├── components/
│   ├── AuthGate.tsx              # Auth wrapper + context provider
│   ├── Header.tsx                # App header
│   ├── SaveIndicator.tsx         # Save state UI
│   └── spreadsheet/
│       ├── SpreadsheetGrid.tsx   # Main grid component
│       ├── Cell.tsx              # Individual cell (memoized)
│       ├── FormulaBar.tsx        # Formula input bar
│       ├── Toolbar.tsx           # Formatting toolbar
│       ├── PresenceBar.tsx       # Active users indicator
│       └── ColumnResizer.tsx     # Drag-to-resize columns
├── hooks/
│   ├── useAuth.ts                # Authentication state
│   ├── useDocuments.ts           # Document list subscription
│   ├── useCells.ts               # Cell data + sync
│   ├── usePresence.ts            # User presence tracking
│   └── useSpreadsheet.ts         # Grid state management
├── lib/firebase/
│   ├── config.ts                 # Firebase initialization
│   ├── auth.ts                   # Auth service
│   ├── firestore.ts              # Firestore CRUD + listeners
│   └── presence.ts               # Realtime DB presence
├── types/
│   └── index.ts                  # TypeScript interfaces
└── utils/
    ├── formulaParser.ts          # Recursive descent parser
    ├── cellUtils.ts              # Cell ID, range, CSV utilities
    └── colors.ts                 # User color generation
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- Firebase project with Firestore, Auth (Google), and Realtime Database enabled

### Setup

1. **Clone and install:**
   ```bash
   git clone <repo-url>
   cd TSheet
   npm install
   ```

2. **Configure Firebase:**
   ```bash
   cp .env.local.example .env.local
   ```
   Edit `.env.local` with your Firebase project credentials from [Firebase Console](https://console.firebase.google.com).

3. **Firebase Security Rules:**

   **Firestore:**
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /documents/{docId} {
         allow read, write: if true;
         match /cells/{cellId} {
           allow read, write: if true;
         }
       }
     }
   }
   ```

   **Realtime Database:**
   ```json
   {
     "rules": {
       "presence": {
         ".read": true,
         ".write": true
       }
     }
   }
   ```

4. **Run dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Deployment (Vercel)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables from `.env.local.example`
4. Deploy — Vercel auto-detects Next.js

---

## Database Schema

### Firestore

| Collection | Document | Fields |
|---|---|---|
| `documents` | `{docId}` | `title`, `createdAt`, `updatedAt`, `authorId`, `authorName` |
| `documents/{docId}/cells` | `{cellId}` | `raw`, `computed`, `updatedBy`, `updatedAt`, `format?` |

### Realtime Database

```
presence/{docId}/{odId}: { name, color, lastSeen }
```

---

## Formula Reference

| Formula | Example | Description |
|---|---|---|
| `=SUM(range)` | `=SUM(A1:A5)` | Sum of range |
| `=AVERAGE(range)` | `=AVERAGE(B1:B10)` | Average of range |
| `=MIN(range)` | `=MIN(C1:C5)` | Minimum value |
| `=MAX(range)` | `=MAX(D1:D5)` | Maximum value |
| `=COUNT(range)` | `=COUNT(A1:A10)` | Count of cells |
| Arithmetic | `=A1+B1*2` | Cell reference math |

---

## Tech Stack

- **Next.js 14+** (App Router)
- **TypeScript** (strict mode, zero errors)
- **Tailwind CSS** v4
- **Firebase** (Firestore + Auth + Realtime Database)
- **Vercel** (deployment target)

---

## License

MIT
