-- Adding SKU to services table and other enhancements
ALTER TABLE services ADD COLUMN IF NOT EXISTS sku VARCHAR(50) UNIQUE;
ALTER TABLE services ADD COLUMN IF NOT EXISTS service_type VARCHAR(50) DEFAULT 'photography';
ALTER TABLE services ADD COLUMN IF NOT EXISTS duration_hours INTEGER DEFAULT 1;

-- Adding invoice and payment tracking tables
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) DEFAULT 'draft',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES invoices(id) ON DELETE SET NULL,
  amount NUMERIC(10,2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reference_number VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adding booking assignments for employees
CREATE TABLE IF NOT EXISTS booking_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,
  hours_assigned INTEGER DEFAULT 0,
  rate_per_hour NUMERIC(10,2),
  flat_charge NUMERIC(10,2),
  total_charge NUMERIC(10,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(booking_id, employee_id, role)
);

-- Update services with sample data including SKUs
INSERT INTO services (name, description, base_price, sku, service_type, duration_hours) VALUES
('Wedding Photography', 'Complete wedding day photography coverage', 1500.00, 'WP-001', 'photography', 8),
('Pre-Wedding Shoot', 'Romantic pre-wedding photography session', 800.00, 'PWS-001', 'photography', 4),
('Wedding Videography', 'Professional wedding videography with highlights', 2000.00, 'WV-001', 'videography', 8),
('Candid Photography', 'Natural candid moments capture', 1200.00, 'CP-001', 'photography', 6),
('Cinematic Video', 'Cinematic style wedding film', 2500.00, 'CV-001', 'videography', 10),
('Drone Photography', 'Aerial photography and videography', 600.00, 'DP-001', 'drone', 2)
ON CONFLICT (sku) DO NOTHING;
