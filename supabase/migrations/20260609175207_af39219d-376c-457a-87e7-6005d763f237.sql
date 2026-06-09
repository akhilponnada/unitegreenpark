CREATE TABLE public.eoi_submissions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_name TEXT NOT NULL,
  industry_type TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  designation TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL,
  website TEXT,
  address TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT NOT NULL,
  consumer_category TEXT NOT NULL,
  connected_load_mw NUMERIC,
  monthly_consumption_kwh NUMERIC,
  current_tariff NUMERIC,
  required_capacity_mw NUMERIC,
  procurement_model TEXT NOT NULL,
  supply_timeline TEXT,
  expected_start_date DATE,
  additional_requirements TEXT[] NOT NULL DEFAULT '{}',
  comments TEXT,
  lead_category TEXT NOT NULL DEFAULT 'Retail',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT ALL ON public.eoi_submissions TO service_role;
ALTER TABLE public.eoi_submissions ENABLE ROW LEVEL SECURITY;