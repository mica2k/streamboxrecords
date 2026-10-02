CREATE TABLE public.investor_admins (investor_id uuid PRIMARY KEY REFERENCES public.investors(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.investor_admins TO service_role;
ALTER TABLE public.investor_admins ENABLE ROW LEVEL SECURITY;