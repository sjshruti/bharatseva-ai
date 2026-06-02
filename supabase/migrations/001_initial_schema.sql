-- =====================================================
-- BharatSeva AI — Complete Database Schema
-- Run this in Supabase SQL Editor
-- =====================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";       -- pgvector for embeddings

-- =====================================================
-- SCHEMES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.schemes (
  id                   UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name                 TEXT NOT NULL,
  name_hindi           TEXT,
  ministry             TEXT NOT NULL,
  category             TEXT NOT NULL CHECK (category IN (
    'agriculture','education','health','housing','employment',
    'women_welfare','minority_welfare','disability','senior_citizen',
    'startup','skill_development','financial_inclusion',
    'rural_development','tribal_welfare','scholarship','other'
  )),
  subcategory          TEXT,
  description          TEXT NOT NULL,
  description_hindi    TEXT,
  eligibility_criteria JSONB NOT NULL DEFAULT '{}',
  benefits             TEXT[] NOT NULL DEFAULT '{}',
  documents_required   TEXT[] NOT NULL DEFAULT '{}',
  application_link     TEXT,
  helpline             TEXT,
  deadline             TEXT,
  is_active            BOOLEAN DEFAULT true,
  state                TEXT,                    -- NULL = central/all-India scheme
  tags                 TEXT[] DEFAULT '{}',
  funding_amount       TEXT,
  source_url           TEXT,
  embedding            vector(768),             -- text-embedding-004 dimension
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- USER PROFILES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id                   UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id              UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  name                 TEXT,
  age                  INTEGER CHECK (age > 0 AND age < 150),
  gender               TEXT CHECK (gender IN ('male','female','other')),
  state                TEXT,
  district             TEXT,
  occupation           TEXT,
  annual_income        INTEGER CHECK (annual_income >= 0),
  caste_category       TEXT CHECK (caste_category IN ('General','OBC','SC','ST','EWS')),
  land_holding_acres   DECIMAL(10,2),
  education_level      TEXT,
  marital_status       TEXT CHECK (marital_status IN ('single','married','widowed','divorced')),
  has_disability       BOOLEAN DEFAULT false,
  bank_account         BOOLEAN DEFAULT false,
  aadhaar_linked       BOOLEAN DEFAULT false,
  preferred_language   TEXT DEFAULT 'en' CHECK (preferred_language IN ('en','hi')),
  saved_schemes        UUID[] DEFAULT '{}',
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- CHAT SESSIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id    UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title      TEXT,
  messages   JSONB DEFAULT '[]',
  language   TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- SCHEME VIEWS / ANALYTICS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.scheme_views (
  id         UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  scheme_id  UUID REFERENCES public.schemes(id) ON DELETE CASCADE,
  user_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  viewed_at  TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- INDEXES for performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_schemes_category  ON public.schemes(category);
CREATE INDEX IF NOT EXISTS idx_schemes_state     ON public.schemes(state);
CREATE INDEX IF NOT EXISTS idx_schemes_is_active ON public.schemes(is_active);
CREATE INDEX IF NOT EXISTS idx_schemes_tags      ON public.schemes USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_schemes_embedding ON public.schemes USING ivfflat(embedding vector_cosine_ops)
  WITH (lists = 100);   -- ivfflat index for fast ANN search
CREATE INDEX IF NOT EXISTS idx_chat_user         ON public.chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_user     ON public.user_profiles(user_id);

-- Full-text search index
CREATE INDEX IF NOT EXISTS idx_schemes_fts ON public.schemes 
  USING GIN(to_tsvector('english', name || ' ' || description));

-- =====================================================
-- PGVECTOR SIMILARITY SEARCH FUNCTION
-- =====================================================
CREATE OR REPLACE FUNCTION match_schemes(
  query_embedding  vector(768),
  match_threshold  FLOAT DEFAULT 0.5,
  match_count      INT   DEFAULT 10
)
RETURNS TABLE (
  id                   UUID,
  name                 TEXT,
  name_hindi           TEXT,
  ministry             TEXT,
  category             TEXT,
  subcategory          TEXT,
  description          TEXT,
  description_hindi    TEXT,
  eligibility_criteria JSONB,
  benefits             TEXT[],
  documents_required   TEXT[],
  application_link     TEXT,
  helpline             TEXT,
  deadline             TEXT,
  is_active            BOOLEAN,
  state                TEXT,
  tags                 TEXT[],
  funding_amount       TEXT,
  source_url           TEXT,
  created_at           TIMESTAMPTZ,
  updated_at           TIMESTAMPTZ,
  similarity           FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    s.id, s.name, s.name_hindi, s.ministry, s.category, s.subcategory,
    s.description, s.description_hindi, s.eligibility_criteria,
    s.benefits, s.documents_required, s.application_link,
    s.helpline, s.deadline, s.is_active, s.state, s.tags,
    s.funding_amount, s.source_url, s.created_at, s.updated_at,
    1 - (s.embedding <=> query_embedding) AS similarity
  FROM public.schemes s
  WHERE
    s.is_active = true
    AND s.embedding IS NOT NULL
    AND 1 - (s.embedding <=> query_embedding) > match_threshold
  ORDER BY s.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================
ALTER TABLE public.schemes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_views  ENABLE ROW LEVEL SECURITY;

-- Schemes: publicly readable, only service role can write
CREATE POLICY "Schemes are publicly readable"
  ON public.schemes FOR SELECT USING (true);

CREATE POLICY "Service role can manage schemes"
  ON public.schemes FOR ALL USING (auth.role() = 'service_role');

-- User profiles: users can only see/edit their own
CREATE POLICY "Users can view own profile"
  ON public.user_profiles FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.user_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON public.user_profiles FOR UPDATE USING (auth.uid() = user_id);

-- Chat sessions: users can only see/edit their own
CREATE POLICY "Users can manage own chats"
  ON public.chat_sessions FOR ALL USING (auth.uid() = user_id);

-- Anonymous chat allowed (user_id can be null)
CREATE POLICY "Anonymous chat allowed"
  ON public.chat_sessions FOR INSERT WITH CHECK (true);

-- Scheme views: anyone can insert, users see their own
CREATE POLICY "Anyone can track views"
  ON public.scheme_views FOR INSERT WITH CHECK (true);

CREATE POLICY "Users see own views"
  ON public.scheme_views FOR SELECT USING (auth.uid() = user_id);

-- =====================================================
-- AUTO-UPDATE updated_at trigger
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_schemes_updated_at
  BEFORE UPDATE ON public.schemes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_updated_at
  BEFORE UPDATE ON public.chat_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
