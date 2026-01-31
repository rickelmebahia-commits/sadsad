
import React, { useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { FleetStats, Vehicle } from '../types';
import { VEHICLE_TYPE_ICONS } from '../constants';

interface DashboardProps {
  stats: FleetStats;
  vehicles: Vehicle[];
  onTabChange: (tab: string) => void;
  onEditVehicle: (vehicle: Vehicle) => void;
  language: string;
}

const translations: Record<string, any> = {
  'pt-br': {
    total: 'Total da Frota',
    expired: 'Vencidos',
    warning: 'Atenção (30 dias)',
    regular: 'Status Regular',
    chartTitle: 'Cronograma de Vencimentos',
    chartSub: 'Previsão de renovações',
    categories: 'Categorias Frota',
    catSub: 'Distribuição por tipo',
    critical: 'Atenção Crítica',
    criticalSub: 'Expiração Detectada',
    bases: 'Distribuição por Base',
    basesSub: 'Presença por unidade'
  },
  'en': {
    total: 'Total Fleet',
    expired: 'Expired',
    warning: 'Warning (30 days)',
    regular: 'Regular Status',
    chartTitle: 'Expiry Schedule',
    chartSub: 'Renewal forecast',
    categories: 'Fleet Categories',
    catSub: 'Distribution by type',
    critical: 'Critical Attention',
    criticalSub: 'Expiration Detected',
    bases: 'Distribution by Base',
    basesSub: 'Presence by unit'
  },
  'es': {
    total: 'Total de Flota',
    expired: 'Vencidos',
    warning: 'Atención (30 días)',
    regular: 'Estado Regular',
    chartTitle: 'Cronograma de Vencimientos',
    chartSub: 'Previsión de renovaciones',
    categories: 'Categorías de Flota',
    catSub: 'Distribución por tipo',
    critical: 'Atención Crítica',
    criticalSub: 'Expiración Detectada',
    bases: 'Distribución por Base',
    basesSub: 'Presencia por unidad'
  }
};

export const Dashboard: React.FC<DashboardProps> = ({ stats, vehicles, onTabChange, onEditVehicle, language }) => {
  const t = translations[language] || translations['pt-br'];

  const monthlyData = useMemo(() => {
    const monthsPt = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const months = language === 'en' ? monthsEn : monthsPt;

    const data = months.map(name => ({ name, vencimentos: 0 }));
    
    vehicles.forEach(v => {
      v.documents.forEach(doc => {
        if (doc.expiryDate && doc.status !== 'na') {
          const date = new Date(doc.expiryDate);
          if (date.getFullYear() === new Date().getFullYear()) {
            data[date.getMonth()].vencimentos++;
          }
        }
      });
    });
    return data;
  }, [vehicles, language]);

  const typeRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    vehicles.forEach(v => {
      counts[v.type] = (counts[v.type] || 0) + 1;
    });
    
    return Object.entries(counts)
      .map(([name, value]) => ({ 
        name, 
        value, 
        percentage: ((value / vehicles.length) * 100).toFixed(1) 
      }))
      .sort((a, b) => b.value - a.value); 
  }, [vehicles]);

  const baseRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    vehicles.forEach(v => {
      const baseName = v.base || (language === 'en' ? 'Unassigned' : 'Sem Base');
      counts[baseName] = (counts[baseName] || 0) + 1;
    });
    
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [vehicles, language]);

  const criticalVehicles = useMemo(() => {
    return vehicles.filter(v => v.documents.some(d => d.status === 'expired')).slice(0, 4);
  }, [vehicles]);

  const maxTypeCount = typeRanking.length > 0 ? typeRanking[0].value : 1;
  const maxBaseCount = baseRanking.length > 0 ? baseRanking[0].value : 1;

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <MetricCard title={t.total} value={stats.totalVehicles} icon="🚛" color="blue" onClick={() => onTabChange('fleet')} />
        <MetricCard title={t.expired} value={stats.expiredDocs} icon="🚨" color="rose" onClick={() => onTabChange('alerts')} />
        <MetricCard title={t.warning} value={stats.warningDocs} icon="⏳" color="amber" onClick={() => onTabChange('alerts')} />
        <MetricCard title={t.regular} value={stats.validDocs} icon="✅" color="emerald" onClick={() => onTabChange('fleet')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col">
          <div className="flex items-center justify-between mb-6 md:mb-8">
            <div>
              <h3 className="text-lg md:text-xl font-bold text-slate-800 dark:text-white uppercase tracking-tight">{t.chartTitle}</h3>
              <p className="text-[10px] md:text-xs text-slate-400 font-semibold uppercase tracking-widest mt-1">{t.chartSub} {new Date().getFullYear()}</p>
            </div>
          </div>
          
          <div className="h-[240px] md:h-[320px] w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVenc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--brand-color)" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="var(--brand-color)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '10px 14px' }}
                  itemStyle={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase' }}
                />
                <Area type="monotone" dataKey="vencimentos" stroke="var(--brand-color)" strokeWidth={3} fillOpacity={1} fill="url(#colorVenc)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-8 md:p-10 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden relative">
          <div className="relative z-10 flex flex-col h-full">
            <h3 className="text-lg md:text-xl font-bold mb-1 uppercase tracking-tight">{t.categories}</h3>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest mb-8 md:mb-10">{t.catSub}</p>
            <div className="flex-1 overflow-y-auto pr-2 space-y-5 md:space-y-6 custom-scrollbar-light max-h-[300px] lg:max-h-none">
              {typeRanking.map((item) => (
                <div key={item.name} className="space-y-2 md:space-y-3">
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-2 md:gap-3">
                      <span className="text-lg md:text-xl leading-none">{VEHICLE_TYPE_ICONS[item.name] || '🚗'}</span>
                      <span className="text-[10px] md:text-xs font-bold uppercase tracking-wide text-slate-200">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs md:text-sm font-extrabold text-white">{item.value}</span>
                      <span className="text-[9px] md:text-[10px] text-slate-500 font-bold ml-1">({item.percentage}%)</span>
                    </div>
                  </div>
                  <div className="h-1.5 md:h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000 ease-out bg-brand"
                      style={{ width: `${(item.value / maxTypeCount) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col h-full">
          <div className="flex items-center justify-between mb-6 md:mb-8">
             <h3 className="text-base md:text-lg font-bold text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-3">
              <span className="w-10 h-10 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-xl flex items-center justify-center text-xl shadow-inner">🚨</span>
              {t.critical}
            </h3>
            <span className="text-[8px] md:text-[10px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-900/20 px-3 py-1 rounded-full uppercase tracking-wider">{t.criticalSub}</span>
          </div>
          <div className="space-y-3 md:space-y-4 flex-1">
            {criticalVehicles.length > 0 ? criticalVehicles.map(v => (
              <div key={v.id} onClick={() => onEditVehicle(v)} className="flex items-center justify-between p-4 md:p-6 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl md:rounded-3xl border border-slate-100 dark:border-slate-700 group hover:border-brand/50 transition-all cursor-pointer">
                <div className="flex items-center gap-4 md:gap-5">
                  <div className="w-10 h-10 md:w-14 md:h-14 bg-white dark:bg-slate-700 rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-2xl group-hover:scale-105 transition-transform shadow-sm">
                    {VEHICLE_TYPE_ICONS[v.type]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm md:text-base font-extrabold text-slate-900 dark:text-white tracking-wide uppercase leading-none truncate">{v.plate}</p>
                    <p className="text-[10px] md:text-[11px] text-slate-500 font-semibold uppercase mt-1 tracking-wider truncate">{v.brand} {v.model}</p>
                  </div>
                </div>
                <button className="text-[8px] md:text-[10px] font-bold text-brand uppercase tracking-widest whitespace-nowrap ml-2">Abrir →</button>
              </div>
            )) : (
              <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-30">
                <div className="text-4xl mb-3">🛡️</div>
                <p className="text-[10px] font-bold uppercase tracking-widest">Tudo Regular</p>
              </div>
            )}
          </div>
        </div>

        {/* Novo Card: Distribuição por Base */}
        <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col h-full">
           <div className="flex items-center justify-between mb-6 md:mb-8">
             <h3 className="text-base md:text-lg font-bold text-slate-800 dark:text-white uppercase tracking-tight flex items-center gap-3">
              <span className="w-10 h-10 bg-brand/5 text-brand rounded-xl flex items-center justify-center text-xl shadow-inner">📍</span>
              {t.bases}
            </h3>
            <p className="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest">{t.basesSub}</p>
          </div>
          <div className="flex-1 space-y-4 md:space-y-5 overflow-y-auto pr-2 custom-scrollbar">
            {baseRanking.length > 0 ? baseRanking.map((item) => (
              <div key={item.name} className="space-y-1.5 md:space-y-2">
                <div className="flex justify-between items-end">
                   <span className="text-[10px] md:text-xs font-bold uppercase tracking-tight text-slate-700 dark:text-slate-300 truncate pr-4">{item.name}</span>
                   <span className="text-xs font-black text-brand">{item.value} <span className="text-[9px] opacity-50">ativos</span></span>
                </div>
                <div className="h-1.5 md:h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                   <div 
                      className="h-full rounded-full bg-brand transition-all duration-1000"
                      style={{ width: `${(item.value / maxBaseCount) * 100}%` }}
                    ></div>
                </div>
              </div>
            )) : (
              <div className="flex-1 flex flex-col items-center justify-center py-10 opacity-20">
                <p className="text-[10px] font-bold uppercase tracking-widest">Nenhuma base registrada</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<{ 
  title: string, 
  value: number, 
  icon: string, 
  color: string, 
  onClick?: () => void 
}> = ({ title, value, icon, color, onClick }) => {
  const colorMap: any = {
    blue: 'text-brand bg-brand/5 border-brand/10',
    rose: 'text-rose-600 bg-rose-50 border-rose-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100',
    emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
  };
  return (
    <div onClick={onClick} className="p-4 md:p-8 rounded-2xl md:rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer text-center md:text-left">
      <div className="flex md:justify-between items-center justify-center mb-2 md:mb-6">
        <div className={`w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-2xl ${colorMap[color]} shadow-inner group-hover:scale-105 transition-transform`}>
          {icon}
        </div>
      </div>
      <h4 className="text-slate-500 text-[8px] md:text-[10px] font-bold uppercase tracking-widest mb-0.5 md:mb-1 truncate">{title}</h4>
      <div className="text-2xl md:text-4xl font-extrabold text-slate-900 dark:text-white tabular-nums tracking-tight">{value}</div>
    </div>
  );
};
