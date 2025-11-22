import express from 'express';
import { query } from '../db.js';
import { emitDishUpdate } from '../socket.js';

const router = express.Router();

// GET all dishes
router.get('/', async (req, res) => {
    try {
        const result = await query(
            'SELECT dish_id as "dishId", dish_name as "dishName", image_url as "imageUrl", is_published as "isPublished", updated_at as "updatedAt" FROM dishes ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error fetching dishes:', error);
        res.status(500).json({ error: 'Failed to fetch dishes' });
    }
});

// PATCH toggle publish status
router.patch('/:dishId/publish', async (req, res) => {
    const { dishId } = req.params;
    const { isPublished } = req.body;

    try {
        let result;
        
        if (typeof isPublished === 'boolean') {
            // Set to specific value
            result = await query(
                'UPDATE dishes SET is_published = $1, updated_at = CURRENT_TIMESTAMP WHERE dish_id = $2 RETURNING dish_id as "dishId", dish_name as "dishName", image_url as "imageUrl", is_published as "isPublished", updated_at as "updatedAt"',
                [isPublished, dishId]
            );
        } else {
            // Toggle
            result = await query(
                'UPDATE dishes SET is_published = NOT is_published, updated_at = CURRENT_TIMESTAMP WHERE dish_id = $1 RETURNING dish_id as "dishId", dish_name as "dishName", image_url as "imageUrl", is_published as "isPublished", updated_at as "updatedAt"',
                [dishId]
            );
        }

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Dish not found' });
        }

        const updatedDish = result.rows[0];
        
        // Emit Socket.IO event
        emitDishUpdate(updatedDish);

        res.json(updatedDish);
    } catch (error) {
        console.error('Error updating dish:', error);
        res.status(500).json({ error: 'Failed to update dish' });
    }
});

// POST create new dish
router.post('/', async (req, res) => {
    const { dishId, dishName, imageUrl, isPublished } = req.body;

    if (!dishName || !imageUrl) {
        return res.status(400).json({ error: 'dishName and imageUrl are required' });
    }

    try {
        const id = dishId || crypto.randomUUID();
        const result = await query(
            'INSERT INTO dishes (dish_id, dish_name, image_url, is_published) VALUES ($1, $2, $3, $4) RETURNING dish_id as "dishId", dish_name as "dishName", image_url as "imageUrl", is_published as "isPublished", updated_at as "updatedAt"',
            [id, dishName, imageUrl, isPublished || false]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error creating dish:', error);
        res.status(500).json({ error: 'Failed to create dish' });
    }
});

export default router;