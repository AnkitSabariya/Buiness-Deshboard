-- Create settings table for studio configuration
CREATE TABLE IF NOT EXISTS public.settings (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  studio_name varchar(255) NOT NULL DEFAULT 'Wedding Studio',
  studio_email varchar(255),
  studio_phone varchar(20),
  studio_address text,
  studio_website varchar(255),
  logo_url text,
  primary_color varchar(7) DEFAULT '#8B5CF6',
  secondary_color varchar(7) DEFAULT '#06B6D4',
  currency varchar(3) DEFAULT 'INR',
  tax_rate numeric(5,2) DEFAULT 18.00,
  invoice_terms text DEFAULT 'Payment due within 30 days',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Insert default settings
INSERT INTO public.settings (studio_name, studio_email, studio_phone, studio_address)
VALUES ('Wedding Studio', 'info@weddingstudio.com', '+91 98765 43210', 'Mumbai, Maharashtra, India')
ON CONFLICT (id) DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for settings table
DROP TRIGGER IF EXISTS update_settings_updated_at ON public.settings;
CREATE TRIGGER update_settings_updated_at
    BEFORE UPDATE ON public.settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
