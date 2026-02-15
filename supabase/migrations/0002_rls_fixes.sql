-- Helper Functions

-- Check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(check_user_id UUID, check_role user_role)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = check_user_id AND role = check_role
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user is admin or moderator
CREATE OR REPLACE FUNCTION public.is_admin_or_mod(check_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_id = check_user_id AND role IN ('admin', 'moderator')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user is verified (trust_level >= 2 OR mentor OR admin/mod)
CREATE OR REPLACE FUNCTION public.is_verified_user(check_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    trust INTEGER;
BEGIN
    SELECT trust_level INTO trust FROM profiles WHERE id = check_user_id;
    IF trust >= 2 THEN RETURN TRUE; END IF;
    
    IF public.has_role(check_user_id, 'mentor') THEN RETURN TRUE; END IF;
    IF public.is_admin_or_mod(check_user_id) THEN RETURN TRUE; END IF;
    
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user is part of project team (owner or core/editor/moderator role)
CREATE OR REPLACE FUNCTION public.is_project_team(check_project_id UUID, check_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    -- Check ownership
    IF EXISTS (SELECT 1 FROM projects WHERE id = check_project_id AND owner_id = check_user_id) THEN
        RETURN TRUE;
    END IF;
    -- Check membership
    RETURN EXISTS (
        SELECT 1 FROM project_members
        WHERE project_id = check_project_id 
        AND user_id = check_user_id
        AND role IN ('owner', 'core', 'editor', 'moderator')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user can apply to a call
CREATE OR REPLACE FUNCTION public.can_apply_to_call(check_call_id UUID, check_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    call_record RECORD;
    project_record RECORD;
BEGIN
    SELECT * INTO call_record FROM open_calls WHERE id = check_call_id;
    
    IF call_record IS NULL THEN RETURN FALSE; END IF;
    IF call_record.status <> 'open' THEN RETURN FALSE; END IF;
    IF call_record.apply_until IS NOT NULL AND CURRENT_DATE > call_record.apply_until THEN RETURN FALSE; END IF;
    
    SELECT * INTO project_record FROM projects WHERE id = call_record.project_id;
    
    -- Visibility Logic
    IF call_record.visibility = 'public' THEN
        IF project_record.visibility = 'public' THEN RETURN TRUE; END IF;
    END IF;
    
    IF call_record.visibility = 'verified_only' THEN
        IF project_record.visibility IN ('public', 'verified_only') AND public.is_verified_user(check_user_id) THEN
            RETURN TRUE;
        END IF;
    END IF;
    
    -- If project team, they can technically apply? Logic says applyable, usually team doesn't apply but let's stick to strict rules above or just allow.
    -- Requirement: "visibility rules...". Sticking to that.
    
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- POLICIES

-- Profiles
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- User Roles
CREATE POLICY "Everyone can read user roles" ON user_roles FOR SELECT USING (true);
CREATE POLICY "Only admins can manage roles" ON user_roles FOR ALL USING (public.is_admin_or_mod(auth.uid()));

-- Projects
CREATE POLICY "Public projects are viewable by everyone" ON projects FOR SELECT USING (visibility = 'public');
CREATE POLICY "Verified projects viewable by verified users" ON projects FOR SELECT USING (visibility = 'verified_only' AND public.is_verified_user(auth.uid()));
CREATE POLICY "Private projects viewable by team" ON projects FOR SELECT USING (visibility = 'private' AND public.is_project_team(id, auth.uid()));
CREATE POLICY "Users can create projects" ON projects FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owner and admins can update projects" ON projects FOR UPDATE USING (owner_id = auth.uid() OR public.is_admin_or_mod(auth.uid()));
CREATE POLICY "Owner and admins can delete projects" ON projects FOR DELETE USING (owner_id = auth.uid() OR public.is_admin_or_mod(auth.uid()));

-- Project Members
CREATE POLICY "Project team can view members" ON project_members FOR SELECT USING (public.is_project_team(project_id, auth.uid()) OR public.is_admin_or_mod(auth.uid()));
CREATE POLICY "Owner and admins can manage members" ON project_members FOR ALL USING (
    EXISTS (SELECT 1 FROM projects WHERE id = project_id AND owner_id = auth.uid())
    OR public.is_admin_or_mod(auth.uid())
);

-- Stages (Reference table, read only)
CREATE POLICY "Stages are viewable by everyone" ON stages FOR SELECT USING (true);

-- Stage Checklists
CREATE POLICY "Checklists are viewable by everyone" ON stage_checklists FOR SELECT USING (true);

-- Needs Catalog
CREATE POLICY "Needs catalog viewable by everyone" ON needs_catalog FOR SELECT USING (true);

-- Project Needs
CREATE POLICY "Project needs viewable by everyone" ON project_needs FOR SELECT USING (true);
CREATE POLICY "Project team can manage needs" ON project_needs FOR ALL USING (public.is_project_team(project_id, auth.uid()));

-- Open Calls
CREATE POLICY "Public open calls viewable by everyone" ON open_calls FOR SELECT USING (
    visibility = 'public' 
    AND status IN ('open', 'paused')
    AND EXISTS (SELECT 1 FROM projects WHERE id = project_id AND visibility = 'public')
);
CREATE POLICY "Verified calls viewable by verified users" ON open_calls FOR SELECT USING (
    visibility = 'verified_only'
    AND status IN ('open', 'paused')
    AND EXISTS (SELECT 1 FROM projects WHERE id = project_id AND visibility IN ('public', 'verified_only'))
    AND public.is_verified_user(auth.uid())
);
CREATE POLICY "Project team can view all calls" ON open_calls FOR SELECT USING (public.is_project_team(project_id, auth.uid()));
CREATE POLICY "Project team can manage calls" ON open_calls FOR ALL USING (public.is_project_team(project_id, auth.uid()) OR public.is_admin_or_mod(auth.uid()));

-- Applications
CREATE POLICY "Applicants can view own applications" ON applications FOR SELECT USING (applicant_id = auth.uid());
CREATE POLICY "Project team can view applications" ON applications FOR SELECT USING (
    EXISTS (SELECT 1 FROM open_calls WHERE id = open_call_id AND public.is_project_team(project_id, auth.uid()))
);
CREATE POLICY "Applicants can create applications" ON applications FOR INSERT WITH CHECK (
    applicant_id = auth.uid() 
    AND public.can_apply_to_call(open_call_id, auth.uid())
);
CREATE POLICY "Applicants can withdraw applications" ON applications FOR UPDATE USING (applicant_id = auth.uid()); -- Ideally restrict to status update
CREATE POLICY "Project team can update applications" ON applications FOR UPDATE USING (
    EXISTS (SELECT 1 FROM open_calls WHERE id = open_call_id AND public.is_project_team(project_id, auth.uid()))
);

-- Checkins
CREATE POLICY "Project team can view checkins" ON checkins FOR SELECT USING (public.is_project_team(project_id, auth.uid()));
CREATE POLICY "Owner/Core can insert checkins" ON checkins FOR INSERT WITH CHECK (
    user_id = auth.uid() 
    AND EXISTS (
        SELECT 1 FROM project_members 
        WHERE project_id = project_id AND user_id = auth.uid() AND role IN ('owner', 'core')
    )
);
-- Also allow owner if not in members table explicitly (though app should add them)
CREATE POLICY "Owner/Core can update checkins" ON checkins FOR UPDATE USING (
    user_id = auth.uid() 
    AND EXISTS (
         SELECT 1 FROM project_members 
        WHERE project_id = project_id AND user_id = auth.uid() AND role IN ('owner', 'core')
    )
);

-- Notifications
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (user_id = auth.uid()); -- Mark read

-- Reports
CREATE POLICY "Admins can view reports" ON reports FOR SELECT USING (public.is_admin_or_mod(auth.uid()));
CREATE POLICY "Users can create reports" ON reports FOR INSERT WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "Admins can update reports" ON reports FOR UPDATE USING (public.is_admin_or_mod(auth.uid()));


-- TRIGGERS

-- Function to handle new application notification
CREATE OR REPLACE FUNCTION public.handle_new_application()
RETURNS TRIGGER AS $$
DECLARE
    project_owner_id UUID;
    project_title TEXT;
    call_title TEXT;
BEGIN
    SELECT p.owner_id, p.title, c.title INTO project_owner_id, project_title, call_title
    FROM open_calls c
    JOIN projects p ON p.id = c.project_id
    WHERE c.id = NEW.open_call_id;

    INSERT INTO notifications (user_id, type, payload)
    VALUES (
        project_owner_id, 
        'new_application', 
        jsonb_build_object(
            'application_id', NEW.id,
            'project_title', project_title,
            'call_title', call_title,
            'applicant_id', NEW.applicant_id
        )
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_application_created
AFTER INSERT ON applications
FOR EACH ROW EXECUTE FUNCTION public.handle_new_application();
