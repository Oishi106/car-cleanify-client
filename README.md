<div align="center">

<img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85" alt="CarCleanify Banner" width="100%" height="260" style="object-fit: cover; border-radius: 16px;" />

<br /><br />

# 🚗 CarCleanify — Modern Car Wash & Detailing Platform

**Full-Stack Car Detailing Studio, Live Bay Booking, E-Commerce Shop, Stripe Payments, Real-Time Socket.io Tracking & Gemini AI Advisor**

[![Live App](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://car-cleanify-tau.vercel.app)
[![Backend API](https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://car-cleanify-server.onrender.com/health)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Client_Repo-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Oishi106/car-cleanify-client)

</div>

---

## 🛠️ Tech Stack & Integrations

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS_4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
![DaisyUI](https://img.shields.io/badge/DaisyUI_5-1AD1A5?style=for-the-badge&logo=daisyui&logoColor=white)
![NextAuth](https://img.shields.io/badge/NextAuth.js-4C1D95?style=for-the-badge&logo=auth0&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io_Client-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe_Checkout-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Gemini_3.5_AI-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![jsPDF](https://img.shields.io/badge/jsPDF_Invoices-E11D48?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)

</div>

---

## 🌐 Live Links

| Resource | Link |
| :--- | :--- |
| 🚀 **Live Web Application** | [https://car-cleanify-tau.vercel.app](https://car-cleanify-tau.vercel.app) |
| ⚙️ **Backend API Server** | [https://car-cleanify-server.onrender.com](https://car-cleanify-server.onrender.com) |
| 📦 **Backend Repository** | [Oishi106/car-cleanify-server](https://github.com/Oishi106/car-cleanify-server) |

---

## ✨ Standout Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🤖 AI Detailing Advisor + Voice Dictation</h3>
      <ul>
        <li>Powered by <strong>Google Gemini 3.5 Flash</strong> (<code>/ai-advisor</code>).</li>
        <li>Supports <strong>Bangla (বাংলা)</strong> & <strong>English</strong> live Voice-to-Text dictation.</li>
        <li>Multimodal vehicle photo upload for scratch/stain diagnostics.</li>
        <li>Matches live MongoDB services & products with 1-click booking.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>💳 Stripe Online Checkout & PDF Invoices</h3>
      <ul>
        <li>Hosted <strong>Stripe Checkout</strong> flow (<code>/payment/success</code> & <code>/cancel</code>).</li>
        <li>Server-side session verification & transaction tracking.</li>
        <li>Downloadable branded <strong>PDF Receipts</strong> via <code>jsPDF</code>.</li>
        <li>Pay-later option directly from <strong>My Bookings</strong>.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📡 Real-Time Order Tracker & Slot Guard</h3>
      <ul>
        <li>5-stage visual progress bar (<code>Placed → Completed</code>).</li>
        <li>Zero-refresh updates & floating live toast via <strong>Socket.io</strong>.</li>
        <li>Studio bay capacity checks (<code>3 left / Full</code>) prevent overbooking.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>💬 Live Support Chat & Voice Notes</h3>
      <ul>
        <li>Real-time Member ↔ Admin support chat (<code>/dashboard/chat</code>).</li>
        <li>WhatsApp-style voice recording & waveform audio player.</li>
        <li>Live typing/recording indicators & booking reference tagging.</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🚘 Interactive Showroom UI</h3>
      <ul>
        <li>Smooth <strong>Before / After</strong> vehicle comparison slider.</li>
        <li><strong>360° Car Hotspot Zone Inspector</strong> on the Home page.</li>
        <li>Persistent Shop Cart synced between <code>localStorage</code> & MongoDB.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>📊 Obsidian Admin Console</h3>
      <ul>
        <li>Interactive <strong>Recharts</strong> revenue & fulfillment analytics.</li>
        <li>One-click <strong>Orders CSV Export</strong> for Excel/Sheets.</li>
        <li>Full Services & Shop CRUD with direct image file upload.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🧭 System Architecture

```mermaid
flowchart LR
    U[Next.js 16 Client on Vercel] -->|REST + JWT| S[Express API on Render]
    U <-->|WebSocket: Chat, Orders, Slots| S
    S --> M[(MongoDB Atlas)]
    S --> ST[Stripe Checkout API]
    S --> G[Google Gemini 3.5 AI]
```

---

## 📁 Project Structure

```text
car-cleanify-client/
├── middleware.js                          # Route guards (/dashboard, /admin, /services/booking)
├── next.config.mjs                        # Image remotePatterns configuration
└── src/
    ├── app/
    │   ├── api/auth/[...nextauth]/        # NextAuth credentials handler
    │   ├── (withCommonLayout)/            # Home, AI Advisor, Services, Booking, Shop, Payment, Blog, Team, Login
    │   ├── (withDashboardLayout)/         # Member Overview, My Bookings, Support Chat, Profile
    │   └── (withAdminLayout)/             # Admin Console (Analytics, Orders, CRUD, Chat, Users)
    ├── components/
    │   ├── admin/                         # AdminAnalyticsCharts, AdminChatPanel, ImageUploadField
    │   ├── chat/                          # ChatConversationView, VoiceMessageBubble
    │   ├── home/                          # CarHotspotInspector
    │   ├── providers/                     # AuthProvider (SessionExpiryWatcher, Cart, Toast, Chat)
    │   └── shared/                        # Navbar, Footer, CartDrawer, BeforeAfterSlider, OrderProgressStepper
    ├── context/CartContext.jsx            # Persistent guest + DB-synced shopping cart
    ├── hooks/                             # useChatSocket.js, useOrderSocket.js
    └── lib/                               # auth.js, invoicePdf.js, stripeCheckout.js, exportOrdersCsv.js
```

---

## ⚙️ Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Oishi106/car-cleanify-client.git
   cd car-cleanify-client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create `.env` in root**
   ```env
   NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_nextauth_secret_must_match_backend
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

---

<div align="center">
  Built with ❤️ by <strong>Mahmuda Afroz Oishi</strong> · <a href="https://car-cleanify-tau.vercel.app">Visit Live Site</a>
</div>
