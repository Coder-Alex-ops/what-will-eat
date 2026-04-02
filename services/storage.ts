import { db } from './firebase';
import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { Meal, HistoryEntry } from '../types';

// Default meals for new users
const defaultMeals: Omit<Meal, 'id'>[] = [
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

// Initialize user with default meals
export const initializeUserMeals = async (userId: string) => {
  const mealsRef = collection(db, 'users', userId, 'meals');
  const snapshot = await getDocs(mealsRef);
  
  if (snapshot.empty) {
    // Add default meals for new user
    for (const meal of defaultMeals) {
      await addDoc(mealsRef, meal);
    }
  }
};

// Get all meals for a user
export const getMeals = async (userId: string): Promise<Meal[]> => {
  const mealsRef = collection(db, 'users', userId, 'meals');
  const snapshot = await getDocs(mealsRef);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Meal));
};

// Add a new meal
export const addMeal = async (userId: string, meal: Omit<Meal, 'id'>): Promise<Meal> => {
  const mealsRef = collection(db, 'users', userId, 'meals');
  const docRef = await addDoc(mealsRef, meal);
  return { id: docRef.id, ...meal };
};

// Update a meal
export const updateMeal = async (userId: string, mealId: string, updates: Partial<Meal>): Promise<void> => {
  const mealRef = doc(db, 'users', userId, 'meals', mealId);
  await updateDoc(mealRef, updates);
};

// Delete a meal
export const deleteMeal = async (userId: string, mealId: string): Promise<void> => {
  const mealRef = doc(db, 'users', userId, 'meals', mealId);
  await deleteDoc(mealRef);
};

// Get history
export const getHistory = async (userId: string): Promise<HistoryEntry[]> => {
  const historyRef = collection(db, 'users', userId, 'history');
  const q = query(historyRef, orderBy('dateTime', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as HistoryEntry));
};

// Add history entry
export const addHistoryEntry = async (userId: string, entry: Omit<HistoryEntry, 'id' | 'dateTime' | 'cooked'>): Promise<HistoryEntry> => {
  const historyRef = collection(db, 'users', userId, 'history');
  const newEntry = {
    ...entry,
    dateTime: new Date().toISOString(),
    cooked: false
  };
  const docRef = await addDoc(historyRef, newEntry);
  return { id: docRef.id, ...newEntry };
};

// Mark as cooked
export const markAsCooked = async (userId: string, historyId: string): Promise<void> => {
  const historyRef = doc(db, 'users', userId, 'history', historyId);
  await updateDoc(historyRef, { cooked: true });
};
