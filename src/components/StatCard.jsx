export default function StatCard({ title, value, icon, color = '#f39323', subtitle }) {
  // Générer une couleur de fond plus claire à partir de la couleur principale
  const hexToRgba = (hex, alpha) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  // Couleur de fond avec 15% d'opacité
  const bgColor = color.startsWith('#') ? hexToRgba(color, 0.12) : '#fef3e2';

  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 shadow-sm"
          style={{
            backgroundColor: bgColor,
            border: `1px solid ${color}20`
          }}
        >
          <span className="leading-none">{icon}</span>
        </div>
      </div>
    </div>
  );
}
