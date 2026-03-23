/**
 * Page Secrétaire - Détail d'un agent de sa direction
 */

import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import PointageDetails from '../../components/common/PointageDetails';
import { secretaireApi } from '../../services/api';
import { formatDuration } from '../../utils/formatDuration';

export default function SecretaireAgentDetail() {
  const { matricule } = useParams();
  const navigate = useNavigate();
  const [agent, setAgent] = useState(null);
  const [pointages, setPointages] = useState([]);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [expandedDays, setExpandedDays] = useState(new Set());

  const toggleDay = (day) => {
    setExpandedDays(prev => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day); else next.add(day);
      return next;
    });
  };

  useEffect(() => {
    loadAgentDetail();
  }, [matricule]);

  const loadAgentDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await secretaireApi.getAgent(matricule);
      // Extraire les données de l'agent
      const agentData = res?.data?.agent || res?.agent || res?.data || res;
      const resumeData = res?.data?.resume || res?.resume || {};
      if (agentData) {
        // Fusionner agent + resume pour avoir toutes les stats
        setAgent({ ...agentData, ...resumeData });
        // Les pointages peuvent être dans différents formats
        const pointagesData = res?.data?.pointages || res?.pointages || agentData?.pointages || [];
        setPointages(pointagesData);
        // Les missions peuvent être dans différents formats
        const missionsData = res?.data?.missions || res?.missions || agentData?.missions || [];
        setMissions(missionsData);
      } else {
        setAgent(null);
        setError('Agent non trouvé');
      }
    } catch (err) {
      setError('Erreur lors du chargement');
      console.error(err);
      setAgent(null);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les pointages par mois sélectionné
  const filteredPointages = useMemo(() => {
    if (!selectedMonth) return pointages;
    return pointages.filter(p => {
      if (!p.date) return false;
      const pointageMonth = p.date.slice(0, 7); // Format: YYYY-MM
      return pointageMonth === selectedMonth;
    });
  }, [pointages, selectedMonth]);

  // Filtrer les missions/représentations par mois sélectionné
  const filteredMissions = useMemo(() => {
    if (!selectedMonth) return missions;
    return missions.filter(m => {
      if (!m.date_debut || !m.date_fin) return false;
      const missionStart = m.date_debut.slice(0, 7); // Format: YYYY-MM
      const missionEnd = m.date_fin.slice(0, 7);
      // Afficher la mission si elle se déroule pendant le mois sélectionné
      return missionStart <= selectedMonth && missionEnd >= selectedMonth;
    });
  }, [missions, selectedMonth]);

  const getStatusBadge = (status) => {
    const styles = {
      present: 'bg-green-100 text-green-800',
      OK: 'bg-green-100 text-green-800',
      absent: 'bg-red-100 text-red-800',
      ABSENT: 'bg-red-100 text-red-800',
      retard: 'bg-orange-100 text-orange-800',
      RETARD: 'bg-orange-100 text-orange-800',
      mission: 'bg-blue-100 text-blue-800',
      justifie: 'bg-purple-100 text-purple-800'
    };
    const labels = {
      present: 'Présent',
      OK: 'OK',
      absent: 'Absent',
      ABSENT: 'Absent',
      retard: 'Retard',
      RETARD: 'Retard',
      mission: 'Mission',
      justifie: 'Justifié'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {labels[status] || status || '-'}
      </span>
    );
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-8 text-center">Chargement...</div>
      </Layout>
    );
  }

  if (!agent) {
    return (
      <Layout>
        <div className="p-8 text-center text-red-600">Agent non trouvé</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/secretaire/agents')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            ← Retour
          </button>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#49655a' }}>
              {agent.nom_complet || `${agent.nom} ${agent.prenom}`}
            </h1>
            <p className="text-gray-500">{agent.matricule}</p>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

        {/* Stats du mois */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Jours travailles</p>
            <p className="text-2xl font-bold" style={{ color: '#49655a' }}>{agent.jours_travailles || 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Total heures</p>
            <p className="text-2xl font-bold" style={{ color: '#49655a' }}>{formatDuration(agent.total_heures)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Absences</p>
            <p className="text-2xl font-bold text-red-600">{agent.absences || 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Retards</p>
            <p className="text-2xl font-bold text-orange-600">{agent.nb_retards || agent.retards || 0}</p>
          </div>
        </div>

        {/* Stats heures supplementaires */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">H. supplementaires</p>
            <p className="text-xl font-bold text-blue-600">{formatDuration(agent.heures_sup)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">H. retard</p>
            <p className="text-xl font-bold text-orange-600">{formatDuration(agent.heures_retard)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Missions</p>
            <p className="text-xl font-bold text-blue-600">{agent.missions || 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-sm text-gray-500">Moyenne/jour</p>
            <p className="text-xl font-bold" style={{ color: '#49655a' }}>{formatDuration(agent.moyenne_heures)}</p>
          </div>
        </div>

        {/* Filtre mois */}
        <div className="flex justify-end">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>


        {/* Liste des missions et représentations */}
        {filteredMissions && filteredMissions.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="font-semibold" style={{ color: "#49655a" }}>Missions & Représentations</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: '#49655a' }}>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Intitulé</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Période</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Lieu</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMissions.map((mission, i) => (
                    <tr key={mission.id} className={`border-b border-gray-50 hover:bg-gray-50 transition ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                      <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${mission.type === "mission" ? "bg-blue-100 text-blue-800" : "bg-purple-100 text-purple-800"}`}>
                          {mission.type === "mission" ? "Mission" : "Représentation"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">{mission.intitule}</td>
                      <td className="px-4 py-3 text-center text-sm">
                        {mission.date_debut} → {mission.date_fin}
                        {mission.heure_debut && (
                          <div className="text-xs text-gray-500">
                            {mission.heure_debut} - {mission.heure_fin}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{mission.lieu || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* Historique pointages */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="font-semibold" style={{ color: '#49655a' }}>Historique du mois</h2>
            <p className="text-xs text-gray-400 mt-1">Cliquez sur une ligne pour voir les entrées/sorties</p>
          </div>
          {filteredPointages.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Aucun pointage pour ce mois</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#49655a' }}>
                  <th className="w-8 px-2"></th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Arrivée</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Départ</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Pointages</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Total</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-white uppercase tracking-wider">Statut</th>
                </tr>
              </thead>
              <tbody>
                {filteredPointages.map((p, index) => {
                  const dayKey = p.date || p.day;
                  const isExpanded = expandedDays.has(dayKey);
                  const hasPointage = p.arrivee || p.heure_arrivee;
                  return (
                    <>
                      <tr key={index}
                        className={`border-b border-gray-50 hover:bg-gray-50 transition cursor-pointer ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                        onClick={() => hasPointage && toggleDay(dayKey)}
                      >
                        <td className="pl-3 pr-0 py-3 w-8 text-center">
                          {hasPointage && (
                            <span className={`inline-block transition-transform duration-200 text-gray-400 ${isExpanded ? 'rotate-90' : ''}`}>&#9654;</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium">{dayKey}</td>
                        <td className="px-4 py-3 text-center"><span className="text-green-600 font-medium">{p.arrivee || p.heure_arrivee || '-'}</span></td>
                        <td className="px-4 py-3 text-center"><span className="text-red-600 font-medium">{p.depart || p.heure_depart || '-'}</span></td>
                        <td className="px-4 py-3 text-center text-gray-600">{p.nombre_pointages != null ? p.nombre_pointages : '-'}</td>
                        <td className="px-4 py-3 text-center"><span className="font-bold" style={{ color: '#49655a' }}>{formatDuration(p.total_heures)}</span></td>
                        <td className="px-4 py-3 text-center">{getStatusBadge(p.statut_retard || p.statut)}</td>
                      </tr>
                      {isExpanded && (
                        <tr key={`detail-${index}`} className="bg-blue-50/30">
                          <td colSpan={7} className="px-4 py-0">
                            <PointageDetails
                              matricule={matricule}
                              date={dayKey}
                              fetchDetails={secretaireApi.getPointageDetails}
                            />
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}
