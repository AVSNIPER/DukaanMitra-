# DukaanMitra (दुकानमित्र) — AI-Powered Business Partner for Every Kirana Store

**Registered Shop Owner:** Amit Kushwaha  
**Store Name:** Amit Kushwaha Kirana Store (`amitkushwaha@upi`)  
**Core Principle:** *Voice First · Simple Interface · Reliable Business Management*

---

## 1. Project Overview

**DukaanMitra** is an Android-first, voice-based business partner built specifically for Indian kirana (neighborhood grocery) store owners. It transforms traditional paper-notebook (*bahi-khata*) shop management into a natural conversational experience where shopkeepers can speak in their preferred language to record udhaar, track which day a customer bought which item and at what price (`₹`), collect payments, check daily sales, monitor low-stock inventory, and send WhatsApp reminders.

---

## 2. Key Features

### A. Multi-Language Full Interface & Voice Support (`भाषा चुनें`)
- Instant one-tap full interface localization and voice recognition across **8 Indian languages**:
  - **हिंदी (Hindi)** — Full Devanagari interface
  - **English** — Full English interface
  - **Hinglish** — Natural Hindi-English code-switching
  - **मराठी (Marathi)**
  - **ਪੰਜਾਬੀ (Punjabi)**
  - **भोजपुरी (Bhojpuri)**
  - **தமிழ் (Tamil)**
  - **తెలుగు (Telugu)**
- Understands natural spoken sentences across regional accents (Uttar Pradesh, Bihar, Maharashtra, Punjab, and South India), such as:
  - *"Rahul Sharma ko 500 rupaye ka udhaar diya."*
  - *"Aaj kitni sale hui?"*
  - *"Dukaan mein kitna Maggi stock bacha hai?"*
  - *"Priya Verma ne 300 rupaye jama kiye."*

### B. Voice-First Conversational Assistant & 6-Step Safety Workflow
- **Prominent "Speak to DukaanMitra" Microphone Hero** + **Simulated Phone Call Mode** with live transcripts, speaker/mute controls, and quick spoken demo scenarios.
- **Strict 6-Step Financial Safety Pipeline**:
  `Understand → Validate → Confirm → Save → Verify → Respond`
- **Zero-Guesswork Duplicate Customer Disambiguation**:
  - When two customers share the same name (e.g., *Rahul Sharma — Gandhi Road* vs. *Rahul Sharma — Station Road*), DukaanMitra never guesses randomly; it asks for locality/mohalla or last 4 digits of the phone number.
- **2-Retry Noisy Shop Floor Fallback**:
  - If background traffic/shop noise is detected, prompts *"Maaf kijiye, thoda shor hai. Kripya dobara boliye"* up to 2 retries before automatically opening manual text input.

### C. Smart Digital Khata & Day-Wise Item + Price Breakdown (`दिन + सामान + ₹ कीमत`)
- **Day & Date of Purchase (`किस दिन और तारीख को सामान खरीदा`)**:
  - Every customer transaction displays the localized **Day of the Week, Date, and Time** (e.g., `शनिवार, 28 Nov 2026 · 09:42 PM` / `Saturday, 28 Nov 2026`).
  - Shopkeepers can select the exact purchase date/day when recording an entry.
- **Itemized Substance / Object & Individual Rupee Price Ledger (`कौन-सा सामान और कितने ₹ कीमत`)**:
  - Every Udhaar transaction displays an itemized breakdown table of:
    1. **Purchased Item / Substance (`खरीदा गया सामान`)**
    2. **Quantity × Unit Rate (`मात्रा × ₹ दर`)**
    3. **Line Item Price in Rupees (`₹ कीमत`)**
  - Interactive **Item & Price Builder** inside the *Udhaar Diya (+₹)* modal lets shopkeepers quick-tap products from the shop catalog (auto-filling each item's real rupee price) or add custom items with quantity and price (`₹`), automatically summing the total Udhaar amount.

### D. Customer Management (Add, Edit Details, Delete, Duplicate Protection)
- **Add New Customer**: Enforces unique 10-digit phone number and Name + Locality/Mohalla validation so duplicate records are never created accidentally.
- **Edit Customer Details (`जानकारी बदलें`)**: Update any customer's **Name**, **Address / Mohalla (Locality)**, or **10-Digit Mobile Number** directly from their Khata profile while preserving all transaction history.
- **Delete Customer (`हटाएं`)**: Safely delete a customer account and its associated ledger entries after explicit confirmation.

### E. Share via WhatsApp & SMS Preview (`WhatsApp से भेजें`)
- Built-in **Share via WhatsApp** modal on every customer's Khata detail screen with two ready-to-send templates signed by **Amit Kushwaha (Amit Kushwaha Kirana Store)**:
  1. **Payment Reminder**: Polite Hindi/Hinglish reminder with pending balance and UPI ID (`amitkushwaha@upi`).
  2. **Balance Summary**: Current balance plus recent transactions showing the **day of the week, date, and itemized objects with their individual prices in ₹**.
- Includes one-tap **Copy Text**, **SMS Preview**, and direct `https://wa.me/91...` launch.

### F. Inventory Management (`Stock Register`)
- Track available stock quantities, units (`packets`, `kg`, `bags`, `bottles`, `pouches`, `tubes`), selling prices (`₹`), and minimum stock thresholds.
- Automatic **Low-Stock Alerts (`Kam Stock Alert`)** highlighted in crimson when stock falls at or below threshold.
- Voice and manual search across English and Hindi product aliases.

### G. Sales Dashboard (`Sales & Munafa`)
- Live daily sales total broken down by **Cash**, **UPI / QR**, and **Bill Count**.
- **7-Day Sales Trend Bar Chart** and automated business insights in simple language.

### H. Offline Mode & Safe Idempotent Sync Queue
- Works even during unstable internet connections by queuing operations (`ADD_UDHAAR`, `RECORD_PAYMENT`, `ADD_SALE`, `UPDATE_STOCK`) in `localStorage` with unique `operationUuid` keys.
- When back online, syncing guarantees **zero duplicate financial transactions**.

---

## 3. Repository Structure

```text
├── server.ts                         # Express backend API + JSON persistence + Gemini NLU route
├── src/
│   ├── App.tsx                       # Main responsive application shell & voice state machine
│   ├── types.ts                      # TypeScript domain models (Customer, KhataTransaction, Product, Sale)
│   ├── components/
│   │   ├── VoiceWorkspace.tsx        # Live conversational assistant & 6-step workflow UI
│   │   ├── KhataModule.tsx           # Smart Digital Khata, Day-wise Item+Price ledger, WhatsApp, Edit/Delete
│   │   ├── InventoryModule.tsx       # Stock Register & low-stock alerts
│   │   ├── SalesDashboardModule.tsx  # Daily sales, 7-day trend chart & insights
│   │   ├── SimulatedCallModal.tsx    #Hands-free phone call assistant mode
│   │   └── OfflineBanner.tsx         # Offline status & idempotent sync queue banner
│   └── utils/
│       ├── i18n.ts                   # Full UI translations (Hindi, English, Hinglish + 5 regional languages)
│       ├── itemizedPurchase.ts       # Weekday/date formatter & itemized object + price calculator
│       ├── whatsapp.ts               # WhatsApp wa.me link & Amit Kushwaha Kirana Store message templates
│       ├── customerValidation.ts     # Customer name/locality/phone validation & duplicate prevention
│       ├── voiceEngine.ts            # Local bilingual Hinglish/Hindi NLU intent & amount parser
│       ├── speech.ts                 # Browser Web Speech API recognition & TTS synthesis
│       └── format.ts                 # Indian Rupee (₹) & timestamp formatting
└── app/src/main/java/com/dukaanmitra/app/  # Native Android (Kotlin + Jetpack Compose + Room DB) source
```

---

## 4. Getting Started (Local Development)

### Prerequisites
- **Node.js** 20+ and **npm**

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables (Optional for Gemini Cloud NLU)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
*(Note: DukaanMitra includes a deterministic local bilingual Hindi/Hinglish/English NLU engine, so all voice commands work out-of-the-box even without an external API key or internet connection.)*

### 3. Run the Application (Port 3000)
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 5. Running Unit Tests & Type Verification

Run the automated unit test suite (`node:test` via `tsx`) covering multi-language translations, day-wise itemized purchase & price resolution, WhatsApp message formatting, and customer duplicate validation:

```bash
npx tsx --test src/utils/itemizedPurchase.test.ts src/utils/i18n.test.ts src/utils/whatsapp.test.ts src/utils/customerValidation.test.ts
```

Run TypeScript type checking and production build:

```bash
npm run lint
npm run build
```
