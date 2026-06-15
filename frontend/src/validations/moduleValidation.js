const phonePattern = /^[0-9+\-() ]{7,15}$/;

export const farmRules = {
  name: {
    required: 'Farm name is required',
    maxLength: { value: 100, message: 'Name cannot exceed 100 characters' },
  },
  description: {
    maxLength: { value: 500, message: 'Description cannot exceed 500 characters' },
  },
};

export const branchRules = {
  farmId: { required: 'Farm is required' },
  name: {
    required: 'Branch name is required',
    maxLength: { value: 100, message: 'Name cannot exceed 100 characters' },
  },
  capacityAnimals: {
    min: { value: 0, message: 'Capacity cannot be negative' },
  },
  contactPhone: {
    validate: (v) =>
      !v || phonePattern.test(v) || 'Please provide a valid phone number',
  },
};

export const animalRules = {
  branchId: { required: 'Branch is required' },
  tagNumber: { required: 'Tag number is required' },
  breed: { required: 'Breed is required' },
  gender: { required: 'Gender is required' },
  weight: {
    min: { value: 0, message: 'Weight cannot be negative' },
  },
};

export const farmerRules = {
  branchId: { required: 'Branch is required' },
  name: {
    required: 'Farmer name is required',
    maxLength: { value: 100, message: 'Name cannot exceed 100 characters' },
  },
  phone: {
    required: 'Phone number is required',
    pattern: { value: phonePattern, message: 'Please provide a valid phone number' },
  },
  email: {
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Please provide a valid email',
    },
  },
};

export const productRules = {
  name: { required: 'Product name is required', maxLength: { value: 100, message: 'Max 100 chars' } },
  category: { required: 'Category is required' },
  unit: { required: 'Unit is required' },
  basePrice: { required: 'Base price is required', min: { value: 0, message: 'Cannot be negative' } },
  sellingPrice: { required: 'Selling price is required', min: { value: 0, message: 'Cannot be negative' } },
  stock: { min: { value: 0, message: 'Stock cannot be negative' } },
  minStockLevel: { min: { value: 0, message: 'Min stock cannot be negative' } },
};

export const employeeRules = {
  branchId: { required: 'Branch is required' },
  firstName: { required: 'First name is required' },
  lastName: { required: 'Last name is required' },
  phone: {
    required: 'Phone is required',
    pattern: { value: phonePattern, message: 'Please provide a valid phone number' },
  },
  position: { required: 'Position is required' },
  salary: {
    required: 'Salary is required',
    min: { value: 0, message: 'Salary cannot be negative' },
  },
};

export const customerRules = {
  name: { required: 'Name is required' },
  phone: {
    required: 'Phone is required',
    pattern: { value: phonePattern, message: 'Please provide a valid phone number' },
  },
  email: {
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Please provide a valid email',
    },
  },
};

export const milkCollectionRules = {
  farmerId: { required: 'Farmer is required' },
  branchId: { required: 'Branch is required' },
  session: { required: 'Session is required' },
  quantityLiters: {
    required: 'Quantity is required',
    min: { value: 0.1, message: 'Quantity must be at least 0.1 liters' },
  },
  fatPercentage: {
    required: 'FAT % is required',
    min: { value: 0, message: 'FAT must be between 0 and 10' },
    max: { value: 10, message: 'FAT must be between 0 and 10' },
  },
  snfPercentage: {
    required: 'SNF % is required',
    min: { value: 0, message: 'SNF must be between 0 and 15' },
    max: { value: 15, message: 'SNF cannot exceed 15%' },
  },
  ratePerLiter: {
    required: 'Rate per liter is required',
    min: { value: 0, message: 'Rate cannot be negative' },
  },
};

/** Build nested address object from flat form fields */
export const buildAddress = (data, prefix = 'address') => ({
  street: data[`${prefix}.street`] || data.street || '',
  city: data[`${prefix}.city`] || data.city || '',
  state: data[`${prefix}.state`] || data.state || '',
  zipCode: data[`${prefix}.zipCode`] || data.zipCode || '',
  country: data[`${prefix}.country`] || data.country || '',
});
