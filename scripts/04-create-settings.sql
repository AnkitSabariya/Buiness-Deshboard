-- Create settings table to store studio configuration
CREATE TABLE IF NOT EXISTS settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  studio_name TEXT NOT NULL DEFAULT 'Wedding Studio',
  owner_name TEXT NOT NULL DEFAULT 'Studio Owner',
  email TEXT NOT NULL DEFAULT 'studio@example.com',
  phone TEXT NOT NULL DEFAULT '+91 9876543210',
  address TEXT NOT NULL DEFAULT '123 Photography Street, Creative City',
  tax_rate DECIMAL(5,2) NOT NULL DEFAULT 18.00,
  currency TEXT NOT NULL DEFAULT 'INR',
  invoice_due_days INTEGER NOT NULL DEFAULT 30,
  time_zone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  email_notifications BOOLEAN NOT NULL DEFAULT true,
  sms_notifications BOOLEAN NOT NULL DEFAULT false,
  desktop_notifications BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings if none exist
INSERT INTO settings (studio_name, owner_name, email, phone, address)
SELECT 'Wedding Studio', 'Studio Owner', 'studio@example.com', '+91 9876543210', '123 Photography Street, Creative City'
WHERE NOT EXISTS (SELECT 1 FROM settings);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for settings table
DROP TRIGGER IF EXISTS update_settings_updated_at ON settings;
CREATE TRIGGER update_settings_updated_at
    BEFORE UPDATE ON settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
