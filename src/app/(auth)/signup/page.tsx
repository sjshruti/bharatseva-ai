"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { getSupabaseClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [name, setName]         = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) return;
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }

    setLoading(true);
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) throw error;
      toast.success("Account created! Check your email to confirm.");
      router.push("/dashboard");
    } catch (err: unknown) {
      toast.error((err as Error).message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bharat-navy flex flex-col">
      <div className="india-stripe" />
      <header className="px-4 py-4">
        <Link href="/" className="btn-ghost inline-flex items-center gap-2 text-sm">
          <ArrowLeft size={16} /> Back
        </Link>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">🇮🇳</div>
            <h1 className="font-display text-3xl text-gradient-saffron mb-2">Create Account</h1>
            <p className="text-white/40 text-sm">
              Save your profile and get personalized scheme alerts
            </p>
          </div>

          <div className="glass rounded-2xl p-8">
            <form onSubmit={handleSignup} className="space-y-5">
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="input-field text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="input-field text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-white/50 mb-1.5">
                  Password <span className="text-white/30">(min 6 characters)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field text-sm pr-10"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-70"
              >
                <UserPlus size={16} />
                {loading ? "Creating account..." : "Create Free Account"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-white/40 text-sm">
                Already have an account?{" "}
                <Link href="/login" className="text-saffron-400 hover:text-saffron-300 font-medium">
                  Sign in
                </Link>
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-white/20 text-xs text-center leading-relaxed">
                By signing up, you agree to use this platform for legitimate scheme discovery.
                Your data is never sold or shared.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
