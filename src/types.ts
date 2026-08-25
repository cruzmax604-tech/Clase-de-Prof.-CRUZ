export type AttendanceStatus = 'PRESENTE' | 'TARDANZA' | 'JUSTIFICADO';

export interface AttendanceRecord {
  id: string;
  nombre: string;
  curso: string;
  fecha: string;
  hora: string;
  estado: AttendanceStatus;
  timestamp: number;
  nota?: string;
}

export type ActiveTab = 'registro' | 'registros' | 'panel';
