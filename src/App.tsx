/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  UserCheck, 
  ListChecks, 
  LayoutDashboard, 
  Download, 
  Lock, 
  Unlock, 
  School,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { ActiveTab, AttendanceRecord } from './types';
import { 
  getStoredRecords, 
  saveStoredRecords, 
  exportToCSV, 
  getTodayDateString 
} from './utils/storage';
import { AttendanceForm } from './components/AttendanceForm';
import { RecordsTable } from './components/RecordsTable';
import { TeacherPanel } from './components/TeacherPanel';
import { PasswordModal } from './components/PasswordModal';
import { ToastContainer, ToastMessage } from './components/Toast';

export default function App() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>('registro');
  const [isTeacherAuthenticated, setIsTeacherAuthenticated] = useState<boolean>(false);
  const [pendingTabAfterAuth, setPendingTabAfterAuth] = useState<ActiveTab | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Load records from localStorage on initial render
  useEffect(() => {
    const loaded = getStoredRecords();
    setRecords(loaded);
  }, []);

  // Save records to localStorage whenever state changes
  const updateRecords = (newRecords: AttendanceRecord[]) => {
    setRecords(newRecords);
    saveStoredRecords(newRecords);
  };

  const addToast = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Check duplicate and register attendance
  const handleRegister = (data: Omit<AttendanceRecord, 'id' | 'timestamp'>) => {
    const fechaHoy = getTodayDateString();
    
    // Check if student already registered today
    const exists = records.some(
      (a) => a.nombre.trim().toLowerCase() === data.nombre.trim().toLowerCase() && a.fecha === fechaHoy
    );

    if (exists) {
      return {
        success: false,
        message: '⚠ Ya registraste tu asistencia hoy.',
      };
    }

    const newRecord: AttendanceRecord = {
      ...data,
      id: `rec-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      timestamp: Date.now(),
    };

    const updated = [newRecord, ...records];
    updateRecords(updated);

    return {
      success: true,
      message: 'Asistencia Registrada con Éxito',
      record: newRecord,
    };
  };

  const handleDeleteRecord = (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    updateRecords(updated);
    addToast('info', 'Registro eliminado', 'La entrada ha sido removida del historial.');
  };

  const handleClearAllRecords = () => {
    updateRecords([]);
    addToast('info', 'Historial vaciado', 'Todos los registros han sido eliminados.');
  };

  const handleAddManualRecord = (data: Omit<AttendanceRecord, 'id' | 'timestamp'>) => {
    const newRecord: AttendanceRecord = {
      ...data,
      id: `manual-${Date.now()}`,
      timestamp: Date.now(),
    };
    updateRecords([newRecord, ...records]);
    addToast('success', 'Registro añadido', `Se agregó la asistencia de ${data.nombre}`);
  };

  const handleDownloadExcel = () => {
    if (records.length === 0) {
      addToast('error', 'Sin Registros', 'No hay registros de asistencia para exportar.');
      return;
    }

    const result = exportToCSV(records, 'Asistencia_5toB.csv');
    if (result.success) {
      addToast(
        'success',
        '✅ Archivo Descargado',
        `El archivo Asistencia_5toB.csv con ${result.count} registros ha sido descargado. Revise la carpeta DESCARGAS de su dispositivo.`
      );
    }
  };

  // Navigation handlers with password protection for teacher tabs
  const requestAccessTo = (targetTab: ActiveTab) => {
    if (targetTab === 'registro') {
      setActiveTab('registro');
      return;
    }

    if (isTeacherAuthenticated) {
      setActiveTab(targetTab);
    } else {
      setPendingTabAfterAuth(targetTab);
      setIsPasswordModalOpen(true);
    }
  };

  const handlePasswordSuccess = () => {
    setIsTeacherAuthenticated(true);
    setIsPasswordModalOpen(false);
    if (pendingTabAfterAuth) {
      setActiveTab(pendingTabAfterAuth);
      setPendingTabAfterAuth(null);
    }
    addToast('success', 'Acceso Concedido', 'Bienvenido al panel de administración docente.');
  };

  return (
    <div 
      className="min-h-screen text-white flex flex-col font-sans relative overflow-x-hidden selection:bg-pink-500 selection:text-white"
      style={{
        background: 'radial-gradient(circle at 10% 20%, #4f46e5 0%, #7c3aed 45%, #db2777 90%)',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Decorative ambient glowing orbs in backdrop */}
      <div className="fixed -top-32 -left-32 w-96 h-96 bg-purple-400/25 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-1/3 -right-32 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed -bottom-32 left-1/3 w-96 h-96 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none" />

      {/* Frosted Glass Header */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-4 pb-2">
        <div className="max-w-6xl mx-auto glass p-3 sm:px-6 sm:py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div 
            onClick={() => setActiveTab('registro')}
            className="flex items-center gap-3 cursor-pointer select-none group"
          >
            <div className="w-11 h-11 rounded-2xl bg-white/20 border border-white/30 backdrop-blur-md group-hover:bg-white/30 transition-all flex items-center justify-center text-white shadow-md">
              <School className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-white/70 text-[10px] font-extrabold uppercase tracking-widest">
                  Centro Educativo
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20 text-white font-bold border border-white/30">
                  2026
                </span>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-white tracking-tight leading-tight flex items-center gap-1.5">
                <span>Asistencia</span>
                <span className="text-white/80 font-light">5to B</span>
              </h1>
            </div>
          </div>

          {/* Navigation Pill Switcher */}
          <nav className="flex items-center gap-1.5 p-1.5 bg-black/20 backdrop-blur-md rounded-2xl border border-white/15 text-xs font-semibold overflow-x-auto max-w-full">
            <button
              type="button"
              id="nav-tab-registro"
              onClick={() => setActiveTab('registro')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'registro'
                  ? 'bg-white text-indigo-700 shadow-md font-bold'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Registro</span>
            </button>

            <button
              type="button"
              id="nav-tab-registros"
              onClick={() => requestAccessTo('registros')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'registros'
                  ? 'bg-white text-indigo-700 shadow-md font-bold'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <ListChecks className="w-4 h-4" />
              <span>Ver Historial</span>
              {!isTeacherAuthenticated && <Lock className="w-3 h-3 text-white/50" />}
            </button>

            <button
              type="button"
              id="nav-tab-panel"
              onClick={() => requestAccessTo('panel')}
              className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'panel'
                  ? 'bg-white text-indigo-700 shadow-md font-bold'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Panel Maestro</span>
              {!isTeacherAuthenticated && <Lock className="w-3 h-3 text-white/50" />}
            </button>

            <button
              type="button"
              id="nav-btn-descargar-excel"
              onClick={handleDownloadExcel}
              className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer font-bold"
              title="Descargar archivo Excel CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Excel</span>
            </button>

            {isTeacherAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setIsTeacherAuthenticated(false);
                  addToast('info', 'Sesión Cerrada', 'Acceso de maestro bloqueado.');
                  if (activeTab !== 'registro') setActiveTab('registro');
                }}
                className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-400/30 transition-colors"
                title="Sesión de maestro activa (Click para bloquear)"
              >
                <Unlock className="w-4 h-4" />
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col justify-center">
        {activeTab === 'registro' && (
          <AttendanceForm
            records={records}
            onRegister={handleRegister}
            onNavigateToRegistros={() => requestAccessTo('registros')}
            onNavigateToPanel={() => requestAccessTo('panel')}
            onDownloadExcel={handleDownloadExcel}
          />
        )}

        {activeTab === 'registros' && (
          <RecordsTable
            records={records}
            onDeleteRecord={handleDeleteRecord}
            onDownloadExcel={handleDownloadExcel}
            onBackToRegistration={() => setActiveTab('registro')}
          />
        )}

        {activeTab === 'panel' && (
          <TeacherPanel
            records={records}
            onBackToRegistration={() => setActiveTab('registro')}
            onDownloadExcel={handleDownloadExcel}
            onClearAllRecords={handleClearAllRecords}
            onAddManualRecord={handleAddManualRecord}
          />
        )}
      </main>

      {/* Frosted Glass Footer */}
      <footer className="px-4 sm:px-6 pb-4 pt-2">
        <div className="max-w-6xl mx-auto glass-subtle py-3 px-6 text-center text-xs text-white/70 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Servidor Activo: Registros escolares en tiempo real</span>
          </div>
          <div className="text-white/50 text-[11px]">
            Asistencia Virtual 5to B • Control de Puntualidad y Exportación
          </div>
        </div>
      </footer>

      {/* Teacher Authentication Modal (Clave: Marcos2026) */}
      <PasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => {
          setIsPasswordModalOpen(false);
          setPendingTabAfterAuth(null);
        }}
        onSuccess={handlePasswordSuccess}
        title={pendingTabAfterAuth === 'panel' ? 'Acceso al Panel del Maestro' : 'Acceso a Registros de Asistencia'}
        description="Ingrese la contraseña de seguridad para visualizar la información confidencial."
      />

      {/* Toast Notifications System */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
