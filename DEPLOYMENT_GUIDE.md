# Production Deployment Guide: Life Planner

This guide provides step-by-step instructions to deploy the Life Planner application to production (Free Cloud & Container options).

---

## 🌟 Option 1: Free Cloud Deployment (Recommended)

### Step 1: Set up Cloud Database (MongoDB Atlas)
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) and create a free M0 cluster.
2. Under **Database Access**, create a user (e.g. `admin` and a password).
3. Under **Network Access**, add IP `0.0.0.0/0` (allow access from anywhere).
4. Click **Connect** -> **Drivers (Node.js)** and copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/life_planner?retryWrites=true&w=majority
   ```

### Step 2: Deploy Backend to Render or Railway
1. Push your repository to GitHub.
2. Sign up at [render.com](https://render.com).
3. Click **New +** -> **Web Service** and connect your GitHub repository.
4. Set the following settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. Under **Environment Variables**, add:
   - `MONGODB_URI` = *(Your MongoDB Atlas connection string)*
   - `NODE_ENV` = `production`
   - `PORT` = `5000`
6. Click **Deploy Web Service**. You will receive your live backend URL (e.g., `https://life-planner-api.onrender.com`).

### Step 3: Deploy Web Frontend to Vercel or Netlify
1. Sign up at [vercel.com](https://vercel.com).
2. Click **Add New Project** and select your GitHub repository.
3. Configure Project:
   - **Root Directory**: `web`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Under **Environment Variables**, add:
   - `VITE_API_URL` = `https://life-planner-api.onrender.com/api` *(your live backend URL)*
5. Click **Deploy**. Your web app is live!

---

## 🐳 Option 2: 1-Command Docker Deployment

If you have a VPS or server with Docker installed:
```bash
cd life-planner
docker compose up -d --build
```
Your full stack (MongoDB + Express Backend + Nginx Web) will be running automatically on ports `3000` and `5000`.

---

## 📱 Option 3: Deploy Mobile App (iOS & Android with Expo EAS)

To build standalone iOS `.ipa` and Android `.apk` / `.aab` packages:
1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```
2. In `life-planner/frontend`:
   ```bash
   eas login
   eas build:configure
   ```
3. Build for Android:
   ```bash
   eas build --platform android --profile preview
   ```
4. Build for iOS:
   ```bash
   eas build --platform ios --profile preview
   ```
