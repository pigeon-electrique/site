'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import AdminSidebar from '@/components/AdminSidebar'
import { FiUser, FiMail, FiEdit, FiTrash2, FiFilter, FiGrid, FiList, FiInfo } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { formatDateTime } from '@/lib/utils'
import { Role } from '@/types'

export default function RolesPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [users, setUsers] = useState<any[]>([])
  const [filteredUsers, setFilteredUsers] = useState<any[]>([])
  const [selectedRole, setSelectedRole] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'large' | 'small' | 'list'>('large')
  const [editingUser, setEditingUser] = useState<any>(null)
  const [editName, setEditName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [infoUser, setInfoUser] = useState<any>(null)

  useEffect(() => {
    if (!session || session.user?.role !== 'owner') {
      router.push('/admin')
      return
    }

    fetchUsers()
  }, [session, router])

  useEffect(() => {
    if (selectedRole === 'all') {
      setFilteredUsers(users)
    } else {
      setFilteredUsers(users.filter((u) => u.role === selectedRole))
    }
  }, [selectedRole, users])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users')
      const data = await response.json()

      if (response.ok) {
        const sortedUsers = (data.users || []).sort((a: any, b: any) => {
          const roleOrder: Record<Role, number> = {
            owner: 0,
            admin: 1,
            member: 2,
            user: 3,
            visitor: 4,
          }
          const ra = (a.role as Role) ?? 'user'
          const rb = (b.role as Role) ?? 'user'
          return roleOrder[ra] - roleOrder[rb]
        })
        setUsers(sortedUsers)
        setFilteredUsers(sortedUsers)
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des utilisateurs')
    }
  }

  const handleRoleChange = async (userId: string, newRole: Role) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Rôle mis à jour')
        await fetchUsers()
      } else {
        toast.error(data.error || 'Erreur')
      }
    } catch (error) {
      toast.error('Erreur')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Utilisateur supprimé')
        await fetchUsers()
      } else {
        toast.error(data.error || 'Erreur')
      }
    } catch (error) {
      toast.error('Erreur')
    } finally {
      setIsLoading(false)
    }
  }

  const handleEditName = async () => {
    if (!editingUser || !editName.trim()) return

    setIsLoading(true)
    try {
      const response = await fetch(`/api/admin/users/${editingUser._id}/name`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Pseudo mis à jour')
        setEditingUser(null)
        setEditName('')
        await fetchUsers()
      } else {
        toast.error(data.error || 'Erreur')
      }
    } catch (error) {
      toast.error('Erreur')
    } finally {
      setIsLoading(false)
    }
  }

  const roles: Role[] = ['owner', 'admin', 'member', 'user', 'visitor']
  const roleLabels: Record<Role, string> = {
    owner: 'Owner',
    admin: 'Admin',
    member: 'Member',
    user: 'User',
    visitor: 'Visiteur',
  }

  if (!session || session.user?.role !== 'owner') {
    return null
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-8">Gestion des Rôles</h1>

          {/* Filters */}
          <div className="card mb-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-4">
                <FiFilter className="w-5 h-5 text-gray-400" />
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="input-field"
                >
                  <option value="all">Tous les rôles</option>
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {roleLabels[role]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode('large')}
                  className={`p-2 rounded-lg ${
                    viewMode === 'large' ? 'bg-primary' : 'bg-dark-lighter'
                  }`}
                >
                  <FiGrid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('small')}
                  className={`p-2 rounded-lg ${
                    viewMode === 'small' ? 'bg-primary' : 'bg-dark-lighter'
                  }`}
                >
                  <FiGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg ${
                    viewMode === 'list' ? 'bg-primary' : 'bg-dark-lighter'
                  }`}
                >
                  <FiList className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Users Grid/List */}
          {viewMode === 'list' ? (
            <div className="card">
              <div className="space-y-4">
                {filteredUsers.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between p-4 bg-dark-lighter rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt={user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-primary flex items-center justify-center">
                            <span className="text-white font-semibold">
                              {user.name[0].toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-white font-semibold">{user.name}</p>
                        <p className="text-gray-400 text-sm">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          handleRoleChange(user._id, e.target.value as Role)
                        }
                        disabled={isLoading}
                        className="input-field"
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {roleLabels[role]}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          setEditingUser(user)
                          setEditName(user.name)
                        }}
                        className="text-primary hover:text-primary-light"
                      >
                        <FiEdit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setInfoUser(user)}
                        className="text-gray-300 hover:text-gray-200"
                        title="Informations"
                      >
                        <FiInfo className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user._id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <FiTrash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                viewMode === 'large'
                  ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-2 md:grid-cols-4 lg:grid-cols-6'
              }`}
            >
              {filteredUsers.map((user) => (
                <div key={user._id} className="card text-center">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary mx-auto mb-4">
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-primary flex items-center justify-center">
                        <span className="text-white font-semibold text-2xl">
                          {user.name[0].toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-white font-semibold mb-1">{user.name}</p>
                  <p className="text-gray-400 text-sm mb-4">{user.email}</p>
                  <select
                    value={user.role}
                    onChange={(e) =>
                      handleRoleChange(user._id, e.target.value as Role)
                    }
                    disabled={isLoading}
                    className="input-field w-full mb-2"
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {roleLabels[role]}
                      </option>
                    ))}
                  </select>
                  <div className="flex justify-center space-x-2">
                    <button
                      onClick={() => {
                        setEditingUser(user)
                        setEditName(user.name)
                      }}
                      className="text-primary hover:text-primary-light"
                    >
                      <FiEdit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setInfoUser(user)}
                      className="text-gray-300 hover:text-gray-200"
                      title="Informations"
                    >
                      <FiInfo className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user._id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Edit Name Modal */}
          {editingUser && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="card max-w-md w-full mx-4">
                <h2 className="text-2xl font-bold text-white mb-4">
                  Modifier le pseudo
                </h2>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="input-field w-full mb-4"
                  placeholder="Nouveau pseudo"
                />
                <div className="flex space-x-4">
                  <button
                    onClick={handleEditName}
                    disabled={isLoading || !editName.trim()}
                    className="btn-primary flex-1"
                  >
                    Enregistrer
                  </button>
                  <button
                    onClick={() => {
                      setEditingUser(null)
                      setEditName('')
                    }}
                    className="btn-secondary flex-1"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* Info Modal */}
          {infoUser && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="card max-w-md w-full mx-4 p-6">
                <h2 className="text-2xl font-bold text-white mb-4">Informations utilisateur</h2>
                <div className="space-y-2 text-sm text-gray-300">
                  <div><strong>Pseudo:</strong> {infoUser.name}</div>
                  <div><strong>Email:</strong> {infoUser.email}</div>
                  <div><strong>Rôle:</strong> {infoUser.role}</div>
                  <div><strong>IP enregistrée:</strong> {infoUser.ipAddress || 'Non renseignée'}</div>
                  <div><strong>Inscrit le:</strong> {infoUser.createdAt ? formatDateTime(infoUser.createdAt) : '—'}</div>
                  <div><strong>Dernière connexion:</strong> {infoUser.lastLogin ? formatDateTime(infoUser.lastLogin) : '—'}</div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button onClick={() => setInfoUser(null)} className="btn-primary">Fermer</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

