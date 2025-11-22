import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchDishes, toggleDishPublish } from '../services/api';
import { useState } from 'react';

export function useDishes() {
  const queryClient = useQueryClient();
  const [toastMessage, setToastMessage] = useState(null);

  const { data: dishes, isLoading, error } = useQuery({
    queryKey: ['dishes'],
    queryFn: fetchDishes,
  });

  const togglePublish = async (dishId) => {
    const previousDishes = queryClient.getQueryData(['dishes']);
    
    // Optimistic update
    queryClient.setQueryData(['dishes'], (old) =>
      old.map((dish) =>
        dish.dishId === dishId
          ? { ...dish, isPublished: !dish.isPublished }
          : dish
      )
    );

    try {
      const updatedDish = await toggleDishPublish(dishId);
      
      // Update with server response
      queryClient.setQueryData(['dishes'], (old) =>
        old.map((dish) =>
          dish.dishId === dishId ? updatedDish : dish
        )
      );
    } catch (error) {
      // Revert on error
      queryClient.setQueryData(['dishes'], previousDishes);
      setToastMessage('Failed to update dish. Please try again.');
      console.error('Error toggling publish status:', error);
      
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const updateDishInCache = (updatedDish) => {
    queryClient.setQueryData(['dishes'], (old) => {
      if (!old) return [updatedDish];
      
      const exists = old.some((dish) => dish.dishId === updatedDish.dishId);
      
      if (exists) {
        return old.map((dish) =>
          dish.dishId === updatedDish.dishId ? updatedDish : dish
        );
      } else {
        return [updatedDish, ...old];
      }
    });
  };

  return {
    dishes,
    isLoading,
    error,
    togglePublish,
    updateDishInCache,
    toastMessage,
  };
}