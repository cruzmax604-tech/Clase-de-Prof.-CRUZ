import React, { useState } from 'react';
import { Search, Filter, Download, Trash2, ArrowLeft, Calendar, UserCheck, AlertCircle, FileSpreadsheet } from 'lucide-react';
import { AttendanceRecord, AttendanceStatus } from '../types';

interface RecordsTableProps {
  records: AttendanceRecord[];
  onDeleteRecord: (id: string) => void;
  onDownloadExcel: () => void;
  onBackToRegistration: () => void;
}

export const RecordsTable: React.FC<RecordsTableProps> = ({
  records,
  onDeleteRecord,
  onDownloadExcel,
  onBackToRegistration,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('TODOS');
  const [dateFilter, setDateFilter] = useState<string>('');

  // Extract unique dates for filtering
  const uniqueDates = Array.from(new Set(records.map((r) => r.fecha)));

  const filteredRecords = records.filter((rec) => {
    const matchesSearch =
      rec.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.curso.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'TODOS' || rec.estado === statusFilter;
    const matchesDate = !dateFilter || rec.fecha === dateFilter;
    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <div className="w-full space-y-5">
      {/* Top Bar Navigation */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          type="button"
          id="back-to-form-btn"
          onClick={onBackToRegistration}
          className="btn-glass-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Registro</span>
        </button>

        <button
          type="button"
          id="download-excel-table-btn"
          onClick={onDownloadExcel}
          className="btn-glass-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs uppercase tracking-wider font-extrabold"
        >
          <Download className="w-4 h-4" />
          <span>Descargar Excel (CSV)</span>
        </button>
      </div>

      {/* Main Glass Table Container */}
      <div className="glass p-6 sm:p-8 overflow-hidden">
        <div className="pb-5 border-b border-white/15">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-white/60 text-[10px] uppercase font-bold tracking-widest mb-0.5">
                Base de Datos
              </div>
              <h2 className="text-2xl font-black text-white flex items-center gap-2.5">
                <FileSpreadsheet className="w-6 h-6 text-white/80" />
                <span>Historial de Asistencia</span>
              </h2>
              <p className="text-xs text-white/60 mt-0.5">
                Mostrando {filteredRecords.length} de {records.length} registros computados
              </p>
            </div>

            {/* Filter controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search */}
              <div className="relative min-w-[200px] flex-1 sm:flex-initial">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                <input
                  type="text"
                  placeholder="Buscar estudiante..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="glass-input w-full pl-9 pr-3 py-2 text-xs"
                />
              </div>

              {/* Status filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="glass-input py-2 px-3 text-xs font-semibold"
              >
                <option value="TODOS">Todos los Estados</option>
                <option value="PRESENTE">Presentes</option>
                <option value="TARDANZA">Tardanzas</option>
              </select>

              {/* Date Filter */}
              {uniqueDates.length > 1 && (
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="glass-input py-2 px-3 text-xs font-semibold"
                >
                  <option value="">Todas las fechas</option>
                  {uniqueDates.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Table Content */}
        <div id="lista" className="overflow-x-auto mt-4 custom-scrollbar">
          {filteredRecords.length === 0 ? (
            <div className="p-12 text-center text-white/60">
              <AlertCircle className="w-10 h-10 mx-auto text-white/40 mb-2" />
              <p className="font-semibold text-white text-sm">No se encontraron registros</p>
              <p className="text-xs text-white/50 mt-1">
                {records.length === 0
                  ? 'Aún no hay estudiantes registrados en la base de datos.'
                  : 'Pruebe ajustando los filtros de búsqueda.'}
              </p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/20 text-white/80 text-[11px] font-bold uppercase tracking-wider bg-white/10">
                  <th className="py-3 px-4 rounded-l-xl">#</th>
                  <th className="py-3 px-4">Nombre del Estudiante</th>
                  <th className="py-3 px-4">Curso</th>
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Hora</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-3 text-center rounded-r-xl">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-xs text-white/90">
                {filteredRecords.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-white/10 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono text-white/50">
                      {index + 1}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white text-sm">
                      {item.nombre}
                    </td>
                    <td className="py-3.5 px-4 text-white/80">
                      {item.curso}
                    </td>
                    <td className="py-3.5 px-4 text-white/70 whitespace-nowrap font-mono text-xs">
                      {item.fecha}
                    </td>
                    <td className="py-3.5 px-4 text-white/70 whitespace-nowrap font-mono text-xs">
                      {item.hora}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`status-badge inline-flex items-center ${
                          item.estado === 'PRESENTE' ? 'badge-present' : 'badge-late'
                        }`}
                      >
                        {item.estado}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`¿Eliminar registro de ${item.nombre}?`)) {
                            onDeleteRecord(item.id);
                          }
                        }}
                        className="p-1.5 text-white/40 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition-colors cursor-pointer"
                        title="Eliminar registro"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
