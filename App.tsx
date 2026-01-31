
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Vehicle, VehicleType, DocumentType, VehicleDocument, FleetStats, FuelType, OperationalBase, Driver } from './types';
import { Dashboard } from './components/Dashboard';
import { VehicleList } from './components/VehicleList';
import { Sidebar } from './components/Sidebar';
import { AlertCenter } from './components/AlertCenter';
import { DocumentManager } from './components/DocumentManager';
import { Settings } from './components/Settings';
import { DriverList } from './components/DriverList';
import { SplashScreen } from './components/SplashScreen';
import { VEHICLE_TYPE_ICONS } from './constants';

const translations: Record<string, any> = {
  'pt-br': {
    dashboard: 'Painel Geral',
    fleet: 'Gestão da Frota',
    drivers: 'Motoristas',
    alerts: 'Alertas',
    settings: 'Configurações',
    newVehicle: '+ Novo Veículo',
    systemLabel: 'Sistema FROTA CONTREL'
  },
  'en': {
    dashboard: 'General Dashboard',
    fleet: 'Fleet Management',
    drivers: 'Drivers',
    alerts: 'Alerts',
    settings: 'Settings',
    newVehicle: '+ New Vehicle',
    systemLabel: 'FROTA CONTREL System'
  },
  'es': {
    dashboard: 'Panel General',
    fleet: 'Gestión de Flota',
    drivers: 'Conductores',
    alerts: 'Alertas',
    settings: 'Ajustes',
    newVehicle: '+ Novo Veículo',
    systemLabel: 'Sistema FROTA CONTREL'
  }
};

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('fg_splash_seen'));
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('fg_drivers_v1');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [language, setLanguage] = useState(() => localStorage.getItem('fg_lang') || 'pt-br');
  const [bases, setBases] = useState<OperationalBase[]>(() => {
    const saved = localStorage.getItem('fg_bases_v2');
    if (saved) return JSON.parse(saved);
    return [{ id: '1', name: 'Base Pinhais', country: 'Brasil' }];
  });
  
  const t = translations[language] || translations['pt-br'];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [showExitConfirmation, setShowExitConfirmation] = useState(false);
  
  const [newPlate, setNewPlate] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newYear, setNewYear] = useState(new Date().getFullYear());
  const [newType, setNewType] = useState<VehicleType>(VehicleType.CAMINHAO);
  const [newFuelType, setNewFuelType] = useState<FuelType>(FuelType.DIESEL_S10);
  const [newBase, setNewBase] = useState('');
  const [newDriverId, setNewDriverId] = useState('');
  const [newEquipment, setNewEquipment] = useState('');
  const [hasCobliCamera, setHasCobliCamera] = useState(false);
  const [hasTracker, setHasTracker] = useState(false);
  const [hasSpareKey, setHasSpareKey] = useState(false);
  const [tempDocs, setTempDocs] = useState<VehicleDocument[]>([]);

  // Estados para gestão de bases no modal
  const [showBaseManager, setShowBaseManager] = useState(false);
  const [baseManagerMode, setBaseManagerMode] = useState<'add' | 'edit'>('add');
  const [baseIdToEdit, setBaseIdToEdit] = useState<string | null>(null);
  const [baseNameInput, setBaseNameInput] = useState('');
  const [baseCountryInput, setBaseCountryInput] = useState('Brasil');
  const [baseToDelete, setBaseToDelete] = useState<OperationalBase | null>(null);

  // Efeito para resetar o scroll para o topo ao trocar de aba
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  useEffect(() => {
    const saved = localStorage.getItem('frota_guard_v3');
    if (saved) setVehicles(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('frota_guard_v3', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('fg_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('fg_bases_v2', JSON.stringify(bases));
  }, [bases]);

  useEffect(() => {
    localStorage.setItem('fg_drivers_v1', JSON.stringify(drivers));
  }, [drivers]);

  const handleSplashFinish = () => {
    setShowSplash(false);
    sessionStorage.setItem('fg_splash_seen', 'true');
  };

  const updateDocStatuses = useCallback((docs: VehicleDocument[]): VehicleDocument[] => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thirtyDays = new Date(today);
    thirtyDays.setDate(today.getDate() + 30);

    return docs.map(doc => {
      if (doc.status === 'na') return doc;
      if (!doc.expiryDate) return { ...doc, status: 'warning' };
      
      let exp: Date;
      if (doc.expiryDate.includes('-')) {
        const [y, m, d] = doc.expiryDate.split('-').map(Number);
        exp = new Date(y, m - 1, d);
      } else {
        exp = new Date(doc.expiryDate);
      }

      if (isNaN(exp.getTime())) return { ...doc, status: 'warning' };

      const status = exp < today ? 'expired' : exp < thirtyDays ? 'warning' : 'valid';
      return { ...doc, status };
    });
  }, []);

  const fleetStats = useMemo((): FleetStats => {
    let expired = 0, warning = 0, valid = 0;
    vehicles.forEach(v => v.documents.forEach(doc => {
      if (doc.status === 'expired') expired++;
      else if (doc.status === 'warning') warning++;
      else if (doc.status === 'valid') valid++;
    }));
    return { totalVehicles: vehicles.length, expiredDocs: expired, warningDocs: warning, validDocs: valid };
  }, [vehicles]);

  const resetForm = () => {
    setNewPlate(''); setNewModel(''); setNewBrand(''); 
    setNewYear(new Date().getFullYear()); setNewType(VehicleType.CAMINHAO);
    setNewFuelType(FuelType.DIESEL_S10); setNewEquipment(''); setNewBase('');
    setNewDriverId('');
    setHasCobliCamera(false); setHasTracker(false); setHasSpareKey(false);
    setTempDocs([]);
    setEditingVehicleId(null);
    setShowBaseManager(false);
    setBaseNameInput('');
    setBaseCountryInput('Brasil');
  };

  const handleOpenEdit = (vehicle: Vehicle) => {
    setEditingVehicleId(vehicle.id);
    setNewPlate(vehicle.plate);
    setNewModel(vehicle.model);
    setNewBrand(vehicle.brand);
    setNewYear(vehicle.year);
    setNewType(vehicle.type);
    setNewFuelType(vehicle.fuelType);
    setNewBase(vehicle.base || '');
    setNewDriverId(vehicle.driverId || '');
    setNewEquipment(vehicle.equipment);
    setHasCobliCamera(vehicle.hasCobliCamera);
    setHasTracker(vehicle.hasTracker);
    setHasSpareKey(vehicle.hasSpareKey);
    setTempDocs(vehicle.documents || []);
    setIsModalOpen(true);
  };

  const handleSaveBase = () => {
    if (!baseNameInput.trim()) return;
    
    if (baseManagerMode === 'add') {
      if (bases.some(b => b.name.toLowerCase() === baseNameInput.trim().toLowerCase())) {
        alert("Esta base já existe.");
        return;
      }
      const newOpBase: OperationalBase = {
        id: Math.random().toString(36).substr(2, 9),
        name: baseNameInput.trim(),
        country: baseCountryInput.trim() || 'Brasil'
      };
      setBases([...bases, newOpBase]);
      setNewBase(newOpBase.name);
    } else if (baseManagerMode === 'edit' && baseIdToEdit) {
      setBases(bases.map(b => b.id === baseIdToEdit ? { ...b, name: baseNameInput.trim(), country: baseCountryInput.trim() } : b));
    }
    
    setBaseNameInput('');
    setBaseCountryInput('Brasil');
    setBaseManagerMode('add');
    setBaseIdToEdit(null);
  };

  const handleEditBase = (base: OperationalBase) => {
    setBaseManagerMode('edit');
    setBaseIdToEdit(base.id);
    setBaseNameInput(base.name);
    setBaseCountryInput(base.country);
  };

  const handleConfirmDeleteBase = () => {
    if (baseToDelete) {
      setBases(bases.filter(b => b.id !== baseToDelete.id));
      if (newBase === baseToDelete.name) setNewBase('');
      setBaseToDelete(null);
    }
  };

  const handleSaveVehicle = (e?: React.FormEvent) => {
    e?.preventDefault();
    const updatedDocs = updateDocStatuses(tempDocs);
    
    if (editingVehicleId) {
      setVehicles(prev => prev.map(v => v.id === editingVehicleId ? {
        ...v,
        plate: newPlate.toUpperCase(),
        model: newModel,
        brand: newBrand,
        year: newYear,
        type: newType,
        fuelType: newFuelType,
        base: newBase,
        driverId: newDriverId,
        equipment: newEquipment,
        hasCobliCamera,
        hasTracker,
        hasSpareKey,
        documents: updatedDocs
      } : v));
    } else {
      const vehicle: Vehicle = {
        id: Math.random().toString(36).substr(2, 9),
        plate: newPlate.toUpperCase(),
        model: newModel,
        brand: newBrand,
        year: newYear,
        type: newType,
        fuelType: newFuelType,
        base: newBase,
        driverId: newDriverId,
        equipment: newEquipment,
        hasCobliCamera,
        hasTracker,
        hasSpareKey,
        documents: updatedDocs
      };
      setVehicles(prev => [...prev, vehicle]);
    }
    setIsModalOpen(false);
    resetForm();
  };

  const confirmDelete = () => {
    if (vehicleToDelete) {
      setVehicles(prev => prev.filter(v => v.id !== vehicleToDelete.id));
      setVehicleToDelete(null);
    }
  };

  const handleExitModal = () => {
    const hasData = newPlate || newModel || newBrand || newEquipment || tempDocs.length > 0;
    if (hasData) {
      setShowExitConfirmation(true);
    } else {
      setIsModalOpen(false);
      resetForm();
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': 
        return <Dashboard 
          stats={fleetStats} 
          vehicles={vehicles} 
          onTabChange={setActiveTab} 
          onEditVehicle={handleOpenEdit} 
          language={language}
        />;
      case 'fleet': return <VehicleList vehicles={vehicles} drivers={drivers} onEdit={handleOpenEdit} onDeleteRequest={setVehicleToDelete} language={language} />;
      case 'drivers': return (
        <DriverList 
          drivers={drivers} 
          vehicles={vehicles}
          bases={bases}
          onAdd={d => setDrivers([...drivers, d])} 
          onUpdate={d => setDrivers(drivers.map(x => x.id === d.id ? d : x))} 
          onDelete={id => setDrivers(drivers.filter(x => x.id !== id))} 
          language={language} 
        />
      );
      case 'alerts': return <AlertCenter vehicles={vehicles} onEditVehicle={handleOpenEdit} language={language} />;
      case 'settings': return <Settings language={language} setLanguage={setLanguage} bases={bases} setBases={setBases} vehicles={vehicles} drivers={drivers} />;
      default: return <Dashboard stats={fleetStats} vehicles={vehicles} onTabChange={setActiveTab} onEditVehicle={handleOpenEdit} language={language} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-500 overflow-x-hidden">
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}
      
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} language={language} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 px-6 md:px-10 h-20 md:h-24 flex items-center justify-between shadow-sm transition-colors">
          <div className="min-w-0">
            <h2 className="text-lg md:text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight uppercase truncate">
              {t[activeTab]}
            </h2>
            <p className="text-[10px] md:text-[11px] text-brand font-bold uppercase tracking-widest mt-0.5">{t.systemLabel}</p>
          </div>
          <button 
            onClick={() => { resetForm(); setIsModalOpen(true); }} 
            className="px-4 md:px-8 py-3 md:py-4 bg-brand text-white rounded-xl md:rounded-2xl font-bold text-[10px] md:text-xs uppercase tracking-widest hover:opacity-90 shadow-xl shadow-brand/20 transition-all active:scale-95 whitespace-nowrap ml-4"
          >
            {t.newVehicle}
          </button>
        </header>

        <main className="p-6 md:p-10 max-w-[1600px] mx-auto w-full pb-32 md:pb-10">
          {renderContent()}
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-0 md:p-8 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 rounded-none md:rounded-[3rem] shadow-2xl w-full max-w-[1280px] h-[100dvh] md:h-auto md:max-h-[95vh] flex flex-col overflow-hidden border-0 md:border md:border-white/20 dark:md:border-slate-800 scale-100 animate-in zoom-in-95 duration-300 relative">
            
            {showExitConfirmation && (
              <div className="absolute inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-6 animate-in fade-in duration-200">
                <div className="bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl p-8 md:p-10 max-w-sm w-full text-center border border-slate-100 dark:border-slate-700">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-amber-50 dark:bg-amber-900/20 text-amber-500 rounded-2xl flex items-center justify-center text-3xl md:text-4xl mx-auto mb-6 shadow-inner ring-4 ring-amber-50">❓</div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-800 dark:text-white mb-2 uppercase tracking-tight">Deseja sair?</h3>
                  <p className="text-slate-500 text-sm mb-8 font-medium">As alterações não salvas serão perdidas permanentemente.</p>
                  <div className="flex flex-col gap-3">
                    <button 
                      onClick={() => { setShowExitConfirmation(false); setIsModalOpen(false); resetForm(); }}
                      className="w-full py-4 bg-rose-600 text-white font-bold uppercase text-xs tracking-widest rounded-2xl shadow-xl shadow-rose-600/20 transition-all"
                    >
                      Sim, Sair e Descartar
                    </button>
                    <button onClick={() => setShowExitConfirmation(false)} className="w-full py-4 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 font-bold uppercase text-xs tracking-widest rounded-2xl">
                      Continuar Editando
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* HEADER FIXO DO MODAL */}
            <div className="flex-shrink-0 px-6 md:px-10 py-5 md:py-8 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between shadow-sm z-20">
              <div className="min-w-0">
                <h2 className="text-lg md:text-2xl xl:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight uppercase truncate">
                  {editingVehicleId ? 'Ficha do Ativo' : 'Registro de Frota'}
                </h2>
                <p className="text-[9px] md:text-xs text-slate-500 font-semibold uppercase tracking-widest mt-0.5 md:mt-1">Gestão de unidade e documentos</p>
              </div>
              <button onClick={handleExitModal} className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center rounded-xl md:rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-all border border-slate-100 dark:border-slate-700 shadow-sm active:scale-90 ml-4">
                <span className="text-lg md:text-2xl font-light">✕</span>
              </button>
            </div>
            
            {/* CORPO DO FORMULÁRIO (ÁREA DE ROLAGEM) */}
            <form onSubmit={handleSaveVehicle} className="flex-1 flex flex-col min-h-0 bg-white dark:bg-slate-900 relative">
              <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50 dark:bg-slate-950/20 p-4 md:p-12">
                <div className="max-w-7xl mx-auto space-y-8 md:space-y-12">
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 md:gap-12 items-start">
                    
                    {/* Coluna Esquerda: Dados Gerais */}
                    <div className="space-y-8 md:space-y-10">
                      <div className="bg-white dark:bg-slate-800 p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-200 dark:border-slate-700 space-y-6 md:space-y-8 shadow-sm">
                        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 pb-4 md:pb-5">
                          <div className="w-2 md:w-2.5 h-6 md:h-7 bg-brand rounded-full"></div>
                          <h4 className="text-[10px] md:text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Informações Gerais</h4>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-8">
                          <div className="space-y-2">
                            <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Placa</label>
                            <input required className="w-full h-12 md:h-14 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl md:rounded-2xl px-5 focus:border-brand outline-none font-black text-base md:text-lg uppercase tracking-widest transition-all text-slate-900 dark:text-white" value={newPlate} onChange={e => setNewPlate(e.target.value)} placeholder="ABC1D23" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Tipo Ativo</label>
                            <select className="w-full h-12 md:h-14 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl md:rounded-2xl px-5 outline-none font-black text-sm md:text-base text-slate-700 dark:text-slate-200 focus:border-brand" value={newType} onChange={e => setNewType(e.target.value as VehicleType)}>
                              {Object.values(VehicleType).map(t => (
                                <option key={t} value={t}>
                                  {VEHICLE_TYPE_ICONS[t]} {t}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Marca</label>
                            <input required className="w-full h-12 md:h-14 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl md:rounded-2xl px-5 outline-none font-black text-sm md:text-base focus:border-brand text-slate-900 dark:text-white" value={newBrand} onChange={e => setNewBrand(e.target.value)} placeholder="Marca" />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Modelo</label>
                            <input required className="w-full h-12 md:h-14 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl md:rounded-2xl px-5 outline-none font-black text-sm md:text-base focus:border-brand text-slate-900 dark:text-white" value={newModel} onChange={e => setNewModel(e.target.value)} placeholder="Modelo" />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-5 md:gap-8 pt-2">
                           <div className="space-y-2">
                            <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Combustível</label>
                            <select className="w-full h-12 md:h-14 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl md:rounded-2xl px-5 outline-none font-black text-xs md:text-base text-slate-700 dark:text-slate-200 focus:border-brand" value={newFuelType} onChange={e => setNewFuelType(e.target.value as FuelType)}>
                              {Object.values(FuelType).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Ano</label>
                            <input type="number" required className="w-full h-12 md:h-14 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl md:rounded-2xl px-5 outline-none font-black text-sm md:text-base text-slate-700 dark:text-white focus:border-brand" value={newYear} onChange={e => setNewYear(parseInt(e.target.value))} />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Acessórios / Implementos</label>
                          <textarea className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-2xl px-5 py-4 outline-none h-24 md:h-32 resize-none text-xs md:text-sm font-bold focus:border-brand text-slate-900 dark:text-white" value={newEquipment} onChange={e => setNewEquipment(e.target.value)} placeholder="Ex: Prancha, Baú, Guindaste..." />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                          <div className="space-y-2">
                              <label className="text-xs md:text-sm font-black text-brand uppercase tracking-widest block ml-1">Base</label>
                              <div className="flex gap-2">
                                <select 
                                  className="flex-1 h-12 md:h-16 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl md:rounded-2xl px-5 outline-none font-black text-xs md:text-base text-slate-700 dark:text-slate-200 focus:border-brand transition-all" 
                                  value={newBase} 
                                  onChange={e => setNewBase(e.target.value)}
                                >
                                  <option value="">Selecione...</option>
                                  {bases.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                                </select>
                                <button type="button" onClick={() => setShowBaseManager(!showBaseManager)} className={`w-12 md:w-16 h-12 md:h-16 text-white rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-2xl shadow-lg transition-all active:scale-90 ${showBaseManager ? 'bg-rose-500 shadow-rose-500/20' : 'bg-brand shadow-brand/20'}`}>
                                  {showBaseManager ? '✕' : '⚙️'}
                                </button>
                              </div>
                          </div>
                          <div className="space-y-2">
                              <label className="text-xs md:text-sm font-black text-emerald-600 uppercase tracking-widest block ml-1">Motorista</label>
                              <select 
                                className="w-full h-12 md:h-16 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-xl md:rounded-2xl px-5 outline-none font-black text-xs md:text-base text-slate-700 dark:text-slate-200 focus:border-emerald-500 transition-all" 
                                value={newDriverId} 
                                onChange={e => setNewDriverId(e.target.value)}
                              >
                                <option value="">Selecione um Motorista...</option>
                                {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                              </select>
                          </div>
                        </div>

                        {showBaseManager && (
                          <div className="mt-4 p-5 bg-brand/5 dark:bg-brand/10 border-2 border-brand/20 rounded-[2rem] space-y-4 animate-in slide-in-from-top-4">
                              <div className="flex items-center justify-between border-b border-brand/20 pb-3">
                                <span className="text-[9px] md:text-sm font-black uppercase text-brand tracking-widest">Base Operacional</span>
                                <button type="button" onClick={() => { setBaseManagerMode('add'); setBaseNameInput(''); setBaseCountryInput('Brasil'); }} className="text-[9px] md:text-xs font-black text-emerald-600 uppercase underline decoration-2 underline-offset-4">Nova</button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <input className="w-full h-11 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 outline-none text-[10px] md:text-sm font-black focus:border-brand" placeholder="Nome" value={baseNameInput} onChange={e => setBaseNameInput(e.target.value)} />
                                <input className="w-full h-11 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl px-4 outline-none text-[10px] md:text-sm font-black focus:border-brand" placeholder="País" value={baseCountryInput} onChange={e => setBaseCountryInput(e.target.value)} />
                              </div>
                              <button type="button" onClick={handleSaveBase} className="w-full py-4 bg-emerald-600 text-white rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">
                                {baseManagerMode === 'add' ? 'Confirmar' : 'Salvar'}
                              </button>
                          </div>
                        )}
                      </div>

                      {/* Tecnologia Embarcada */}
                      <div className="bg-white dark:bg-slate-800 p-6 md:p-10 rounded-[2rem] md:rounded-[2.5rem] border border-slate-200 dark:border-slate-700 space-y-6 md:space-y-8 shadow-sm">
                        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-700 pb-4 md:pb-5">
                          <div className="w-2 md:w-2.5 h-6 md:h-7 bg-brand rounded-full"></div>
                          <h4 className="text-[10px] md:text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Tecnologia Embarcada</h4>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {[
                            { label: 'Câmera Inteligente', state: hasCobliCamera, setter: setHasCobliCamera, icon: '📷', sub: 'Dashcam HD' },
                            { label: 'Rastreador GPS', state: hasTracker, setter: setHasTracker, icon: '🛰️', sub: 'Tempo Real' },
                            { label: 'Chave Reserva', state: hasSpareKey, setter: setHasSpareKey, icon: '🔑', sub: 'Cópia Segura' }
                          ].map((item, idx) => (
                            <label key={idx} className="flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-100 dark:border-slate-700 cursor-pointer hover:border-brand/40 transition-all group">
                              <div className="flex items-center gap-4 md:gap-5">
                                <div className={`w-11 h-11 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center text-xl md:text-2xl shadow-sm transition-all ${item.state ? 'bg-brand text-white shadow-brand/20' : 'bg-white dark:bg-slate-800 text-slate-300'}`}>{item.icon}</div>
                                <div>
                                  <span className="text-[10px] md:text-sm font-black text-slate-800 dark:text-white block uppercase tracking-wide">{item.label}</span>
                                  <span className="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 block">{item.sub}</span>
                                </div>
                              </div>
                              <div className={`w-10 h-6 md:w-12 md:h-7 rounded-full p-1 transition-all ${item.state ? 'bg-brand' : 'bg-slate-300 dark:bg-slate-700'}`}>
                                <div className={`bg-white w-4 h-4 md:w-5 md:h-5 rounded-full shadow-md transition-all transform ${item.state ? 'translate-x-4 md:translate-x-5' : 'translate-x-0'}`}></div>
                                <input type="checkbox" className="hidden" checked={item.state} onChange={e => item.setter(e.target.checked)} />
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Coluna Direita: Documentação */}
                    <div className="bg-white dark:bg-slate-800 p-6 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-slate-200 dark:border-slate-700 shadow-xl min-h-[500px] md:min-h-full">
                      <DocumentManager documents={tempDocs} onUpdate={setTempDocs} vehicleType={newType} />
                    </div>
                  </div>
                </div>
              </div>

              {/* RODAPÉ FIXO (Z-INDEX 40) - INABALÁVEL NO MOBILE */}
              <div className="flex-shrink-0 px-6 md:px-12 py-5 md:py-8 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-3 md:gap-6 items-center shadow-[0_-20px_40px_rgba(0,0,0,0.1)] z-40 pb-safe">
                <button type="button" onClick={handleExitModal} className="w-full md:flex-1 h-12 md:h-16 text-slate-500 font-black uppercase tracking-widest text-[10px] md:text-xs hover:bg-rose-50 hover:text-rose-600 rounded-xl md:rounded-3xl transition-all border-2 border-slate-100 dark:border-slate-800 order-2 md:order-1">
                  Cancelar
                </button>
                <button type="submit" className="w-full md:flex-[2.5] h-12 md:h-16 bg-brand text-white font-black rounded-xl md:rounded-3xl shadow-2xl shadow-brand/30 hover:opacity-95 hover:scale-[1.01] transition-all uppercase tracking-widest text-[10px] md:text-xs active:scale-95 order-1 md:order-2">
                  {editingVehicleId ? 'Confirmar Edição' : 'Salvar Novo Veículo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE EXCLUSÃO DE VEÍCULO */}
      {vehicleToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/90 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-[2rem] md:rounded-[3rem] shadow-2xl w-full max-md p-8 md:p-12 text-center border border-slate-100 dark:border-slate-700">
            <div className="w-16 h-16 md:w-24 md:h-24 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-2xl md:rounded-[2rem] flex items-center justify-center text-4xl md:text-5xl mx-auto mb-6 md:mb-8 shadow-inner ring-4 ring-rose-50">🗑️</div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white mb-3 tracking-tight uppercase">Excluir Registro?</h3>
            <p className="text-slate-500 mb-8 md:mb-10 font-medium text-sm">Confirma a remoção permanente da placa <strong className="text-slate-900 dark:text-white font-extrabold">{vehicleToDelete.plate}</strong>?</p>
            <div className="flex flex-col gap-3 md:gap-4">
              <button onClick={confirmDelete} className="w-full py-4 md:py-5 bg-rose-600 text-white font-bold uppercase text-xs tracking-widest rounded-2xl transition-all active:scale-95">Excluir Agora</button>
              <button onClick={() => setVehicleToDelete(null)} className="w-full py-4 md:py-5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 font-bold uppercase text-xs tracking-widest rounded-2xl transition-all">Manter Registro</button>
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR MOBILE */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 p-2 flex justify-around items-center z-50 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] pb-safe">
        {[
          { id: 'dashboard', icon: '📊' },
          { id: 'fleet', icon: '🚛' },
          { id: 'drivers', icon: '👤' },
          { id: 'alerts', icon: '🔔' },
          { id: 'settings', icon: '⚙️' }
        ].map(tab => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id)} 
            className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all ${activeTab === tab.id ? 'text-brand bg-brand/10 shadow-inner scale-110' : 'text-slate-400 opacity-60'}`}
          >
            <span className="text-xl leading-none">{tab.icon}</span>
            <span className={`text-[7px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'opacity-100' : 'opacity-0'}`}>
              {t[tab.id]?.split(' ')[0]}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
