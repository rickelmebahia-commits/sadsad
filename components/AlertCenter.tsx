
import React from 'react';
import { Vehicle } from '../types';

interface AlertCenterProps {
  vehicles: Vehicle[];
  onEditVehicle: (vehicle: Vehicle) => void;
  language: string;
}

const translations: Record<string, any> = {
  'pt-br': {
    title: 'Central de Alertas',
    sub: 'Documentações que exigem regularização imediata',
    emptyTitle: 'Sua frota está 100% regular',
    emptySub: 'Nenhum documento vencido detectado.',
    updateBtn: 'Atualizar Agora',
    expiresIn: 'Vence em'
  },
  'en': {
    title: 'Alert Center',
    sub: 'Documents requiring immediate regularisation',
    emptyTitle: 'Your fleet is 100% regular',
    emptySub: 'No expired documents detected.',
    updateBtn: 'Update Now',
    expiresIn: 'Expires on'
  },
  'es': {
    title: 'Centro de Alertas',
    sub: 'Documentación que requiere regularización inmediata',
    emptyTitle: 'Su flota está 100% regular',
    emptySub: 'No se han detectado documentos caducados.',
    updateBtn: 'Actualizar Ahora',
    expiresIn: 'Vence el'
  }
};

export const AlertCenter: React.FC<AlertCenterProps> = ({ vehicles, onEditVehicle, language }) => {
  const t = translations[language] || translations['pt-br'];

  const alerts = vehicles.flatMap(v => 
    v.documents
      .filter(d => d.status !== 'valid' && d.status !== 'na')
      .map(d => ({ vehicle: v, doc: d }))
  ).sort((a, b) => new Date(a.doc.expiryDate).getTime() - new Date(b.doc.expiryDate).getTime());

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col">
        <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">{t.title}</h2>
        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{t.sub}</p>
      </div>

      {alerts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-20 rounded-[3rem] border-2 border-dashed border-slate-200 dark:border-slate-800 text-center">
          <div className="text-7xl mb-6">🛡️</div>
          <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">{t.emptyTitle}</h3>
          <p className="text-slate-400 text-sm mt-2 font-medium">{t.emptySub}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {alerts.map(({ vehicle, doc }) => (
            <div key={`${vehicle.id}-${doc.id}`} className={`group p-6 rounded-[2.5rem] border-2 flex flex-col sm:flex-row items-center justify-between gap-6 transition-all duration-300 shadow-sm hover:shadow-xl ${doc.status === 'expired' ? 'bg-rose-50/30 dark:bg-rose-900/20 border-rose-100 dark:border-rose-900/40' : 'bg-amber-50/30 dark:bg-amber-900/20 border-amber-100 dark:border-amber-900/40'}`}>
              <div className="flex items-center gap-6 flex-1 w-full">
                <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-3xl shadow-sm ${doc.status === 'expired' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                  {doc.status === 'expired' ? '⚠️' : '🕒'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-tight text-lg truncate">{vehicle.plate}</h4>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-400">{t.expiresIn}: {new Date(doc.expiryDate).toLocaleDateString(language === 'en' ? 'en-US' : 'pt-BR')}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => onEditVehicle(vehicle)} className={`w-full sm:w-auto px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg transition-all ${doc.status === 'expired' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'}`}>
                {t.updateBtn}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
