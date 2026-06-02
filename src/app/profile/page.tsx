"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Save, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { INDIAN_STATES } from "@/types";
import type { UserProfile } from "@/types";

const OCCUPATIONS = ["Farmer", "Agricultural Labourer", "Daily Wage Worker", "Small Business Owner", "Salaried Employee", "Self Employed", "Student", "Homemaker", "Unemployed", "Government Employee", "Other"];
const EDUCATION_LEVELS = ["No formal education", "Primary (Class 1-5)", "Middle (Class 6-8)", "Secondary (Class 9-10)", "Higher Secondary (Class 11-12)", "Graduate", "Post Graduate", "Professional Degree"];
const CASTE_CATEGORIES = ["General", "OBC", "SC", "ST", "EWS"];

export default function ProfilePage() {
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    preferred_language: "en",
    gender: "male",
    caste_category: "General",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then((d) => {
      if (d.profile) setProfile(d.profile);
    }).catch(() => {});
  }, []);

  const update = (field: string, value: unknown) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error("Failed");
      setSaved(true);
      toast.success("Profile saved! Better matches incoming.");
    } catch {
      toast.error("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-bharat-navy">
      <div className="india-stripe" />
      <header className="glass border-b border-white/5 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
        <Link href="/chat" className="btn-ghost p-2 rounded-lg"><ArrowLeft size={18} /></Link>
          <div>
            <h1 className="font-display text-xl text-gradient-saffron">Your Profile</h1>
            <p className="text-white/40 text-xs">Better profile = more accurate scheme matches</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">

          {/* Basic Info */}
          <Section title="Basic Information" emoji="👤">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Full Name">
                <input value={profile.name || ""} onChange={(e) => update("name", e.target.value)} placeholder="Your name" className="input-field text-sm" />
              </Field>
              <Field label="Age">
                <input type="number" value={profile.age || ""} onChange={(e) => update("age", parseInt(e.target.value))} placeholder="e.g. 35" className="input-field text-sm" min={1} max={120} />
              </Field>
              <Field label="Gender">
                <select value={profile.gender || ""} onChange={(e) => update("gender", e.target.value)} className="input-field text-sm bg-bharat-mid">
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </Field>
              <Field label="Preferred Language">
                <select value={profile.preferred_language || "en"} onChange={(e) => update("preferred_language", e.target.value)} className="input-field text-sm bg-bharat-mid">
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                </select>
              </Field>
            </div>
          </Section>

          {/* Location */}
          <Section title="Location" emoji="📍">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="State">
                <select value={profile.state || ""} onChange={(e) => update("state", e.target.value)} className="input-field text-sm bg-bharat-mid">
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="District">
                <input value={profile.district || ""} onChange={(e) => update("district", e.target.value)} placeholder="Your district" className="input-field text-sm" />
              </Field>
            </div>
          </Section>

          {/* Economic */}
          <Section title="Economic Status" emoji="💰">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Occupation">
                <select value={profile.occupation || ""} onChange={(e) => update("occupation", e.target.value)} className="input-field text-sm bg-bharat-mid">
                  <option value="">Select occupation</option>
                  {OCCUPATIONS.map((o) => <option key={o} value={o.toLowerCase().replace(/ /g, "_")}>{o}</option>)}
                </select>
              </Field>
              <Field label="Annual Family Income (₹)">
                <input type="number" value={profile.annual_income || ""} onChange={(e) => update("annual_income", parseInt(e.target.value))} placeholder="e.g. 120000" className="input-field text-sm" />
              </Field>
              <Field label="Caste Category">
                <select value={profile.caste_category || ""} onChange={(e) => update("caste_category", e.target.value)} className="input-field text-sm bg-bharat-mid">
                  <option value="">Select category</option>
                  {CASTE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Land Holding (acres)">
                <input type="number" value={profile.land_holding_acres || ""} onChange={(e) => update("land_holding_acres", parseFloat(e.target.value))} placeholder="e.g. 2.5 (if farmer)" className="input-field text-sm" step="0.1" />
              </Field>
            </div>
          </Section>

          {/* Education & Social */}
          <Section title="Education & Social" emoji="📚">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Education Level">
                <select value={profile.education_level || ""} onChange={(e) => update("education_level", e.target.value)} className="input-field text-sm bg-bharat-mid">
                  <option value="">Select education</option>
                  {EDUCATION_LEVELS.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
              </Field>
              <Field label="Marital Status">
                <select value={profile.marital_status || ""} onChange={(e) => update("marital_status", e.target.value)} className="input-field text-sm bg-bharat-mid">
                  <option value="">Select status</option>
                  <option value="single">Single</option>
                  <option value="married">Married</option>
                  <option value="widowed">Widowed / Widower</option>
                  <option value="divorced">Divorced</option>
                </select>
              </Field>
            </div>

            {/* Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
              {[
                { field: "has_disability", label: "Person with Disability", desc: "40%+ disability" },
                { field: "bank_account", label: "Has Bank Account", desc: "Any scheduled bank" },
                { field: "aadhaar_linked", label: "Aadhaar Linked", desc: "To bank account" },
              ].map(({ field, label, desc }) => (
                <label key={field} className="flex items-start gap-3 glass rounded-xl p-4 cursor-pointer hover:border-white/15 transition-colors group">
                  <input
                    type="checkbox"
                    checked={!!(profile[field as keyof UserProfile])}
                    onChange={(e) => update(field, e.target.checked)}
                    className="mt-0.5 accent-orange-400"
                  />
                  <div>
                    <div className="text-sm font-medium group-hover:text-saffron-300 transition-colors">{label}</div>
                    <div className="text-white/40 text-xs">{desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </Section>

          {/* Save button */}
          <div className="flex justify-end gap-3">
            <Link href="/chat?q=which schemes am I eligible for" className="btn-secondary text-sm py-3 px-5">
              Find My Schemes →
            </Link>
            <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-3 px-6 flex items-center gap-2 disabled:opacity-70">
              {saved ? <CheckCircle size={16} /> : <Save size={16} />}
              {saving ? "Saving..." : saved ? "Saved!" : "Save Profile"}
            </button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

function Section({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="font-bold text-base mb-5 flex items-center gap-2">
        <span>{emoji}</span> {title}
      </h2>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-white/50 mb-1.5 font-medium">{label}</label>
      {children}
    </div>
  );
}
