
import React, { useState, useMemo } from 'react';
import { Vehicle, Driver } from '../types';
import { VEHICLE_TYPE_ICONS, COLORS } from '../constants';
import ExcelJS from 'exceljs';

interface VehicleListProps {
  vehicles: Vehicle[];
  drivers: Driver[];
  onEdit: (vehicle: Vehicle) => void;
  onDeleteRequest: (vehicle: Vehicle) => void;
  language: string;
}

const translations: Record<string, any> = {
  'pt-br': {
    empty: 'Sua frota está vazia',
    emptySub: 'Cadastre seus veículos para começar.',
    hIdent: 'Identificação / Condutor',
    hSpecs: 'Ano / Combustível',
    hEquip: 'Implementos',
    hTech: 'Segurança',
    hDocs: 'Documentação (Scroll ↓)',
    hActions: 'Ações',
    searchPlaceholder: 'Pesquisar placa, marca...',
    noResults: 'Nenhum veículo encontrado.',
    filterBase: 'Filtrar por Base',
    allBases: 'Bases',
    unassigned: 'Sem Motorista',
    exportExcel: 'Exportar'
  },
  'en': {
    empty: 'Your fleet is empty',
    emptySub: 'Register your vehicles to start.',
    hIdent: 'ID / Driver',
    hSpecs: 'Year / Fuel',
    hEquip: 'Equipment',
    hTech: 'Safety',
    hDocs: 'Documentation (Scroll ↓)',
    hActions: 'Actions',
    searchPlaceholder: 'Search plate...',
    noResults: 'No vehicles found.',
    filterBase: 'Filter by Base',
    allBases: 'Bases',
    unassigned: 'No Driver',
    exportExcel: 'Export'
  },
  'es': {
    empty: 'Su flota está vacía',
    emptySub: 'Registre sus vehículos para empezar.',
    hIdent: 'ID / Conductor',
    hSpecs: 'Año / Combust.',
    hEquip: 'Implementos',
    hTech: 'Seguridad',
    hDocs: 'Documentación (Scroll ↓)',
    hActions: 'Acciones',
    searchPlaceholder: 'Buscar placa...',
    noResults: 'No se encontraron vehículos.',
    filterBase: 'Filter by Base',
    allBases: 'Bases',
    unassigned: 'Sin Conductor',
    exportExcel: 'Exportar'
  }
};

const formatSafeTableDate = (dateStr: string, language: string) => {
  if (!dateStr) return "--/--/--";
  const parts = dateStr.split('-');
  if (parts.length !== 3) return "??/??/??";
  const year = parts[0].slice(-2);
  const month = parts[1];
  const day = parts[2];
  return language === 'en' ? `${month}/${day}/${year}` : `${day}/${month}/${year}`;
};

export const VehicleList: React.FC<VehicleListProps> = ({ vehicles, drivers, onEdit, onDeleteRequest, language }) => {
  const t = translations[language] || translations['pt-br'];
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBase, setSelectedBase] = useState('all');

  const bases = useMemo(() => {
    const b = new Set<string>();
    vehicles.forEach(v => { if (v.base) b.add(v.base); });
    return Array.from(b).sort();
  }, [vehicles]);

  const getDriverName = (driverId?: string) => {
    if (!driverId) return t.unassigned;
    const driver = drivers.find(d => d.id === driverId);
    return driver ? driver.name : t.unassigned;
  };

  const filteredVehicles = useMemo(() => {
    let result = vehicles;
    
    if (selectedBase !== 'all') {
      result = result.filter(v => v.base === selectedBase);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(v => {
        const driverName = getDriverName(v.driverId).toLowerCase();
        return v.plate.toLowerCase().includes(term) ||
          v.brand.toLowerCase().includes(term) ||
          v.model.toLowerCase().includes(term) ||
          (v.base && v.base.toLowerCase().includes(term)) ||
          driverName.includes(term);
      });
    }
    
    return result;
  }, [vehicles, searchTerm, selectedBase, drivers]);

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Relatório de Frota');

    // --- TÍTULO DO RELATÓRIO ---
    worksheet.mergeCells('A1:K1');
    const titleCell = worksheet.getCell('A1');
    titleCell.value = 'RELATÓRIO DE GESTÃO DE FROTA - FROTA CONTREL';
    titleCell.font = { name: 'Arial Black', size: 18, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } }; // Slate-800
    titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(1).height = 50;

    worksheet.mergeCells('A2:K2');
    const subTitleCell = worksheet.getCell('A2');
    subTitleCell.value = `Gerado em: ${new Date().toLocaleString('pt-BR')} | Total de Ativos em Relatório: ${filteredVehicles.length}`;
    subTitleCell.font = { name: 'Arial', size: 11, italic: true, color: { argb: 'FF64748B' } };
    subTitleCell.alignment = { vertical: 'middle', horizontal: 'center' };
    worksheet.getRow(2).height = 25;

    // --- CABEÇALHOS DAS COLUNAS (Ordem Atualizada conforme solicitado) ---
    worksheet.getRow(3).values = [
      'PLACA', 
      'MARCA/MODELO', 
      'ANO', 
      'TIPO', 
      'ACESSÓRIOS / IMPLEMENTOS',
      'COMBUSTÍVEL', 
      'BASE', 
      'CONDUTOR', 
      'TECNOLOGIA', 
      'DOCUMENTAÇÃO DETALHADA',
      'STATUS GERAL'
    ];
    
    worksheet.columns = [
      { key: 'plate', width: 15 },
      { key: 'model', width: 28 },
      { key: 'year', width: 10 },
      { key: 'type', width: 20 },
      { key: 'equipment', width: 35 },
      { key: 'fuel', width: 15 },
      { key: 'base', width: 20 },
      { key: 'driver', width: 25 },
      { key: 'tech', width: 25 },
      { key: 'docs', width: 65 },
      { key: 'status', width: 22 },
    ];

    const headerRow = worksheet.getRow(3);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } }; // Slate-900
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        bottom: { style: 'medium', color: { argb: 'FF334155' } },
        right: { style: 'thin', color: { argb: 'FF334155' } }
      };
    });
    headerRow.height = 35;

    // --- DADOS ---
    filteredVehicles.forEach((v, index) => {
      const driverName = getDriverName(v.driverId);
      
      let overallStatus = 'REGULAR';
      if (v.documents.some(d => d.status === 'expired')) overallStatus = 'VENCIDO';
      else if (v.documents.some(d => d.status === 'warning')) overallStatus = 'PERTO DE VENCER';

      const docsSummary = v.documents.map(d => {
        let statusLabel = 'REGULAR';
        if (d.status === 'expired') statusLabel = 'VENCIDO';
        if (d.status === 'warning') statusLabel = 'PERTO DE VENCER';
        if (d.status === 'na') statusLabel = 'N/A';
        
        const date = d.expiryDate ? d.expiryDate.split('-').reverse().join('/') : '---';
        return `[${statusLabel}] ${d.type} (${date})`;
      }).join(' | ');

      const techSummary = `${v.hasCobliCamera ? '📷 Cobli ' : ''}${v.hasTracker ? '🛰️ Rastreador ' : ''}${v.hasSpareKey ? '🔑 Reserva' : ''}`.trim() || '---';

      const row = worksheet.addRow({
        plate: v.plate,
        model: `${v.brand} ${v.model}`,
        year: v.year,
        type: v.type,
        equipment: v.equipment || '---',
        fuel: v.fuelType,
        base: v.base || '---',
        driver: driverName,
        tech: techSummary,
        docs: docsSummary,
        status: overallStatus,
      });

      row.height = 40;
      row.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
      
      if (index % 2 === 0) {
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
      }

      const statusCell = row.getCell('status');
      statusCell.alignment = { vertical: 'middle', horizontal: 'center' };
      statusCell.font = { bold: true, size: 10 };
      
      if (overallStatus === 'VENCIDO') {
        statusCell.font = { ...statusCell.font, color: { argb: 'FFBE123C' } };
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF1F2' } };
      } else if (overallStatus === 'PERTO DE VENCER') {
        statusCell.font = { ...statusCell.font, color: { argb: 'FFB45309' } };
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } };
      } else {
        statusCell.font = { ...statusCell.font, color: { argb: 'FF047857' } };
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFECFDF5' } };
      }

      row.getCell('plate').alignment = { vertical: 'middle', horizontal: 'center' };
      row.getCell('plate').font = { bold: true, color: { argb: 'FF2563EB' } };
      row.getCell('year').alignment = { vertical: 'middle', horizontal: 'center' };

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
    anchor.download = `FROTA_CONTREL_Relatorio_Frota_${new Date().toISOString().split('T')[0]}.xlsx`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  if (vehicles.length === 0) {
    return (
      <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-[2rem] border border-dashed border-slate-300 dark:border-slate-800">
        <div className="text-6xl mb-6 opacity-40">🚛</div>
        <h3 className="text-slate-800 dark:text-white font-bold text-xl uppercase tracking-tight">{t.empty}</h3>
        <p className="text-slate-500 max-w-xs mx-auto mt-2 font-medium">{t.emptySub}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-3 md:gap-4 items-stretch">
        <div className="relative group flex-1">
          <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
            <span className="text-slate-400 text-lg group-focus-within:text-brand transition-colors">🔍</span>
          </div>
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-14 md:h-16 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl pl-16 pr-6 outline-none focus:border-brand transition-all font-bold text-sm text-slate-800 dark:text-white shadow-sm placeholder:text-slate-400 placeholder:font-semibold placeholder:uppercase placeholder:tracking-widest"
          />
        </div>
        
        <div className="grid grid-cols-2 md:flex gap-3 md:gap-4">
          <div className="relative group w-full md:min-w-[180px]">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-brand text-xs">📍</span>
            </div>
            <select 
              value={selectedBase}
              onChange={(e) => setSelectedBase(e.target.value)}
              className="w-full h-14 md:h-16 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl pl-10 pr-6 outline-none focus:border-brand transition-all font-bold text-[10px] md:text-xs uppercase tracking-widest text-slate-700 dark:text-slate-200 shadow-sm appearance-none cursor-pointer"
            >
              <option value="all">{t.allBases}</option>
              {bases.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
            <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
               <span className="text-[8px]">▼</span>
            </div>
          </div>

          <button 
            onClick={handleExportExcel}
            className="w-full md:w-auto h-14 md:h-16 px-4 md:px-6 bg-emerald-600 text-white rounded-2xl flex items-center justify-center gap-2 font-black text-[9px] md:text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-95"
          >
            <span className="text-lg md:text-xl">📊</span>
            {t.exportExcel}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          {filteredVehicles.length > 0 ? (
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-900 dark:bg-black text-slate-400 uppercase text-[10px] font-bold tracking-widest border-b border-slate-800">
                  <th className="px-8 py-6">{t.hIdent}</th>
                  <th className="px-8 py-6">{t.hSpecs}</th>
                  <th className="px-8 py-6">{t.hEquip}</th>
                  <th className="px-8 py-6">{t.hTech}</th>
                  <th className="px-8 py-6">{t.hDocs}</th>
                  <th className="px-8 py-6 text-center">{t.hActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredVehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-all group">
                    <td className="px-8 py-8">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-3xl group-hover:scale-105 transition-transform shadow-sm">
                          {VEHICLE_TYPE_ICONS[vehicle.type] || '🚗'}
                        </div>
                        <div>
                          <div className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wide leading-none">{vehicle.plate}</div>
                          <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider mt-1">{vehicle.brand} {vehicle.model}</div>
                          
                          <div className="flex flex-col gap-1 mt-2">
                            {vehicle.base && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-brand text-[10px]">📍</span>
                                <span className="text-[9px] font-black text-brand uppercase tracking-tighter">{vehicle.base}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1.5">
                              <span className="text-emerald-500 text-[10px]">👤</span>
                              <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter">
                                {getDriverName(vehicle.driverId)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="font-extrabold text-slate-900 dark:text-white tracking-tight text-base mb-1">{vehicle.year}</div>
                      <div className="text-[9px] font-black bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-md uppercase tracking-widest inline-block border border-slate-200 dark:border-slate-700">
                        {vehicle.fuelType}
                      </div>
                    </td>
                    <td className="px-8 py-8 max-w-[200px]">
                      <p className="text-xs text-slate-500 font-medium truncate">{vehicle.equipment || '---'}</p>
                    </td>
                    <td className="px-8 py-8">
                      <div className="flex gap-4 items-center">
                        <div className="flex flex-col items-center gap-1 group/item">
                          <span 
                            title={vehicle.hasTracker ? "Rastreador Instalado" : "Rastreador Faltando"} 
                            className={`text-2xl transition-all ${vehicle.hasTracker ? "text-brand" : "text-rose-600 scale-110 drop-shadow-[0_0_8px_rgba(225,29,72,0.4)]"}`}
                          >
                            🛰️
                          </span>
                          {!vehicle.hasTracker && <span className="text-[7px] font-black text-rose-600 uppercase tracking-tighter">Falta</span>}
                        </div>
                        
                        <div className="flex flex-col items-center gap-1 group/item">
                          <span 
                            title={vehicle.hasCobliCamera ? "Câmera Instalada" : "Câmera Faltando"} 
                            className={`text-2xl transition-all ${vehicle.hasCobliCamera ? "text-brand" : "text-rose-600 scale-110 drop-shadow-[0_0_8px_rgba(225,29,72,0.4)]"}`}
                          >
                            📷
                          </span>
                          {!vehicle.hasCobliCamera && <span className="text-[7px] font-black text-rose-600 uppercase tracking-tighter">Falta</span>}
                        </div>

                        <div className="flex flex-col items-center gap-1 group/item">
                          <span 
                            title={vehicle.hasSpareKey ? "Chave Reserva Presente" : "Chave Reserva Faltando"} 
                            className={`text-2xl transition-all ${vehicle.hasSpareKey ? "text-brand" : "text-rose-600 scale-110 drop-shadow-[0_0_8px_rgba(225,29,72,0.4)]"}`}
                          >
                            🔑
                          </span>
                          {!vehicle.hasSpareKey && <span className="text-[7px] font-black text-rose-600 uppercase tracking-tighter">Falta</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-8 min-w-[240px]">
                      <div className="max-h-[85px] overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                        {vehicle.documents.length > 0 ? (
                          vehicle.documents.map(doc => (
                            <div key={doc.id} className="flex justify-between items-center gap-3 text-[9px] font-bold uppercase tracking-widest border-b border-slate-50 dark:border-slate-800 pb-1.5 last:border-0">
                              <span className="text-slate-400 truncate w-32" title={doc.type}>{doc.type}</span>
                              <span className={COLORS[doc.status] + ' px-2 py-0.5 rounded shadow-sm whitespace-nowrap'}>
                                {doc.status === 'na' ? 'N/A' : formatSafeTableDate(doc.expiryDate, language)}
                              </span>
                            </div>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-400 font-black italic uppercase">Sem Docs</span>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-8 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => onEdit(vehicle)} className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-brand hover:bg-brand/5 rounded-xl transition-all">
                          <span className="text-lg">✎</span>
                        </button>
                        <button onClick={() => onDeleteRequest(vehicle)} className="w-10 h-10 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all">
                          <span className="text-lg">✕</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-20 text-center">
              <div className="text-4xl mb-4">🔍</div>
              <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">{t.noResults}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
