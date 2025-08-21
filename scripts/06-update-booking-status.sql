-- Update booking status values to Order Confirmed/Cancelled
UPDATE bookings SET status = 'confirmed' WHERE status = 'pending';
UPDATE bookings SET status = 'confirmed' WHERE status = 'completed';

-- Add check constraint for new status values
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
ALTER TABLE bookings ADD CONSTRAINT bookings_status_check 
CHECK (status IN ('confirmed', 'cancelled'));
