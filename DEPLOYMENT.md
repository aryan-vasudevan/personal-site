# Deployment Guide

## Railway Deployment (Recommended)

### Prerequisites
- GitHub account
- Railway account ([railway.app](https://railway.app))
- Push your code to GitHub

### Step-by-Step Deployment

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Create Railway Project**
   - Go to [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure Environment Variables**
   In Railway dashboard, add these variables:
   ```
   NODE_ENV=production
   BASE_URL=https://your-app-name.up.railway.app
   ```

4. **Deploy**
   - Railway will automatically detect your project
   - Build command: `npm run build`
   - Start command: `npm start`
   - It will auto-deploy!

5. **Get Your URL**
   - Railway will provide a URL like: `https://your-app-name.up.railway.app`
   - Copy this URL

6. **Update BASE_URL**
   - In Railway settings, update `BASE_URL` to your actual Railway URL
   - Redeploy if needed

### For Frontend-Only Deployment (Vercel)

If you want to deploy frontend separately:

1. **Deploy Frontend to Vercel**
   ```bash
   cd client
   npx vercel
   ```

2. **Set Environment Variable**
   ```bash
   vercel env add VITE_API_URL
   # Enter your Railway backend URL
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

## Environment Variables

### Backend (.env in server/)
```env
PORT=3001
BASE_URL=https://your-backend-url.railway.app
NODE_ENV=production
```

### Frontend (.env in client/)
```env
VITE_API_URL=https://your-backend-url.railway.app
```

## Troubleshooting

### Images not loading
- Check BASE_URL in Railway is correct
- Ensure `/server/public` folder is included in deployment

### API calls failing
- Verify VITE_API_URL is set correctly
- Check CORS settings in server.js
- Ensure Railway backend is running

### Build fails
- Check build logs in Railway
- Verify all dependencies are in package.json
- Ensure Node version compatibility

## Post-Deployment Checklist

- [ ] Test the gallery and the GitHub/Resume links
- [ ] Verify images load correctly
- [ ] Check dark mode toggle works
- [ ] Test on mobile devices
- [ ] Verify snowflakes appear in dark mode (desktop only)
- [ ] Test modal gallery functionality

## Photos from Google Drive

The gallery (and art) photos come from a public Google Drive folder, so adding
a photo is just uploading it to Drive. New uploads show up within ~10 minutes.

### One-time setup
1. In Drive, create a folder for the site with two subfolders named `gallery`
   and `art`. Share the parent folder as **Anyone with the link → Viewer**.
2. Copy the parent folder's ID from its URL
   (`drive.google.com/drive/folders/<FOLDER_ID>`).
3. In [Google Cloud Console](https://console.cloud.google.com), create a
   project, enable the **Google Drive API**, and create an **API key**
   (APIs & Services → Credentials). Restrict it to the Drive API.
4. In Railway, add the variables:
   ```
   GOOGLE_API_KEY=<your key>
   DRIVE_FOLDER_ID=<folder id>
   ```
   For local dev, put the same two lines in `server/.env`.

Photos are ordered by filename (1, 2, … 10), so number them to set the order. Any image format works, including iPhone HEIC.
Without these variables the site falls back to the images listed in
`server/data/content.json`.
