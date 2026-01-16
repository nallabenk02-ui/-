
import { UserData } from '../types';

const STORAGE_KEY = 'rafiqi_user_data';

export const loadUserData = (): UserData | null => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : null;
};

export const saveUserData = (data: UserData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const clearUserData = () => {
  localStorage.removeItem(STORAGE_KEY);
};
