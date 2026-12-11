import React, { useState } from 'react';
import {
  Shield,
  Key,
  Users,
  Check,
  X,
  Plus,
  Edit3,
  Trash2,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Save,
  Search
} from 'lucide-react';
import { RolePermissionMatrix, MOCK_ROLE_PERMISSIONS } from '../../data/mockAdminModulesData';

interface AdminRolesPermissionsProps {
  onShowToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'alert') => void;
  onAddAuditLog?: (event: string, target: string, status?: 'success' | 'warning' | 'error') => void;
}

export const AdminRolesPermissions: React.FC<AdminRolesPermissionsProps> = ({
  onShowToast,
  onAddAuditLog
}) => {
  const [roles, setRoles] = useState<RolePermissionMatrix[]>(MOCK_ROLE_PERMISSIONS);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('role-super-admin');
  const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
  const [showAssignUsersModal, setShowAssignUsersModal] = useState(false);

  // New role form
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDescription, setNewRoleDescription] = useState('');

  const selectedRole = roles.find(r => r.roleId === selectedRoleId) || roles[0];

  const modulesList = [
    'Users',
    'Books',
    'Authors',
    'Categories',
    'Digital Resources',
    'Reading Management',
    'AI Recommendations',
    'Tasks & Goals',
    'Reports',
    'Analytics',
    'Notifications',
    'Settings'
  ];

  const permissionKeys = ['view', 'create', 'edit', 'delete', 'approve', 'export', 'manage'] as const;

  const handleTogglePermission = (moduleName: string, permKey: typeof permissionKeys[number]) => {
    if (selectedRole.isSystem && selectedRole.roleId === 'role-super-admin') {
      onShowToast('Locked Configuration', 'Super Admin permissions are immutable for institutional security.', 'warning');
      return;
    }

    setRoles(prev =>
      prev.map(r => {
        if (r.roleId === selectedRoleId) {
          const currentVal = r.permissions[moduleName]?.[permKey] || false;
          return {
            ...r,
            permissions: {
              ...r,
              [moduleName]: {
                ...r.permissions[moduleName],
                [permKey]: !currentVal
              }
            }
          };
        }
        return r;
      })
    );
  };

  const handleSavePermissions = () => {
    onShowToast('Permissions Saved', `Updated access control matrix for role "${selectedRole.roleName}".`, 'success');
    if (onAddAuditLog) {
      onAddAuditLog('Role Permission Matrix Update', selectedRole.roleName);
    }
  };

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName) return;

    const basePermissions: any = {};
    modulesList.forEach(m => {
      basePermissions[m] = { view: true, create: false, edit: false, delete: false, approve: false, export: false, manage: false };
    });

    const newRole: RolePermissionMatrix = {
      roleId: `role-${Date.now()}`,
      roleName: newRoleName,
      description: newRoleDescription || 'Custom institutional role with scoped permissions.',
      userCount: 0,
      isSystem: false,
      permissions: basePermissions
    };

    setRoles(prev => [...prev, newRole]);
    setSelectedRoleId(newRole.roleId);
    onShowToast('Role Created', `"${newRoleName}" initialized with standard base permissions.`, 'success');
    if (onAddAuditLog) {
      onAddAuditLog('New Institutional Role Provisioned', newRoleName);
    }

    setShowCreateRoleModal(false);
    setNewRoleName('');
    setNewRoleDescription('');
  };

  const handleDeleteRole = (roleId: string, roleName: string) => {
    if (confirm(`Are you sure you want to delete custom role "${roleName}"?`)) {
      setRoles(prev => prev.filter(r => r.roleId !== roleId));
      setSelectedRoleId('role-admin');
      onShowToast('Role Deleted', `"${roleName}" removed.`, 'info');
      if (onAddAuditLog) {
        onAddAuditLog('Custom Role Deletion', roleName, 'warning');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* RBAC Overview Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-black shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b-2 border-black">
          <div>
            <h3 className="text-lg font-black text-black flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Institutional Role-Based Access Control (RBAC) Studio
            </h3>
            <p className="text-xs text-black font-medium">
              Assign fine-grained capabilities across 12 library subsystems and 7 authorization levels.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowCreateRoleModal(true)}
              className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Custom Role</span>
            </button>
          </div>
        </div>

        {/* Roles Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {roles.map(r => (
            <button
              key={r.roleId}
              onClick={() => setSelectedRoleId(r.roleId)}
              className={`px-4 py-2.5 rounded-xl border-2 border-black text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                selectedRoleId === r.roleId
                  ? 'bg-black text-white shadow-md'
                  : 'bg-white text-black hover:bg-slate-100'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span>{r.roleName}</span>
              <span className={`px-1.5 py-0.2 rounded text-[10px] ${
                selectedRoleId === r.roleId ? 'bg-white text-black' : 'bg-slate-100 text-black'
              }`}>
                {r.userCount}
              </span>
            </button>
          ))}
        </div>

        {/* Selected Role Meta & Actions */}
        <div className="p-4 rounded-2xl bg-slate-50 border-2 border-black flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <h4 className="font-black text-sm text-black">{selectedRole.roleName}</h4>
              {selectedRole.isSystem && (
                <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase border border-black bg-black text-white">
                  System Protected
                </span>
              )}
            </div>
            <p className="text-xs text-black/70 font-medium">{selectedRole.description}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSavePermissions}
              className="px-3.5 py-2 rounded-xl bg-black text-white text-xs font-black hover:bg-slate-800 border-2 border-black flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Matrix</span>
            </button>

            {!selectedRole.isSystem && (
              <button
                onClick={() => handleDeleteRole(selectedRole.roleId, selectedRole.roleName)}
                className="p-2 rounded-xl border-2 border-black text-black hover:bg-black hover:text-white transition-colors"
                title="Delete Custom Role"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Permission Matrix Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-black font-black uppercase tracking-wider border-b-2 border-black pb-3">
                <th className="pb-3 pl-2">Subsystem Module</th>
                <th className="pb-3 text-center">View</th>
                <th className="pb-3 text-center">Create</th>
                <th className="pb-3 text-center">Edit</th>
                <th className="pb-3 text-center">Delete</th>
                <th className="pb-3 text-center">Approve</th>
                <th className="pb-3 text-center">Export</th>
                <th className="pb-3 pr-2 text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-black/10">
              {modulesList.map(moduleName => {
                const perms = selectedRole.permissions[moduleName] || {
                  view: false,
                  create: false,
                  edit: false,
                  delete: false,
                  approve: false,
                  export: false,
                  manage: false
                };

                return (
                  <tr key={moduleName} className="hover:bg-slate-50">
                    <td className="py-3 pl-2 font-black text-black">{moduleName}</td>
                    {permissionKeys.map(key => {
                      const enabled = perms[key];
                      return (
                        <td key={key} className="py-3 text-center">
                          <button
                            onClick={() => handleTogglePermission(moduleName, key)}
                            className={`w-6 h-6 rounded-lg border-2 border-black inline-flex items-center justify-center transition-colors cursor-pointer ${
                              enabled ? 'bg-black text-white' : 'bg-white text-transparent hover:bg-slate-100'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE ROLE MODAL */}
      {showCreateRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border-2 border-black rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-black">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <h3 className="text-lg font-black text-black">Create Custom Institutional Role</h3>
              <button onClick={() => setShowCreateRoleModal(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-4 text-xs font-black">
              <div className="space-y-1">
                <label className="block text-black">Role Title</label>
                <input
                  type="text"
                  value={newRoleName}
                  onChange={e => setNewRoleName(e.target.value)}
                  placeholder="e.g., Department Research Lead"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-bold"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-black">Role Description</label>
                <textarea
                  value={newRoleDescription}
                  onChange={e => setNewRoleDescription(e.target.value)}
                  rows={3}
                  placeholder="Scope of responsibilities and catalog clearance..."
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-black bg-white font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t-2 border-black">
                <button
                  type="button"
                  onClick={() => setShowCreateRoleModal(false)}
                  className="px-4 py-2 rounded-xl border-2 border-black hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-black text-white hover:bg-slate-800 border-2 border-black flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
