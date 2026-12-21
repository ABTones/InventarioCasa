'use client';

import { useState } from 'react';
import { Home, Lock, User } from 'lucide-react';
import { CASA_PIN, MIEMBROS_SUGERIDOS } from '@/lib/constants';

interface PinGateModalProps {
  onSuccess: (nombre: string, pin: string) => void;
}

export default function PinGateModal({ onSuccess }: PinGateModalProps) {
  const [nombre, setNombre] = useState('José');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nombreLimpio = nombre.trim();
    const pinLimpio = pin.trim();
    if (!nombreLimpio) {
      setError('Elige o escribe tu nombre para saber quién actualiza.');
      return;
    }
    if (pinLimpio !== CASA_PIN) {
      setError('PIN incorrecto. Intenta nuevamente.');
      return;
    }
    setError('');
    onSuccess(nombreLimpio, pinLimpio);
  };

  return (
    <div className="min-h-dvh bg-gradient-to-b from-emerald-600 via-emerald-700 to-teal-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3 shadow-inner">
            <Home className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">InventarioCasa</h1>
          <p className="text-sm text-slate-500 mt-1">
            Ingresa con el PIN de la casa y elige quién eres
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              ¿Quién está usando el celular?
            </label>
            <div className="flex flex-wrap gap-2 mb-2.5">
              {MIEMBROS_SUGERIDOS.map((m) => {
                const activo = nombre === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setNombre(m);
                      setError('');
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                      activo
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setError('');
                }}
                placeholder="O escribe tu nombre..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="casa-pin"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2"
            >
              PIN familiar (4 dígitos)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="casa-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="••••"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-center text-xl tracking-[0.6em] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 text-center">
              Pide el PIN de 4 dígitos de tu casa para entrar
            </p>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-semibold text-base shadow-md shadow-emerald-600/20 transition-all"
          >
            Entrar a la despensa
          </button>
        </form>
      </div>
    </div>
  );
}
