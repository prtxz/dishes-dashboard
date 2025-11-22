import React, { useEffect } from 'react';
import { useDishes } from '../hooks/useDishes';
import DishCard from '../components/DishCard';
import { connectSocket, disconnectSocket, onDishUpdate } from '../services/api';

function Dashboard() {
  const { dishes, isLoading, error, togglePublish, updateDishInCache } = useDishes();

  useEffect(() => {
    connectSocket();

    const unsubscribe = onDishUpdate((updatedDish) => {
      console.log('Received dish update via Socket.IO:', updatedDish);
      updateDishInCache(updatedDish);
    });

    return () => {
      unsubscribe();
      disconnectSocket();
    };
  }, [updateDishInCache]);

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading dishes...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>Error loading dishes: {error.message}</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Dishes Dashboard</h1>
        
      </header>

      <main style={styles.main}>
        <div style={styles.grid}>
          {dishes && dishes.length > 0 ? (
            dishes.map((dish) => (
              <DishCard
                key={dish.dishId}
                dish={dish}
                onToggle={() => togglePublish(dish.dishId)}
              />
            ))
          ) : (
            <div style={styles.empty}>No dishes found</div>
          )}
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    backgroundAttachment: 'fixed',
  },
  header: {
    background: 'rgba(255, 255, 255, 0.25)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.18)',
    padding: '2rem',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
    borderRadius: '0 0 20px 20px',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#6a0909ff',
    marginBottom: '0.5rem',
    textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
     textAlign: 'center', 
     width: '100%',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: 'rgba(255, 255, 255, 0.9)',
    textShadow: '1px 1px 2px rgba(0,0,0,0.2)',
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 2rem 2rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '2rem',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  error: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#ff6b6b',
  },
  empty: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: 'rgba(255, 255, 255, 0.8)',
  },
};

export default Dashboard;