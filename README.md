<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:5A6B82,50:5E84EA,100:6EC6F5&height=200&section=header&text=LOAN%20TRACKER%20FRONTEND&fontSize=42&fontColor=ffffff&fontAlignY=38&desc=Customer%20and%20Staff%20Portals%20%7C%20Bilingual%20UI%20%7C%20Dark%20Mode&descAlignY=62&descSize=16&animation=fadeIn" width="100%" alt="Loan Tracker Frontend Banner" />
</div>



<div align="center"> <a href="https://git.io/typing-svg"> <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&duration=3000&pause=1000&color=2563EB&center=true&vCenter=true&width=720&lines=HTML5+%2B+CSS3+%2B+Vanilla+JavaScript+Loan+Management+UI;Customer+Portal+%26+Staff+Management+Split-Screen+Login;Live+Collections+Overview+%E2%80%A2+Khmer+%2F+English+%E2%80%A2+Dark+Mode" alt="Typing SVG" /> </a> </div>

<div align="center"> <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" /> <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" /> <img src="https://img.shields.io/badge/JAVASCRIPT-ES6+-334155?style=for-the-badge&logo=javascript&logoColor=F7DF1E" alt="JavaScript" /> <img src="https://img.shields.io/badge/JWT-RBAC%20AUTH-2563EB?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT Auth" /> <img src="https://img.shields.io/badge/I18N-KHMER%20%7C%20EN-0EA5E9?style=for-the-badge" alt="Bilingual Support" /> </div>

<br/>

<div align="center"> <a href="#-key-features"><img src="https://img.shields.io/badge/Features-0F172A?style=flat-square" alt="Features" /></a> <a href="#-architecture--data-flow"><img src="https://img.shields.io/badge/Architecture-2563EB?style=flat-square" alt="Architecture" /></a> <a href="#-user-roles--portal-routing"><img src="https://img.shields.io/badge/RBAC%20Matrix-1D4ED8?style=flat-square" alt="RBAC Matrix" /></a> <a href="#-api-integration"><img src="https://img.shields.io/badge/API%20Docs-0284C7?style=flat-square" alt="API Docs" /></a> <a href="#-quick-start"><img src="https://img.shields.io/badge/Setup-2563EB?style=flat-square" alt="Setup" /></a> <a href="#-design-system"><img src="https://img.shields.io/badge/Design%20System-334155?style=flat-square" alt="Design System" /></a> </div>

<br/>

## ✨ Key Features

| Module | Description |
| :--- | :--- |
| 🔐 **Split-Screen Portals** | Dedicated login experiences for **Customer Portal** (`customer-login.html`) and **Staff & Management Portal** (`login.html`) with role-scoped JWT auth (`loan_tracker_token`). |
| 📊 **Live Public Overview** | Real-time Collections Overview chart, Credit Officer (`CO`) count with avatar stack, and Capital KPI card powered by `GET /api/public/overview` with `USD`/`KHR` conversion. |
| 📝 **Customer Onboarding & Requests** | Interactive 3-step guide (*Apply & Borrow → Track Your Loan → Return Money Easily*), 2-tab Sign In / Register switcher, KHQR sign-in context, and loan request submissions. |
| 🌐 **Bilingual UI (ខ្មែរ / EN)** | Instant client-side translation switcher persisted in `localStorage` (`loan_tracker_lang`) across labels, placeholders, and validation messages. |
| 🌗 **Dark & Light Mode** | Smooth theme toggle persisted in `localStorage` (`loan_tracker_theme`) with slate dark surfaces and crisp contrast. |
| 📱 **Responsive Layout** | Balanced split-screen view for desktop (`1280×720` / `1440×900`) that gracefully stacks on mobile viewports (`< 900px`). |

---

## 🏗️ Architecture & Data Flow

```mermaid
flowchart LR
    A[Browser UI<br/>HTML5 / CSS3 / JS] -->|GET /api/public/overview| B[Express Backend API]
    A -->|POST /api/auth/login| B
    B -->|JWT + User Role| C[localStorage<br/>loan_tracker_token]
    C -->|RBAC Redirect| D{Role Router}
    D -->|owner| E[Owner Dashboard]
    D -->|accountant| F[Accountant Dashboard]
    D -->|co| G[Credit Officer Dashboard]
    D -->|customer| H[Customer Dashboard]
```

---

## 👥 User Roles & Portal Routing

| Role | Code | Portal | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Bank Owner** | `owner` | Staff & Management | Full portfolio intelligence, approvals, capital & team overview |
| **Accountant** | `accountant` | Staff & Management | Financial verification, disbursement tracking, repayment logs |
| **Credit Officer** | `co` | Staff & Management | Borrower management, field loan requests, collection tracking |
| **Customer** | `customer` | Customer Portal | Loan applications, repayment schedules, interest-only tracking |

---

## 🔌 API Integration

| Endpoint | Method | Auth | Frontend Usage |
| :--- | :--- | :--- | :--- |
| `/api/public/overview` | `GET` | Public | Powers live Collections chart, COs count & Capital KPI card |
| `/api/auth/login` | `POST` | Public | Authenticates Staff (`owner`, `accountant`, `co`) & Customers |
| `/api/auth/register` | `POST` | Public | Registers new Customer accounts |
| `/api/customer/loan-requests` | `POST` | Bearer JWT | Submits new customer loan applications |

> **LocalStorage Keys Used:**
>
> * `loan_tracker_token` — JWT authentication token
> * `loan_tracker_lang` — Saved UI language (`"km"` or `"en"`)
> * `loan_tracker_theme` — Saved UI theme (`"light"` or `"dark"`)

---

## 🚀 Quick Start

### 1. Start the Backend Server

Make sure your **Loan Tracker Backend** is running locally on port `3000`:

```bash
cd backend
npm install
npm start
```

### 2. Run the Frontend Locally

Open the HTML files using **VS Code Live Server**:

1. Open the `frontend/` folder in **VS Code**.
2. Right-click **`customer-login.html`** or **`login.html`**.
3. Click **Open with Live Server**.

---

## 🎨 Design System

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Deep Midnight Navy** | `#0A1D42` | Left onboarding & analytics panel background |
| **Royal Sapphire Blue** | `#19448A` | Gradients, active glassmorphism borders |
| **Bright Cobalt Blue** | `#2563EB` | Primary CTAs, active language & role pills |
| **Frosted Ice Blue** | `#C7DEF7` | Secondary text on dark navy surfaces |
| **Crisp White** | `#FFFFFF` | Light mode card surfaces & high-contrast headings |
| **Dark Slate** | `#0F172A` | Dark mode right-panel & input backgrounds |

---
## Team Members

| Member | Role | GitHub |
| :--- | :--- | :--- |
| **KHON Menghong_WEP A2027** | Full-Stack Developer | [@menghongkhon-cmy](https://github.com/menghongkhon-cmy) |
| **Somart Dalen_WEP A 2027** | Role (Leader) | [dalen77d-debug](https://github.com/dalen77d-debug) |
| **Sreymommao_WEP A2027** | Role (Frontend / UI Developer) | [maosreymom-ctrl](https://github.com/maosreymom-ctrl) |

<div align="center">
  <em>Passerelles Numériques Cambodia (PNC)</em>
</div>

<!-- Animated Footer Wave -->
<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:5A6B82,50:5E84EA,100:6EC6F5&height=120&section=footer" width="100%" alt="Footer Wave" />
</div>
