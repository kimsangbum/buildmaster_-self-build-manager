import { ExpenseCategory } from './types';

export const CATEGORIES = Object.values(ExpenseCategory);

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(amount);
};

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const INITIAL_SUMMARY = {
  totalCost: 0,
  totalMaterial: 0,
  totalLabor: 0,
  totalEquipment: 0,
  totalOther: 0,
};
