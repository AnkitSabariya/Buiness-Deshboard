-- Insert default services
INSERT INTO services (name, description, base_price) VALUES
('Photography', 'Professional wedding photography', 25000.00),
('Videography', 'Wedding video recording and editing', 35000.00),
('Candid Photography', 'Candid moments capture', 20000.00),
('Cinematic Video', 'Cinematic style wedding video', 45000.00),
('Drone Photography', 'Aerial photography and videography', 15000.00);

-- Insert sample packages
INSERT INTO packages (name, description, price, services) VALUES
('Basic Wedding Package', 'Photography + Candid', 40000.00, '["Photography", "Candid Photography"]'),
('Premium Wedding Package', 'Photography + Videography + Candid', 75000.00, '["Photography", "Videography", "Candid Photography"]'),
('Luxury Wedding Package', 'All services included', 120000.00, '["Photography", "Videography", "Candid Photography", "Cinematic Video", "Drone Photography"]');

-- Insert sample employees
INSERT INTO employees (name, email, phone, role, hourly_rate) VALUES
('Raj Kumar', 'raj@studio.com', '+91-9876543210', 'Lead Photographer', 2000.00),
('Priya Sharma', 'priya@studio.com', '+91-9876543211', 'Videographer', 1800.00),
('Amit Singh', 'amit@studio.com', '+91-9876543212', 'Drone Operator', 1500.00),
('Neha Gupta', 'neha@studio.com', '+91-9876543213', 'Editor', 1200.00);
