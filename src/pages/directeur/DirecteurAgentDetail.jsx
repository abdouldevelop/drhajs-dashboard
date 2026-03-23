/**
 * Page Directeur - Détail d'un agent
 * Utilise GET /api/directeur/agent/:matricule/stats avec filtres période
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import PointageDetails from '../../components/common/PointageDetails';
import { directeurApi } from '../../services/api';
import { API_BASE_URL } from '../../utils/constants';
import { formatDuration } from '../../utils/formatDuration';

const getPhotoUrl = (agent) => {
  const photo = agent?.photo || agent?.photo_url;
  if (!photo) return null;
  if (photo.startsWith('http')) return photo;
  return `${API_BASE_URL}${photo}`;
};

export default function DirecteurAgentDetail() {
  const { matricule } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtre période
  const now = new Date();
  const [filterMode, setFilterMode] = useState('mois');
  const [selectedMois, setSelectedMois] = useState(now.getMonth() + 1);
  const [selectedAnnee, setSelectedAnnee] = useState(now.getFullYear());
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');

  useEffect(() => {
    loadAgentStats();
  }, [matricule]);

  const loadAgentStats = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {};
      if (filterMode === 'mois') {
        params.mois = selectedMois;
        params.annee = selectedAnnee;
      } else if (filterMode === 'custom' && dateDebut && dateFin) {
        params.date_debut = dateDebut;
        params.date_fin = dateFin;
      }

      const res = await directeurApi.getAgentStats(matricule, params).catch(() => null);
      const extracted = res?.data || res;
      if (!extracted || !extracted.agent) {
        setError('Agent non trouvé');
        setData(null);
      } else {
        setData({ ...extracted, periode: extracted?.periode });
      }
    } catch (err) {
      console.error(err);
      setData(null);
      setError('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    loadAgentStats();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const nomsMois = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

  const [expandedDays, setExpandedDays] = useState(new Set());

  const toggleDay = (day) => {
    setExpandedDays(prev => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day); else next.add(day);
      return next;
    });
  };

  const agent = data?.agent;
  const resume = data?.resume;
  const details = data?.details || [];
  const periode = data?.periode;

  // Photo agent
  const [photoSrc, setPhotoSrc] = useState(null);
  useEffect(() => {
    const url = getPhotoUrl(agent);
    if (!url) { setPhotoSrc(null); return; }
    let objectUrl = null;
    fetch(url)
      .then(r => r.ok ? r.blob() : null)
      .then(blob => {
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setPhotoSrc(objectUrl);
        }
      })
      .catch(() => setPhotoSrc(null));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [agent?.photo, agent?.photo_url]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* En-tête */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg shrink-0">
            ← Retour
          </button>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ color: '#49655a' }}>
            Détail de l'agent
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-8 text-center">
            <div className="inline-block w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: '#49655a', borderTopColor: 'transparent' }}></div>
            <p className="mt-3 text-gray-500">Chargement...</p>
          </div>
        ) : data ? (
          <div className="space-y-6">
            {/* Info agent + Résumé */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Informations */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold mb-4" style={{ color: '#49655a' }}>Informations</h2>

                {/* Photo */}
                <div className="flex justify-center mb-5">
                  <div className="w-28 h-28 rounded-full border-4 border-gray-100 shadow-sm overflow-hidden bg-gray-50 flex items-center justify-center">
                    {photoSrc ? (
                      <img src={photoSrc} alt={agent?.nom_complet} className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                      />
                    ) : null}
                    <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-white"
                      style={{ backgroundColor: '#49655a', display: photoSrc ? 'none' : 'flex' }}>
                      {(agent?.nom_complet || '?').split(' ').slice(0, 2).map(n => n[0]).join('')}
                    </div>
                  </div>
                </div>

                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm text-gray-500">Nom complet</dt>
                    <dd className="font-medium">{agent?.nom_complet || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">Matricule</dt>
                    <dd className="font-mono">{agent?.matricule || matricule}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">Direction</dt>
                    <dd>{agent?.direction_nom || agent?.direction_code || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">Site</dt>
                    <dd>{agent?.site || agent?.site_code || '-'}</dd>
                  </div>
                </dl>
              </div>

              {/* Résumé */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
                  <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                    Résumé
                    {periode && (
                      <span className="text-sm font-normal text-gray-500 ml-2">
                        ({formatDate(periode.date_debut)} - {formatDate(periode.date_fin)})
                      </span>
                    )}
                  </h2>
                </div>

                {/* Filtres */}
                <div className="flex flex-wrap items-end gap-3 mb-5 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setFilterMode('mois')}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${filterMode === 'mois' ? 'text-white' : 'text-gray-600 bg-white border border-gray-200'}`}
                      style={filterMode === 'mois' ? { backgroundColor: '#49655a' } : {}}
                    >
                      Par mois
                    </button>
                    <button
                      onClick={() => setFilterMode('custom')}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${filterMode === 'custom' ? 'text-white' : 'text-gray-600 bg-white border border-gray-200'}`}
                      style={filterMode === 'custom' ? { backgroundColor: '#49655a' } : {}}
                    >
                      Personnalisé
                    </button>
                  </div>

                  {filterMode === 'mois' ? (
                    <div className="flex items-center gap-2">
                      <select value={selectedMois} onChange={(e) => setSelectedMois(parseInt(e.target.value))}
                        className="border border-gray-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-orange-400">
                        {nomsMois.map((nom, i) => {
                          const moisNum = i + 1;
                          const disabled = selectedAnnee === now.getFullYear() && moisNum > now.getMonth() + 1;
                          return <option key={moisNum} value={moisNum} disabled={disabled}>{nom}</option>;
                        })}
                      </select>
                      <select value={selectedAnnee} onChange={(e) => setSelectedAnnee(parseInt(e.target.value))}
                        className="border border-gray-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-orange-400">
                        {[2024, 2025, 2026, 2027].filter(a => a <= now.getFullYear()).map(a => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input type="date" value={dateDebut} max={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setDateDebut(e.target.value)}
                        className="border border-gray-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-orange-400" />
                      <span className="text-xs text-gray-400">au</span>
                      <input type="date" value={dateFin} max={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setDateFin(e.target.value)}
                        className="border border-gray-200 rounded-md px-2 py-1.5 text-xs focus:ring-1 focus:ring-orange-400" />
                    </div>
                  )}

                  <button onClick={handleFilter}
                    className="px-4 py-1.5 text-white rounded-md text-xs font-medium hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: '#f39323' }}>
                    Appliquer
                  </button>
                </div>

                {/* Cartes résumé */}
                {resume ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold" style={{ color: '#49655a' }}>{resume.jours_travailles ?? '-'}</p>
                        <p className="text-xs text-gray-500 mt-1">Jours travaillés</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold" style={{ color: '#49655a' }}>{formatDuration(resume.total_heures)}</p>
                        <p className="text-xs text-gray-500 mt-1">Total heures</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold" style={{ color: '#49655a' }}>{formatDuration(resume.moyenne_heures)}</p>
                        <p className="text-xs text-gray-500 mt-1">Moyenne/jour</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <p className="text-2xl font-bold text-orange-500">{resume.nb_retards ?? '-'}</p>
                        <p className="text-xs text-gray-500 mt-1">Retards</p>
                      </div>
                    </div>
                    {/* Jours ouvrés / Ecart */}
                    {(resume.jours_ouvres || resume.heures_prevues) && (
                      <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                          <span className="text-gray-900">Jrs ouvrés</span>
                          <span className="font-medium text-gray-900">{resume.jours_ouvres ?? '-'}</span>
                        </div>
                        <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                          <span className="text-gray-900">Hrs prévues</span>
                          <span className="font-medium text-gray-900">{resume.heures_prevues ?? '-'}h</span>
                        </div>
                        <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                          <span className="text-gray-500">Ecart heures</span>
                          <span className={`font-medium ${parseFloat(resume.ecart_heures) < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {resume.ecart_heures != null ? `${parseFloat(resume.ecart_heures) > 0 ? '+' : ''}${resume.ecart_heures}h` : '-'}
                          </span>
                        </div>
                        <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                          <span className="text-gray-500">Taux heures</span>
                          <span className={`font-medium ${parseFloat(resume.taux_presence_heures) >= 90 ? 'text-green-600' : parseFloat(resume.taux_presence_heures) >= 70 ? 'text-orange-600' : 'text-red-600'}`}>
                            {resume.taux_presence_heures != null ? `${parseFloat(resume.taux_presence_heures).toFixed(0)}%` : '-'}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                        <span className="text-gray-500">H. sup</span>
                        <span className="font-medium" style={{ color: '#49655a' }}>{formatDuration(resume.heures_sup)}</span>
                      </div>
                      <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                        <span className="text-gray-500">H. manquantes</span>
                        <span className="font-medium text-red-600">{resume.heures_manquantes ?? '-'}h</span>
                      </div>
                      <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                        <span className="text-orange-600">H. retard</span>
                        <span className="font-medium text-orange-700">{formatDuration(resume.heures_retard)}</span>
                      </div>
                      <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                        <span className="text-green-600">H. justifiées</span>
                        <span className="font-medium text-green-700">{resume.heures_justifiees ?? '0'}h</span>
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                        <span className="text-gray-500">1re arrivée</span>
                        <span className="font-medium text-green-600">{resume.arrivee_plus_tot || '-'}</span>
                      </div>
                      <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                        <span className="text-gray-500">Dernier départ</span>
                        <span className="font-medium text-red-600">{resume.depart_plus_tard || '-'}</span>
                      </div>
                      {resume.nb_jours_exceptionnels > 0 && (
                        <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                          <span className="text-yellow-600">Jrs except.</span>
                          <span className="font-medium text-yellow-700">{resume.nb_jours_exceptionnels} ({resume.heures_exceptionnelles ?? 0}h)</span>
                        </div>
                      )}
                      {resume.nb_justificatifs > 0 && (
                        <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2 text-sm">
                          <span className="text-teal-600">Justificatifs</span>
                          <span className="font-medium text-teal-700">{resume.nb_justificatifs}</span>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-gray-500 text-center py-4">Aucune donnée pour cette période</p>
                )}
              </div>
            </div>

            {/* Historique des pointages */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <h2 className="text-lg font-semibold" style={{ color: '#49655a' }}>
                  Détail des pointages ({details.length} jour{details.length > 1 ? 's' : ''})
                </h2>
                <p className="text-xs text-gray-400 mt-1">Cliquez sur une ligne pour voir les entrées/sorties</p>
              </div>
              {details.length > 0 ? (
                <div className="overflow-x-auto">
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
                      {details.map((p, i) => {
                        const statut = p.statut_retard || p.statut;
                        const dayKey = p.day || p.date;
                        const isExpanded = expandedDays.has(dayKey);
                        return (
                          <>
                            <tr key={i}
                              className={`border-b border-gray-50 hover:bg-gray-50 transition cursor-pointer ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                              onClick={() => p.arrivee && toggleDay(dayKey)}
                            >
                              <td className="pl-3 pr-0 py-3 w-8 text-center">
                                {p.arrivee && (
                                  <span className={`inline-block transition-transform duration-200 text-gray-400 ${isExpanded ? 'rotate-90' : ''}`}>&#9654;</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">{formatDate(dayKey)}</td>
                              <td className="px-4 py-3 text-center">
                                <span className={`text-sm font-medium ${p.arrivee ? 'text-green-600' : 'text-gray-400'}`}>{p.arrivee || '-'}</span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className={`text-sm font-medium ${p.depart ? 'text-red-600' : 'text-gray-400'}`}>{p.depart || '-'}</span>
                              </td>
                              <td className="px-4 py-3 text-center text-sm text-gray-600">{p.nombre_pointages != null ? p.nombre_pointages : '-'}</td>
                              <td className="px-4 py-3 text-center">
                                <span className="text-sm font-bold" style={{ color: '#49655a' }}>{formatDuration(p.total_heures)}</span>
                              </td>
                              <td className="px-4 py-3 text-center">
                                <span className={`inline-block min-w-[60px] px-2 py-0.5 rounded text-xs font-bold text-center ${
                                  statut === 'OK' ? 'bg-green-50 text-green-700' :
                                  statut === 'RETARD' ? 'bg-orange-50 text-orange-700' :
                                  statut === 'ABSENT' ? 'bg-red-50 text-red-700' :
                                  'bg-gray-100 text-gray-600'
                                }`}>
                                  {statut || (!p.arrivee ? 'ABSENT' : '-')}
                                </span>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr key={`detail-${i}`} className="bg-blue-50/30">
                                <td colSpan={7} className="px-4 py-0">
                                  <PointageDetails
                                    matricule={matricule}
                                    date={dayKey}
                                    fetchDetails={directeurApi.getPointageDetails}
                                  />
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">Aucun pointage sur cette période</p>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </Layout>
  );
}
