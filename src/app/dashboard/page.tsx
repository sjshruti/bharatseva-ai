"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { MessageCircle, BookOpen, User, Bell, ChevronRight, Award } from "lucide-react";
import { motion } from "framer-motion";
import type { UserProfile } from "@/types";

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const profileRes = await fetch("/api/profile");
      const profileData = await profileRes.json();
      if (profileData.profile) setProfile(profileData.profile);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  const profileComplete = profile
    ? [profile.age, profile.state, profile.occupation, profile.annual_income, profile.caste_category].filter(Boolean).length
    : 0;
  const profilePct = Math.round((profileComplete / 5) * 100);

  return (
    <div className="min-h-screen bg-bharat-navy">
      <div className="india-stripe" />

      {/* Nav */}
      <nav className="glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span>🇮🇳</span>
          <span className="font-display text-lg text-gradient-saffron">BharatSeva AI</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/schemes" className="btn-ghost text-sm hidden sm:block">Schemes</Link>
          <Link href="/chat" className="btn-primary text-sm py-2 px-4">Chat →</Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Welcome header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl text-gradient-saffron mb-1">
            नमस्ते{profile?.name ? `, ${profile.name}` : ""}! 🙏
          </h1>
          <p className="text-white/50">
            {profile?.state ? `Showing schemes for ${profile.state}` : "Complete your profile to get personalized scheme matches"}
          </p>
        </motion.div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Profile Complete", value: `${profilePct}%`, icon: User, color: "text-saffron-400" },
            { label: "Saved Schemes", value: "0", icon: BookOpen, color: "text-green-400" },
            { label: "Chats Today", value: "—", icon: MessageCircle, color: "text-blue-400" },
            { label: "New Schemes", value: "3", icon: Bell, color: "text-purple-400" },
          ].map(({ label, value, icon: Icon, color }, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-2xl p-5"
            >
              <Icon size={20} className={`${color} mb-3`} />
              <div className="font-display text-2xl text-white mb-1">{loading ? "—" : value}</div>
              <div className="text-white/40 text-xs">{label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile card */}
          <div className="lg:col-span-1">
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold">Your Profile</h2>
                <Link href="/profile" className="text-saffron-400 text-xs hover:text-saffron-300 flex items-center gap-1">
                  Edit <ChevronRight size={12} />
                </Link>
              </div>

              {/* Profile completion */}
              <div className="mb-5">
                <div className="flex justify-between text-xs text-white/50 mb-1.5">
                  <span>Completion</span><span>{profilePct}%</span>
                </div>
                <div className="score-bar">
                  <div className="score-fill bg-gradient-to-r from-saffron-500 to-saffron-300" style={{ width: `${profilePct}%` }} />
                </div>
              </div>

              {profile ? (
                <div className="space-y-3 text-sm">
                  {[
                    { label: "State", value: profile.state },
                    { label: "Occupation", value: profile.occupation },
                    { label: "Age", value: profile.age ? `${profile.age} years` : null },
                    { label: "Income", value: profile.annual_income ? `₹${profile.annual_income.toLocaleString("en-IN")}/year` : null },
                    { label: "Caste", value: profile.caste_category },
                  ].map(({ label, value }) => value && (
                    <div key={label} className="flex justify-between">
                      <span className="text-white/40">{label}</span>
                      <span className="text-white/80">{value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-white/40 text-sm mb-4">No profile yet</p>
                  <Link href="/profile" className="btn-primary text-sm py-2 px-4 inline-block">Setup Profile</Link>
                </div>
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-bold text-lg">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { href: "/chat", icon: MessageCircle, title: "Find My Schemes", desc: "AI-powered personalized search", color: "saffron", cta: "Start Chat →" },
                { href: "/schemes", icon: BookOpen, title: "Browse All Schemes", desc: "1,000+ central & state schemes", color: "green", cta: "Explore →" },
                { href: "/profile", icon: User, title: "Complete Profile", desc: "Better profile = better matches", color: "blue", cta: "Edit Profile →" },
                { href: "/chat?q=which+schemes+am+I+eligible+for", icon: Award, title: "Full Eligibility Check", desc: "Check all schemes at once", color: "purple", cta: "Check Now →" },
              ].map(({ href, icon: Icon, title, desc, color, cta }, i) => (
                <Link key={i} href={href}>
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    className="glass rounded-xl p-5 hover:border-white/15 transition-all cursor-pointer group"
                  >
                    <Icon size={24} className={`text-${color === "saffron" ? "saffron-400" : color === "green" ? "green-400" : color === "blue" ? "blue-400" : "purple-400"} mb-3`} />
                    <h3 className="font-semibold text-sm mb-1">{title}</h3>
                    <p className="text-white/40 text-xs mb-3">{desc}</p>
                    <span className="text-saffron-400 text-xs group-hover:gap-2 flex items-center gap-1 transition-all">
                      {cta}
                    </span>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
