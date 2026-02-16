import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle, AlertTriangle, Info, X } from 'lucide-react';
type TT = 'info' | 'success' | 'warning';
interface Toast { id: number; type: TT; message: string; }
const Ctx = createContext<{ addToast: (t: TT, m: string) => void }>({ addToast: () => { } });
export const useToast = () => useContext(Ctx);
const icons = { info: Info, success: CheckCircle, warning: AlertTriangle };
const colors = { info: 'bg-[#1c1c1e] text-white/70', success: 'bg-[#1c1c1e] text-green-400', warning: 'bg-[#1c1c1e] text-orange-400' };

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]), id = useRef(0);
    const addToast = useCallback((type: TT, message: string) => { const i = id.current++; setToasts(p => [...p.slice(-3), { id: i, type, message }]); setTimeout(() => setToasts(p => p.filter(t => t.id !== i)), 3500); }, []);
    const rm = useCallback((i: number) => setToasts(p => p.filter(t => t.id !== i)), []);
    return (<Ctx.Provider value={{ addToast }}>{children}
        <div className="fixed bottom-10 right-6 z-[70] flex flex-col-reverse gap-2 pointer-events-none">{toasts.map(t => {
            const I = icons[t.type]; return (
                <div key={t.id} className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border border-white/[0.06] backdrop-blur-xl shadow-2xl pointer-events-auto toast-slide-in ${colors[t.type]}`}>
                    <I className="w-3.5 h-3.5 flex-shrink-0 opacity-60" /><span className="text-[11px] font-medium">{t.message}</span>
                    <button onClick={() => rm(t.id)} className="ml-1 opacity-30 hover:opacity-70 transition-opacity"><X className="w-3 h-3" /></button></div>);
        })}</div>
    </Ctx.Provider>);
};
