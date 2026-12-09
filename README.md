# 🛡️ ShareSafe AI
### Think Before You Share.

**ShareSafe AI** is a privacy-first web application designed to help people identify potentially sensitive information in screenshots before sharing them online.

From email addresses and phone numbers to other personal identifiers, ShareSafe AI aims to make accidental information exposure easier to recognize and prevent through browser-based OCR, intelligent pattern detection, and image redaction.

> Your screenshot might reveal more than you think. Scan it. Understand the risk. Protect your privacy.

---

## ✨ The Problem

People frequently share screenshots, documents, and images without realizing that they contain sensitive information.

A seemingly harmless screenshot might expose:
- Personal email addresses.
- Phone numbers.
- Residential address information.
- Account identifiers.
- Other potentially sensitive text.

Traditional privacy advice tells people to be careful, but doesn't always help them identify what needs protection.

## 💡 Our Solution

ShareSafe AI introduces a simple privacy-checking workflow that helps users inspect their images before sharing them.

Instead of simply displaying warnings, the application aims to help users identify potentially exposed information, review individual detections, redact selected regions, and create a safer version of their image.

## 🚀 Core Features

| Feature | Description |
|---|---|
| 📤 Image Upload | Upload screenshots and images for privacy inspection. |
| 🔍 OCR Scanning | Extract visible text using Tesseract.js. |
| 🧠 Sensitive Information Detection | Identify potential emails, phone numbers, URLs and numeric identifiers. |
| 📍 Detection Highlighting | Display detected information and corresponding image regions. |
| 🖌️ Smart Redaction | Mask selected sensitive regions. |
| ✏️ Manual Redaction | Allow users to manually select areas for protection. |
| 📊 Privacy Report | Present detection summaries and potential exposure explanations. |
| 📥 Safe Export | Generate a protected PNG image. |

*Detection accuracy depends on image quality, OCR performance and the supported detection patterns.*

## 🔄 How It Works

```mermaid
flowchart TD
    A["📤 Upload Screenshot"] --> B["🔍 Extract Text with OCR"]
    B --> C["🧠 Detect Potentially Sensitive Information"]
    C --> D["📍 Review Highlighted Regions"]
    D --> E["🖌️ Select and Redact"]
    E --> F["👀 Preview Protected Image"]
    F --> G["📥 Export Safer Image"]
```

### The User Journey

1. **Upload:** Select an image or screenshot.
2. **Scan:** Extract text through OCR.
3. **Detect:** Identify potentially sensitive information.
4. **Review:** Inspect the detected regions.
5. **Redact:** Mask selected information.
6. **Export:** Download the protected image.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Component-based user interface |
| TypeScript | Type safety and maintainability |
| Vite | Development and build tooling |
| Tailwind CSS 4 | Responsive styling |
| Tesseract.js | Optical Character Recognition |
| HTML Canvas API | Image manipulation and redaction |
| Lucide React | Interface icons |
| Vitest | Testing |

## 🏗️ Architecture

ShareSafe AI is designed around a browser-based processing workflow.

```text
User Interface
      |
      v
Image Upload & Validation
      |
      v
OCR Processing (Tesseract.js)
      |
      v
Sensitive Pattern Detection
      |
      v
Detection Review & Selection
      |
      v
Canvas-Based Redaction
      |
      v
Protected Image Export
```

The intended architecture minimizes unnecessary transmission of private image content.

## 🔐 Privacy & Responsible Design

Privacy is central to the product.

- Prefer browser-side image processing.
- Avoid unnecessary collection of personal information.
- Do not retain uploaded images unnecessarily.
- Explain that OCR may miss sensitive information.
- Allow users to review detections before redaction.
- Prefer solid masking for sensitive regions.
- Never claim that a successful scan guarantees complete privacy.

**Important:** ShareSafe AI is a privacy-assistance prototype, not a guarantee that an image contains no sensitive information.

Users should review exported images before sharing them.

## 💻 Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Muskankr/screenshot-spark-replica-9627.git
```

### 2. Navigate to the project

```bash
cd screenshot-spark-replica-9627
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 5. Build for production

```bash
npm run build
```

### 6. Run tests

```bash
npm run test
```

### 7. Run lint checks

```bash
npm run lint
```

## 🎯 Intended Use Cases

- Students sharing screenshots in online communities.
- Professionals sharing screenshots during collaboration.
- Individuals preparing images for public social media posts.
- Users reviewing images before uploading them to online platforms.
- Anyone interested in developing safer digital-sharing habits.


## 🎓 Project Context

**ShareSafe AI** is developed as a student-built cybersecurity and social-good prototype.

The project explores how accessible browser-based technologies can help people make more informed decisions about sharing personal information online.

The initial application scaffold was created with Lovable, with further development and improvements tracked through GitHub.


<p align="center">
  <b>Share thoughtfully. Protect your privacy.</b>
  <br/>
  <strong>ShareSafe AI — Think Before You Share. 🛡️</strong>
</p>
