# Ultimate DevOps Interview Mastery Bundle — Full Stack App

> Production-ready full-stack web app to sell DevOps interview PDFs. ₹159 price, QR payment, Telegram admin approval, secure download.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, Framer Motion, Zustand |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Free Tier) |
| Auth | JWT (Bearer token + HTTP-only cookie) |
| Payment | UPI QR + UTR manual verification |
| Notifications | Telegram Bot API (inline keyboard) |
| Queue | BullMQ + Redis |
| Reverse Proxy | Nginx |
| Containers | Docker Compose |

---

## Quick Start (Local Development)

### Prerequisites

- Node.js 20+
- MongoDB Atlas account (free)
- Redis (local or upstash.io free)
- Telegram Bot Token + Admin Chat ID

---

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd devops-bundle
```

### 2. Environment Variables

**Backend** — copy `.env.example` to `backend/.env`:

```bash
cp .env.example backend/.env
```

Fill in:

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/devops-bundle

JWT_SECRET=your-random-64-char-secret-string-here
JWT_EXPIRES_IN=7d

REDIS_URL=redis://localhost:6379

TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrSTUvwxYZ
TELEGRAM_ADMIN_CHAT_ID=123456789

ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=YourStrongPassword123!

BUNDLE_FILE_PATH=./uploads/bundle/bundle.zip
MAX_DOWNLOADS=3
```

**Frontend** — copy `.env.example` to `frontend/.env.local`:

```bash
cp .env.example frontend/.env.local
```

Fill in:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_QR_IMAGE_URL=/qr.png
```

---

### 3. Place Your Files

#### UPI QR Code
Place your UPI QR code image at:
```
frontend/public/qr.png
```

#### Bundle ZIP
Place your PDF bundle ZIP at:
```
backend/uploads/bundle/bundle.zip
```

Create the ZIP from your 11 PDFs:
```bash
cd your-pdfs-folder
zip -r bundle.zip *.pdf
cp bundle.zip ../devops-bundle/backend/uploads/bundle/
```

---

### 4. Install Dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 5. Seed Admin User

```bash
cd backend && npm run seed
```

This creates the admin user with credentials from your `.env`.

### 6. Start Development Servers

**Terminal 1 — Backend:**
```bash
cd backend && npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend && npm run dev
```

Open: http://localhost:3000

---

## Telegram Bot Setup

1. Message [@BotFather](https://t.me/BotFather) on Telegram
2. Create a new bot: `/newbot`
3. Copy the token → `TELEGRAM_BOT_TOKEN`
4. Get your Chat ID: Message [@userinfobot](https://t.me/userinfobot)
5. Copy your chat ID → `TELEGRAM_ADMIN_CHAT_ID`

When a user submits payment, you'll receive a Telegram message with:
- **✅ Approve** button → instantly unlocks user's dashboard
- **❌ Reject** button → marks payment as rejected

---

## Docker Compose (Production)

```bash
# Copy and fill environment files
cp .env.example backend/.env
cp .env.example frontend/.env

# Build and start all services
docker compose up -d

# Scale backend for high traffic
docker compose up -d --scale backend=3

# View logs
docker compose logs -f backend

# Stop
docker compose down
```

### Services
- **nginx** → Port 80 (reverse proxy)
- **backend** → Port 5000 (internal)
- **frontend** → Port 3000 (internal)
- **redis** → Port 6379 (internal)

---

## Deployment

### Frontend → Vercel (Free)

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import repository
4. Root directory: `frontend`
5. Add environment variables from `frontend/.env.example`
6. Deploy

### Backend → Render (Free)

1. Go to [render.com](https://render.com)
2. New → Web Service
3. Connect GitHub repo
4. Root directory: `backend`
5. Build command: `npm install`
6. Start command: `npm start`
7. Add environment variables from `backend/.env.example`
8. Deploy

> **Important**: On Render free tier, add a persistent disk at `/app/uploads` to preserve your bundle ZIP and screenshots.

### Redis → Upstash (Free)

1. Go to [upstash.com](https://upstash.com)
2. Create Redis database
3. Copy connection URL → `REDIS_URL` in backend env

---

## API Endpoints

### Auth
```
POST /api/auth/register     - Register user
POST /api/auth/login        - Login
POST /api/auth/logout       - Logout
GET  /api/auth/me           - Get current user
GET  /api/auth/refresh      - Refresh user data
```

### Payment
```
POST /api/payment/submit    - Submit payment (UTR + screenshot)
GET  /api/payment/status    - Get latest payment status (poll every 3s)
GET  /api/payment/history   - Get payment history
```

### Download
```
GET  /api/download/bundle   - Stream download (auth + paid + limit check)
GET  /api/download/info     - Get download count & info
```

### Admin
```
POST  /api/admin/login               - Admin login
POST  /api/admin/logout              - Admin logout
GET   /api/admin/stats               - Dashboard stats
GET   /api/admin/users               - All users (search, filter, paginate)
GET   /api/admin/payments            - All payments (status filter, paginate)
PATCH /api/admin/payments/:id/approve - Approve payment
PATCH /api/admin/payments/:id/reject  - Reject payment
```

### Health
```
GET /health   - Health check
GET /ready    - Readiness probe
GET /live     - Liveness probe
```

---

## Security Features

- JWT Bearer token authentication
- Bcrypt password hashing (rounds: 12)
- Helmet.js HTTP security headers
- Rate limiting per IP (auth: 10/15min, api: 100/15min, download: 5/hr)
- CORS strict origin whitelist
- File download security — never exposes real file path
- PDFs served as streaming download, not static URL
- Max 3 downloads per user per purchase
- Multer file upload validation (images only, 5MB max)
- Zod request validation

---

## Project Structure

```
devops-bundle/
├── docker-compose.yml
├── .env.example
├── nginx/
│   └── nginx.conf
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── server.js
│       ├── config/           db.js, redis.js
│       ├── models/           User, Payment, Download, Admin
│       ├── middleware/       auth, adminAuth, rateLimiter, errorHandler
│       ├── controllers/      auth, payment, download, admin
│       ├── routes/           auth, payment, download, admin
│       ├── telegram/         bot.js (inline keyboard approve/reject)
│       ├── queues/           paymentQueue.js (BullMQ)
│       ├── utils/            helpers.js
│       ├── scripts/          seedAdmin.js
│       └── uploads/          bundle/, screenshots/
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── next.config.ts
    ├── tailwind.config.ts
    └── src/
        ├── app/
        │   ├── layout.tsx, page.tsx, globals.css
        │   ├── (auth)/login, register
        │   ├── dashboard/
        │   ├── payment/
        │   └── admin/
        ├── components/
        │   ├── landing/      Hero, Stats, Topics, PreviewQuestions, WhyBuy, Testimonials, FAQ
        │   ├── Navbar, Footer, StickyBuyButton
        │   └── ui/
        ├── lib/              api.ts, utils.ts
        ├── store/            authStore.ts (Zustand)
        └── types/            index.ts
```

---

## User Flow

```
1. User lands on homepage
2. Clicks "Buy Now ₹159"
3. Creates free account (register)
4. Redirected to /payment
5. Scans UPI QR code, pays ₹159
6. Fills UTR + Transaction ID (+ optional screenshot)
7. Submits → Telegram notification sent to admin
8. Redirected to /dashboard
9. Dashboard shows "Waiting for verification..." (polls every 3s)
10. Admin clicks ✅ Approve in Telegram
11. User's dashboard instantly shows Download button
12. User downloads bundle (max 3 times)
```

---

## MongoDB Backup

For MongoDB Atlas free tier, automated backups are available in Atlas UI.

For manual backup:

```bash
mongodump --uri="$MONGODB_URI" --out=./backup/$(date +%Y%m%d)
```

---

## Support

For issues: trenddecoded769@gmail.com
