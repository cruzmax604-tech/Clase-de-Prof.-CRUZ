import React, { useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle, X, Check } from 'lucide-react';
import { MASTER_PASSWORD } from '../utils/storage';

interface PasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
  description?: string;
}

export const PasswordModal: React.FC<PasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = 'Acceso del Maestro',
  description = 'Por favor, ingrese la contraseña de maestro para continuar.',
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (password.trim() === MASTER_PASSWORD) {
      setTimeout(() => {
        setIsSubmitting(false);
        setPassword('');
        setError('');
        onSuccess();
      }, 150);
    } else {
      setIsSubmitting(false);
      setError('Contraseña incorrecta. Verifique e intente nuevamente.');
    }
  };

  const handleClose = () => {
    setPassword('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div
        id="password-modal-container"
        className="w-full max-w-md glass p-6 sm:p-7 shadow-2xl border border-white/20 relative"
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/15">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/15 text-white rounded-2xl border border-white/20">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{title}</h3>
              <p className="text-xs text-white/60">{description}</p>
            </div>
          </div>
          <button
            id="close-password-modal-btn"
            type="button"
            onClick={handleClose}
            className="text-white/60 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="teacher-password-input"
              className="block text-xs font-semibold uppercase tracking-wider text-white/80 mb-1.5"
            >
              Contraseña de Acceso
            </label>
            <div className="relative">
              <input
                id="teacher-password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Ingrese contraseña..."
                autoFocus
                className="glass-input w-full px-4 py-3 text-sm pr-12"
              />
              <button
                type="button"
                id="toggle-password-visibility-btn"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-white/60 hover:text-white rounded-md"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/20 border border-red-400/40 text-red-200 rounded-xl text-xs animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-300" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              id="cancel-password-btn"
              onClick={handleClose}
              className="btn-glass-secondary px-4 py-2.5 text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="submit-password-btn"
              disabled={isSubmitting || !password.trim()}
              className="btn-glass-primary px-5 py-2.5 text-xs uppercase font-extrabold tracking-wider disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Verificar Clave</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
