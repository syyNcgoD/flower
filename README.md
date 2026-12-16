# Atena's Secret Garden — باغ مخفی آتنا

A cinematic, interactive 3D botanical gift experience built in React, TypeScript, Three.js, React Three Fiber, and Web Audio API. Every botanical element—petals, stems, leaves, butterflies, wrapping paper, wax-sealed envelope, and ambient soundscape—is generated procedurally with zero backend services, zero tracking, and self-hosted Persian typography.

---

## 1. Installing Dependencies

Requires **Node.js 18+** (tested with Node 24) and **npm 9+**.

```bash
npm install
```

## 2. Running Locally

Start the Vite development server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. To test on a phone on the same Wi-Fi network, Vite exposes the local network URL automatically (`--host` is enabled in `vite.config.ts`).

## 3. Building the Production Version

Run TypeScript type-checking and build the optimized static production bundle into `dist/`:

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

## 4. Uploading the Repository to GitHub

1. Initialize a Git repository (if not already initialized):
   ```bash
   git init
   git add .
   git commit -m "Initial release: Atena's Secret Garden"
   ```
2. Create a new repository on [GitHub](https://github.com/new) (you can make it private; Vercel Hobby supports deploying private repositories).
3. Push your code:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```

## 5. Importing the Repository into Vercel

1. Sign in to [Vercel](https://vercel.com/) with your GitHub account.
2. Click **Add New... → Project**.
3. Select your GitHub repository and click **Import**.
4. Choose a project name (for example, check availability of `a-garden-for-atena`, `atena-secret-garden`, `atena-in-bloom`, or `a-little-moment-for-atena`).

## 6. Selecting the Vite Framework Preset

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`
- **Environment Variables:** None required.

## 7. Deploying the Website

Click **Deploy**. Vercel will build the static site and publish it to a free `*.vercel.app` URL on the Hobby plan (subject to Vercel Hobby plan usage limits).

> **Privacy Note:** This site sends `noindex, nofollow, noarchive` metadata and includes a disallow-all `robots.txt` to discourage search engine indexing, and collects zero analytics or personal data. However, a public Vercel URL is accessible to anyone who has the link—`noindex` is not access control.

## 8. Updating Atena's Messages or Palette Later

All visible Persian messages, chapter labels, recipient name, flower wishes, Easter egg whispers, and color palette tokens live in a single centralized configuration file:

- `src/config/experience.ts`

Edit any text, color hex, or flower species in `src/config/experience.ts`, commit, and push to GitHub—Vercel will automatically redeploy.
