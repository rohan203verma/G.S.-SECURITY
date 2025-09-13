
# G. S. SECURITY SERVICES - Full-Stack Site

**Tech**: Node.js (Express) + Static Frontend (HTML/CSS/JS)

## Quick Start
1. Install Node.js (v16+ recommended).
2. In a terminal:
   ```bash
   cd gs-security-services-site
   npm install
   npm run start
   ```
3. Open http://localhost:3000

## (Optional) Email for Contact Form
Set these environment variables before `npm run start` to forward inquiries to your email:
- SMTP_HOST
- SMTP_PORT (e.g., 587)
- SMTP_USER
- SMTP_PASS
- TO_EMAIL

Example (PowerShell):
```
$env:SMTP_HOST="smtp.yourhost.com"
$env:SMTP_USER="no-reply@yourdomain.com"
$env:SMTP_PASS="********"
$env:TO_EMAIL="you@yourdomain.com"
npm run start
```

## Data
Submitted messages are saved in `data/messages.json`.
