
/**
 * G. S. SECURITY SERVICES - Express backend
 * Features:
 *  - Serves static frontend from /public
 *  - Simple REST endpoints:
 *      GET  /api/clients
 *      GET  /api/strengths
 *      POST /api/contact      -> stores message to data/messages.json
 *  - (Optional) Email via Nodemailer if SMTP env vars are provided
 */
const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Simple in-file database for contact messages
const DATA_DIR = path.join(__dirname, 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(MESSAGES_FILE)) fs.writeFileSync(MESSAGES_FILE, '[]', 'utf-8');

// --- Data endpoints (static content) ---
const clients = [
  "FLEX FOODS LTD.", "IPCA LABORATORIES LTD.", "HYUNDAI INDIA LTD.", "HCL INFOSYSTEMS LTD. (NOKIA Division)",
  "NHAI", "WIPRO Group", "HONDA SCOOTERS", "DOON INTERNATIONAL SCHOOL",
  "SUMMER VALLEY SCHOOL", "BRIGHTLANDS SCHOOL", "SOUTH INDIAN BANK", "ORIENTAL INSURANCE CO. LTD."
];
const strengths = [
  "Undiluted quality at every stage",
  "Centrally coordinated monitoring system",
  "Dedicated and disciplined personnel",
  "Own training academy for ex-soldiers and recruits (security, vigilance, fire safety, management)"
];

app.get('/api/clients', (req, res) => {
  res.json({ clients });
});

app.get('/api/strengths', (req, res) => {
  res.json({ strengths });
});

// --- Contact endpoint ---
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: "Name, email, and message are required." });
    }

    const entry = {
      id: Date.now().toString(),
      name, email, phone: phone || "", message,
      createdAt: new Date().toISOString()
    };

    // Append to messages.json
    const prev = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
    prev.push(entry);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(prev, null, 2));

    // Optional email
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.TO_EMAIL) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      await transporter.sendMail({
        from: `"GS Security Website" <${process.env.SMTP_USER}>`,
        to: process.env.TO_EMAIL,
        subject: "New Contact Inquiry - GS Security",
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || ""}\nMessage: ${message}`,
      });
    }

    res.json({ ok: true, message: "Thanks! We'll get back to you shortly." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: "Server error. Please try again later." });
  }
});

// Fallback to index.html for unknown routes (for clean URLs)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`G. S. SECURITY SERVICES server running at http://localhost:${PORT}`);
});
