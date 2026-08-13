# 🇮🇳 BharatSeva AI

**India's First AI-Powered Government Scheme Intelligence Platform**

> Find every government scheme you're eligible for in under 2 minutes.  
> Type in Hindi or English.

[![Live Demo](https://img.shields.io/badge/🚀%20Live%20Demo-bharatseva--ai.vercel.app-orange?style=for-the-badge&logo=vercel)](https://bharatseva-ai.vercel.app/)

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

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- [Supabase](https://supabase.com) account (free)
- [Google AI Studio](https://aistudio.google.com) API key (free)

### 1. Clone the repository

### 2. Set up environment variables

Open `.env` and fill in your credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GOOGLE_AI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set up the database

### 4. Seed schemes and generate embeddings

### 5. Start the development server


> 🌐 **Live Demo:** [bharatseva-ai-s.vercel.app](https://bharatseva-ai.vercel.app/)

---

## 👤 Author

**Shruti Jayaswal**  
📧 shrutijayaswal671@gmail.com
🔗 [LinkedIn](https://www.linkedin.com/in/shruti-jayaswal-a264b3215/)
🐙 [GitHub](https://github.com/sjshruti)


<div align="center">
  <strong>Built with ❤️ for 140 crore Indians 🇮🇳</strong><br>
  <sub>Data sourced from myscheme.gov.in and data.gov.in</sub>
</div>
