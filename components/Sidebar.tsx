
import React from 'react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: string;
}

const translations: Record<string, any> = {
  'pt-br': {
    dashboard: 'Painel Geral',
    fleet: 'Minha Frota',
    drivers: 'Motoristas',
    alerts: 'Alertas',
    settings: 'Configurações',
  },
  'en': {
    dashboard: 'Dashboard',
    fleet: 'My Fleet',
    drivers: 'Drivers',
    alerts: 'Alerts',
    settings: 'Settings',
  },
  'es': {
    dashboard: 'Tablero',
    fleet: 'Mi Flota',
    drivers: 'Conductores',
    alerts: 'Alertas',
    settings: 'Ajustes',
  }
};

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, language }) => {
  const t = translations[language] || translations['pt-br'];

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: '📊' },
    { id: 'fleet', label: t.fleet, icon: '🚛' },
    { id: 'drivers', label: t.drivers, icon: '👤' },
    { id: 'alerts', label: t.alerts, icon: '🔔' },
    { id: 'settings', label: t.settings, icon: '⚙️' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-slate-900 dark:bg-black text-slate-300 h-screen sticky top-0 transition-colors border-r border-slate-800">
      <div className="p-8 mb-4">
        <div className="flex items-center gap-3">
          <div className="bg-brand p-2 rounded-lg text-white font-bold text-xl shadow-lg shadow-brand/20">FC</div>
          <h1 className="text-white font-extrabold text-xl tracking-tight uppercase">CONTREL</h1>
        </div>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-200 font-bold text-xs uppercase tracking-wider ${
              activeTab === item.id 
                ? 'bg-brand text-white shadow-xl shadow-brand/20' 
                : 'hover:bg-slate-800 dark:hover:bg-slate-900 hover:text-white'
            }`}
          >
            <span className="text-xl leading-none">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-8 border-t border-slate-800 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
        <p>FROTA CONTREL Enterprise</p>
        <p className="mt-1 opacity-50">v2.8.0</p>
      </div>
    </aside>
  );
};
