/**
 * Page de gestion des utilisateurs (Admin)
 * Les utilisateurs sont créés en sélectionnant un agent existant et en lui attribuant un rôle
 */

import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import DataTable from '../../components/common/DataTable';
import { adminApi } from '../../services/api';
import { ROLE_LABELS } from '../../utils/constants';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [directions, setDirections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchAgent, setSearchAgent] = useState('');
  const [selectedAgent, setSelectedAgent] = useState(null);

  const [formData, setFormData] = useState({
    agent_id: '',
    email: '',
    password: '',
    role: 'secretaire',
    direction_id: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [usersRes, directionsRes] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getDirections()
      ]);
      setUsers(usersRes.data || []);
      setDirections(directionsRes.data || []);
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Rechercher des agents quand on tape dans le champ de recherche
  const searchAgents = async (query) => {
    if (query.length < 2) {
      setAgents([]);
      return;
    }
    try {
      const res = await adminApi.searchAgents(query);
      setAgents(res.data || []);
    } catch (err) {
      console.error('Erreur recherche agents:', err);
    }
  };

  // Debounce pour la recherche
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchAgent && !editingUser) {
        searchAgents(searchAgent);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchAgent]);

  const handleSelectAgent = (agent) => {
    setSelectedAgent(agent);
    setFormData({
      ...formData,
      agent_id: agent.id,
      email: agent.email || `${agent.matricule.toLowerCase()}@drhajs.ci`
    });
    setSearchAgent('');
    setAgents([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await adminApi.updateUser(editingUser.id, {
          role: formData.role,
          direction_id: formData.direction_id,
          actif: formData.actif
        });
      } else {
        if (!selectedAgent) {
          alert('Veuillez sélectionner un agent');
          return;
        }
        await adminApi.createUser({
          agent_id: selectedAgent.id,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          direction_id: formData.direction_id
        });
      }
      setShowModal(false);
      setEditingUser(null);
      setSelectedAgent(null);
      setFormData({ agent_id: '', email: '', password: '', role: 'secretaire', direction_id: '' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setSelectedAgent({
      id: user.agent_id,
      nom: user.nom,
      prenom: user.prenom,
      matricule: user.matricule
    });
    setFormData({
      agent_id: user.agent_id,
      email: user.email,
      password: '',
      role: user.role,
      direction_id: user.direction?.id || '',
      actif: user.actif
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet utilisateur ? L\'agent restera dans la base mais n\'aura plus accès au système.')) return;
    try {
      await adminApi.deleteUser(id);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleStatus = async (user, e) => {
    e.stopPropagation();
    try {
      await adminApi.updateUser(user.id, { actif: !user.actif });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const needsDirection = ['directeur', 'secretaire'].includes(formData.role);

  const openNewUserModal = () => {
    setEditingUser(null);
    setSelectedAgent(null);
    setSearchAgent('');
    setAgents([]);
    setFormData({ agent_id: '', email: '', password: '', role: 'secretaire', direction_id: '' });
    setShowModal(true);
  };

  // Configuration des colonnes du tableau
  const columns = [
    {
      key: 'nom',
      header: 'Agent',
      sortable: true,
      render: (row) => (
        <div className="font-medium">{row.prenom} {row.nom}</div>
      )
    },
    {
      key: 'matricule',
      header: 'Matricule',
      sortable: true,
      render: (row) => (
        <span className="font-mono text-sm text-gray-500">{row.matricule}</span>
      )
    },
    {
      key: 'email',
      header: 'Email',
      sortable: true,
      render: (row) => <span className="text-gray-500">{row.email}</span>
    },
    {
      key: 'role',
      header: 'Rôle',
      sortable: true,
      render: (row) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {ROLE_LABELS[row.role] || row.role}
        </span>
      )
    },
    {
      key: 'direction.nom',
      header: 'Direction',
      sortable: true,
      render: (row) => <span className="text-gray-500">{row.direction?.nom || '-'}</span>
    },
    {
      key: 'actif',
      header: 'Statut',
      align: 'center',
      sortable: true,
      render: (row) => (
        <button
          onClick={(e) => handleToggleStatus(row, e)}
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.actif ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {row.actif ? 'Actif' : 'Inactif'}
        </button>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex justify-end gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); handleEdit(row); }}
            className="text-blue-600 hover:underline text-sm"
          >
            Modifier
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleDelete(row.id); }}
            className="text-red-600 hover:underline text-sm"
          >
            Supprimer
          </button>
        </div>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
            Gestion des utilisateurs
          </h1>
          <button
            onClick={openNewUserModal}
            className="px-4 py-2 text-white rounded-lg font-medium"
            style={{ backgroundColor: '#f39323' }}
          >
            + Nouvel utilisateur
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <DataTable
          data={users}
          columns={columns}
          searchableFields={['nom', 'prenom', 'matricule', 'email', 'role']}
          loading={loading}
          emptyMessage="Aucun utilisateur"
          pageSize={10}
        />

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
              <h2 className="text-xl font-bold mb-4" style={{ color: '#49655a' }}>
                {editingUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">

                {/* Sélection de l'agent (uniquement en création) */}
                {!editingUser ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rechercher un agent
                    </label>
                    {selectedAgent ? (
                      <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                        <div>
                          <span className="font-medium">{selectedAgent.prenom} {selectedAgent.nom}</span>
                          <span className="text-sm text-gray-500 ml-2">({selectedAgent.matricule})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAgent(null);
                            setFormData({ ...formData, agent_id: '', email: '' });
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <input
                          type="text"
                          value={searchAgent}
                          onChange={(e) => setSearchAgent(e.target.value)}
                          placeholder="Tapez le nom ou matricule de l'agent..."
                          className="w-full border border-gray-200 rounded-lg px-3 py-2"
                        />
                        {agents.length > 0 && (
                          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                            {agents.map((agent) => (
                              <button
                                key={agent.id}
                                type="button"
                                onClick={() => handleSelectAgent(agent)}
                                className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                              >
                                <span className="font-medium">{agent.prenom} {agent.nom}</span>
                                <span className="text-sm text-gray-500 ml-2">({agent.matricule})</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-sm text-gray-500">Agent: </span>
                    <span className="font-medium">{selectedAgent?.prenom} {selectedAgent?.nom}</span>
                    <span className="text-sm text-gray-500 ml-2">({selectedAgent?.matricule})</span>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                    required
                    disabled={editingUser}
                  />
                </div>

                {/* Mot de passe (uniquement en création) */}
                {!editingUser && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2"
                      required
                      minLength={6}
                    />
                    <p className="text-xs text-gray-500 mt-1">Minimum 6 caractères</p>
                  </div>
                )}

                {/* Rôle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value, direction_id: '' })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2"
                  >
                    <option value="admin">Administrateur</option>
                    <option value="dg">Directeur Général</option>
                    <option value="rh">DRHAJS</option>
                    <option value="directeur">Directeur</option>
                    <option value="secretaire">Secrétaire</option>
                  </select>
                </div>

                {/* Direction (si nécessaire) */}
                {needsDirection && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Direction</label>
                    <select
                      value={formData.direction_id}
                      onChange={(e) => setFormData({ ...formData, direction_id: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2"
                      required
                    >
                      <option value="">Sélectionner une direction</option>
                      {directions.map((dir) => (
                        <option key={dir.id} value={dir.id}>{dir.nom}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Boutons */}
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-white rounded-lg font-medium"
                    style={{ backgroundColor: '#f39323' }}
                    disabled={!editingUser && !selectedAgent}
                  >
                    {editingUser ? 'Enregistrer' : 'Créer l\'utilisateur'}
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
