# SheetCompare
> **"See what changed."**

Drop two CSV/TSV files. See exactly what changed. 100% local-first in your browser.

---

## 🎯 What SheetCompare Does

SheetCompare is a focused, browser-based tabular diffing tool designed for data analysts, software engineers, operations teams, and anyone who needs to quickly compare two versions of a CSV or TSV spreadsheet without uploading sensitive data to third-party servers.

- **Drop two files**: Compare File A (before/original) with File B (after/updated).
- **Match by Primary Key**: Select any column (e.g. `id`, `email`, `sku`) to align rows deterministically.
- **Categorize row changes**: Instant breakdown into **Added**, **Removed**, **Changed**, and **Unchanged** rows.
- **Cell-level Before/After Diff**: Clearly shows which cells changed and displays `old value → new value`.
- **Export Anywhere**: Export the complete diff report as a GitHub-flavored Markdown table or annotated CSV.

---

## 🔒 100% Local-First Privacy Model

> **"Files are processed locally in your browser."**

- **Zero Cloud Uploads**: Your files and table data never leave your local browser runtime.
- **No Backend**: There is no backend server, API gateway, telemetry tracking, or database attached.
- **No Accounts / Logins**: Open the page and immediately start comparing.
- *Note:* While processing runs entirely locally on your device, standard browser security boundaries apply.

---

## 🚀 Quickstart & Run Instructions

### Prerequisites
- Node.js (v18+ recommended)
- npm or pnpm / yarn

### Installation & Development

```bash
# Clone or navigate to repository directory
cd sheetcompare

# Install dependencies
npm install

# Start local development server
npm run dev
```

Open `http://localhost:5173` in your web browser.

### Running Automated Tests

```bash
# Run complete test suite with Vitest
npm test
```

### Production Build

```bash
# Build optimized static distribution
npm run build

# Preview production build locally
npm run preview
```

---

## 🏗️ Architecture Overview

SheetCompare is built with a lightweight, decoupled frontend architecture:

```
┌────────────────────────────────────────────────────────┐
│                   React 18 Single-Page UI               │
│  - Dropzones (File A & B)   - Summary KPI Cards        │
│  - Primary Key Selector     - Diff Filter & Search Bar │
│  - Cell-Level Diff Table    - Markdown / CSV Exporters │
└──────────────────────────┬─────────────────────────────┘
                           │ (postMessage)
                           ▼
┌────────────────────────────────────────────────────────┐
│                   Dedicated Web Worker                 │
│  - Non-blocking asynchronous execution                │
│  - Deterministic CSV/TSV Parsing (Papa Parse)          │
│  - Key Validation & Duplicate Detection                │
│  - Row Matcher & Cell Diff Engine                      │
└────────────────────────────────────────────────────────┘
```

- **Vite + React + TypeScript**: Fast development and type-safe UI components.
- **Dedicated Web Worker (`diff.worker.ts`)**: Runs parsing, validation, and table diffing on a background thread so large tables never freeze the user interface.
- **Deterministic Diff Engine (`src/core/diffEngine.ts`)**: Builds a strict key index for each table, asserts uniqueness, unions schemas, and computes per-cell delta records.
- **Tailwind CSS**: Calm, distraction-free interface with high-contrast color badges for diff statuses.

---

## 🧪 MVP Scope & Implemented Features

1. **File A & B Upload**: Drag-and-drop and file browser support for `.csv`, `.tsv`, `.txt`.
2. **Delimiter Auto-Detection**: Supports commas, tabs, semicolons, and pipes.
3. **Selectable Key Column**: Automatic discovery of common header columns with match controls.
4. **Row Matching by Key**: Deterministic mapping of baseline and updated rows.
5. **Classification**:
   - 🟢 **Added rows**
   - 🔴 **Removed rows**
   - 🟡 **Changed rows**
   - ⚪ **Unchanged rows**
6. **Cell-Level Diff**: Visual representation of `old value → new value` per cell.
7. **Filters & Search**: Fast client-side filtering by change status and global search query.
8. **Export Tools**: One-click download and copy for Markdown diff tables and annotated CSV files.
9. **Strict Edge-Case Validation**:
   - Duplicate key detection with row number reporting.
   - Empty file / missing header rejection.
   - Mismatched schema notification.
   - Missing key column validation.

---

## ⚠️ Current Limitations (MVP Scope)

- **Single Primary Key**: Composite keys (multi-column keys) are not supported in this MVP.
- **File Formats**: Supports CSV and TSV text files. Proprietary binary formats (such as Excel `.xlsx` or `.xls`) and PDFs are intentionally excluded.
- **Browser Memory**: Designed for datasets that fit comfortably in browser RAM (up to tens of thousands of rows).
- **Exact Key Matching**: Uses exact string matching for primary keys; fuzzy matching is intentionally omitted.

---

## 📄 License

MIT License. Free and open-source.
