# 🇮🇳 BharatSeva AI

**India's First AI-Powered Government Scheme Intelligence Platform**

> Find every government scheme you're eligible for in under 2 minutes.  
> Speak in Hindi or English. Powered by Gemini AI + RAG Pipeline.

[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-bharatseva--ai.vercel.app-orange?style=for-the-badge&logo=vercel)](https://bharatseva-ai.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![Gemini AI](https://img.shields.io/badge/Gemini-AI-blue?style=for-the-badge&logo=google)](https://aistudio.google.com)
[![Supabase](https://img.shields.io/badge/Supabase-pgvector-green?style=for-the-badge&logo=supabase)](https://supabase.com)

---

## 🎯 Problem Statement

India has 1,000+ central and state government schemes — PM Kisan, Ayushman Bharat, scholarships, housing schemes. Crores of eligible Indians never claim them because:
- They don't know the schemes exist
- Can't understand complex eligibility criteria
- Can't navigate the application process

**BharatSeva AI solves this.**

---

## ✨ Features

- 🤖 **AI Chat** — Describe yourself in Hindi or English, get matched schemes instantly
- 📊 **Eligibility Scoring** — Real percentage score for each scheme with detailed reasoning
- 🔍 **GAP Analysis** — Not eligible? AI tells you exactly how to become eligible
- 🗂️ **53+ Schemes** — Central and state schemes across all categories
- 🌐 **Bilingual** — Full Hindi and English support with auto-detection
- 💾 **Chat History** — Login to save and revisit all conversations
- 📱 **Responsive** — Works on mobile, tablet, and desktop

---

## 🏗️ Architecture


---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 14 + React | Full-stack framework |
| **Styling** | Tailwind CSS + Framer Motion | UI design + animations |
| **AI / LLM** | Google Gemini 2.5 Flash | Response generation |
| **Embeddings** | gemini-embedding-2 | Semantic search vectors |
| **Vector DB** | Supabase pgvector | Similarity search |
| **Database** | Supabase PostgreSQL | Scheme + user data |
| **Auth** | Supabase Auth | User authentication |
| **Language** | TypeScript | Type safety |
| **Deployment** | Vercel | Hosting + CI/CD |

---

## 🗂️ Scheme Categories Covered

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- [Supabase](https://supabase.com) account (free)
- [Google AI Studio](https://aistudio.google.com) API key (free)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/bharatseva-ai.git
cd bharatseva-ai
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```

Open `.env` and fill in your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GOOGLE_AI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set up the database
Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor.

### 4. Seed schemes and generate embeddings
```bash
npm run seed    # Loads 53 government schemes into database
npm run embed   # Generates AI vector embeddings (~3 minutes)
```

### 5. Start the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

> 🌐 **Live Demo:** [bharatseva-ai-s.vercel.app](https://bharatseva-ai.vercel.app/)

---

## 📁 Project Structure

---

## 🔑 Key Technical Decisions

**Why RAG instead of just prompting Gemini?**
Direct prompting would hallucinate scheme details. RAG retrieves real data from our database and feeds it to Gemini, ensuring accuracy.

**Why pgvector for search?**
Semantic search understands that "kisan" means "farmer" — keyword search doesn't. pgvector finds schemes based on meaning, not just exact words.

**Why JavaScript profile extraction instead of Gemini?**
Each chat message initially used 3 API calls. Extracting profile with regex saves 1 call per message, tripling the number of conversations possible within free tier limits.

**Why heuristic scoring?**
Running Gemini for all 53 schemes per query would hit rate limits. Heuristic scoring uses keyword matching and profile criteria to generate accurate scores without API calls.

---

## 🌐 Deployment

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

Add environment variables in Vercel dashboard under Settings → Environment Variables.

### Environment Variables Required
---

## 💡 Sample Queries to Try
---

## 👤 Author

**Shruti Jayaswal**  
📧 shrutijayaswal671@gmail.com
🔗 [LinkedIn](https://www.linkedin.com/in/shruti-jayaswal-a264b3215/)
🐙 [GitHub](https://github.com/sjshruti)

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<div align="center">
  <strong>Built with ❤️ for 140 crore Indians 🇮🇳</strong><br>
  <sub>Data sourced from myscheme.gov.in and data.gov.in</sub>
</div>