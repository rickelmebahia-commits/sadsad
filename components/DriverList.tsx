
import React, { useState } from 'react';
import { Driver, Vehicle, OperationalBase } from '../types';
import { VEHICLE_TYPE_ICONS } from '../constants';
import ExcelJS from 'exceljs';

interface DriverListProps {
  drivers: Driver[];
  vehicles: Vehicle[];
  bases: OperationalBase[];
  onAdd: (driver: Driver) => void;
  onUpdate: (driver: Driver) => void;
  onDelete: (id: string) => void;
  language: string;
}

export const DriverList: React.FC<DriverListProps> = ({ drivers, vehicles, bases, onAdd, onUpdate, onDelete, language }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');

  const resetForm = () => {
    setName('');
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const driverData: Driver = {
      id: editingId || Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      status: 'active'
    };

    if (editingId) {
      onUpdate(driverData);
    } else {
      onAdd(driverData);
    }
    resetForm();
  };

  const handleEdit = (driver: Driver) => {
    setEditingId(driver.id);
    setName(driver.name);
    setIsModalOpen(true);
  };

  const getAssignedVehicle = (driverId: string) => {
    return vehicles.find(v => v.driverId === driverId);
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Lista de Condutores');

    // --- TÍTULO ---
    worksheet.mergeCells('A1:F1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = 'RELAÇÃO DE CONDUTORES E VÍNCULOS - FROTA CONTREL';
    titleCell.font = { name: 'Arial Black', size: 14, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 40;

    // --- CABEÇALHOS ---
    worksheet.getRow(2).values = ['NOME DO CONDUTOR', 'BASE (VINCULADA AO VEÍCULO)', 'STATUS', 'PLACA VINCULADA', 'TIPO VEÍCULO', 'MODELO VEÍCULO'];
    worksheet.columns = [
      { key: 'name', width: 40 },
      { key: 'base', width: 30 },
      { key: 'status', width: 15 },
      { key: 'plate', width: 20 },
      { key: 'type', width: 20 },
      { key: 'model', width: 30 },
    ];

    const headerRow = worksheet.getRow(2);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = { bottom: { style: 'medium', color: { argb: 'FF334155' } } };
    });
    headerRow.height = 30;

    // --- DADOS ---
    drivers.forEach((d, index) => {
      const assignedVehicle = getAssignedVehicle(d.id);
      const row = worksheet.addRow({
        name: d.name,
        base: assignedVehicle ? (assignedVehicle.base || 'SEM BASE') : 'SEM VÍNCULO',
        status: d.status === 'active' ? 'ATIVO' : 'INATIVO',
        plate: assignedVehicle ? assignedVehicle.plate : '---',
        type: assignedVehicle ? assignedVehicle.type : '---',
        model: assignedVehicle ? `${assignedVehicle.brand} ${assignedVehicle.model}` : '---'
      });

      row.height = 28;
      row.alignment = { vertical: 'middle', horizontal: 'left' };

      if (index % 2 === 0) {
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      }

      // Estilo Status
      const statusCell = row.getCell('status');
      statusCell.alignment = { vertical: 'middle', horizontal: 'center' };
      statusCell.font = { bold: true, color: { argb: d.status === 'active' ? 'FF047857' : 'FFBE123C' } };

      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
        };
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `FROTA_CONTREL_Condutores_Sincronizados_${new Date().toISOString().split('T')[0]}.xlsx`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">Motoristas</h2>
          <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Sincronizado com Registro de Frota</p>
        </div>
        
        <div className="grid grid-cols-2 md:flex gap-3 md:gap-4 w-full md:w-auto">
          <button 
            onClick={handleExportExcel}
            className="w-full md:w-auto px-4 md:px-6 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-[9px] md:text-[10px] uppercase tracking-widest hover:bg-emerald-700 shadow-xl shadow-emerald-600/20 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <span className="text-lg md:text-xl">📊</span>
            Excel
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full md:w-auto px-4 md:px-8 py-4 bg-brand text-white rounded-2xl font-bold text-[9px] md:text-xs uppercase tracking-widest hover:opacity-90 shadow-xl shadow-brand/20 transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <span>+</span>
            Motorista
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-slate-400 uppercase text-[10px] font-bold tracking-widest">
                <th className="px-8 py-6">Nome do Condutor</th>
                <th className="px-8 py-6">Vínculo (Veículo / Base)</th>
                <th className="px-8 py-6 text-center">Gerenciamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {drivers.length > 0 ? drivers.map(driver => {
                const assignedVehicle = getAssignedVehicle(driver.id);
                const vehicleBase = assignedVehicle?.base;
                
                return (
                  <tr key={driver.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group">
                    <td className="px-8 py-8">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-brand/10 text-brand rounded-[1.25rem] flex items-center justify-center text-2xl font-black shadow-inner">
                          {driver.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-black text-slate-900 dark:text-white uppercase tracking-tight text-lg leading-none">{driver.name}</div>
                          <div className="mt-2 flex items-center gap-1.5">
                            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${driver.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                              {driver.status === 'active' ? 'Ativo' : 'Inativo'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      {assignedVehicle ? (
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 w-fit group-hover:border-brand/30 transition-all">
                            <span className="text-2xl">{VEHICLE_TYPE_ICONS[assignedVehicle.type] || '🚗'}</span>
                            <div>
                              <p className="text-sm font-black text-slate-900 dark:text-white uppercase leading-none">{assignedVehicle.plate}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{assignedVehicle.brand} {assignedVehicle.model}</p>
                            </div>
                          </div>
                          
                          {vehicleBase ? (
                            <div className="flex flex-col gap-1">
                               <span className="text-[10px]">📍</span>
                               <span className="text-[9px] font-black text-brand uppercase tracking-widest bg-brand/5 px-2 py-1 rounded-lg border border-brand/10">{vehicleBase}</span>
                            </div>
                          ) : (
                            <span className="text-[9px] font-black text-slate-300 uppercase italic">Sem Base Definida</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest italic">-- Aguardando Vínculo em Frota --</span>
                      )}
                    </td>
                    <td className="px-8 py-8">
                      <div className="flex items-center justify-center gap-4">
                        <button onClick={() => handleEdit(driver)} className="w-12 h-12 flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-2xl text-brand text-xl border-2 border-slate-100 dark:border-slate-700 hover:bg-brand hover:text-white transition-all shadow-sm active:scale-90">✎</button>
                        <button onClick={() => onDelete(driver.id)} className="w-12 h-12 flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-2xl text-rose-500 text-xl border-2 border-slate-100 dark:border-slate-700 hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-90">✕</button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={3} className="py-24 text-center text-slate-400 font-bold uppercase text-xs tracking-widest opacity-40">
                    Nenhum motorista cadastrado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl w-full max-md overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="px-10 py-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                {editingId ? 'Editar Condutor' : 'Adicionar Condutor'}
              </h3>
              <button onClick={resetForm} className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-brand uppercase tracking-[0.2em] ml-1">Nome Completo</label>
                <input 
                  autoFocus
                  required 
                  className="w-full h-14 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-xl px-6 outline-none font-bold text-base text-slate-800 dark:text-white focus:border-brand transition-all" 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  placeholder="Nome do motorista..."
                />
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
                   ℹ️ A base e o veículo devem ser vinculados através da página "Gestão da Frota".
                 </p>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={resetForm} className="flex-1 py-5 text-slate-500 font-bold uppercase text-xs tracking-widest rounded-2xl hover:bg-slate-100 transition-all">Cancelar</button>
                <button type="submit" className="flex-[2] py-5 bg-brand text-white font-bold uppercase text-xs tracking-widest rounded-2xl shadow-xl shadow-brand/20 active:scale-95 transition-all">
                  {editingId ? 'Salvar Alterações' : 'Confirmar Cadastro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
