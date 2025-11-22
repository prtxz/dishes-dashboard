-- Create dishes table
CREATE TABLE IF NOT EXISTS dishes (
    dish_id UUID PRIMARY KEY,
    dish_name TEXT NOT NULL,
    image_url TEXT NOT NULL,
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create function to notify on dish changes
CREATE OR REPLACE FUNCTION notify_dish_change()
RETURNS TRIGGER AS $$
DECLARE
    payload JSON;
BEGIN
    payload = json_build_object(
        'dishId', NEW.dish_id,
        'dishName', NEW.dish_name,
        'imageUrl', NEW.image_url,
        'isPublished', NEW.is_published,
        'updatedAt', NEW.updated_at
    );
    
    PERFORM pg_notify('dishes_updates', payload::text);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for INSERT and UPDATE
DROP TRIGGER IF EXISTS dish_change_trigger ON dishes;
CREATE TRIGGER dish_change_trigger
AFTER INSERT OR UPDATE ON dishes
FOR EACH ROW
EXECUTE FUNCTION notify_dish_change();

-- Update updated_at on UPDATE
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_dish_updated_at ON dishes;
CREATE TRIGGER update_dish_updated_at
BEFORE UPDATE ON dishes
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();