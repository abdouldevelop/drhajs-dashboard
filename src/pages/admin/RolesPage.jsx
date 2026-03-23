import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { permissionsApi } from '../../services/api';

export default function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  // Fonction utilitaire pour extraire les données de la réponse API
  const extractData = (response) => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    if (Array.isArray(response.data)) return response.data;
    return [];
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [rolesRes, permsRes] = await Promise.all([
        permissionsApi.getRoles().catch(() => null),
        permissionsApi.getPermissions().catch(() => null)
      ]);
      const rolesData = extractData(rolesRes);
      const permsData = extractData(permsRes);
      setRoles(rolesData);
      setPermissions(permsData);
      if (rolesData.length > 0) {
        setSelectedRole(rolesData[0]);
      }
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
      setRoles([]);
      setPermissions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRole = async (role) => {
    try {
      const response = await permissionsApi.getRole(role.id);
      setSelectedRole(response.data || role);
    } catch (err) {
      setSelectedRole(role);
    }
  };

  const handleTogglePermission = async (permissionId) => {
    if (!selectedRole) return;

    const hasPermission = selectedRole.permissions?.some(p => p.id === permissionId);

    try {
      if (hasPermission) {
        await permissionsApi.removeRolePermission(selectedRole.id, permissionId);
      } else {
        await permissionsApi.addRolePermission(selectedRole.id, permissionId);
      }
      // Recharger le rôle
      handleSelectRole(selectedRole);
    } catch (err) {
      alert(err.message || 'Erreur lors de la modification');
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    try {
      await permissionsApi.createRole({ nom: newRoleName });
      setShowModal(false);
      setNewRoleName('');
      loadData();
    } catch (err) {
      alert(err.message || 'Erreur lors de la création');
    }
  };

  const handleDeleteRole = async (role) => {
    if (window.confirm(`Supprimer le rôle "${role.nom}" ?`)) {
      try {
        await permissionsApi.deleteRole(role.id);
        loadData();
      } catch (err) {
        alert(err.message || 'Erreur lors de la suppression');
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Chargement...</div>
        </div>
      </Layout>
    );
  }

  // Grouper les permissions par catégorie
  const groupedPermissions = permissions.reduce((acc, perm) => {
    const category = perm.categorie || 'Autres';
    if (!acc[category]) acc[category] = [];
    acc[category].push(perm);
    return acc;
  }, {});

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Gestion des Rôles et Permissions
          </h1>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 text-white rounded-lg"
            style={{ backgroundColor: '#f39323' }}
          >
            + Ajouter un rôle
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Liste des rôles */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <h2 className="font-semibold mb-4" style={{ color: '#49655a' }}>Rôles</h2>
            <div className="space-y-2">
              {roles.length > 0 ? (
                roles.map((role) => (
                  <div
                    key={role.id}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedRole?.id === role.id
                        ? 'bg-orange-50 border border-orange-200'
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => handleSelectRole(role)}
                  >
                    <span className="font-medium">{role.nom || role.name || 'Sans nom'}</span>
                    {!['admin', 'dg', 'rh', 'directeur', 'secretaire', 'vigile'].includes(role.nom?.toLowerCase()) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRole(role);
                        }}
                        className="text-red-500 hover:text-red-700 text-sm"
                      >
                        Supprimer
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Aucun rôle disponible</p>
              )}
            </div>
          </div>

          {/* Permissions du rôle sélectionné */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <h2 className="font-semibold mb-4" style={{ color: '#49655a' }}>
              Permissions {selectedRole && `- ${selectedRole.nom || selectedRole.name || 'Sans nom'}`}
            </h2>

            {selectedRole ? (
              <div className="space-y-6">
                {Object.entries(groupedPermissions).map(([category, perms]) => (
                  <div key={category}>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">
                      {category}
                    </h3>
                    <div className="space-y-2">
                      {perms.map((perm) => {
                        const hasPermission = selectedRole.permissions?.some(
                          p => p.id === perm.id
                        );
                        return (
                          <label
                            key={perm.id}
                            className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={hasPermission}
                              onChange={() => handleTogglePermission(perm.id)}
                              className="w-4 h-4 text-orange-500 rounded"
                            />
                            <div>
                              <div className="font-medium">{perm.nom || perm.name || 'Sans nom'}</div>
                              {perm.description && (
                                <div className="text-sm text-gray-500">{perm.description}</div>
                              )}
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {Object.keys(groupedPermissions).length === 0 && (
                  <p className="text-gray-500 text-center py-4">
                    Aucune permission disponible
                  </p>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Sélectionnez un rôle pour voir ses permissions
              </p>
            )}
          </div>
        </div>

        {/* Modal création de rôle */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#49655a' }}>
                Nouveau rôle
              </h2>
              <form onSubmit={handleCreateRole} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom du rôle
                  </label>
                  <input
                    type="text"
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    required
                  />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white rounded-lg"
                    style={{ backgroundColor: '#f39323' }}
                  >
                    Créer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
