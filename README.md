# Graduate Application Tracker 研究生申请追踪器

A local-first graduate application tracker built with React, Vite, Node.js, and SQLite. Keep your grad school applications organized — all in one place.

本项目是一个采用 React、Vite、Node.js 及 SQLite 打造的本地化研究生申请追踪系统。它将所有院校的申请信息集中存储于本地，帮助你高效管理申请进度、材料与截止日期，实现一站式、全流程的统筹规划。

---

## 📖 Overview

Applying to graduate school is stressful. Between researching programs, writing essays, requesting recommendation letters, and tracking deadlines, things can quickly become overwhelming.

**Graduate Application Tracker** helps you take control of your application season. It provides a clean, intuitive dashboard where you can:

- Add and organize all your target schools and programs
- Track application status at a glance
- Never miss a deadline with clear date visibility
- Manage required documents for each application
- Keep personal notes and reflections

All your data stays **local** — no cloud uploads, no privacy concerns.

---

## 📁 Directory Structure

```
Graduate Application Tracker/
│
├── data/                                 # 📂 User data (kept separate)
│   ├── schools.json                      # Sample data only (sanitized)
│   └── .gitkeep
│
├── scripts/
│   └── dev-all.mjs                       # Runs frontend + backend together
│
├── server/                               # Backend API
│   ├── index.mjs                         # Node.js HTTP server
│   └── data/
│       ├── .gitignore
│       └── README.md
│
├── src/                                  # Frontend React app
│   ├── components/
│   │   └── App.tsx                       # Main app component
│   ├── data.ts                           # Static constants
│   ├── index.css                         # Global styles
│   ├── main.tsx                          # React entry point
│   ├── store.ts                          # Zustand state store
│   ├── types.ts                          # TypeScript types
│   ├── utils.ts                          # Helper functions
│   └── workspaceData.ts                  # Workspace sample data
│
├── .gitignore
├── README.md
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| **Frontend** | React 18 + Vite + TypeScript + Tailwind CSS |
| **State Management** | Zustand |
| **Backend** | Node.js (built-in HTTP server) |
| **Database** | SQLite |
| **Data** | JSON (schools.json) |
| **Dev Tools** | npm + concurrently |

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 📋 **Application Tracking** | Add, edit, and delete graduate school applications |
| 📊 **Status Management** | Track progress: Not Started → Submitted → Interview → Accepted / Rejected |
| 📅 **Deadline Monitoring** | Keep track of important dates for each program |
| 📎 **Document Checklist** | Manage required materials (transcripts, recommendation letters, SOP, etc.) |
| ✏️ **Personal Notes** | Add notes to each application (interview insights, research interests, etc.) |
| 🔒 **Local-First** | All data stored locally in SQLite — no external servers |
| 🎨 **Modern UI** | Clean, responsive design with Tailwind CSS |

---

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or later)
- npm (v7 or later)

### Installation

```bash
# Navigate to project directory
cd "Graduate Application Tracker"

# Install dependencies
npm install

# Start development environment
npm run dev
```

### Access the Application

| Service | URL |
|---|---|
| **Frontend** | http://localhost:5173/ |
| **API Server** | http://127.0.0.1:4173/api/health |

The `dev-all.mjs` script runs both servers concurrently.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/applications` | Get all applications |
| `GET` | `/api/applications/:id` | Get a single application |
| `POST` | `/api/applications` | Create a new application |
| `PUT` | `/api/applications/:id` | Update an application |
| `DELETE` | `/api/applications/:id` | Delete an application |

*Refer to `server/index.mjs` for full implementation details.*

---

## 📂 Data & Privacy

The `data/` folder is kept **separate** from application code to clearly separate program logic from user data.

```
data/
└── schools.json          # Sample data only — no real applicant information
```

| | Application Code | Data Directory |
|---|---|---|
| **Path** | `src/`, `server/`, `scripts/` | `data/` |
| **Contains** | Source code, configurations | `schools.json` |
| **Real data allowed?** | ❌ No | ⚠️ Sample only in repo / local only for real data |
| **Git tracked?** | ✅ Yes | ⚠️ With sample data only |

### ⚠️ Important Privacy Note

- ✅ The `data/schools.json` file in this repository contains **fake sample data only**
- ❌ **Never commit real applicant information** to version control
- 🔒 Your real data stays on your local machine only
- 📦 **Regularly back up** your SQLite database and `data/` folder

---

## 🔭 Future Roadmap

- [ ] **User Authentication** — Multi-user support with login
- [ ] **Export / Import** — CSV, PDF export of application data
- [ ] **Email Reminders** — Deadline notifications via email
- [ ] **Advanced Filtering** — Filter by status, deadline, institution
- [ ] **Dark Mode** — Light/dark theme toggle
- [ ] **Analytics Dashboard** — Acceptance rates, application statistics
- [ ] **Encrypted Cloud Backup** — Optional secure cloud sync

---

## 🙏 Acknowledgements

- [React](https://react.dev/) — UI library
- [Vite](https://vitejs.dev/) — Build tool
- [Tailwind CSS](https://tailwindcss.com/) — CSS framework
- [Zustand](https://zustand-demo.pmnd.rs/) — State management
- [SQLite](https://www.sqlite.org/) — Embedded database

---

## 📄 License

This project is for educational and personal use. When using real application data, please comply with your institution's data privacy policies.

---

*Built with ❤️ for the graduate school application season.*

---

