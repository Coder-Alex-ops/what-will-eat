import type { Meal } from '../types';

export const defaultMeals: Omit<Meal, 'id'>[] = [
  { name: 'Пилешка супа', category: 'Healthy', mealType: 'Lunch', cookingTime: 45, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Chicken', cuisine: 'Българска', isActive: true },
  { name: 'Мусака', category: 'Medium', mealType: 'Dinner', cookingTime: 90, difficulty: 'Medium', priceLevel: 'Medium', proteinType: 'Pork', cuisine: 'Българска', isActive: true },
  { name: 'Шопска салата', category: 'Healthy', mealType: 'Both', cookingTime: 15, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Vegetarian', cuisine: 'Българска', isActive: true },
  { name: 'Кебапчета', category: 'Medium', mealType: 'Dinner', cookingTime: 30, difficulty: 'Easy', priceLevel: 'Medium', proteinType: 'Mixed', cuisine: 'Българска', isActive: true },
  { name: 'Таратор', category: 'Healthy', mealType: 'Lunch', cookingTime: 10, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Vegetarian', cuisine: 'Българска', isActive: true },
  { name: 'Пица', category: 'Junk', mealType: 'Dinner', cookingTime: 60, difficulty: 'Medium', priceLevel: 'Medium', proteinType: 'Mixed', cuisine: 'Италианска', isActive: true },
  { name: 'Спагети Карбонара', category: 'Medium', mealType: 'Dinner', cookingTime: 30, difficulty: 'Medium', priceLevel: 'Medium', proteinType: 'Pork', cuisine: 'Италианска', isActive: true },
  { name: 'Гювеч', category: 'Healthy', mealType: 'Dinner', cookingTime: 120, difficulty: 'Medium', priceLevel: 'Medium', proteinType: 'Mixed', cuisine: 'Българска', isActive: true },
  { name: 'Пържени картофи', category: 'Junk', mealType: 'Both', cookingTime: 25, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Vegetarian', cuisine: 'Международна', isActive: true },
  { name: 'Пържола', category: 'Medium', mealType: 'Dinner', cookingTime: 20, difficulty: 'Easy', priceLevel: 'Expensive', proteinType: 'Pork', cuisine: 'Българска', isActive: true },
  { name: 'Омлет', category: 'Healthy', mealType: 'Lunch', cookingTime: 10, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Eggs', cuisine: 'Международна', isActive: true },
  { name: 'Бургер', category: 'Junk', mealType: 'Dinner', cookingTime: 25, difficulty: 'Easy', priceLevel: 'Medium', proteinType: 'Beef', cuisine: 'Американска', isActive: true },
  { name: 'Пилешки кюфтета', category: 'Medium', mealType: 'Both', cookingTime: 35, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Chicken', cuisine: 'Българска', isActive: true },
  { name: 'Риба на скара', category: 'Healthy', mealType: 'Dinner', cookingTime: 25, difficulty: 'Medium', priceLevel: 'Expensive', proteinType: 'Fish', cuisine: 'Средиземноморска', isActive: true },
  { name: 'Кисело зеле със свинско', category: 'Medium', mealType: 'Dinner', cookingTime: 90, difficulty: 'Medium', priceLevel: 'Medium', proteinType: 'Pork', cuisine: 'Българска', isActive: true },
  { name: 'Пълнени чушки', category: 'Medium', mealType: 'Dinner', cookingTime: 60, difficulty: 'Medium', priceLevel: 'Medium', proteinType: 'Mixed', cuisine: 'Българска', isActive: true },
  { name: 'Леща яхния', category: 'Healthy', mealType: 'Lunch', cookingTime: 45, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Vegetarian', cuisine: 'Българска', isActive: true },
  { name: 'Сирене по шопски', category: 'Medium', mealType: 'Dinner', cookingTime: 30, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Vegetarian', cuisine: 'Българска', isActive: true },
  { name: 'Пиле с ориз', category: 'Healthy', mealType: 'Both', cookingTime: 50, difficulty: 'Easy', priceLevel: 'Medium', proteinType: 'Chicken', cuisine: 'Българска', isActive: true },
  { name: 'Суши', category: 'Healthy', mealType: 'Dinner', cookingTime: 60, difficulty: 'Hard', priceLevel: 'Expensive', proteinType: 'Fish', cuisine: 'Японска', isActive: true },
  { name: 'Сандвич', category: 'Junk', mealType: 'Lunch', cookingTime: 10, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Mixed', cuisine: 'Международна', isActive: true },
  { name: 'Каварма', category: 'Medium', mealType: 'Dinner', cookingTime: 60, difficulty: 'Medium', priceLevel: 'Medium', proteinType: 'Pork', cuisine: 'Българска', isActive: true },
  { name: 'Боб яхния', category: 'Healthy', mealType: 'Lunch', cookingTime: 90, difficulty: 'Easy', priceLevel: 'Cheap', proteinType: 'Vegetarian', cuisine: 'Българска', isActive: true }
];
