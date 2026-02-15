-- Create Enums
CREATE TYPE user_role AS ENUM ('member', 'mentor', 'moderator', 'admin');
CREATE TYPE project_visibility AS ENUM ('public', 'verified_only', 'private');
CREATE TYPE project_type AS ENUM ('content', 'app', 'community', 'open_source', 'education', 'media', 'other');
CREATE TYPE stage_key AS ENUM ('niyet_istikamet', 'taslak_cerceve', 'ilk_yayin', 'kullaniciya_acilim', 'istikrar_sureklilik', 'yayinginlastirma', 'arsiv_kurumsallasma');
CREATE TYPE need_category AS ENUM ('mentorluk', 'data', 'networking', 'operasyon', 'icerik', 'teknik', 'hukuk', 'moderasyon');
CREATE TYPE call_type AS ENUM ('core', 'volunteer', 'short_task', 'advisor');
CREATE TYPE location_mode AS ENUM ('remote', 'onsite', 'hybrid');
CREATE TYPE call_status AS ENUM ('open', 'paused', 'closed');
CREATE TYPE application_status AS ENUM ('submitted', 'shortlisted', 'accepted', 'rejected', 'withdrawn');
CREATE TYPE membership_role AS ENUM ('owner', 'core', 'volunteer', 'editor', 'moderator');
CREATE TYPE report_target_type AS ENUM ('project', 'open_call', 'application', 'profile', 'message');

-- Profiles Table
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT,
    bio TEXT,
    skills_tags TEXT[],
    availability_hours TEXT,
    trust_level INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Roles Table
CREATE TABLE user_roles (
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (user_id, role)
);

-- Projects Table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES auth.users(id),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    summary TEXT,
    description TEXT,
    type project_type DEFAULT 'other',
    visibility project_visibility DEFAULT 'public',
    current_stage stage_key DEFAULT 'niyet_istikamet',
    stage_updated_at TIMESTAMPTZ DEFAULT NOW(),
    tags TEXT[],
    cover_image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Project Members Table
CREATE TABLE project_members (
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role membership_role NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (project_id, user_id)
);

-- Stages Table
CREATE TABLE stages (
    key stage_key PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT
);

-- Stage Checklists
CREATE TABLE stage_checklists (
    stage_key stage_key REFERENCES stages(key),
    items JSONB NOT NULL, -- Array of strings or objects
    PRIMARY KEY (stage_key)
);

-- Needs Catalog
CREATE TABLE needs_catalog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stage_key stage_key REFERENCES stages(key), -- Nullable for stage-agnostic
    category need_category NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE
);

-- Project Needs
CREATE TABLE project_needs (
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    need_id UUID REFERENCES needs_catalog(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, need_id)
);

-- Open Calls
CREATE TABLE open_calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    call_type call_type NOT NULL,
    commitment TEXT,
    location_mode location_mode DEFAULT 'remote',
    visibility project_visibility DEFAULT 'public', -- Re-using enum for simplicity
    tags TEXT[],
    status call_status DEFAULT 'open',
    apply_until DATE,
    description TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Applications
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    open_call_id UUID REFERENCES open_calls(id) ON DELETE CASCADE,
    applicant_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    message TEXT,
    links JSONB, -- Array of links or object
    status application_status DEFAULT 'submitted',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(open_call_id, applicant_id)
);

-- Checkins (Weekly Reports)
CREATE TABLE checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id),
    week_start DATE NOT NULL,
    main_metric_name TEXT,
    main_metric_value TEXT,
    deliverable_link TEXT,
    blocker TEXT,
    help_request TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(project_id, week_start)
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    payload JSONB,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reports
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID REFERENCES auth.users(id),
    target_type report_target_type NOT NULL,
    target_id UUID NOT NULL,
    reason TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Public Profiles View (Safe fields)
CREATE OR REPLACE VIEW profiles_public AS
SELECT
    id,
    display_name,
    bio,
    skills_tags,
    trust_level,
    created_at
FROM profiles;

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE needs_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE open_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
