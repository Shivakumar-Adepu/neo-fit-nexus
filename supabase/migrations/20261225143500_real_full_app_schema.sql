-- Shared updated_at trigger
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. User profiles (trainee or trainer)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('trainer', 'trainee')),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  phone TEXT,
  gender TEXT CHECK (gender IN ('male', 'female', 'other') OR gender IS NULL),
  goal TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER profiles_touch_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING ((select auth.uid()) = id);

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING ((select auth.uid()) = id)
WITH CHECK ((select auth.uid()) = id);

-- 2. Public trainer directory (ONLY real joined trainers)
CREATE TABLE IF NOT EXISTS public.trainers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  phone TEXT,
  photo_url TEXT,
  gender TEXT NOT NULL DEFAULT 'male' CHECK (gender IN ('male', 'female', 'other')),
  teaches TEXT[] NOT NULL DEFAULT ARRAY['Personal Training']::TEXT[],
  experience TEXT NOT NULL DEFAULT '1 yr',
  city TEXT NOT NULL DEFAULT 'Hyderabad',
  fee INTEGER NOT NULL DEFAULT 500 CHECK (fee > 0),
  certification TEXT,
  bio TEXT,
  rating NUMERIC(2,1) NOT NULL DEFAULT 5.0 CHECK (rating >= 0 AND rating <= 5),
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_available BOOLEAN NOT NULL DEFAULT true,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS trainers_active_available_idx
ON public.trainers (is_active, is_available, created_at DESC);

CREATE INDEX IF NOT EXISTS trainers_user_id_idx
ON public.trainers (user_id);

CREATE TRIGGER trainers_touch_updated_at
BEFORE UPDATE ON public.trainers
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

GRANT SELECT ON public.trainers TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.trainers TO authenticated;
ALTER TABLE public.trainers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active trainers"
ON public.trainers FOR SELECT
TO anon, authenticated
USING (is_active = true OR (select auth.uid()) = user_id);

CREATE POLICY "Trainers can insert own trainer profile"
ON public.trainers FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Trainers can update own trainer profile"
ON public.trainers FOR UPDATE
TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Trainers can delete own trainer profile"
ON public.trainers FOR DELETE
TO authenticated
USING ((select auth.uid()) = user_id);

-- 3. Doorstep bookings (real-time dispatch + live GPS location)
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  trainee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trainer_record_id UUID REFERENCES public.trainers(id) ON DELETE SET NULL,
  trainer_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  mode TEXT NOT NULL CHECK (mode IN ('now', 'schedule')),
  workout_id TEXT NOT NULL,
  duration_id TEXT NOT NULL,
  participants INTEGER NOT NULL CHECK (participants >= 1 AND participants <= 20),
  scheduled_date TEXT NOT NULL,
  scheduled_time TEXT NOT NULL,
  address JSONB NOT NULL,
  total NUMERIC NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Accepted', 'EnRoute', 'Arrived', 'Upcoming', 'Completed', 'Cancelled')),
  payment_ref TEXT,
  payment_method TEXT DEFAULT 'UPI',
  dest_lat DOUBLE PRECISION,
  dest_lng DOUBLE PRECISION,
  trainer_lat DOUBLE PRECISION,
  trainer_lng DOUBLE PRECISION,
  trainer_loc_source TEXT CHECK (trainer_loc_source IN ('gps', 'simulated') OR trainer_loc_source IS NULL),
  trainer_loc_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bookings_trainee_idx ON public.bookings (trainee_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_trainer_user_idx ON public.bookings (trainer_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON public.bookings (status, created_at DESC);

CREATE TRIGGER bookings_touch_updated_at
BEFORE UPDATE ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Trainees can create own bookings"
ON public.bookings FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = trainee_id);

CREATE POLICY "Users can view relevant bookings"
ON public.bookings FOR SELECT
TO authenticated
USING (
  (select auth.uid()) = trainee_id
  OR (select auth.uid()) = trainer_user_id
  OR (
    trainer_user_id IS NULL
    AND status = 'Pending'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (select auth.uid()) AND p.role = 'trainer'
    )
  )
);

CREATE POLICY "Trainers and trainees can update permitted bookings"
ON public.bookings FOR UPDATE
TO authenticated
USING (
  (select auth.uid()) = trainee_id
  OR (select auth.uid()) = trainer_user_id
  OR (
    trainer_user_id IS NULL
    AND status = 'Pending'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (select auth.uid()) AND p.role = 'trainer'
    )
  )
)
WITH CHECK (
  (select auth.uid()) = trainee_id
  OR (select auth.uid()) = trainer_user_id
);

-- 4. Memberships (online workout access)
CREATE TABLE IF NOT EXISTS public.memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL CHECK (plan IN ('monthly', 'annual')),
  amount INTEGER NOT NULL CHECK (amount > 0),
  payment_ref TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS memberships_user_idx ON public.memberships (user_id, expires_at DESC);

GRANT SELECT, INSERT ON public.memberships TO authenticated;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own memberships"
ON public.memberships FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own memberships"
ON public.memberships FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

-- 5. Workout progress (XP, streak, badges)
CREATE TABLE IF NOT EXISTS public.workout_progress (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  xp INTEGER NOT NULL DEFAULT 0,
  missions INTEGER NOT NULL DEFAULT 0,
  kcal INTEGER NOT NULL DEFAULT 0,
  minutes INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  last_day TEXT NOT NULL DEFAULT '',
  by_hero JSONB NOT NULL DEFAULT '{}'::jsonb,
  badges TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER workout_progress_touch_updated_at
BEFORE UPDATE ON public.workout_progress
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

GRANT SELECT, INSERT, UPDATE ON public.workout_progress TO authenticated;
ALTER TABLE public.workout_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own workout progress"
ON public.workout_progress FOR SELECT
TO authenticated
USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own workout progress"
ON public.workout_progress FOR INSERT
TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own workout progress"
ON public.workout_progress FOR UPDATE
TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);

-- 6. Seed the single starter trainer (Prem)
INSERT INTO public.trainers (
  id, user_id, name, phone, gender, teaches, experience, city, fee, certification, bio, rating, is_active, is_available
) VALUES (
  '00000000-0000-4000-8000-000000000001',
  NULL,
  'Prem',
  '7032386889',
  'male',
  ARRAY['Personal Training', 'Strength'],
  '5 yrs',
  'Hyderabad',
  500,
  'Certified Personal Trainer',
  'Certified doorstep trainer. Available to book directly for your session.',
  4.9,
  true,
  true
)
ON CONFLICT (id) DO NOTHING;

-- 7. Enable Realtime broadcasts
ALTER PUBLICATION supabase_realtime ADD TABLE public.trainers;
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
