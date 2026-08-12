# Venkateswara Backend

Node, Express, and MongoDB backend scaffold for BuyyTech.

## Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

## API

- `GET /api/health` - server and database status
- `GET /api/auth/demo-admins` - list seeded demo admin users
- `POST /api/auth/register` - register customer in MongoDB
- `POST /api/auth/login` - customer login from MongoDB
- `POST /api/auth/admin/login` - admin login from MongoDB
- `GET /api/auth/me` - get logged-in user profile
- `PUT /api/auth/me` - update logged-in user name and phone
- `GET /api/products` - list products
- `POST /api/products` - create product
- `GET /api/categories` - list categories
- `POST /api/categories` - create category
- `POST /api/enquiries` - create enquiry

## GridFS images

Product, category, and review uploads are stored in the MongoDB `media.files` and
`media.chunks` collections. Upload routes require the existing admin/customer JWT,
accept only validated JPG, PNG, WEBP, or GIF files, and enforce a 5 MB per-file limit.
Storefront images are streamed from `GET /api/media/:id`, including HTTP byte-range
support.

For a zero-downtime migration from legacy `/uploads` URLs:

```bash
# 1. Before deployment: copy old bytes into GridFS without changing document URLs.
node scripts/migrateUploadsToGridFs.js --copy-only --legacy-origin=https://api.buyytech.com

# 2. Deploy this backend so /api/media/:id is available.

# 3. Switch existing MongoDB references to their preloaded GridFS URLs.
npm run migrate:gridfs
```

The migration is idempotent and does not delete local files.
