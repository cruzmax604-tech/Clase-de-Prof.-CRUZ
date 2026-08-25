import { AttendanceRecord, AttendanceStatus } from '../types';

export const MASTER_PASSWORD = 'Marcos2026';
const STORAGE_KEY = 'asistencias';

export function getStoredRecords(): AttendanceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item, idx) => ({
        id: item.id || `rec-${Date.now()}-${idx}`,
        nombre: item.nombre || '',
        curso: item.curso || '5to B',
        fecha: item.fecha || new Date().toLocaleDateString('es-ES'),
        hora: item.hora || new Date().toLocaleTimeString('es-ES'),
        estado: (item.estado as AttendanceStatus) || 'PRESENTE',
        timestamp: item.timestamp || Date.now() - idx * 1000,
        nota: item.nota || '',
      }));
    }
    return [];
  } catch (err) {
    console.error('Error loading attendance records from localStorage', err);
    return [];
  }
}

export function saveStoredRecords(records: AttendanceRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.error('Error saving attendance records', err);
  }
}

export function exportToCSV(records: AttendanceRecord[], fileName = 'Asistencia_5toB.csv'): { success: boolean; count: number } {
  if (!records || records.length === 0) {
    return { success: false, count: 0 };
  }

  // Prepend UTF-8 BOM (\uFEFF) so Excel opens accents, ñ and special characters properly
  let csv = '\uFEFFNombre,Curso,Fecha,Hora,Estado\n';

  records.forEach((a) => {
    const cleanNombre = (a.nombre || '').replace(/"/g, '""');
    const cleanCurso = (a.curso || '').replace(/"/g, '""');
    const cleanFecha = (a.fecha || '').replace(/"/g, '""');
    const cleanHora = (a.hora || '').replace(/"/g, '""');
    const cleanEstado = (a.estado || '').replace(/"/g, '""');

    csv += `"${cleanNombre}","${cleanCurso}","${cleanFecha}","${cleanHora}","${cleanEstado}"\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { success: true, count: records.length };
}

export function getTodayDateString(): string {
  return new Date().toLocaleDateString('es-ES');
}

export function getAttendanceStatusForCurrentTime(): { status: AttendanceStatus; isTardy: boolean; message: string } {
  const currentHour = new Date().getHours();
  const currentMinute = new Date().getMinutes();
  
  // Cutoff is 9:00 AM (hours < 9 is PRESENTE, >= 9 is TARDANZA)
  if (currentHour < 9) {
    return {
      status: 'PRESENTE',
      isTardy: false,
      message: 'Ingreso puntual (Antes de las 9:00 AM)',
    };
  } else {
    return {
      status: 'TARDANZA',
      isTardy: true,
      message: 'Ingreso tardío (A partir de las 9:00 AM)',
    };
  }
}
