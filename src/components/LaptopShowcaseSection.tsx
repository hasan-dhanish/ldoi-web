import React, { useState } from 'react';
import { ContainerScroll } from './ui/container-scroll-animation';
import { SchoolErpDemo } from './SchoolErpDemo';
import type { ErpModuleId } from '../types/erp';

export const LaptopShowcaseSection: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ErpModuleId>('overview');

  return (
    <section
      id="erp-preview"
      className="relative px-4 sm:px-8 text-white overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #092A2A 0%, #11323A 100%)',
      }}
    >
      <ContainerScroll
        titleComponent={
          <div className="space-y-4 pb-10">
            <h2 className="font-hero-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-white">
              Your entire campus,{' '}
              <span className="font-serif-editorial italic font-normal text-[#2DD4BF] text-[1.12em]">
                inside one calm desk.
              </span>
            </h2>

            <p className="max-w-2xl mx-auto text-sm sm:text-[15px] text-white/80 leading-relaxed">
              Mark student attendance, settle fee invoices, inspect class
              timetables, and toggle campus hardware nodes directly inside the
              live workspace below.
            </p>
          </div>
        }
      >
        <SchoolErpDemo
          activeModule={activeModule}
          onSelectModule={setActiveModule}
        />
      </ContainerScroll>
    </section>
  );
};
