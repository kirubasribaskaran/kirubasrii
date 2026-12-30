# Deployment Instructions — Fortuner Motors

## 1. MySQL 8.0 Database Setup
1. Start MySQL Server 8.0 and run `backend/schema.sql`:
   ```sql
   mysql -u root -p < backend/schema.sql
   ```
2. Configure `backend/.env`:
   ```env
   DJANGO_SECRET_KEY=<generate-50-char-random-secret>
   DJANGO_DEBUG=False
   DJANGO_ALLOWED_HOSTS=api.fortunermotors.in,localhost,127.0.0.1
   DB_ENGINE=mysql
   DB_NAME=fortuner_motors
   DB_USER=fortuner_app
   DB_PASSWORD=<strong-password>
   DB_HOST=127.0.0.1
   DB_PORT=3306
   CORS_ALLOWED_ORIGINS=https://fortunermotors.in
   ```

## 2. Django Backend Deployment
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .\.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_showroom
python manage.py collectstatic --noinput
gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers 3
```
*(On Windows production servers, use `waitress-serve --port=8000 config.wsgi:application` or run inside a Linux container.)*

## 3. Next.js Frontend Deployment
```bash
cd frontend
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=https://api.fortunermotors.in/api
npm ci
npm run build
npm run start -- -p 3000
```

## 4. Security Checklist
- Change `ADMIN_DEFAULT_PASSWORD` before running `seed_showroom` in production.
- Keep `DJANGO_DEBUG=False` and terminate TLS (HTTPS) via Nginx/Cloudflare in front of both port `3000` and port `8000`.
- Verify `/api/health/` returns `{"status": "ok", "database": "connected"}`.
