# Dishes Dashboard - Full Stack Application

A real-time dish management dashboard with PostgreSQL, Node.js/Express backend, and React frontend. Features real-time updates via Socket.IO and PostgreSQL LISTEN/NOTIFY.

## Tech Stack

- **Database**: PostgreSQL 15
- **Backend**: Node.js 18+, Express, Socket.IO
- **Frontend**: React 18, Vite, TanStack Query (React Query)
- **Real-time**: PostgreSQL LISTEN/NOTIFY + Socket.IO
- **Container**: Docker Compose

## Project Structure
```
.
├── backend/          # Node.js/Express API
├── frontend/         # React + Vite app
├── docker-compose.yml
├── dishes.json       # Sample data
└── README.md
```

## Prerequisites

- Node.js >= 18
- Docker & Docker Compose
- PostgreSQL client (psql) for direct DB testing

## Installation & Setup

### 1. Clone and Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Start PostgreSQL with Docker Compose
```bash
# Start PostgreSQL container (will run init.sql automatically)
docker-compose up -d

# Wait a few seconds for database to initialize
# Check if database is ready
docker-compose logs postgres
```

### 3. Configure Environment
```bash
# Backend environment (already has defaults, but you can customize)
cd backend
cp .env.example .env
# Edit .env if needed (default: DATABASE_URL=postgresql://postgres:postgres@localhost:5432/dishesdb)
cd ..
```

### 4. Import Sample Dishes Data
```bash
cd backend
npm run import
cd ..
```

You should see output like:
```
Connected to database
Imported: Margherita Pizza
Imported: Caesar Salad
...
All dishes imported successfully!
```

### 5. Start Backend Server
```bash
cd backend
npm run dev
# Server runs on http://localhost:3001
```

Keep this terminal open. You should see:
```
Backend server running on http://localhost:3001
Socket.IO initialized
Listening to PostgreSQL notifications on dishes_updates channel
```

### 6. Start Frontend (in a new terminal)
```bash
cd frontend
npm install
npm run dev

### 7. Open Application

Open your browser and navigate to: **http://localhost:5173**

You should see the Dishes Dashboard with 5 sample dishes.

---

## Demo: Real-Time Updates

### Test 1: Toggle from UI

1. Open the dashboard at http://localhost:5173
2. Click the "Publish" or "Unpublish" button on any dish
3. Observe the immediate UI update (optimistic)
4. Check the backend logs to see the API call and Socket.IO emit

### Test 2: Direct Database Update (Real-time propagation)

This demonstrates that changes made directly in the database are reflected in real-time on the frontend dashboard.

**Step 1**: Open a new terminal and connect to PostgreSQL:
```bash
docker exec -it dishesdb psql -U postgres -d dishesdb
```

**Step 2**: Check current dish status:
```sql
SELECT dish_id, dish_name, is_published FROM dishes;
```

**Step 3**: Update a dish directly in the database:
```sql
-- Find a dish ID from the list above, then update it
UPDATE dishes 
SET is_published = NOT is_published 
WHERE dish_name = 'Margherita Pizza';
```

**Step 4**: Watch your browser dashboard - it should update automatically within 1 second!

**Step 5**: Try another update:
```sql
UPDATE dishes 
SET is_published = false 
WHERE dish_name = 'Grilled Salmon';
```

Again, the dashboard should reflect this change immediately.

**Step 6**: Exit psql:
```sql
\q
```

### Expected Behavior

- **Frontend**: Dish card badge and button update instantly
- **Backend logs**: Should show "Database notification received: {...}"
- **Socket.IO**: Emits `dish:updated` event to all connected clients
- **No page refresh needed**: React Query cache updates automatically

---

## API Endpoints

### GET /api/dishes
Returns all dishes with their current status.
```bash
curl http://localhost:3001/api/dishes
```

### PATCH /api/dishes/:dishId/publish
Toggle or set the published status of a dish.
```bash
# Toggle
curl -X PATCH http://localhost:3001/api/dishes/a1b2c3d4-e5f6-7890-abcd-ef1234567890/publish

# Set to specific value
curl -X PATCH http://localhost:3001/api/dishes/a1b2c3d4-e5f6-7890-abcd-ef1234567890/publish \
  -H "Content-Type: application/json" \
  -d '{"isPublished": true}'
```

### POST /api/dishes
Create a new dish.
```bash
curl -X POST http://localhost:3001/api/dishes \
  -H "Content-Type: application/json" \
  -d '{
    "dishName": "New Dish",
    "imageUrl": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
    "isPublished": false
  }'
```

---

## Architecture Highlights

### Real-time Flow

1. **UI Toggle**: User clicks button → Optimistic UI update → API call → Socket.IO emit
2. **Direct DB Change**: Database trigger fires → NOTIFY → Backend LISTEN → Socket.IO emit → Frontend update

### PostgreSQL LISTEN/NOTIFY

- Trigger function `notify_dish_change()` executes on INSERT/UPDATE
- Sends JSON payload to `dishes_updates` channel
- Backend maintains a persistent connection listening to this channel
- Zero polling, instant propagation

### Socket.IO Integration

- Backend establishes Socket.IO server
- Frontend connects on mount
- Backend forwards PostgreSQL notifications to all connected clients
- Frontend updates React Query cache on `dish:updated` events

---

## Troubleshooting

### PostgreSQL not starting
```bash
docker-compose down -v
docker-compose up -d
```

### Backend can't connect to database
```bash
# Check if PostgreSQL is running
docker-compose ps

# Check logs
docker-compose logs postgres

# Ensure DATABASE_URL in backend/.env is correct
```

### Frontend not connecting to backend
- Ensure backend is running on port 3001
- Check CORS settings in `backend/src/index.js`
- Verify API_BASE_URL in `frontend/src/services/api.js`

### Real-time updates not working
- Check backend logs for "Listening to PostgreSQL notifications"
- Verify Socket.IO connection in browser console
- Test PostgreSQL trigger manually:
```sql
  UPDATE dishes SET is_published = NOT is_published WHERE dish_name = 'Margherita Pizza';
```

---

## Stopping the Application
```bash
# Stop frontend (Ctrl+C in terminal)
# Stop backend (Ctrl+C in terminal)

# Stop and remove PostgreSQL container
docker-compose down

# Stop and remove PostgreSQL container + volumes (deletes data)
docker-compose down -v
```

---

## Development Scripts

### Backend
- `npm run dev` - Start with auto-reload (--watch)
- `npm start` - Start production server
- `npm run import` - Import dishes.json into database

### Frontend
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

---

## Additional Notes

- All dish IDs are UUIDs
- Timestamps (created_at, updated_at) are managed automatically
- Images use Unsplash URLs (require internet connection)
- Socket.IO uses WebSocket with polling fallback
- React Query provides caching and optimistic updates

---

