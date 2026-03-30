# Armor – AI Financial Intelligence Platform

Armor is an AI-powered financial conversation intelligence platform designed to listen to your voice, understand your financial discussions (in English, Hindi, and Hinglish), and automatically organize them into actionable insights, risk scores, and financial plans.

## 🌟 Key Features

1. **Live Multilingual Transcription**: 
   - Uses the browser's native Web Speech API to provide free, real-time transcription.
   - Detects and handles code-mixed languages like Hinglish seamlessly.

2. **AI Entity Extraction**: 
   - Powered by Gemini 2.0 Flash.
   - Automatically identifies and categorizes EMI, SIP, Loans, Income, and Expenses.
   - Determines the "Decision Status" (Decided, Pending, Mentioned) and Parties involved.

3. **Financial Risk Scoring & Snapshots**: 
   - Dynamically calculates a "Risk Score" based on your debt vs. investment ratio.
   - Provides a real-time financial snapshot card showing your total outgoings.

4. **Smart Financial Planner**: 
   - Create FIRE (Financial Independence, Retire Early) plans based on your voice input or manual data entry.
   - Features automated expense categorization—paste raw bank statements and watch it generate a pie-chart breakdown instantly.

5. **Secure Authentication**: 
   - Custom JWT-based authentication system with `bcrypt` encrypted passwords.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- A Google Gemini API Key

### 1. Clone the repository
```bash
git clone <your-repo-link>
cd armor
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env.local` file in the root directory and add the following keys (see `.env.example` for reference):

```env
GOOGLE_API_KEY="your_gemini_api_key_here"
JWT_SECRET="any_random_secure_string_here"
```

### 4. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser (Google Chrome is recommended for the Web Speech API). Register a new account to view the dashboard!

## 📂 Project Structure

- `app/dashboard/` - The core application where voice recording and live transcription occurs.
- `app/planner/` - The FIRE planner and expense categorization modules.
- `app/api/analyze/` - Route that communicates with Gemini for NLP entity extraction.
- `lib/store.ts` - Client-side Zustand store managing your session history.
- `data/users.json` - Local lightweight database holding registered users.

## 🛡️ Privacy & Security

For the sake of this hackathon/project build, authentication utilizes local JSON storage with hashed passwords (`bcrypt`). All sensitive user data is ignored from version control using `.gitignore`. Live audio routing handles transcription locally in the client browser, minimizing raw audio data uploads.

## 🛠️ Built With
- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS & Framer Motion for rapid, beautiful UI
- **AI/NLP:** Google Gemini API
- **State Management:** Zustand
- **Charts:** Recharts

---
*Built for the Hackathon!*
