import { ROLES } from './roles';

export const canCreateFarm = (role) => role === ROLES.ADMIN;
export const canEditFarm = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canDeleteFarm = (role) => role === ROLES.ADMIN;

export const canCreateBranch = (role) => role === ROLES.ADMIN;
export const canEditBranch = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canDeleteBranch = (role) => role === ROLES.ADMIN;

export const canCreateAnimal = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canEditAnimal = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canDeleteAnimal = (role) => role === ROLES.ADMIN;

export const canManageFarmer = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canDeleteFarmer = (role) => role === ROLES.ADMIN;

export const canCreateMilkCollection = (role) =>
  [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE].includes(role);
export const canEditMilkCollection = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canDeleteMilkCollection = (role) => role === ROLES.ADMIN;

export const canManageProduct = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canDeleteProduct = (role) => role === ROLES.ADMIN;
export const canAdjustStock = (role) =>
  [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE].includes(role);

export const canManageProcessing = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;

export const canCreateOrder = (role) =>
  [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.CUSTOMER, ROLES.EMPLOYEE].includes(role);
export const canManageOrder = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canUpdateOrderStatus = (role) =>
  [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE].includes(role);

export const canManageEmployee = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canDeleteEmployee = (role) => role === ROLES.ADMIN;

export const canManageDelivery = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
export const canUpdateDeliveryStatus = (role) =>
  [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE].includes(role);
export const canDeleteDelivery = (role) => role === ROLES.ADMIN;

export const canViewReports = (role) =>
  role === ROLES.ADMIN || role === ROLES.BRANCH_MANAGER;
