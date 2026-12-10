import React, { useState } from 'react';
import { X } from 'lucide-react';
import { SchoolErpDemo } from './SchoolErpDemo';
import type { ErpModuleId } from '../types/erp';

interface InteractiveDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InteractiveDemoModal: React.FC<InteractiveDemoModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeModule, setActiveModule] = useState<ErpModuleId>('overview');

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Elldo School ERP Demo"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#09090B]/80 backdrop-blur-sm"
    >
      <div className="w-full max-w-5xl h-[82vh] max-h-[680px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-[#F8FAFC] flex flex-col">
        <div className="px-4 py-2.5 bg-[#09090B] text-[#F8FAFC] flex items-center justify-between shrink-0">
          <span className="text-xs font-semibold tracking-wide">
            Elldo School ERP — Interactive Product Walkthrough
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close interactive demo"
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0">
          <SchoolErpDemo
            activeModule={activeModule}
            onSelectModule={setActiveModule}
          />
        </div>
      </div>
    </div>
  );
};
