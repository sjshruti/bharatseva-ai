"use client";
import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Send, ArrowLeft, Sparkles, User, ChevronDown,
  Menu, X, Plus, MessageCircle, Home, Search,
  LogOut, Settings
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SchemeCard } from "@/components/schemes/SchemeCard";
import { detectLanguage } from "@/lib/utils";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { ChatMessage } from "@/types";

const STARTER_PROMPTS = [
  { icon: "🌾", text: "Main ek kisan hoon, Rajasthan se, 2 acre zameen hai, income 80,000" },
  { icon: "👩", text: "I am a widow, 60 years old, BPL card, Uttar Pradesh" },
  { icon: "🎓", text: "SC student, passed class 12 with 75%, want engineering admission" },
  { icon: "🏥", text: "My family income is 2 lakh, need health insurance, Maharashtra" },
  { icon: "💼", text: "Unemployed youth, 22 years, want to start a small business" },
  { icon: "👴", text: "Senior citizen, 70 years old, no pension, rural Odisha" },
];

interface ChatSession {
  id: string;
  title: string;
  updated_at: string;
}

function ChatContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [messages, setMessages]     = useState<ChatMessage[]>([]);
  const [input, setInput]           = useState(initialQuery);
  const [loading, setLoading]       = useState(false);
  const [sessionId, setSessionId]   = useState<string>("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatSession[]>([]);
  const [userEmail, setUserEmail]   = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load user + chat history
  useEffect(() => {
    const supabase = getSupabaseClient();
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email || null);
    });
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    try {
      const res = await fetch("/api/chat-history");
      if (res.ok) {
        const data = await res.json();
        setChatHistory(data.sessions || []);
      }
    } catch { /* ignore */ }
  };

  // Send initial query
  const hasSentInitial = useRef(false);
  useEffect(() => {
    if (initialQuery && !hasSentInitial.current) {
      hasSentInitial.current = true;
      sendMessage(initialQuery);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = async (text?: string) => {
    const messageText = (text || input).trim();
    if (!messageText || loading) return;

    const userMessage: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: messageText,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const history = messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText,
          session_id: sessionId || undefined,
          history,
          language: detectLanguage(messageText),
        }),
      });

      const data = await res.json();

      if (data.session_id && !sessionId) {
        setSessionId(data.session_id);
        loadChatHistory(); // Refresh history list
      }

      const assistantMessage: ChatMessage = {
        id: `a_${Date.now()}`,
        role: "assistant",
        content: data.message || "Sorry, I couldn't process that. Please try again.",
        schemes: data.schemes,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content: "⚠️ Connection error. Please check your internet and try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const startNewChat = () => {
    setMessages([]);
    setSessionId("");
    setInput("");
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <div className="h-screen flex bg-bharat-navy overflow-hidden">

      {/* ── SIDEBAR ── */}
      <AnimatePresence>
        {(sidebarOpen) && (
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="fixed inset-y-0 left-0 z-50 w-72 flex flex-col glass border-r border-white/8 lg:relative lg:translate-x-0"
          >
            {/* Sidebar header */}
            <div className="india-stripe" />
            <div className="p-4 flex items-center justify-between border-b border-white/5">
              <Link href="/" className="flex items-center gap-2">
                <span>🇮🇳</span>
                <span className="font-display text-base text-gradient-saffron">BharatSeva AI</span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="btn-ghost p-1.5 rounded-lg lg:hidden">
                <X size={16} />
              </button>
            </div>

            {/* New Chat button */}
            <div className="p-3">
              <button
                onClick={startNewChat}
                className="w-full flex items-center gap-3 glass-saffron rounded-xl px-4 py-3 text-sm font-medium text-saffron-300 hover:text-saffron-200 transition-all"
              >
                <Plus size={16} />
                New Chat
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto px-3 pb-3">
              {chatHistory.length > 0 ? (
                <>
                  <p className="text-xs text-white/30 px-2 mb-2 uppercase tracking-wider">Recent</p>
                  <div className="space-y-1">
                    {chatHistory.map((session) => (
                      <button
                        key={session.id}
                        onClick={() => {
                          setSidebarOpen(false);
                          // For now just start fresh — full session loading coming soon
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group"
                      >
                        <p className="text-sm text-white/70 group-hover:text-white truncate transition-colors">
                          {session.title || "Chat Session"}
                        </p>
                        <p className="text-xs text-white/25 mt-0.5">
                          {new Date(session.updated_at).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short",
                          })}
                        </p>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-white/20 text-xs">
                  No conversations yet
                </div>
              )}
            </div>

            {/* Bottom nav */}
            <div className="border-t border-white/5 p-3 space-y-1">
              <Link href="/schemes" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-white/60 hover:text-white transition-all">
                <Search size={15} /> Browse Schemes
              </Link>
              <Link href="/profile" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-white/60 hover:text-white transition-all">
                <Settings size={15} /> My Profile
              </Link>
              <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-white/60 hover:text-white transition-all">
                <Home size={15} /> Dashboard
              </Link>
              {userEmail ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-red-500/10 text-sm text-white/40 hover:text-red-400 transition-all"
                >
                  <LogOut size={15} />
                  <span className="truncate">{userEmail}</span>
                </button>
              ) : (
                <Link href="/login" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-white/60 hover:text-white transition-all">
                  <User size={15} /> Login to Save Chats
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar always visible on large screens */}
      <div className="hidden lg:flex flex-col w-72 glass border-r border-white/8">
        <div className="india-stripe" />
        <div className="p-4 flex items-center justify-between border-b border-white/5">
          <Link href="/" className="flex items-center gap-2">
            <span>🇮🇳</span>
            <span className="font-display text-base text-gradient-saffron">BharatSeva AI</span>
          </Link>
        </div>
        <div className="p-3">
          <button
            onClick={startNewChat}
            className="w-full flex items-center gap-3 glass-saffron rounded-xl px-4 py-3 text-sm font-medium text-saffron-300 hover:text-saffron-200 transition-all"
          >
            <Plus size={16} />
            New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {chatHistory.length > 0 ? (
            <>
              <p className="text-xs text-white/30 px-2 mb-2 uppercase tracking-wider">Recent</p>
              <div className="space-y-1">
                {chatHistory.map((session) => (
                  <button
                    key={session.id}
                    onClick={startNewChat}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <p className="text-sm text-white/70 group-hover:text-white truncate transition-colors">
                      {session.title || "Chat Session"}
                    </p>
                    <p className="text-xs text-white/25 mt-0.5">
                      {new Date(session.updated_at).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short",
                      })}
                    </p>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-white/20 text-xs">
              No conversations yet
            </div>
          )}
        </div>
        <div className="border-t border-white/5 p-3 space-y-1">
          <Link href="/schemes" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-white/60 hover:text-white transition-all">
            <Search size={15} /> Browse Schemes
          </Link>
          <Link href="/profile" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-white/60 hover:text-white transition-all">
            <Settings size={15} /> My Profile
          </Link>
          <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-white/60 hover:text-white transition-all">
            <Home size={15} /> Dashboard
          </Link>
          {userEmail ? (
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-red-500/10 text-sm text-white/40 hover:text-red-400 transition-all"
            >
              <LogOut size={15} />
              <span className="truncate text-left">{userEmail}</span>
            </button>
          ) : (
            <Link href="/login" className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-white/60 hover:text-white transition-all">
              <User size={15} /> Login to Save Chats
            </Link>
          )}
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── MAIN CHAT AREA ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="india-stripe" />
        <header className="glass border-b border-white/5 px-4 py-3 flex items-center gap-3 shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="btn-ghost p-2 rounded-lg lg:hidden"
          >
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-saffron-400" />
            <span className="font-semibold text-sm text-white/80">
              {messages.length === 0 ? "New Chat" : (messages[0]?.content?.slice(0, 30) + "...")}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-white/25 hidden sm:block">Gemini + RAG</span>
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse-slow" />
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {messages.length === 0 ? (
            <WelcomeScreen onSelect={(text) => sendMessage(text)} />
          ) : (
            <>
              {messages.map((msg, i) => (
                <MessageBubble key={msg.id} message={msg} isLast={i === messages.length - 1} />
              ))}
              {loading && <TypingIndicator />}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="glass border-t border-white/5 px-4 py-4 shrink-0">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-3 items-end">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Describe yourself... (Hindi or English)"
                  rows={1}
                  className="input-field resize-none min-h-[48px] max-h-[140px] pr-4 leading-6"
                  style={{ height: "auto" }}
                  onInput={(e) => {
                    const t = e.currentTarget;
                    t.style.height = "auto";
                    t.style.height = Math.min(t.scrollHeight, 140) + "px";
                  }}
                />
              </div>
              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className="btn-primary p-3 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-white/20 text-xs mt-2 text-center">
              Press Enter to send · Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function WelcomeScreen({ onSelect }: { onSelect: (text: string) => void }) {
  return (
    <div className="max-w-3xl mx-auto text-center py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-5xl mb-4">🇮🇳</div>
        <h2 className="font-display text-2xl text-gradient-saffron mb-2">नमस्ते! I'm BharatSeva AI</h2>
        <p className="text-white/50 mb-8 max-w-lg mx-auto">
          Tell me about yourself and I'll find every government scheme you're eligible for.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-2xl mx-auto">
          {STARTER_PROMPTS.map(({ icon, text }, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => onSelect(text)}
              className="glass hover:glass-saffron rounded-xl p-4 text-left transition-all duration-200 group"
            >
              <span className="text-xl mb-2 block">{icon}</span>
              <p className="text-white/70 text-sm group-hover:text-white transition-colors leading-relaxed">
                "{text}"
              </p>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function MessageBubble({ message, isLast }: { message: ChatMessage; isLast: boolean }) {
  const [showSchemes, setShowSchemes] = useState(true);
  const isUser = message.role === "user";

  return (
    <motion.div
      initial={isLast ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 max-w-4xl mx-auto ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm
        ${isUser ? "bg-saffron-400/20 text-saffron-400" : "bg-bharat-green/20 text-green-400"}`}>
        {isUser ? <User size={14} /> : "🇮🇳"}
      </div>

      <div className={`flex-1 ${isUser ? "items-end" : "items-start"} flex flex-col gap-3`}>
        <div className={`rounded-2xl px-5 py-4 max-w-[85%]
          ${isUser
            ? "bg-saffron-400/15 border border-saffron-400/20 text-right ml-auto"
            : "glass text-left"
          }`}
        >
          {isUser ? (
            <p className="text-white/90">{message.content}</p>
          ) : (
            <div className="prose-chat text-white/85 text-sm leading-relaxed">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && message.schemes && message.schemes.length > 0 && (
          <div className="w-full">
            <button
              onClick={() => setShowSchemes(!showSchemes)}
              className="flex items-center gap-2 text-saffron-400 text-sm mb-3 hover:text-saffron-300 transition-colors"
            >
              <Sparkles size={14} />
              {message.schemes.length} Matched Schemes
              <ChevronDown size={14} className={`transition-transform ${showSchemes ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {showSchemes && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  {message.schemes.map((match) => (
                    <SchemeCard key={match.scheme.id} match={match} compact />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3 max-w-4xl mx-auto">
      <div className="w-8 h-8 rounded-full bg-bharat-green/20 flex items-center justify-center text-sm">🇮🇳</div>
      <div className="glass rounded-2xl px-5 py-4">
        <div className="flex gap-2 items-center">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
          <span className="text-white/30 text-xs ml-1">Searching schemes...</span>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="h-screen bg-bharat-navy flex items-center justify-center">
        <span className="text-saffron-400">Loading...</span>
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}