// Frontend permissions utility
// Mirrors backend permissions structure

const permissions = {
  employee: {
    canCreateRequest: true,
    canViewRequests: true,
    canUpdateRequestStatus: false,
    canAssignTechnician: false,
    canScrapEquipment: false,
    canCloseRequest: false,
    canCreateEquipment: false,
    canEditEquipment: false,
    canDeleteEquipment: false,
    canViewEquipment: true,
    canCreateTeam: false,
    canEditTeam: false,
    canDeleteTeam: false,
    canViewTeams: true,
    canCreateUser: false,
    canEditUser: false,
    canDeleteUser: false,
    canViewUsers: false,
    canViewReports: false,
    canViewCalendar: true,
    canCreatePreventive: false,
    canManageSystem: false
  },
  technician: {
    canCreateRequest: true,
    canViewRequests: true,
    canUpdateRequestStatus: false, // Only managers and admins can update status
    canAssignTechnician: true, // Only to self
    canScrapEquipment: false,
    canCloseRequest: false,
    canEnterHours: true,
    canCreateEquipment: false,
    canEditEquipment: false,
    canDeleteEquipment: false,
    canViewEquipment: true,
    canCreateTeam: false,
    canEditTeam: false,
    canDeleteTeam: false,
    canViewTeams: true,
    canCreateUser: false,
    canEditUser: false,
    canDeleteUser: false,
    canViewUsers: false,
    canViewReports: false,
    canViewCalendar: true,
    canCreatePreventive: false,
    canManageSystem: false
  },
  manager: {
    canCreateRequest: true,
    canViewRequests: true,
    canUpdateRequestStatus: true,
    canAssignTechnician: true,
    canScrapEquipment: true,
    canCloseRequest: true,
    canEnterHours: true,
    canCreateEquipment: false,
    canEditEquipment: false,
    canDeleteEquipment: false,
    canViewEquipment: true,
    canCreateTeam: false,
    canEditTeam: false,
    canDeleteTeam: false,
    canViewTeams: true,
    canCreateUser: false,
    canEditUser: false,
    canDeleteUser: false,
    canViewUsers: true,
    canViewReports: true,
    canViewCalendar: true,
    canCreatePreventive: true,
    canManageSystem: false
  },
  admin: {
    canCreateRequest: true,
    canViewRequests: true,
    canUpdateRequestStatus: true,
    canAssignTechnician: true,
    canScrapEquipment: true,
    canCloseRequest: true,
    canEnterHours: true,
    canCreateEquipment: true,
    canEditEquipment: true,
    canDeleteEquipment: true,
    canViewEquipment: true,
    canCreateTeam: true,
    canEditTeam: true,
    canDeleteTeam: true,
    canViewTeams: true,
    canCreateUser: true,
    canEditUser: true,
    canDeleteUser: true,
    canViewUsers: true,
    canViewReports: true,
    canViewCalendar: true,
    canCreatePreventive: true,
    canManageSystem: true
  }
};

export const getPermissions = (role) => {
  return permissions[role] || permissions.employee;
};

export const hasPermission = (role, permission) => {
  const userPermissions = getPermissions(role);
  return userPermissions[permission] === true;
};

const permissionUtils = { getPermissions, hasPermission };
export default permissionUtils;

