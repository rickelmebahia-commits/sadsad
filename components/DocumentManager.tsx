
import React, { useState } from 'react';
import { VehicleDocument, DocumentType } from '../types';
import { COLORS } from '../constants';

interface DocumentManagerProps {
  documents: VehicleDocument[];
  onUpdate: (docs: VehicleDocument[]) => void;
  vehicleType: string;
}

const getDateStatus = (dateStr: string) => {
  if (!dateStr) return 'none';
  
  const [year, month, day] = dateStr.split('-').map(Number);
  const expiryDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const thirtyDaysFromNow = new Date(today);
  thirtyDaysFromNow.setDate(today.getDate() + 30);

  if (expiryDate < today) return 'expired';
  if (expiryDate <= thirtyDaysFromNow) return 'warning';
  return 'valid';
};

const formatDateToDisplay = (dateStr: string) => {
  if (!dateStr || dateStr.length < 10) return null;
  
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  
  if (isNaN(date.getTime())) return null;

  return date.toLocaleDateString('pt-BR', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  });
};

export const DocumentManager: React.FC<DocumentManagerProps> = ({ documents, onUpdate, vehicleType }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newType, setNewType] = useState<string>(DocumentType.CRLV);
  const [newDate, setNewDate] = useState('');
  
  const [hasART, setHasART] = useState(false);
  const [isGuindauto, setIsGuindauto] = useState(false);
  const [isHidroelevador, setIsHidroelevador] = useState(false);

  const [editingDoc, setEditingDoc] = useState<VehicleDocument | null>(null);
  const [documentToDeleteId, setDocumentToDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setIsAdding(false);
    setNewType(DocumentType.CRLV);
    setNewDate('');
    setHasART(false);
    setIsGuindauto(false);
    setIsHidroelevador(false);
  };

  const addDocument = () => {
    if (!newDate) return;

    const newDoc: VehicleDocument = {
      id: Math.random().toString(36).substr(2, 9),
      type: newType,
      expiryDate: newDate,
      status: getDateStatus(newDate) as any,
      hasART: [DocumentType.LAUDO_NR12, DocumentType.ENSAIO_ACUSTICO, DocumentType.ENSAIO_ELETRICO, DocumentType.ENSAIO_DIELETICO].includes(newType as DocumentType) ? hasART : undefined,
      isGuindauto: newType === DocumentType.CHECKLIST_EQUIPAMENTO ? isGuindauto : undefined,
      isHidroelevador: newType === DocumentType.CHECKLIST_EQUIPAMENTO ? isHidroelevador : undefined,
    };
    onUpdate([...documents, newDoc]);
    resetForm();
  };

  const saveEditedDoc = () => {
    if (!editingDoc || !editingDoc.expiryDate) return;
    const updatedDoc = {
      ...editingDoc,
      status: getDateStatus(editingDoc.expiryDate) as any
    };
    onUpdate(documents.map(d => d.id === editingDoc.id ? updatedDoc : d));
    setEditingDoc(null);
  };

  const confirmRemoveDocument = () => {
    if (documentToDeleteId) {
      onUpdate(documents.filter(d => d.id !== documentToDeleteId));
      setDocumentToDeleteId(null);
    }
  };

  const isEquipmentChecklist = newType === DocumentType.CHECKLIST_EQUIPAMENTO;
  const isLaudoWithART = [DocumentType.LAUDO_NR12, DocumentType.ENSAIO_ACUSTICO, DocumentType.ENSAIO_ELETRICO, DocumentType.ENSAIO_DIELETICO].includes(newType as DocumentType);

  return (
    <div className="flex flex-col h-full space-y-6 md:space-y-8 relative">
      <style>{`
        /* Ajuste para facilitar a digitação no mobile */
        @media screen and (max-width: 768px) {
          .typing-date-field {
            font-size: 16px !important;
          }
        }
      `}</style>

      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-4 md:pb-6">
        <div>
          <h4 className="text-[10px] md:text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">Controle de Documentos</h4>
          <p className="text-[9px] md:text-[10px] text-slate-400 font-bold mt-1 uppercase">Vencimentos e Validades</p>
        </div>
        {!isAdding && (
          <button 
            type="button"
            onClick={() => setIsAdding(true)}
            className="text-[10px] md:text-[11px] font-black bg-brand text-white px-4 md:px-6 py-2.5 md:py-3.5 rounded-xl md:rounded-2xl transition-all shadow-lg uppercase tracking-widest active:scale-95"
          >
            + Add
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-slate-50 dark:bg-slate-900/50 p-6 md:p-8 rounded-[2rem] border-2 border-brand/20 shadow-xl space-y-5 md:space-y-6 animate-in fade-in zoom-in-95">
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Tipo de Documento</label>
              <select 
                className="w-full h-12 md:h-14 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-xl md:rounded-2xl px-4 text-xs md:text-sm outline-none font-black text-slate-800 dark:text-white focus:border-brand transition-all" 
                value={newType} 
                onChange={e => setNewType(e.target.value)}
              >
                {Object.values(DocumentType).map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {isEquipmentChecklist && (
              <div className="space-y-3 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-[9px] font-black text-brand uppercase tracking-widest mb-2">Especificação do Equipamento</p>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    type="button"
                    onClick={() => { setIsGuindauto(!isGuindauto); if(!isGuindauto) setIsHidroelevador(false); }}
                    className={`py-3 px-2 rounded-xl border-2 text-[11px] font-black uppercase transition-all flex items-center justify-center gap-2 ${isGuindauto ? 'bg-brand border-brand text-white shadow-lg' : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-700 text-slate-400'}`}
                  >
                    🏗️ Guindauto
                  </button>
                  <button 
                    type="button"
                    onClick={() => { setIsHidroelevador(!isHidroelevador); if(!isHidroelevador) setIsGuindauto(false); }}
                    className={`py-3 px-2 rounded-xl border-2 text-[11px] font-black uppercase transition-all flex items-center justify-center gap-2 ${isHidroelevador ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-700 text-slate-400'}`}
                  >
                    🪜 Hidroelevador
                  </button>
                </div>
              </div>
            )}

            {isLaudoWithART && (
              <label className="flex items-center gap-3 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={hasART} 
                  onChange={e => setHasART(e.target.checked)}
                  className="w-5 h-5 rounded accent-brand"
                />
                <span className="text-[10px] font-black text-slate-700 dark:text-slate-200 uppercase tracking-widest">Possui ART Vinculada</span>
              </label>
            )}

            <div className="space-y-2">
              <label className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest block ml-1">Data de Expiração</label>
              <input 
                type="date" 
                className="typing-date-field w-full h-12 md:h-16 bg-white dark:bg-slate-800 border-2 border-brand/30 rounded-xl md:rounded-2xl px-5 font-black text-sm md:text-lg outline-none text-slate-900 dark:text-white block focus:border-brand transition-all" 
                value={newDate} 
                onChange={e => setNewDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={resetForm} className="flex-1 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-rose-600 transition-colors">Fechar</button>
            <button 
              type="button" 
              onClick={addDocument} 
              disabled={!newDate}
              className={`flex-[2] py-4 rounded-xl md:rounded-2xl text-[10px] md:text-[11px] font-black uppercase tracking-widest transition-all ${newDate ? 'bg-brand text-white shadow-xl shadow-brand/20' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
            >
              Vincular Data
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 space-y-4 md:space-y-5 overflow-y-auto pr-1 custom-scrollbar">
        {documents.map(doc => {
          const formatted = formatDateToDisplay(doc.expiryDate);
          return (
            <div key={doc.id} className={`flex items-center justify-between p-5 md:p-6 bg-white dark:bg-slate-800/50 border-2 rounded-[1.5rem] md:rounded-[2.5rem] transition-all ${
              doc.status === 'na' 
                ? 'opacity-40 grayscale border-slate-100 bg-slate-50' 
                : 'border-slate-50 dark:border-slate-700 shadow-sm'
            }`}>
              <div className="flex items-center gap-4 md:gap-6 flex-1 min-w-0">
                <div className={`w-1.5 md:w-2.5 h-12 md:h-14 rounded-full ${doc.status === 'na' ? 'bg-slate-300' : (COLORS[doc.status] || '').split(' ')[0]}`}></div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[11px] md:text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight truncate">{doc.type}</p>
                    {doc.isGuindauto && <span className="text-[10px] bg-brand/10 text-brand px-1.5 py-0.5 rounded font-black">GUINDAUTO</span>}
                    {doc.isHidroelevador && <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded font-black">HIDROELEVADOR</span>}
                    {doc.hasART && <span className="text-[10px] bg-amber-500/10 text-amber-600 px-1.5 py-0.5 rounded font-black">ART OK</span>}
                  </div>
                  <div 
                    onClick={() => setEditingDoc({ ...doc })}
                    className="flex items-center gap-2 mt-1.5 cursor-pointer hover:opacity-70 transition-opacity w-fit"
                  >
                    <span className="text-[16px] md:text-[18px]">📅</span>
                    <span className={`text-[9px] md:text-xs font-black px-2.5 py-1 rounded-full ${COLORS[doc.status]}`}>
                      {doc.status === 'na' ? 'N/A' : formatted}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 md:gap-3 ml-3 flex-shrink-0">
                <button 
                  type="button" 
                  onClick={() => setEditingDoc({ ...doc })}
                  className="w-9 h-9 md:w-12 md:h-12 flex items-center justify-center text-slate-400 hover:text-brand rounded-xl transition-all border-2 border-slate-100 dark:border-slate-700 active:scale-90"
                >
                  <span className="text-sm md:text-lg">✎</span>
                </button>
                <button type="button" onClick={() => setDocumentToDeleteId(doc.id)} className="w-9 h-9 md:w-12 md:h-12 flex items-center justify-center text-slate-300 hover:text-rose-600 rounded-xl transition-all border-2 border-slate-100 dark:border-slate-700 active:scale-90">
                  <span className="text-sm md:text-lg">✕</span>
                </button>
              </div>
            </div>
          );
        })}

        {documents.length === 0 && !isAdding && (
          <div className="py-20 md:py-32 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] md:rounded-[3rem] text-center flex flex-col items-center justify-center space-y-4">
            <span className="text-5xl opacity-20">📁</span>
            <p className="text-[10px] md:text-xs text-slate-400 font-black uppercase tracking-[0.3em]">Lista de Documentos Vazia</p>
          </div>
        )}
      </div>

      {editingDoc && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-8 md:p-10 max-w-lg w-full space-y-6 border-4 border-brand/10">
            <div className="flex items-center justify-between">
              <h3 className="text-lg md:text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight">Novo Vencimento</h3>
              <span className="text-[10px] font-black text-brand bg-brand/10 px-3 py-1 rounded-full">{editingDoc.type}</span>
            </div>
            <input 
              type="date" 
              className="typing-date-field w-full h-14 md:h-16 bg-slate-50 dark:bg-slate-800 border-2 border-brand/20 rounded-2xl px-5 font-black text-base md:text-lg outline-none text-slate-900 dark:text-white block focus:border-brand" 
              value={editingDoc.expiryDate} 
              onChange={e => setEditingDoc({ ...editingDoc, expiryDate: e.target.value })} 
            />
            <div className="flex gap-4">
              <button type="button" onClick={() => setEditingDoc(null)} className="flex-1 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Sair</button>
              <button type="button" onClick={saveEditedDoc} className="flex-[2] py-4 bg-brand text-white font-black uppercase text-[10px] rounded-2xl shadow-xl active:scale-95 transition-all">Atualizar Documento</button>
            </div>
          </div>
        </div>
      )}

      {documentToDeleteId && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl p-8 max-sm w-full text-center border-4 border-rose-500/10">
            <div className="text-4xl mb-4">🗑️</div>
            <h3 className="text-base font-black text-slate-900 dark:text-white mb-6 uppercase tracking-tight">Excluir este documento?</h3>
            <div className="flex gap-3">
              <button type="button" onClick={confirmRemoveDocument} className="flex-1 py-4 bg-rose-600 text-white font-black uppercase text-[9px] rounded-xl shadow-lg active:scale-95 transition-all">Remover</button>
              <button type="button" onClick={() => setDocumentToDeleteId(null)} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 font-black uppercase text-[9px] rounded-xl active:scale-95 transition-all">Manter</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
