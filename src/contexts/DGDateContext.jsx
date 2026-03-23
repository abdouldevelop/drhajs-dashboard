/**
 * Contexte pour partager la date sélectionnée entre les pages DG
 */

import { createContext, useContext, useState } from 'react';

const DGDateContext = createContext();

export function DGDateProvider({ children }) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  return (
    <DGDateContext.Provider value={{ selectedDate, setSelectedDate }}>
      {children}
    </DGDateContext.Provider>
  );
}

export function useDGDate() {
  const context = useContext(DGDateContext);
  // Retourne un fallback si utilisé en dehors du DGDateProvider
  if (!context) {
    return {
      selectedDate: new Date().toISOString().split('T')[0],
      setSelectedDate: () => {}
    };
  }
  return context;
}

export default DGDateContext;
