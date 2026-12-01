-- =============================================================================
-- Learnix Database Schema
-- Run this in your Supabase SQL Editor to set up all tables.
-- =============================================================================

-- 1. Universities / Boards
CREATE TABLE universities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,                -- "Kerala Technological University"
    code TEXT UNIQUE NOT NULL,         -- "KTU"
    type TEXT NOT NULL DEFAULT 'university',  -- "university" | "board"
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Subjects
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    university_id UUID REFERENCES universities(id) ON DELETE CASCADE,
    code TEXT NOT NULL,                -- "CST206"
    name TEXT NOT NULL,                -- "Operating Systems"
    level TEXT NOT NULL,               -- "S4", "10" (semester/class)
    scheme TEXT,                       -- "2019 Scheme"
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(university_id, code, level)
);

-- 3. Question Papers (the raw upload)
CREATE TABLE question_papers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    year INT,
    month TEXT,
    file_url TEXT,                     -- Supabase Storage URL
    file_name TEXT,                    -- Original filename
    ocr_status TEXT DEFAULT 'pending', -- "pending" | "processing" | "completed" | "failed"
    ocr_raw_text TEXT,
    uploaded_by UUID,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Extracted Questions
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    paper_id UUID REFERENCES question_papers(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    topic TEXT NOT NULL DEFAULT 'Untagged',
    marks INT NOT NULL DEFAULT 0,
    module TEXT DEFAULT 'Unknown',
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Admin Users
CREATE TABLE admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE,          -- Links to Supabase Auth user
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    university_id UUID REFERENCES universities(id) ON DELETE SET NULL,
    role TEXT DEFAULT 'admin',         -- "admin" | "super_admin"
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Student Users (optional — can use Supabase Auth profiles instead)
CREATE TABLE student_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    university_id UUID REFERENCES universities(id),
    level TEXT,                        -- "S4", "10"
    created_at TIMESTAMPTZ DEFAULT now()
);


-- =============================================================================
-- Indexes for performance
-- =============================================================================
CREATE INDEX idx_subjects_university ON subjects(university_id);
CREATE INDEX idx_subjects_code_level ON subjects(code, level);
CREATE INDEX idx_questions_subject ON questions(subject_id);
CREATE INDEX idx_questions_paper ON questions(paper_id);
CREATE INDEX idx_questions_topic ON questions(topic);
CREATE INDEX idx_papers_subject ON question_papers(subject_id);
CREATE INDEX idx_papers_status ON question_papers(ocr_status);


-- =============================================================================
-- Seed data: Insert the universities/boards you already support
-- =============================================================================
INSERT INTO universities (name, code, type) VALUES
    ('Kerala Technological University', 'KTU', 'university'),
    ('Central Board of Secondary Education', 'CBSE', 'board');


-- =============================================================================
-- Row Level Security (RLS) Policies
-- Enable these after setting up Supabase Auth
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_users ENABLE ROW LEVEL SECURITY;

-- Public read access for universities and subjects (students need to browse these)
CREATE POLICY "Universities are publicly readable"
    ON universities FOR SELECT USING (true);

CREATE POLICY "Subjects are publicly readable"
    ON subjects FOR SELECT USING (true);

-- Questions readable by authenticated users
CREATE POLICY "Questions readable by authenticated users"
    ON questions FOR SELECT
    USING (auth.role() = 'authenticated');

-- Admin users can insert/update questions for their university
CREATE POLICY "Admins can manage questions for their university"
    ON questions FOR ALL
    USING (
        subject_id IN (
            SELECT s.id FROM subjects s
            JOIN admin_users au ON au.university_id = s.university_id
            WHERE au.auth_user_id = auth.uid()
        )
    );

-- Admin users can manage papers for their university
CREATE POLICY "Admins can manage papers for their university"
    ON question_papers FOR ALL
    USING (
        subject_id IN (
            SELECT s.id FROM subjects s
            JOIN admin_users au ON au.university_id = s.university_id
            WHERE au.auth_user_id = auth.uid()
        )
    );
