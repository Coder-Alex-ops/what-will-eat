import { db } from './firebase';
import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { Meal, HistoryEntry } from '../types';
import { defaultMeals } from './defaultMeals';
import { guestRequest } from './guestStorage';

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
export const getMeals = async (userId?: string): Promise<Meal[]> => {
  if (!userId) return guestRequest('meals');
  const mealsRef = collection(db, 'users', userId, 'meals');
  const snapshot = await getDocs(mealsRef);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as Meal));
};

// Add a new meal
export const addMeal = async (userId: string | undefined, meal: Omit<Meal, 'id'>): Promise<Meal> => {
  if (!userId) return guestRequest('meals', 'POST', meal);
  const mealsRef = collection(db, 'users', userId, 'meals');
  const docRef = await addDoc(mealsRef, meal);
  return { id: docRef.id, ...meal };
};

// Update a meal
export const updateMeal = async (userId: string | undefined, mealId: string, updates: Partial<Meal>): Promise<void> => {
  if (!userId) return guestRequest(`meals/${mealId}`, 'PATCH', updates);
  const mealRef = doc(db, 'users', userId, 'meals', mealId);
  await updateDoc(mealRef, updates);
};

// Delete a meal
export const deleteMeal = async (userId: string | undefined, mealId: string): Promise<void> => {
  if (!userId) return guestRequest(`meals/${mealId}`, 'DELETE');
  const mealRef = doc(db, 'users', userId, 'meals', mealId);
  await deleteDoc(mealRef);
};

// Get history
export const getHistory = async (userId?: string): Promise<HistoryEntry[]> => {
  if (!userId) return guestRequest('history');
  const historyRef = collection(db, 'users', userId, 'history');
  const q = query(historyRef, orderBy('dateTime', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as HistoryEntry));
};

// Add history entry
export const addHistoryEntry = async (userId: string | undefined, entry: Omit<HistoryEntry, 'id' | 'dateTime' | 'cooked'>): Promise<HistoryEntry> => {
  if (!userId) return guestRequest('history', 'POST', entry);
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
export const markAsCooked = async (userId: string | undefined, historyId: string): Promise<void> => {
  if (!userId) return guestRequest(`history/${historyId}`, 'PATCH');
  const historyRef = doc(db, 'users', userId, 'history', historyId);
  await updateDoc(historyRef, { cooked: true });
};
