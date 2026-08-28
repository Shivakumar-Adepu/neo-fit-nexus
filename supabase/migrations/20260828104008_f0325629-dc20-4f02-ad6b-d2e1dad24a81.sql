CREATE TABLE public.push_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'trainee',
  booking_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.push_devices TO service_role;

ALTER TABLE public.push_devices ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER push_devices_touch_updated_at
BEFORE UPDATE ON public.push_devices
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX push_devices_role_idx ON public.push_devices (role);
CREATE INDEX push_devices_booking_idx ON public.push_devices (booking_id);