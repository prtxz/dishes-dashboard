import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { Client } = pg;

async function importDishes() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/dishesdb'
    });

    try {
        await client.connect();
        console.log('Connected to database');

        const dishesPath = path.join(__dirname, '..', '..', 'dishes.json');
        const dishesData = JSON.parse(fs.readFileSync(dishesPath, 'utf-8'));

        for (const dish of dishesData) {
            const query = `
                INSERT INTO dishes (dish_id, dish_name, image_url, is_published)
                VALUES ($1, $2, $3, $4)
                ON CONFLICT (dish_id) DO UPDATE
                SET dish_name = $2, image_url = $3, is_published = $4, updated_at = CURRENT_TIMESTAMP
            `;
            await client.query(query, [dish.dishId, dish.dishName, dish.imageUrl, dish.isPublished]);
            console.log(`Imported: ${dish.dishName}`);
        }

        console.log('All dishes imported successfully!');
    } catch (error) {
        console.error('Error importing dishes:', error);
        process.exit(1);
    } finally {
        await client.end();
    }
}

importDishes();