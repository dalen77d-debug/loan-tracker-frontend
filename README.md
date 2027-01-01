<!-- Animated Wave Header --> <div align="center"> <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0A1D42,50:19448A,100:2563EB&height=220&section=header&text=LOAN%20TRACKER%20FRONTEND&fontSize=42&fontColor=ffffff&fontAlignY=38&desc=Bilingual%20Fintech%20Web%20Interface%20%7C%20Customer%20%26%20Staff%20Portals&descAlignY=60&descSize=16&animation=fadeIn" width="100%" alt="Loan Tracker Frontend Banner" /> </div>

<!-- Typing SVG Ticker --> <div align="center"> <a href="https://git.io/typing-svg"> <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=18&duration=2800&pause=1000&color=2563EB&center=true&vCenter=true&width=720&lines=Vanilla+HTML5+%7C+CSS3+%7C+Modern+JavaScript+Frontend;Separate+Customer+%26+Staff+Management+Portals;Real-Time+Collections+Overview+%26+KPI+Analytics;Bilingual+Khmer+(%E1%9E%81%E1%9F%92%E1%9E%98%E1%9F%82%E1%9E%9A)+%2F+English+UI+%26+Dark%2FLight+Mode" alt="Typing SVG" /> </a> </div>

<br/>

<!-- Tech Stack Badges --> <div align="center"> <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" /> <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" /> <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=000000" alt="JavaScript" /> <img src="https://img.shields.io/badge/JWT_Auth-0A1D42?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT Auth" /> <img src="https://img.shields.io/badge/i18n-Khmer\_%7C_EN-2563EB?style=for-the-badge" alt="Bilingual Support" /> <img src="https://img.shields.io/badge/Theme-Dark\_%26_Light-1E293B?style=for-the-badge" alt="Dark and Light Mode" /> </div>

<br/>

<!-- Animated Divider --> <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Animated Divider" />

## Overview

The **Loan Tracker Frontend** is a responsive, modern fintech web interface designed for microfinance and banking operations. Built with clean **Vanilla HTML5, CSS3, and JavaScript**, it connects seamlessly to the **Node.js / Express + PostgreSQL** backend API using JWT Role-Based Access Control (RBAC).

It features two dedicated split-screen portals tailored to different user workflows, complete with **Khmer (`ខ្មែរ`) & English (`EN`)** switching and persistent **Dark / Light Mode** support.

---

## Core Features

### 1. Customer Portal (`customer-login.html`)

* **Split-Screen Onboarding:** Dark-navy interactive 3-step guide (*Apply & Borrow → Track Your Loan → Return Money Easily*) with glassmorphism cards and progress indicators.
* **Sign In & Registration Tabs:** Unified 2-tab switcher (`ចូលគណនី · Sign In` | `ចុះឈ្មោះ · Register`) plus direct *Create Account* link.
* **KHQR Sign-In & Payment Context:** Displays supported banking badges (**ABA Pay**, **KHQR**, **Wing**) and 256-Bit SSL security indicators.
* **Loan Request & Repayment Tracking:** Supports interest-only month selection, live status tracking, and instant digital receipts.

### 2. Staff & Management Portal (`login.html`)

* **Role Selector:** Interactive tabs for **Bank Owner (`owner`)**, **Accountant (`accountant`)**, and **Credit Officer (`co`)** with role-verified login handling.
* **Live Collections Overview Panel:** Real-time area/line chart powered by `GET /api/public/overview` featuring:
  * **Range Selector** (`7D`, `30D`, `90D`)
  * **Currency Switcher** (`USD` / `KHR`)
  * **Live Sync** status indicator
* **Dynamic KPI Cards:** Displays active **Credit Officers (COs)** count with avatar stack and total **Capital** with animated active-loan progress bar.

### 3. Global UI / UX Capabilities

* **Bilingual Switcher (`ខ្មែរ` / `EN`):** Instant client-side translation using `data-i18n` attributes persisted in `localStorage` (`loan_tracker_lang`).
* **Dark & Light Mode:** Smooth theme toggling via `data-theme="dark"` / `data-theme="light"` persisted in `localStorage` (`loan_tracker_theme`).
* **Responsive Design:** Balanced split-screen layout on desktop (`1280×720` / `1440×900`) that stacks cleanly on mobile viewports (`< 900px`).

---

## User Roles & Portal Routing

| Role | Code | Portal | Primary Responsibilities |
| :--- | :--- | :--- | :--- |
| **Bank Owner** | `owner` | Staff & Management | Full portfolio intelligence, approvals, capital & team overview |
| **Accountant** | `accountant` | Staff & Management | Financial verification, disbursement tracking, repayment logs |
| **Credit Officer** | `co` | Staff & Management | Borrower management, field loan requests, collection tracking |
| **Customer** | `customer` | Customer Portal | Loan applications, repayment schedules, interest-only tracking |

---

## Architecture & Data Flow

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

## Project Structure

```text
frontend/
├── assets/
│   └── loan-tracker-logo.png    # Bounded brand logo asset
├── css/
│   └── styles.css               # Midnight Navy palette, dark/light themes & responsive rules
├── js/
│   ├── auth.js                  # JWT login/register handlers & role validation
│   ├── i18n.js                  # Bilingual Khmer / English dictionary & switcher
│   ├── theme.js                 # Dark / Light mode persistence
│   └── overview.js              # Live /api/public/overview KPI & chart loader
├── customer-login.html          # Customer split-screen Sign In & Register portal
├── login.html                   # Staff & Management split-screen portal
└── README.md                    # Frontend documentation
```

*(Adjust filenames if your local folder structure uses different names.)*

---

## Design System & Color Palette

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Deep Midnight Navy** | `#0A1D42` | Left onboarding & analytics panel background |
| **Royal Sapphire Blue** | `#19448A` | Gradients, active glassmorphism borders |
| **Bright Cobalt Blue** | `#2563EB` | Primary CTAs, active language & role pills |
| **Frosted Ice Blue** | `#C7DEF7` | Secondary text on dark navy surfaces |
| **Crisp White** | `#FFFFFF` | Light mode card surfaces & high-contrast headings |
| **Dark Slate** | `#0F172A` | Dark mode right-panel & input backgrounds |
| **Warm Coin Gold** | `#F5C242` | Accent highlights & fintech iconography |

---

## Quick Start

### 1. Start the Backend Server

Make sure your **Loan Tracker Backend** is running locally on port `3000`:

```bash
cd backend
npm install
npm start
```

### 2. Run the Frontend Locally

You can open the HTML files directly with **VS Code Live Server** (recommended so `fetch()` and relative paths work cleanly):

1. Open the `frontend/` folder in **VS Code**.
2. Right-click **`customer-login.html`** or **`login.html`**.
3. Click **Open with Live Server**.

---

## API Integration

| Endpoint | Method | Auth | Frontend Usage |
| :--- | :--- | :--- | :--- |
| `/api/public/overview` | `GET` | Public | Powers live Collections chart, COs count & Capital KPI card |
| `/api/auth/login` | `POST` | Public | Authenticates Staff (`owner`, `accountant`, `co`) & Customers |
| `/api/auth/register` | `POST` | Public | Registers new Customer accounts |
| `/api/customer/loan-requests` | `POST` | Bearer JWT | Submits new customer loan applications |

> **Storage Keys Used:**
>
> * `loan_tracker_token` — JWT authentication token
> * `loan_tracker_lang` — Saved UI language (`"km"` or `"en"`)
> * `loan_tracker_theme` — Saved UI theme (`"light"` or `"dark"`)

---

## Author

<div align="center"> <strong>KHON Menghong</strong> — Full-Stack Web Development Student @ PNC, Cambodia </div>

<!-- Animated Footer Wave --> <div align="center"> <img src="https://capsule-render.vercel.app/api?type=waving&color=0:2563EB,50:19448A,100:0A1D42&height=120&section=footer" width="100%" alt="Footer Wave" /> </div>