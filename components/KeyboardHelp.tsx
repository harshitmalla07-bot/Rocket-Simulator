import React from 'react';
import { X, Keyboard } from 'lucide-react';
const SK = [{ k: 'Space', d: 'Toggle simulation' }, { k: 'E', d: 'Switch to Engine view' }, { k: 'A', d: 'Switch to Aero view' }, { k: 'F', d: 'Toggle fullscreen' }, { k: 'L', d: 'Switch Engine Lab / Launch Sim' }, { k: 'B', d: 'Toggle afterburner' }, { k: 'R', d: 'Deploy thrust reverser' }, { k: '?', d: 'Show this help' }, { k: 'Esc', d: 'Close overlays' }];

const KeyboardHelp: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;
    return (<div className="fixed inset-0 z-[80] flex items-center justify-center" onClick={onClose}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />
        <div className="relative bg-[#1c1c1e] rounded-2xl p-6 w-[400px] shadow-2xl keyboard-help-appear border border-white/[0.06]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5"><Keyboard className="w-4 h-4 text-white/30" /><h2 className="text-[13px] font-semibold text-white">Keyboard Shortcuts</h2></div>
                <button onClick={onClose} className="w-6 h-6 rounded-full bg-white/[0.06] hover:bg-white/[0.1] text-white/30 hover:text-white transition-colors flex items-center justify-center"><X className="w-3 h-3" /></button></div>
            <div className="space-y-0.5">{SK.map(s => <div key={s.k} className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-white/[0.03] transition-colors">
                <span className="text-[12px] text-white/40">{s.d}</span><kbd className="px-2 py-0.5 bg-white/[0.06] rounded-md text-[11px] font-mono text-white/60 font-medium min-w-[32px] text-center">{s.k}</kbd></div>)}</div>
            <div className="mt-4 pt-3 border-t border-white/[0.06]"><p className="text-[11px] text-white/20 text-center">Press <kbd className="px-1.5 py-0.5 bg-white/[0.06] rounded text-white/40 font-mono text-[10px]">Esc</kbd> to close</p></div>
        </div>
    </div>);
};
export default KeyboardHelp;
