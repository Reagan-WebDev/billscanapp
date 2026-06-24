# BillScan

A barcode-based point-of-sale billing app built with React. Scan product barcodes to build a cart, apply discounts, calculate VAT (16%), and generate receipts.

## Features

- **Scanner** — scan barcodes or add items manually; adjust quantities; apply flat or % discounts; checkout and print receipt
- **History** — view all past sales with full breakdowns; click any sale to re-view its receipt
- **Products** — browse, search, and filter the 20-item Kenyan grocery database; add/edit/delete products
- **Reports** — revenue, sales count, top items, daily sales chart, VAT summary

All data (products + history) is persisted in `localStorage` — no backend needed.

## Getting started

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

## Project structure

```
src/
  App.jsx               # App shell, nav, routing
  index.js              # React entry point
  components/
    Icon.jsx            # Inline SVG icon set
    Toast.jsx           # Notification toasts
    ReceiptModal.jsx    # Receipt popup
  views/
    ScannerView.jsx     # Cart + checkout
    HistoryView.jsx     # Sales history
    ProductsView.jsx    # Product database
    ReportsView.jsx     # Analytics
  data/
    products.js         # Default Kenyan product DB + constants
  utils/
    storage.js          # localStorage helpers
    helpers.js          # Formatting + uid
  styles/
    shared.js           # Shared inline style objects
```

## Barcode scanner

Plug in any USB or Bluetooth barcode scanner — they act as a keyboard and auto-fill the barcode input field. Press Enter (or it auto-submits) to add the item.

## Sample barcodes to test

| Barcode       | Product                |
|---------------|------------------------|
| 5000157024712 | Brookside Milk 500ml   |
| 6001006404104 | Coca-Cola 500ml        |
| 6001254013070 | Ketepa Pride Tea 100g  |
| 8712100325168 | Ariel Detergent 1kg    |
| 5900015086831 | Colgate Toothpaste 75ml|
