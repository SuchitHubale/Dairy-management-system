import { LOGIN_ROLES, REGISTER_ROLES } from '../utils/roles';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9+\-() ]{7,15}$/;

export const loginRules = {
  email: {
    required: 'Email is required',
    pattern: { value: emailPattern, message: 'Please provide a valid email' },
  },
  password: {
    required: 'Password is required',
    minLength: { value: 6, message: 'Password must be at least 6 characters' },
  },
  role: {
    required: 'Please select your role',
    validate: (v) =>
      LOGIN_ROLES.includes(v) || 'Invalid role selected',
  },
};

export const registerRules = {
  name: {
    required: 'Name is required',
    maxLength: { value: 50, message: 'Name cannot exceed 50 characters' },
  },
  email: {
    required: 'Email is required',
    pattern: { value: emailPattern, message: 'Please provide a valid email' },
  },
  password: {
    required: 'Password is required',
    minLength: { value: 6, message: 'Password must be at least 6 characters' },
  },
  role: {
    required: 'Please select a role',
    validate: (v) =>
      REGISTER_ROLES.includes(v) ||
      'Public registration is only allowed for Farmer or Customer accounts',
  },
  phone: {
    validate: (v) =>
      !v || phonePattern.test(v) || 'Please provide a valid phone number',
  },
};

/** Example business rules from plan §11 (for milk forms later) */
export const milkCollectionRules = {
  quantity: {
    required: 'Milk quantity is required',
    min: { value: 0.01, message: 'Milk quantity must be greater than 0' },
  },
  fatPercentage: {
    min: { value: 0, message: 'FAT percentage must be between 0 and 10' },
    max: { value: 10, message: 'FAT percentage must be between 0 and 10' },
  },
};
