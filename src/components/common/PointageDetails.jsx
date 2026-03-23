/**
 * Composant PointageDetails - Affiche les entrées/sorties individuelles d'un agent
 * Utilisable dans RHPointages, DirecteurPointages, et les pages AgentDetail
 */

import { useState, useEffect } from 'react';

export default function PointageDetails({ matricule, date, fetchDetails }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchDetails(matricule, date)
      .then(res => {
        if (cancelled) return;
        const data = res?.data || res || [];
        setDetails(Array.isArray(data) ? data : []);
      })
      .catch(err => {
        if (cancelled) return;
        console.error('Erreur chargement details pointage:', err);
        setError('Erreur de chargement');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [matricule, date]);

  if (loading) {
    return (
      <div className="py-3 flex items-center gap-2 text-sm text-gray-500">
        <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#49655a', borderTopColor: 'transparent' }}></div>
        Chargement des details...
      </div>
    );
  }

  if (error) {
    return <div className="py-3 text-sm text-red-500">{error}</div>;
  }

  if (!details || details.length === 0) {
    return <div className="py-3 text-sm text-gray-400">Aucun detail de pointage disponible</div>;
  }

  // Grouper en paires entree/sortie
  const pairs = [];
  let currentPair = null;
  for (const d of details) {
    if (d.type_pointage === 'entree') {
      if (currentPair) pairs.push(currentPair);
      currentPair = { entree: d.heure, sortie: null };
    } else if (d.type_pointage === 'sortie') {
      if (currentPair) {
        currentPair.sortie = d.heure;
        pairs.push(currentPair);
        currentPair = null;
      } else {
        pairs.push({ entree: null, sortie: d.heure });
      }
    }
  }
  if (currentPair) pairs.push(currentPair);

  return (
    <div className="py-3">
      <div className="flex flex-wrap gap-3 items-center">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mr-1">
          Details ({details.length} scan{details.length > 1 ? 's' : ''})
        </span>
        {pairs.map((pair, i) => (
          <div key={i} className="inline-flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm">
            <span className="text-xs text-gray-400 font-medium mr-1">#{i + 1}</span>
            <span className="inline-flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              <span className="text-sm font-semibold text-green-700">{pair.entree || '--:--'}</span>
            </span>
            <svg className="w-3 h-3 text-gray-300 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
            <span className="inline-flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="text-sm font-semibold text-red-700">{pair.sortie || '--:--'}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
