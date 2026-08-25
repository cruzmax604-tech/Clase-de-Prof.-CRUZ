import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  User, 
  GraduationCap, 
  ArrowRight, 
  Sparkles,
  Download,
  Users,
  FileSpreadsheet
} from 'lucide-react';
import { AttendanceRecord, AttendanceStatus } from '../types';
import { getAttendanceStatusForCurrentTime, getTodayDateString } from '../utils/storage';

interface AttendanceFormProps {
  records?: AttendanceRecord[];
  onRegister: (record: Omit<AttendanceRecord, 'id' | 'timestamp'>) => { success: boolean; message: string; record?: AttendanceRecord };
  onNavigateToRegistros: () => void;
  onNavigateToPanel: () => void;
  onDownloadExcel: () => void;
}

export const AttendanceForm: React.FC<AttendanceFormProps> = ({
  records = [],
  onRegister,
  onNavigateToRegistros,
  onNavigateToPanel,
  onDownloadExcel,
}) => {
  const [nombre, setNombre] = useState('');
  const [curso, setCurso] = useState('5to B');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lastRegistered, setLastRegistered] = useState<AttendanceRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Live time ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const currentStatusInfo = getAttendanceStatusForCurrentTime();

  // Metrics for quick summary
  const todayStr = getTodayDateString();
  const todayRecords = records.filter((r) => r.fecha === todayStr);
  const countPresentes = todayRecords.filter((r) => r.estado === 'PRESENTE').length;
  const countTardanzas = todayRecords.filter((r) => r.estado === 'TARDANZA').length;
  const recentList = records.slice(0, 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanNombre = nombre.trim();
    const cleanCurso = curso.trim();

    if (!cleanNombre || !cleanCurso) {
      setErrorMessage('Por favor, complete todos los campos (Nombre y Curso).');
      return;
    }

    const now = new Date();
    const fechaHoy = getTodayDateString();
    const estado: AttendanceStatus = now.getHours() < 9 ? 'PRESENTE' : 'TARDANZA';
    const hora = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const result = onRegister({
      nombre: cleanNombre,
      curso: cleanCurso,
      fecha: fechaHoy,
      hora: hora,
      estado: estado,
    });

    if (!result.success) {
      setErrorMessage(result.message);
      setLastRegistered(null);
    } else if (result.record) {
      setLastRegistered(result.record);
      setSuccessMessage('Asistencia Registrada Exitosamente');
      setNombre(''); // clear for next student
    }
  };

  return (
    <div className="w-full glass p-6 sm:p-8 flex flex-col lg:flex-row gap-8">
      {/* Left Main Form Column */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Header Info */}
          <div className="mb-6">
            <div className="text-white/70 text-xs font-bold tracking-widest uppercase mb-1">
              Registro Escolar Diario
            </div>
            <h2 className="text-white text-3xl sm:text-4xl font-extrabold tracking-tight">
              Asistencia <span className="text-white/70 font-light">5to B</span>
            </h2>
            <div className="h-1 w-20 bg-white/40 mt-3 rounded-full"></div>
          </div>

          {/* Time & Punctuality Live Bar */}
          <div className="glass-card p-3.5 px-4 mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-white/90">
              <Clock className="w-4 h-4 text-white/70" />
              <span className="font-mono text-sm font-bold">
                {currentTime.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className="text-white/40">•</span>
              <span className="text-xs text-white/70 capitalize">
                {currentTime.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })}
              </span>
            </div>

            <div
              className={`status-badge flex items-center gap-1.5 ${
                currentStatusInfo.status === 'PRESENTE' ? 'badge-present' : 'badge-late'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  currentStatusInfo.status === 'PRESENTE' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400 animate-pulse'
                }`}
              />
              <span>Puntualidad: {currentStatusInfo.status}</span>
            </div>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
            <div className="space-y-1.5">
              <label htmlFor="nombre" className="text-white/90 text-xs uppercase font-semibold ml-1 block">
                Nombre Completo del Estudiante
              </label>
              <div className="relative">
                <input
                  id="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofia Méndez Ramos"
                  className="glass-input w-full px-4 py-3 text-sm font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="curso" className="text-white/90 text-xs uppercase font-semibold ml-1 block">
                Curso / Grado Escolar
              </label>
              <div className="relative">
                <input
                  id="curso"
                  type="text"
                  value={curso}
                  onChange={(e) => setCurso(e.target.value)}
                  placeholder="5to B"
                  className="glass-input w-full px-4 py-3 text-sm font-medium"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                id="btn-registrar-asistencia"
                type="submit"
                className="btn-glass-primary w-full py-3.5 px-6 flex items-center justify-center gap-2 group text-xs uppercase tracking-wider font-extrabold"
              >
                <span>Registrar Asistencia</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            {/* Quick Action Glass Buttons */}
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <button
                id="btn-descargar-excel"
                type="button"
                onClick={onDownloadExcel}
                className="btn-glass-secondary py-2.5 px-2 text-xs flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Descargar Excel</span>
              </button>

              <button
                id="btn-ver-registros"
                type="button"
                onClick={onNavigateToRegistros}
                className="btn-glass-secondary py-2.5 px-2 text-xs flex items-center justify-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Ver Historial</span>
              </button>

              <button
                id="btn-panel-maestro"
                type="button"
                onClick={onNavigateToPanel}
                className="btn-glass-secondary py-2.5 px-2 text-xs flex items-center justify-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Panel Maestro</span>
              </button>
            </div>
          </form>

          {/* Feedback: Error Warning */}
          {errorMessage && (
            <div
              id="mensaje-error"
              className="mt-5 p-4 rounded-2xl bg-red-500/20 border border-red-400/40 text-white flex items-start gap-3 backdrop-blur-md animate-fadeIn max-w-lg"
            >
              <AlertTriangle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-red-100">Atención</h4>
                <p className="text-xs text-red-200 mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Feedback: Success Voucher */}
          {lastRegistered && (
            <div
              id="mensaje"
              className="mt-5 p-5 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-white backdrop-blur-md animate-fadeIn max-w-lg shadow-lg"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/15 mb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                  <h3 className="font-bold text-sm text-emerald-100">✅ Asistencia Registrada</h3>
                </div>
                <span
                  className={`status-badge ${
                    lastRegistered.estado === 'PRESENTE' ? 'badge-present' : 'badge-late'
                  }`}
                >
                  {lastRegistered.estado}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white/10 p-2.5 rounded-xl">
                  <span className="text-white/60 block text-[10px] uppercase font-bold">Estudiante</span>
                  <span className="font-bold text-white text-sm">{lastRegistered.nombre}</span>
                </div>
                <div className="bg-white/10 p-2.5 rounded-xl">
                  <span className="text-white/60 block text-[10px] uppercase font-bold">Curso</span>
                  <span className="font-medium text-white">{lastRegistered.curso}</span>
                </div>
                <div className="bg-white/10 p-2.5 rounded-xl">
                  <span className="text-white/60 block text-[10px] uppercase font-bold">Fecha</span>
                  <span className="font-medium text-white">{lastRegistered.fecha}</span>
                </div>
                <div className="bg-white/10 p-2.5 rounded-xl">
                  <span className="text-white/60 block text-[10px] uppercase font-bold">Hora</span>
                  <span className="font-mono font-medium text-white">{lastRegistered.hora}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-white/10 text-white/50 text-xs flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-white/60" />
          <span>Hora límite de puntualidad: 09:00 AM</span>
        </div>
      </div>

      {/* Right Sidebar: Summary Cards & Recent Activity */}
      <div className="w-full lg:w-80 flex flex-col gap-5">
        {/* Mini Panel del Maestro Card */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-bold text-sm uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-white/80" />
              <span>Resumen de Hoy</span>
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/10 text-white/70 font-mono">
              {todayStr}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-white/10 rounded-xl border border-white/10">
              <div className="text-white/60 text-[10px] font-bold uppercase mb-1">Presentes</div>
              <div className="text-white text-2xl font-black">{countPresentes}</div>
            </div>
            <div className="p-3.5 bg-white/10 rounded-xl border border-white/10">
              <div className="text-white/60 text-[10px] font-bold uppercase mb-1">Tardanzas</div>
              <div className="text-white text-2xl font-black">{countTardanzas}</div>
            </div>
          </div>
        </div>

        {/* Recent Registrations Live Stream Card */}
        <div className="glass-card flex-1 flex flex-col p-5 overflow-hidden min-h-[260px]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-bold text-xs uppercase tracking-wider">Últimos Registros</h3>
            <span className="text-white/50 text-[10px]">{records.length} totales</span>
          </div>

          <div className="space-y-3 overflow-y-auto pr-1 flex-1 custom-scrollbar max-h-64">
            {recentList.length === 0 ? (
              <div className="py-8 text-center text-white/50 text-xs">
                Aún no hay registros de asistencia en esta sesión.
              </div>
            ) : (
              recentList.map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between border-b border-white/10 pb-2.5 pt-0.5"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-white text-xs font-semibold truncate">{rec.nombre}</div>
                    <div className="text-white/50 text-[10px] font-mono">{rec.hora} • {rec.curso}</div>
                  </div>
                  <span
                    className={`status-badge shrink-0 ${
                      rec.estado === 'PRESENTE' ? 'badge-present' : 'badge-late'
                    }`}
                  >
                    {rec.estado}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
