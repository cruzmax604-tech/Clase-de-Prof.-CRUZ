import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  Clock, 
  Percent, 
  ArrowLeft, 
  Download, 
  Trash2, 
  PlusCircle, 
  FileSpreadsheet,
  AlertTriangle,
  CalendarCheck,
  CheckCircle,
  HelpCircle,
  X
} from 'lucide-react';
import { AttendanceRecord, AttendanceStatus } from '../types';
import { getTodayDateString } from '../utils/storage';

interface TeacherPanelProps {
  records: AttendanceRecord[];
  onBackToRegistration: () => void;
  onDownloadExcel: () => void;
  onClearAllRecords: () => void;
  onAddManualRecord: (record: Omit<AttendanceRecord, 'id' | 'timestamp'>) => void;
}

export const TeacherPanel: React.FC<TeacherPanelProps> = ({
  records,
  onBackToRegistration,
  onDownloadExcel,
  onClearAllRecords,
  onAddManualRecord,
}) => {
  const [filterTodayOnly, setFilterTodayOnly] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualCurso, setManualCurso] = useState('5to B');
  const [manualEstado, setManualEstado] = useState<AttendanceStatus>('PRESENTE');
  const [manualHora, setManualHora] = useState('');

  const todayStr = getTodayDateString();
  const currentDataset = filterTodayOnly
    ? records.filter((r) => r.fecha === todayStr)
    : records;

  const total = currentDataset.length;
  const presentes = currentDataset.filter((r) => r.estado === 'PRESENTE').length;
  const tardanzas = currentDataset.filter((r) => r.estado === 'TARDANZA').length;
  const puntualidadPct = total > 0 ? Math.round((presentes / total) * 100) : 100;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim() || !manualCurso.trim()) return;

    const now = new Date();
    onAddManualRecord({
      nombre: manualName.trim(),
      curso: manualCurso.trim(),
      fecha: todayStr,
      hora: manualHora || now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      estado: manualEstado,
    });

    setManualName('');
    setShowAddModal(false);
  };

  return (
    <div className="w-full space-y-5">
      {/* Top Bar Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          type="button"
          id="back-from-panel-btn"
          onClick={onBackToRegistration}
          className="btn-glass-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Registro</span>
        </button>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setFilterTodayOnly(!filterTodayOnly)}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
              filterTodayOnly
                ? 'bg-white text-indigo-700 border-white shadow-md'
                : 'btn-glass-secondary'
            }`}
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>{filterTodayOnly ? 'Filtro: Solo Hoy' : 'Ver Todos los Días'}</span>
          </button>

          <button
            type="button"
            id="panel-download-excel-btn"
            onClick={onDownloadExcel}
            className="btn-glass-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold uppercase tracking-wider"
          >
            <Download className="w-3.5 h-3.5" />
            <span>📥 Exportar Excel</span>
          </button>
        </div>
      </div>

      {/* Panel del Maestro Glass Container */}
      <div id="panel" className="glass p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/15">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-white rounded-lg text-xs font-bold mb-2 border border-white/20">
              <Users className="w-3.5 h-3.5" />
              <span>Gestión Docente • Aula 5to B</span>
            </div>
            <h2 className="text-3xl font-black text-white">Panel del Maestro</h2>
            <p className="text-xs text-white/60 mt-0.5">
              Métricas de puntualidad, supervisión en tiempo real y gestión de registros
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn-glass-secondary px-3.5 py-2 text-xs font-bold flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Registro Manual</span>
            </button>

            {records.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('¿Está seguro de eliminar TODOS los registros de asistencia? Esta acción no se puede deshacer.')) {
                    onClearAllRecords();
                  }
                }}
                className="px-3.5 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-400/40 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                title="Limpiar base de datos"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Vaciar Todo</span>
              </button>
            )}
          </div>
        </div>

        {/* 3 Core Metric Cards matching Frosted Theme */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          {/* Total Registros */}
          <div className="glass-card p-5">
            <div className="flex items-center justify-between text-white/60 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total Registros</span>
              <div className="p-2 bg-white/10 rounded-xl text-white">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-white">{total}</div>
            <p className="text-xs text-white/50 mt-1">Estudiantes computados</p>
          </div>

          {/* Presentes */}
          <div className="glass-card p-5 border-emerald-400/30">
            <div className="flex items-center justify-between text-emerald-300 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Presentes</span>
              <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-emerald-300">{presentes}</div>
            <p className="text-xs text-emerald-200/70 mt-1">
              {total > 0 ? `${Math.round((presentes / total) * 100)}% del total` : 'Sin registros'}
            </p>
          </div>

          {/* Tardanzas */}
          <div className="glass-card p-5 border-amber-400/30">
            <div className="flex items-center justify-between text-amber-300 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Tardanzas</span>
              <div className="p-2 bg-amber-500/20 text-amber-300 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-black text-amber-300">{tardanzas}</div>
            <p className="text-xs text-amber-200/70 mt-1">
              {total > 0 ? `${Math.round((tardanzas / total) * 100)}% del total` : '0 incidencias'}
            </p>
          </div>
        </div>

        {/* Breakdown & Rules Card */}
        <div className="mt-6 p-4 glass-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-white/80">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-white/70 shrink-0" />
            <span>
              <strong>Regla de Asistencia:</strong> Ingresos antes de las <strong>9:00 AM</strong> se catalogan como <strong>PRESENTE</strong>. A partir de las 9:00 AM como <strong>TARDANZA</strong>.
            </span>
          </div>
          <div className="font-mono bg-white/15 px-3 py-1 rounded-xl border border-white/20 text-white font-bold whitespace-nowrap">
            Tasa de Puntualidad: {puntualidadPct}%
          </div>
        </div>

        {/* List of Tardiness */}
        {tardanzas > 0 && (
          <div className="mt-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-300" />
              <span>Estudiantes con Tardanza ({tardanzas})</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentDataset
                .filter((r) => r.estado === 'TARDANZA')
                .map((r) => (
                  <div
                    key={r.id}
                    className="p-3.5 glass-card border-amber-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{r.nombre}</div>
                      <div className="text-[11px] text-white/60 font-mono">
                        {r.fecha} • {r.hora}
                      </div>
                    </div>
                    <span className="status-badge badge-late">
                      Tardanza
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal for adding a manual record */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md glass p-6 sm:p-7 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-white/15 mb-4">
              <h3 className="text-lg font-bold text-white">Registro Manual de Asistencia</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-white/60 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase text-white/80 mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Ej. Sofía Morales"
                  className="glass-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-white/80 mb-1">Curso</label>
                <input
                  type="text"
                  required
                  value={manualCurso}
                  onChange={(e) => setManualCurso(e.target.value)}
                  className="glass-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-white/80 mb-1">Estado</label>
                  <select
                    value={manualEstado}
                    onChange={(e) => setManualEstado(e.target.value as AttendanceStatus)}
                    className="glass-input w-full px-3 py-2.5 text-xs font-semibold"
                  >
                    <option value="PRESENTE">PRESENTE</option>
                    <option value="TARDANZA">TARDANZA</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-white/80 mb-1">Hora (Opcional)</label>
                  <input
                    type="time"
                    value={manualHora}
                    onChange={(e) => setManualHora(e.target.value)}
                    className="glass-input w-full px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-glass-secondary px-4 py-2 text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-glass-primary px-5 py-2 text-xs uppercase font-extrabold tracking-wider"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
