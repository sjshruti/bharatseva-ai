"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search, Zap, Shield, Globe, ArrowRight, ChevronDown,
  Users, CheckCircle, Star, MessageCircle, TrendingUp, Award
} from "lucide-react";
import { motion } from "framer-motion";

const EXAMPLE_QUERIES = [
  "Main ek kisan hoon, Rajasthan se, 2 acre zameen hai",
  "I am a widow, 65 years old, monthly income Rs 3000",
  "SC student, passed class 12, want to study engineering",
  "Small business owner, turnover 20 lakhs, need loan",
  "Pregnant woman, BPL card, Uttar Pradesh",
];

const STATS = [
  { value: "1,000+", label: "Government Schemes", icon: Shield },
  { value: "50 Cr+", label: "Eligible Citizens", icon: Users },
  { value: "28+", label: "States Covered", icon: Globe },
  { value: "2 min", label: "Average Match Time", icon: Zap },
];

const FEATURES = [
  {
    icon: "🧠",
    title: "RAG-Powered Intelligence",
    desc: "Our AI reads actual government PDFs and policy documents — not just summaries. Real eligibility, real answers.",
  },
  {
    icon: "🇮🇳",
    title: "Hindi + English",
    desc: "Talk to us in Hindi, English, or Hinglish. \"Main kisan hoon\" works just as well as \"I am a farmer\".",
  },
  {
    icon: "📊",
    title: "Eligibility Scoring",
    desc: "See exactly WHY you're eligible or not — with a percentage score and criteria breakdown.",
  },
  {
    icon: "🔍",
    title: "Gap Analyzer",
    desc: "Not eligible yet? We tell you exactly how to become eligible — step by step, document by document.",
  },
  {
    icon: "⚡",
    title: "Live Data",
    desc: "Scheme status, deadlines, and beneficiary counts fetched from myscheme.gov.in in real time.",
  },
  {
    icon: "📱",
    title: "Works on Mobile",
    desc: "Fully responsive. Works on ₹5,000 Android phones. No app download needed.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/chat?q=${encodeURIComponent(query)}`);
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: (i: number) => ({
      opacity: 1, y: 0,
      transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
    }),
  };

  return (
    <div className="min-h-screen bg-bharat-navy overflow-x-hidden">
      {/* India stripe top */}
      <div className="india-stripe" />

      {/* Navbar */}
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🇮🇳</span>
            <span className="font-display text-xl text-gradient-saffron">BharatSeva AI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/schemes" className="btn-ghost text-sm hidden sm:block">Explore Schemes</Link>
            <Link href="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
            <Link href="/chat" className="btn-primary text-sm py-2 px-4">Try Free →</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-20 pb-16 px-4 bg-india-pattern hero-glow">
        {/* Decorative chakra */}
        <div className="absolute top-20 right-20 w-64 h-64 opacity-5 pointer-events-none animate-spin-slow hidden lg:block">
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="100" r="90" stroke="#4169E1" strokeWidth="2"/>
            <circle cx="100" cy="100" r="10" fill="#4169E1"/>
            {Array.from({ length: 24 }).map((_, i) => (
              <line key={i} x1="100" y1="15" x2="100" y2="35"
                stroke="#4169E1" strokeWidth="2"
                transform={`rotate(${i * 15} 100 100)`}/>
            ))}
          </svg>
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 glass-saffron rounded-full px-4 py-2 text-sm text-saffron-300 mb-6"
          >
            <Zap size={14} className="text-saffron-400" />
            India's First AI-Powered Scheme Intelligence Platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl leading-tight mb-4"
          >
            <span className="text-gradient-saffron">सरकारी योजनाएं</span>
            <br />
            <span className="text-bharat-white">Find Your Entitlements</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-white/60 text-lg sm:text-xl max-w-2xl mx-auto mb-10"
          >
            Describe yourself in plain Hindi or English. Our AI finds every government scheme you're eligible for —
            with eligibility %, required documents, and step-by-step application guide.
          </motion.p>

          {/* Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            onSubmit={handleSearch}
            className="max-w-2xl mx-auto mb-6"
          >
            <div className="relative">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. main ek kisan hoon, Rajasthan se, 2 acre zameen..."
                className="w-full bg-bharat-mid border border-white/15 focus:border-saffron-400/60
                           rounded-2xl px-5 py-4 pr-14 text-white placeholder-white/30
                           focus:outline-none focus:ring-2 focus:ring-saffron-400/20 text-base
                           transition-all duration-300"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 btn-primary py-2 px-4 text-sm rounded-xl"
              >
                <Search size={16} />
              </button>
            </div>
          </motion.form>

          {/* Example queries */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap justify-center gap-2 mb-12"
          >
            {EXAMPLE_QUERIES.slice(0, 3).map((q, i) => (
              <button
                key={i}
                onClick={() => setQuery(q)}
                className="text-xs bg-white/5 hover:bg-white/10 border border-white/10
                           hover:border-saffron-400/30 rounded-full px-3 py-1.5 text-white/60
                           hover:text-white transition-all duration-200 text-left"
              >
                "{q}"
              </button>
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {STATS.map(({ value, label, icon: Icon }, i) => (
              <div key={i} className="glass rounded-xl p-4 text-center">
                <Icon size={20} className="text-saffron-400 mx-auto mb-2" />
                <div className="font-display text-2xl text-gradient-saffron">{value}</div>
                <div className="text-white/50 text-xs mt-1">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-bharat-dark">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl text-gradient-saffron mb-3">How It Works</h2>
            <p className="text-white/50">From description to matched schemes in under 2 minutes</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Describe Yourself", desc: "Tell us about yourself in Hindi or English — occupation, state, income, family details", icon: MessageCircle },
              { step: "02", title: "AI Analyzes", desc: "Our RAG pipeline searches 1,000+ schemes, scores your eligibility against real criteria", icon: TrendingUp },
              { step: "03", title: "Get Matched", desc: "Receive personalized scheme matches with eligibility %, documents needed, and apply links", icon: Award },
            ].map(({ step, title, desc, icon: Icon }, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="glass rounded-2xl p-6 relative"
              >
                <div className="text-6xl font-display text-saffron-400/10 absolute top-4 right-4">{step}</div>
                <Icon size={32} className="text-saffron-400 mb-4" />
                <h3 className="font-bold text-lg mb-2">{title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl sm:text-4xl mb-3">
              <span className="text-gradient-india">Built Different</span>
            </h2>
            <p className="text-white/50">Not a search engine. A full AI reasoning system.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon, title, desc }, i) => (
              <motion.div
                key={i}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="glass rounded-2xl p-6 hover:border-saffron-400/20 transition-all duration-300 group"
              >
                <span className="text-3xl mb-4 block">{icon}</span>
                <h3 className="font-bold text-base mb-2 group-hover:text-saffron-300 transition-colors">{title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-bharat-dark">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass-saffron rounded-3xl p-10">
            <h2 className="font-display text-3xl sm:text-4xl mb-4 text-gradient-saffron">
              अभी शुरू करें — It's Free
            </h2>
            <p className="text-white/60 mb-8 text-lg">
              No registration needed to try. Just describe yourself and see your matches.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/chat" className="btn-primary inline-flex items-center justify-center gap-2 text-base">
                Start Chatting <ArrowRight size={18} />
              </Link>
              <Link href="/schemes" className="btn-secondary inline-flex items-center justify-center gap-2 text-base">
                Browse All Schemes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">🇮🇳</span>
              <span className="font-display text-lg text-gradient-saffron">BharatSeva AI</span>
            </div>
            <p className="text-white/30 text-sm text-center">
              Built with ❤️ for 140 crore Indians. Data from myscheme.gov.in & data.gov.in
            </p>
            <div className="flex gap-4 text-sm text-white/40">
              <Link href="/schemes" className="hover:text-white transition-colors">Schemes</Link>
              <Link href="/chat" className="hover:text-white transition-colors">Chat</Link>
            </div>
          </div>
        </div>
      </footer>

      <div className="india-stripe" />
    </div>
  );
}
