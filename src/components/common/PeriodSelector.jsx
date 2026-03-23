/**
 * Sélecteur de période
 * Permet de choisir entre jour, semaine, mois ou période personnalisée
 */

import { useState, useEffect } from 'react';
import { PERIOD_OPTIONS } from '../../utils/constants';

export default function PeriodSelector({ value, onChange }) {
  const [periode, setPeriode] = useState(value || 'jour');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [semaine, setSemaine] = useState(getCurrentWeek());
  const [mois, setMois] = useState(new Date().getMonth() + 1);
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [dateDebut, setDateDebut] = useState(new Date().toISOString().split('T')[0]);
  const [dateFin, setDateFin] = useState(new Date().toISOString().split('T')[0]);

  function getCurrentWeek() {
    const now = new Date();
    const onejan = new Date(now.getFullYear(), 0, 1);
    return Math.ceil((((now - onejan) / 86400000) + onejan.getDay() + 1) / 7);
  }

  // Notifier le parent des changements
  useEffect(() => {
    let params = {};

    switch (periode) {
      case 'jour':
        params = { date };
        break;
      case 'semaine':
        params = { semaine, annee };
        break;
      case 'mois':
        params = { mois, annee };
        break;
      case 'custom':
        params = { date_debut: dateDebut, date_fin: dateFin };
        break;
    }

    onChange(periode, params);
  }, [periode, date, semaine, mois, annee, dateDebut, dateFin]);

  const handlePeriodeChange = (newPeriode) => {
    setPeriode(newPeriode);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Sélecteur de type de période */}
      <div className="flex rounded-lg border border-gray-200 overflow-hidden">
        {PERIOD_OPTIONS.map((option) => (
          <button
            key={option.value}
            onClick={() => handlePeriodeChange(option.value)}
            className={`px-3 py-2 text-sm font-medium transition-colors ${
              periode === option.value
                ? 'text-white'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            style={{
              backgroundColor: periode === option.value ? '#f39323' : 'transparent'
            }}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Contrôles spécifiques selon la période */}
      <div className="flex items-center gap-2">
        {periode === 'jour' && (
          <input
            type="date"
            value={date}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          />
        )}

        {periode === 'semaine' && (
          <>
            <select
              value={semaine}
              onChange={(e) => setSemaine(parseInt(e.target.value))}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              {Array.from({ length: 52 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>Semaine {w}</option>
              ))}
            </select>
            <select
              value={annee}
              onChange={(e) => setAnnee(parseInt(e.target.value))}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </>
        )}

        {periode === 'mois' && (
          <>
            <select
              value={mois}
              onChange={(e) => setMois(parseInt(e.target.value))}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              {[
                { value: 1, label: 'Janvier' },
                { value: 2, label: 'Février' },
                { value: 3, label: 'Mars' },
                { value: 4, label: 'Avril' },
                { value: 5, label: 'Mai' },
                { value: 6, label: 'Juin' },
                { value: 7, label: 'Juillet' },
                { value: 8, label: 'Août' },
                { value: 9, label: 'Septembre' },
                { value: 10, label: 'Octobre' },
                { value: 11, label: 'Novembre' },
                { value: 12, label: 'Décembre' }
              ].map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
            <select
              value={annee}
              onChange={(e) => setAnnee(parseInt(e.target.value))}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </>
        )}

        {periode === 'custom' && (
          <>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Du</span>
              <input
                type="date"
                value={dateDebut}
                max={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDateDebut(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">au</span>
              <input
                type="date"
                value={dateFin}
                onChange={(e) => setDateFin(e.target.value)}
                min={dateDebut}
                max={new Date().toISOString().split('T')[0]}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
