# Nikhil Kanojiya — Graphic Design Portfolio

A full-stack, glassmorphic portfolio web application built with **Node.js**, **Express**, and **Tailwind CSS** to showcase the graphic design work of **Nikhil Kanojiya** (Adobe Photoshop, Adobe Illustrator, and Canva). Designed to scale smoothly for **200+ projects** with server-side pagination, bulk image uploads, instant Gmail inquiry alerts, and a hidden, rate-limited admin dashboard.

## Features

- **Glassmorphic UI & Dark Mode**: Frosted-glass cards and navigation over ambient mesh gradients, with persistent Light/Dark mode switching (`localStorage`) and responsive layouts across desktop, tablet, and mobile.
- **Built for 200+ Works**: Server-side pagination (`Load More Works`), live category counts, search, tool filters, a **Featured Only** toggle, and a **Cards / 5-Column Wall Grid** switcher.
- **Interactive Before/After Photoshop Breakdown**: Smoothly animated preset buttons (**Raw Plate**, **50 / 50 Split**, **Final Composite**) with instant manual drag support.
- **Project Scope Estimator & Inquiry System**: Interactive INR (`₹`) scope estimator that pre-fills the contact form, WhatsApp direct CTA, and formatted HTML email notifications sent via Gmail SMTP whenever a client submits an inquiry.
- **Private Admin Dashboard**: Zero public admin links on the frontend, configurable secret `ADMIN_PATH`, `bcryptjs` password hashing, `HttpOnly` JWT cookies, `helmet` security headers, and brute-force rate limiting.
- **Bulk Upload & Portfolio Management**: Upload single multi-slide case studies (up to 10 images) or batch-upload up to 30 designs at once, toggle featured works, manage client inquiries, edit public contact details, and send a test SMTP email from the dashboard.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, Tailwind CSS (Play CDN + `darkMode: 'class'`), Vanilla ES Modules (`public/js/`) |
| **Backend** | Node.js, Express 4, Multer (file uploads), Nodemailer (Gmail SMTP) |
| **Security** | `helmet`, `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `express-rate-limit`, `dotenv` |
| **Storage** | File-based JSON (`data/projects.json`, `data/inquiries.json`, `config/contact.json`) + local `public/uploads/` |

## Project Structure

```text
nikhil-kanojiya-portfolio/
├── config/
│   ├── auth.js                # JWT verification & cookie middleware
│   └── contact.json           # Public contact details & social/WhatsApp links
├── data/
│   ├── projects.json          # Portfolio projects database
│   └── inquiries.json         # Client inquiries (gitignored — private)
├── middleware/
│   ├── rateLimiters.js        # Login & inquiry brute-force rate limiters
│   └── upload.js              # Multer image upload & validation rules
├── private/
│   ├── admin.html             # Hidden admin dashboard page
│   ├── admin.css              # Admin styles
│   └── admin.js               # Admin client logic (bulk upload, inquiries, profile)
├── public/
│   ├── css/styles.css         # Glassmorphism, animations & responsive styles
│   ├── images/                # Optimized starter portfolio & before/after images
│   ├── js/
│   │   ├── tailwind-config.js # Tailwind class-based dark mode config
│   │   ├── app.js             # App entry point & theme toggle
│   │   ├── gallery.js         # Paginated gallery, filters, wall view & lightbox
│   │   ├── components.js      # Smooth Before/After slider, estimator & FAQ
│   │   └── contact.js         # Inquiry form submission & profile hydration
│   ├── uploads/               # Uploaded portfolio artwork
│   └── index.html             # Public portfolio frontend
├── routes/
│   ├── authRoutes.js          # Login, logout & session check
│   ├── profileRoutes.js       # Public/admin contact profile endpoints
│   ├── projectRoutes.js       # Paginated projects, bulk upload, likes & feature toggle
│   └── inquiryRoutes.js       # Client inquiries & Gmail SMTP test endpoint
├── utils/
│   ├── db.js                  # Safe JSON file read/write helpers
│   ├── hashPassword.js        # CLI utility to generate bcrypt password hashes
│   └── mailer.js              # Nodemailer HTML email alert sender
├── .env.example               # Environment variable template
├── .gitignore                 # Excludes secrets, node_modules & private inquiries
├── package.json
└── server.js                  # Express app entry point
```

## Getting Started (Local Setup)

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18+ LTS recommended)
- A Gmail account with **2-Step Verification** enabled (for inquiry email notifications)

### 2. Install Dependencies

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
npm install
```

### 3. Generate Your Admin Password Hash

Never store a plain-text password in `.env`. Generate a `bcrypt` hash with:

```bash
npm run hash-password -- "YourStrongPassword123!"
```

Copy the generated `$2a$12$...` string for the next step.

### 4. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```env
PORT=3000
NODE_ENV=development

# Secret URL path for the admin dashboard (default: /admin)
ADMIN_PATH=/your-secret-admin-path

# Long random string for signing HttpOnly JWT cookies
JWT_SECRET=replace_with_a_long_random_secret_key

# Output from: npm run hash-password -- "YourStrongPassword123!"
ADMIN_PASSWORD_HASH=

# Gmail SMTP Alerts (use a 16-character Google App Password without spaces)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=yourgmail@gmail.com
SMTP_PASS=your16charapppassword
NOTIFY_EMAIL=yourgmail@gmail.com
```

> **Gmail App Password Setup**: Turn on 2-Step Verification in your Google Account, visit **Google Account → Security → App Passwords**, create an app password named `Portfolio`, and paste the 16-character code (without spaces) into `SMTP_PASS`.

### 5. Run the Server

```bash
# Development mode (auto-restarts on file changes)
npm run dev

# Production mode
npm start
```

- **Public Portfolio**: `http://localhost:3000`
- **Admin Dashboard**: `http://localhost:3000<ADMIN_PATH>` (e.g. `http://localhost:3000/your-secret-admin-path`)

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `GET` | `/api/profile` | Public | Fetch public contact details & links |
| `PUT` | `/api/profile` | Admin | Update contact details in `config/contact.json` |
| `GET` | `/api/projects` | Public | Paginated projects (`page`, `limit`, `category`, `tool`, `q`, `featuredOnly`) |
| `POST` | `/api/projects` | Admin | Create a single project (up to 10 images) |
| `POST` | `/api/projects/bulk` | Admin | Bulk upload up to 30 artwork files at once |
| `PATCH` | `/api/projects/:id/like` | Public | Increment project appreciation count |
| `PATCH` | `/api/projects/:id/feature` | Admin | Toggle featured status on a project |
| `DELETE` | `/api/projects/:id` | Admin | Delete a project |
| `POST` | `/api/inquiries` | Public | Submit a client inquiry (rate-limited + sends Gmail alert) |
| `GET` | `/api/inquiries` | Admin | List received client inquiries |
| `POST` | `/api/inquiries/test-email` | Admin | Send a test email to verify Gmail SMTP settings |
| `PATCH` | `/api/inquiries/:id` | Admin | Update inquiry status (e.g. Read / Replied) |
| `DELETE` | `/api/inquiries/:id` | Admin | Delete an inquiry |
| `POST` | `/api/auth/login` | Public | Authenticate admin & set `HttpOnly` JWT cookie (rate-limited) |
| `POST` | `/api/auth/logout` | Public | Clear admin session cookie |
| `GET` | `/api/auth/me` | Admin | Verify active admin session |

## Deployment (Render)

1. Push your repository to GitHub (keep `.env`, `node_modules/`, and `data/inquiries.json` ignored in `.gitignore`).
2. Create a new **Web Service** on [Render](https://render.com/) connected to your GitHub repo:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add all variables from your local `.env` (`NODE_ENV=production`, `ADMIN_PATH`, `JWT_SECRET`, `ADMIN_PASSWORD_HASH`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFY_EMAIL`) under **Environment → Environment Variables**.
4. **Note on Free-Tier Storage**: Render's free tier uses ephemeral disk storage, which resets on redeploy or restart. Upload your portfolio images locally via Bulk Upload, commit `public/uploads/` and `data/projects.json` to your repository, and redeploy—or connect an external image host such as Cloudinary for live mobile uploads.

## Security Notes

- **Never commit `.env` or `data/inquiries.json`** to GitHub.
- Verify staged files with `git status` before every push.
- Use a long, random `JWT_SECRET` and a non-obvious `ADMIN_PATH` in production.

## License

ISC
