-- Create allergies table
CREATE TABLE IF NOT EXISTS public.allergies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  allergen TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('mild', 'moderate', 'severe')),
  reaction TEXT,
  diagnosed_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create medications table
CREATE TABLE IF NOT EXISTS public.medications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  prescribed_by TEXT,
  start_date DATE,
  end_date DATE,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create vaccinations table
CREATE TABLE IF NOT EXISTS public.vaccinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vaccine_name TEXT NOT NULL,
  date_administered DATE NOT NULL,
  administered_by TEXT,
  lot_number TEXT,
  next_due_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doctor_name TEXT NOT NULL,
  specialty TEXT,
  appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT,
  reason TEXT,
  notes TEXT,
  status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled')) DEFAULT 'scheduled',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create medical conditions table
CREATE TABLE IF NOT EXISTS public.medical_conditions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  condition_name TEXT NOT NULL,
  diagnosed_date DATE,
  diagnosed_by TEXT,
  status TEXT CHECK (status IN ('active', 'resolved', 'chronic')) DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.allergies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vaccinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_conditions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for allergies
CREATE POLICY "allergies_select_own" ON public.allergies FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "allergies_insert_own" ON public.allergies FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "allergies_update_own" ON public.allergies FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "allergies_delete_own" ON public.allergies FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for medications
CREATE POLICY "medications_select_own" ON public.medications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "medications_insert_own" ON public.medications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "medications_update_own" ON public.medications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "medications_delete_own" ON public.medications FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for vaccinations
CREATE POLICY "vaccinations_select_own" ON public.vaccinations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "vaccinations_insert_own" ON public.vaccinations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "vaccinations_update_own" ON public.vaccinations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "vaccinations_delete_own" ON public.vaccinations FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for appointments
CREATE POLICY "appointments_select_own" ON public.appointments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "appointments_insert_own" ON public.appointments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "appointments_update_own" ON public.appointments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "appointments_delete_own" ON public.appointments FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for medical conditions
CREATE POLICY "medical_conditions_select_own" ON public.medical_conditions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "medical_conditions_insert_own" ON public.medical_conditions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "medical_conditions_update_own" ON public.medical_conditions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "medical_conditions_delete_own" ON public.medical_conditions FOR DELETE USING (auth.uid() = user_id);
