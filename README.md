# Life Planner — Today & Tomorrow

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://life-plans.netlify.app)

🔗 **Live Website:** [https://life-plans.netlify.app](https://life-plans.netlify.app)

A full-stack productivity and life-planning application designed to help users plan **"what to do and how to do it"** for **Today** and **Tomorrow**, complete with step-by-step sub-tasks, chronological sorting, and customizable audio/push reminders.

---

## 📁 Project Structure

```text
life-planner/
├── backend/     # Node.js + Express + MongoDB (Mongoose) REST API
├── web/         # React + Vite + Tailwind CSS + Zustand + Web Audio alarm engine
├── frontend/    # React Native (Expo) cross-platform app (iOS, Android, Web)
├── netlify.toml # Netlify build configuration
├── render.yaml  # Render blueprint configuration
└── docker-compose.yml
```

---

## ✨ Key Features

- **Today & Tomorrow Views**: Dedicated tabs with live task counts and chronological time sorting.
- **"What & How to Do" Planning**: Add a task title, scheduled time, and dynamic actionable sub-task steps.
- **Customizable Reminders & Audio Buzzers**: Choose when to be notified (`0m` at exact time, `5m`, `15m`, or `30m` before) and select from Digital Alarm Buzz, Bell Chime, or Gentle Marimba tones (with snooze & dismiss controls on web, and Expo Notifications on mobile).
- **Zustand State Management**: Optimistic completion toggles and real-time sync with the backend API.
- **Express + MongoDB Backend**: REST API (`/api/tasks`) with automatic `mongodb-memory-server` fallback if a local MongoDB daemon isn't running.

---

## 🚀 Getting Started Locally

### 1. Backend (`backend/`)
```bash
cd backend
npm install
npm run dev
```
Runs at `http://localhost:5000`.

### 2. Web Dashboard (`web/`)
```bash
cd web
npm install
npm run dev
```
Set `VITE_API_URL` if connecting to a hosted backend API (defaults to `http://localhost:5000/api`).

### 3. Mobile App (`frontend/`)
```bash
cd frontend
npm install
npx expo start
```
