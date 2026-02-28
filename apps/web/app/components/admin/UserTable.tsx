/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState, useTransition } from 'react'
import { createUser, updateUserRoles, deleteUser, createRole } from '@/app/actions/userActions'

interface Role {
  id: string
  name: string
}

interface User {
  id: string
  email: string
  name: string
  createdAt: string
  roles: { role: Role }[]
}

interface UserTableProps {
  users: User[]
  roles: Role[]
}

export function UserTable({ users, roles }: UserTableProps) {
  const [showAddUser, setShowAddUser] = useState(false)
  const [showAddRole, setShowAddRole] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [isPending, startTransition] = useTransition()

  return (
    <div className="space-y-8">

      {/* Roles section */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Roles</h2>
          <button
            onClick={() => setShowAddRole(true)}
            className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            + New Role
          </button>
        </div>
        <div className="p-6 flex flex-wrap gap-2">
          {roles.map(role => (
            <span
              key={role.id}
              className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full font-mono"
            >
              {role.name}
            </span>
          ))}
          {roles.length === 0 && (
            <p className="text-gray-400 text-sm">No roles yet.</p>
          )}
        </div>
      </div>

      {/* Add Role form */}
      {showAddRole && (
        <AddRoleForm
          onClose={() => setShowAddRole(false)}
        />
      )}

      {/* Users section */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Users</h2>
          <button
            onClick={() => setShowAddUser(true)}
            className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            + New User
          </button>
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Roles</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1">
                    {user.roles.map(ur => (
                      <span
                        key={ur.role.id}
                        className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded font-mono"
                      >
                        {ur.role.name}
                      </span>
                    ))}
                    {user.roles.length === 0 && (
                      <span className="text-gray-400 text-xs">No roles</span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingUser(user)}
                      className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
                    >
                      Edit Roles
                    </button>
                    <button
                      onClick={() => {
                        if (!confirm(`Delete user ${user.email}? This cannot be undone.`)) return
                        startTransition(async () => {
                          await deleteUser(user.id)
                        })
                      }}
                      className="text-xs px-2 py-1 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add User form */}
      {showAddUser && (
        <AddUserForm
          roles={roles}
          onClose={() => setShowAddUser(false)}
        />
      )}

      {/* Edit User Roles */}
      {editingUser && (
        <EditUserRolesForm
          user={editingUser}
          roles={roles}
          onClose={() => setEditingUser(null)}
        />
      )}
    </div>
  )
}

// ── Add Role Form ──────────────────────────────────────────

function AddRoleForm({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      await createRole(name.toLowerCase().trim().replace(/\s+/g, '-'))
      onClose()
    } catch (e: any) {
      setError(e.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-blue-200 p-6">
      <h3 className="font-semibold text-gray-900 mb-4">New Role</h3>
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Role name (e.g. finance-staff)"
          className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
          required
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Creating...' : 'Create'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded hover:bg-gray-200"
        >
          Cancel
        </button>
      </form>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  )
}

// ── Add User Form ──────────────────────────────────────────

function AddUserForm({ roles, onClose }: { roles: Role[]; onClose: () => void }) {
  const [formData, setFormData] = useState({
    email: '', name: '', password: '', roleIds: [] as string[]
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  function toggleRole(roleId: string) {
    setFormData(prev => ({
      ...prev,
      roleIds: prev.roleIds.includes(roleId)
        ? prev.roleIds.filter(id => id !== roleId)
        : [...prev.roleIds, roleId]
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      await createUser(formData)
      onClose()
    } catch (e: any) {
      setError(e.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-blue-200 p-6">
      <h3 className="font-semibold text-gray-900 mb-4">New User</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Name</label>
            <input
              value={formData.name}
              onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
          <input
            type="password"
            value={formData.password}
            onChange={e => setFormData(p => ({ ...p, password: e.target.value }))}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">Roles</label>
          <div className="flex flex-wrap gap-2">
            {roles.map(role => (
              <button
                key={role.id}
                type="button"
                onClick={() => toggleRole(role.id)}
                className={`px-3 py-1 text-xs rounded-full border transition-colors font-mono ${
                  formData.roleIds.includes(role.id)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                }`}
              >
                {role.name}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Creating...' : 'Create User'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded hover:bg-gray-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

// ── Edit User Roles Form ───────────────────────────────────

function EditUserRolesForm({
  user,
  roles,
  onClose,
}: {
  user: User
  roles: Role[]
  onClose: () => void
}) {
  const [selectedRoleIds, setSelectedRoleIds] = useState(
    user.roles.map(ur => ur.role.id)
  )
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  function toggleRole(roleId: string) {
    setSelectedRoleIds(prev =>
      prev.includes(roleId)
        ? prev.filter(id => id !== roleId)
        : [...prev, roleId]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    try {
      await updateUserRoles(user.id, selectedRoleIds)
      onClose()
    } catch (e: any) {
      setError(e.message)
      setIsLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-blue-200 p-6">
      <h3 className="font-semibold text-gray-900 mb-1">
        Edit Roles — {user.name}
      </h3>
      <p className="text-gray-500 text-sm mb-4">{user.email}</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {roles.map(role => (
            <button
              key={role.id}
              type="button"
              onClick={() => toggleRole(role.id)}
              className={`px-3 py-1 text-xs rounded-full border transition-colors font-mono ${
                selectedRoleIds.includes(role.id)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
              }`}
            >
              {role.name}
            </button>
          ))}
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : 'Save Roles'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-600 text-sm rounded hover:bg-gray-200"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}