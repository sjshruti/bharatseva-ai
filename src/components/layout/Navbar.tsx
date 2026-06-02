"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, MessageCircle, Search, LayoutDashboard, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getSupabaseClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/chat",     label: "AI Chat",      icon: MessageCircle },
  { href: "/schemes",  label: "Schemes",       icon: Search },
  { href: "/dashboard",label: "Dashboard",     icon: LayoutDashboard },
  { href: "/profile",  label: "My Profile",    icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ email?: string } | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
    setUser(null);
    window.location.href = "/";
  };

  return (
    <>
      <nav className="sticky top-0 z-50 glass border-b border-white/5">
        <div className="india-stripe" />
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl">🇮🇳</span>
            <span className="font-display text-xl text-gradient-saffron hidden sm:block">BharatSeva AI</span>
            <span className="font-display text-xl text-gradient-saffron sm:hidden">BharatSeva</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all",
                  pathname === href
                    ? "bg-saffron-400/15 text-saffron-400"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <span className="text-white/40 text-xs truncate max-w-[140px]">{user.email}</span>
                <button onClick={handleLogout} className="btn-ghost text-sm py-1.5 px-3">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login"  className="btn-ghost text-sm py-1.5 px-3">Login</Link>
                <Link href="/signup" className="btn-primary text-sm py-1.5 px-4">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden btn-ghost p-2 rounded-lg"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed inset-x-0 top-16 z-40 glass border-b border-white/5 md:hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_LINKS.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all",
                    pathname === href
                      ? "bg-saffron-400/15 text-saffron-400"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  )}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              ))}
              <div className="pt-3 border-t border-white/5 flex gap-2">
                {user ? (
                  <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-4 flex-1">
                    Logout
                  </button>
                ) : (
                  <>
                    <Link href="/login"  onClick={() => setOpen(false)} className="btn-secondary text-sm py-2 px-4 flex-1 text-center">Login</Link>
                    <Link href="/signup" onClick={() => setOpen(false)} className="btn-primary  text-sm py-2 px-4 flex-1 text-center">Sign Up</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
