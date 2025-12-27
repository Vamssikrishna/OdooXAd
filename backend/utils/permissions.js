// Role-based permissions configuration

const permissions = {
  employee: {
    // Requests
    canCreateRequest: true,
    canViewRequests: true,
    canUpdateRequestStatus: false,
    canAssignTechnician: false,
    canScrapEquipment: false,
    canCloseRequest: false,
    // Equipment
    canCreateEquipment: false,
    canEditEquipment: false,
    canDeleteEquipment: false,
    canViewEquipment: true,
    // Teams
    canCreateTeam: false,
    canEditTeam: false,
    canDeleteTeam: false,
    canViewTeams: true,
    // Users
    canCreateUser: false,
    canEditUser: false,
    canDeleteUser: false,
    canViewUsers: false,
    // Reports
    canViewReports: false,
    // Calendar
    canViewCalendar: true,
    canCreatePreventive: false,
    // Admin functions
    canManageSystem: false
  },
  technician: {
    // Requests
    canCreateRequest: true,
    canViewRequests: true,
    canUpdateRequestStatus: false, // Only managers and admins can update status
    canAssignTechnician: true, // Can assign to themselves
    canScrapEquipment: false,
    canCloseRequest: false,
    canEnterHours: true,
    // Equipment
    canCreateEquipment: false,
    canEditEquipment: false,
    canDeleteEquipment: false,
    canViewEquipment: true,
    // Teams
    canCreateTeam: false,
    canEditTeam: false,
    canDeleteTeam: false,
    canViewTeams: true,
    // Users
    canCreateUser: false,
    canEditUser: false,
    canDeleteUser: false,
    canViewUsers: false,
    // Reports
    canViewReports: false,
    // Calendar
    canViewCalendar: true,
    canCreatePreventive: false,
    // Admin functions
    canManageSystem: false
  },
  manager: {
    // Requests
    canCreateRequest: true,
    canViewRequests: true,
    canUpdateRequestStatus: true,
    canAssignTechnician: true,
    canScrapEquipment: true,
    canCloseRequest: true,
    canEnterHours: true,
    // Equipment
    canCreateEquipment: false,
    canEditEquipment: false,
    canDeleteEquipment: false,
    canViewEquipment: true,
    // Teams
    canCreateTeam: false,
    canEditTeam: false,
    canDeleteTeam: false,
    canViewTeams: true,
    // Users
    canCreateUser: false,
    canEditUser: false,
    canDeleteUser: false,
    canViewUsers: true,
    // Reports
    canViewReports: true,
    // Calendar
    canViewCalendar: true,
    canCreatePreventive: true,
    // Admin functions
    canManageSystem: false
  },
  admin: {
    // All permissions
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

// Get permissions for a role
const getPermissions = (role) => {
  return permissions[role] || permissions.employee;
};

// Check if user has permission
const hasPermission = (userRole, permission) => {
  const userPermissions = getPermissions(userRole);
  return userPermissions[permission] === true;
};

// Middleware to check permission
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!hasPermission(req.user.role, permission)) {
      return res.status(403).json({ 
        message: 'You do not have permission to perform this action' 
      });
    }

    next();
  };
};

// Check if user can assign to themselves only
const canAssignToSelf = (userRole, assignedTo, userId) => {
  if (userRole === 'technician') {
    return assignedTo === userId || assignedTo === null || assignedTo === undefined;
  }
  return true;
};

module.exports = {
  permissions,
  getPermissions,
  hasPermission,
  requirePermission,
  canAssignToSelf
};

