-- Create user roles table
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('patient', 'doctor', 'guardian', 'caregiver')) DEFAULT 'patient',
  license_number TEXT, -- For doctors
  specialty TEXT, -- For doctors
  relationship TEXT, -- For guardians/caregivers
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create shared access table for consent management
CREATE TABLE IF NOT EXISTS public.shared_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  accessor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  accessor_email TEXT NOT NULL,
  access_type TEXT CHECK (access_type IN ('full', 'view_only', 'emergency_only')) DEFAULT 'view_only',
  permissions JSONB DEFAULT '{}', -- Specific permissions like {"allergies": true, "medications": true}
  consent_given_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(patient_id, accessor_id)
);

-- Create access requests table
CREATE TABLE IF NOT EXISTS public.access_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  requester_email TEXT NOT NULL,
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  requested_access_type TEXT CHECK (requested_access_type IN ('full', 'view_only', 'emergency_only')) DEFAULT 'view_only',
  requested_permissions JSONB DEFAULT '{}',
  reason TEXT,
  status TEXT CHECK (status IN ('pending', 'approved', 'denied', 'expired')) DEFAULT 'pending',
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_roles
CREATE POLICY "user_roles_select_own" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "user_roles_insert_own" ON public.user_roles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "user_roles_update_own" ON public.user_roles FOR UPDATE USING (auth.uid() = user_id);

-- RLS policies for shared_access
CREATE POLICY "shared_access_select_patient" ON public.shared_access FOR SELECT USING (auth.uid() = patient_id);
CREATE POLICY "shared_access_select_accessor" ON public.shared_access FOR SELECT USING (auth.uid() = accessor_id AND is_active = true);
CREATE POLICY "shared_access_insert_patient" ON public.shared_access FOR INSERT WITH CHECK (auth.uid() = patient_id);
CREATE POLICY "shared_access_update_patient" ON public.shared_access FOR UPDATE USING (auth.uid() = patient_id);
CREATE POLICY "shared_access_delete_patient" ON public.shared_access FOR DELETE USING (auth.uid() = patient_id);

-- RLS policies for access_requests
CREATE POLICY "access_requests_select_requester" ON public.access_requests FOR SELECT USING (auth.uid() = requester_id);
CREATE POLICY "access_requests_select_patient" ON public.access_requests FOR SELECT USING (auth.uid() = patient_id);
CREATE POLICY "access_requests_insert_requester" ON public.access_requests FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "access_requests_update_patient" ON public.access_requests FOR UPDATE USING (auth.uid() = patient_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_shared_access_patient ON public.shared_access(patient_id, is_active);
CREATE INDEX IF NOT EXISTS idx_shared_access_accessor ON public.shared_access(accessor_id, is_active);
CREATE INDEX IF NOT EXISTS idx_access_requests_patient ON public.access_requests(patient_id, status);
CREATE INDEX IF NOT EXISTS idx_access_requests_requester ON public.access_requests(requester_id, status);
