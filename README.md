# ShopMint 🛒

### Simple Kirana Store Management — English & Telugu

ShopMint is a simple, bilingual kirana store management application designed to help small shop owners manage their daily business activities in one place.

It provides an easy way to track customers, credit balances, repayments, sales, expenses and daily business performance.

**Live Demo:** https://shopmint-9hkfdvpun-vaishnavicheera-06s-projects.vercel.app
## Application Screenshot

![ShopMint Dashboard](dashboard.png)

## The Problem

Many small kirana stores maintain customer credit, repayments and daily transactions in notebooks or calculate totals manually. This can make it difficult to track outstanding balances and understand daily business performance.

## The Solution

ShopMint brings these activities into one simple interface with English and Telugu language support.

## Features

- **Dashboard:** View daily sales, monthly performance and outstanding credit.
- **Customer Management:** Add and manage customer records.
- **Credit Ledger:** Record customer credit and track outstanding amounts.
- **Repayments:** Record payments and update customer balances.
- **Sales Tracking:** Record sales with cash and UPI payment methods.
- **Expense Tracking:** Maintain daily business expenses.
- **Reports:** Review sales, expenses, collections and business summaries.
- **Bilingual Interface:** Switch between English and Telugu.
- **Browser Storage:** Save records in the current browser using localStorage.
- **Demo Data:** Load sample shop data using the reset option.

## Technology Stack

- React
- TypeScript
- Vite
- CSS
- Browser localStorage
- Vercel (deployment)
- GitHub (version control)

## Getting Started

### Prerequisites
- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/vaishnavicheera-06/shopmint.git
```

Navigate to the project folder:

```bash
cd shopmint
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite in your browser.

### Production Build

```bash
npm run build
```

## Data Storage and Limitations

- Records are stored locally in the browser using localStorage.
- Data is not synchronized across different browsers or devices.
- Clearing browser storage may remove saved records.
- The application currently does not use a shared cloud database or multi-user authentication.
- Sample records are demonstration data, not actual shop or customer records.

## Testing

The application was manually tested for:

- Customer creation
- Credit and repayment recording
- Sales and expense entry
- Dashboard and report updates
- English and Telugu language switching
- Data persistence after refreshing the browser

## AI Assistance

AI tools were used during development for coding assistance, troubleshooting and implementation guidance. The application was manually run and tested during development.

## Future Improvements

- Cloud-based data synchronization
- User authentication and shop accounts
- Backup and restore functionality
- Improved business analytics

---

**ShopMint — Making everyday kirana store management simpler.**
