
import React from 'react';

export const COLORS = {
  valid: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-100 text-amber-700 border-amber-200',
  expired: 'bg-rose-100 text-rose-700 border-rose-200',
  na: 'bg-slate-100 text-slate-500 border-slate-200',
};

export const VEHICLE_TYPE_ICONS: Record<string, string> = {
  'CAMINHÃO': '🚛',
  'CAMINHONETE': '🛻',
  'CARRETA': '🚜',
  'CARRO': '🚗',
  'COMPRESSOR DE AR': '💨',
  'ESCAVADERIA': '🏗️',
  'MICRO ÔNIBUS': '🚌',
  'MINI ESCAVADEIRA': '🚜',
  'MINI PULLER': '⚙️',
  'PERFURATRIZ': '🔨',
  'PULLER': '⛓️',
  'FREIO': '🛑',
  'PULLER E FREIO': '🛠️',
  'REBOQUE': '🪝',
  'RETROESCAVADEIRA': '🏗️',
  'TRATOR': '🚜',
  'VALETEDEIRA': '⛏️',
  'VAN': '🚐',
};

export const MANDATORY_DOCS: Record<string, string[]> = {
  'DEFAULT': ['Licenciamento (CRLV)', 'Seguro'],
  'CAMINHÃO': ['Licenciamento (CRLV)', 'Seguro', 'ANTT', 'Cronotacógrafo'],
  'MICRO ÔNIBUS': ['Licenciamento (CRLV)', 'Seguro', 'Cronotacógrafo'],
};
