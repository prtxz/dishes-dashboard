import React, { useState } from 'react';

function DishCard({ dish, onToggle }) {
  const [isToggling, setIsToggling] = useState(false);
  const [hover, setHover] = useState(false);

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      await onToggle();
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <div
      style={{
        ...styles.card,
        transform: hover ? 'translateY(-12px) scale(1.03)' : 'none',
        boxShadow: hover
          ? '0 25px 50px rgba(0,0,0,0.25)'
          : '0 15px 35px rgba(0,0,0,0.15)'
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={styles.imageContainer}>
        <img
          src={dish.imageUrl}
          alt={dish.dishName}
          style={{
            ...styles.image,
            transform: hover ? 'scale(1.1)' : 'scale(1)'
          }}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
          }}
        />
        <div
          style={{
            ...styles.badge,
            backgroundColor: dish.isPublished ? '#28a745' : '#6c757d'
          }}
        >
          {dish.isPublished ? 'Published' : 'Unpublished'}
        </div>
      </div>

      <div style={styles.content}>
        <h3 style={styles.dishName}>{dish.dishName}</h3>

        <button
          onClick={handleToggle}
          disabled={isToggling}
          style={{
            ...styles.button,
            backgroundColor: dish.isPublished ? '#dc3545' : '#28a745',
            opacity: isToggling ? 0.6 : 1,
            cursor: isToggling ? 'not-allowed' : 'pointer',
            transform: hover ? 'translateY(-2px)' : 'none',
            boxShadow: hover
              ? '0 4px 12px rgba(0,0,0,0.2)'
              : '0 2px 6px rgba(0,0,0,0.15)'
          }}
        >
          {isToggling ? 'Updating...' : dish.isPublished ? 'Unpublish' : 'Publish'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#fff',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 15px 35px rgba(0,0,0,0.15)',
    transition: 'all 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    cursor: 'pointer',
    border: '1px solid rgba(255, 255, 255, 0.3)',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: '220px',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.35s ease',
  },
  badge: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    color: '#fff',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '600',
    textTransform: 'uppercase',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    zIndex: 10,
  },
  content: {
    padding: '1.5rem',
  },
  dishName: {
    fontSize: '1.35rem',
    fontWeight: '700',
    color: '#2d3748',
    marginBottom: '1.25rem',
    lineHeight: '1.4',
  },
  button: {
    width: '100%',
    padding: '0.875rem',
    border: 'none',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '1rem',
    fontWeight: '600',
    transition: 'all 0.25s ease',
  },
};

export default DishCard;
