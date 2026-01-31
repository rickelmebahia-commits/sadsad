
export enum VehicleType {
  CAMINHAO = 'CAMINHÃO',
  CAMINHONETE = 'CAMINHONETE',
  CARRETA = 'CARRETA',
  CARRO = 'CARRO',
  COMPRESSOR_AR = 'COMPRESSOR DE AR',
  ESCAVADERIA = 'ESCAVADERIA',
  MICRO_ONIBUS = 'MICRO ÔNIBUS',
  MINI_ESCAVADEIRA = 'MINI ESCAVADEIRA',
  MINI_PULLER = 'MINI PULLER',
  PERFURATRIZ = 'PERFURATRIZ',
  PULLER = 'PULLER',
  FREIO = 'FREIO',
  PULLER_FREIO = 'PULLER E FREIO',
  REBOQUE = 'REBOQUE',
  RETROESCAVADEIRA = 'RETROESCAVADEIRA',
  TRATOR = 'TRATOR',
  VALETEDEIRA = 'VALETEDEIRA',
  VAN = 'VAN'
}

export enum FuelType {
  FLEX = 'Flex',
  DIESEL_S10 = 'Diesel S10',
  DIESEL_S500 = 'Diesel S500',
  GASOLINA = 'Gasolina',
  ETANOL = 'Etanol',
  ELETRICO = 'Elétrico',
  HIBRIDO = 'Híbrido'
}

export enum DocumentType {
  CRLV = 'CRLV',
  CRONOTACOGRAFO = 'CRONOTACOGRAFO',
  SEGURO = 'SEGURO',
  ANTT = 'ANTT',
  CHECKLIST_EQUIPAMENTO = 'CHECKLIST EQUIPAMENTO',
  LAUDO_NR12 = 'LAUDO NR12',
  ENSAIO_ACUSTICO = 'ENSAIO ACÚSTICO',
  ENSAIO_ELETRICO = 'ENSAIO ELÉTRICO',
  ENSAIO_DIELETICO = 'ENSAIO DIELÉTICO'
}

export interface VehicleDocument {
  id: string;
  type: string;
  expiryDate: string;
  status: 'valid' | 'warning' | 'expired' | 'na';
  hasART?: boolean;
  isGuindauto?: boolean;
  isHidroelevador?: boolean;
}

export interface OperationalBase {
  id: string;
  name: string;
  country: string;
}

export interface Driver {
  id: string;
  name: string;
  status: 'active' | 'inactive';
  base?: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  brand: string;
  year: number;
  type: VehicleType;
  fuelType: FuelType;
  base?: string;
  driverId?: string;
  equipment: string;
  hasCobliCamera: boolean;
  hasTracker: boolean;
  hasSpareKey: boolean;
  documents: VehicleDocument[];
}

export interface FleetStats {
  totalVehicles: number;
  expiredDocs: number;
  warningDocs: number;
  validDocs: number;
}
