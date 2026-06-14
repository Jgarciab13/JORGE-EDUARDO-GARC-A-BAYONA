/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutDashboard, CalendarDays, Award, RefreshCw, Landmark, Menu, X } from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  president: string;
}

export default function Sidebar({ activeTab, setActiveTab, president }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: "dashboard", label: "Dashboard General", icon: LayoutDashboard, color: "text-brand-blue" },
    { id: "schedule", label: "Ingeniería Educativa", icon: CalendarDays, color: "text-brand-amber" },
    { id: "oficios", label: "Avales y Oficios", icon: Award, color: "text-brand-mint" },
    { id: "workspace", label: "Google Workspace Hub", icon: RefreshCw, color: "text-brand-blue" },
    { id: "financial", label: "Plan Financiero y Pagos", icon: Landmark, color: "text-brand-amber" },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-100 shadow-xs sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold font-display text-sm shadow-sm">
            F
          </div>
          <span className="font-display font-bold text-gray-800 text-sm tracking-tight">I Congreso Forense Piura 2026</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Abrir menú"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Navigation Drawer / Sidebar */}
      <div
        className={`fixed top-0 bottom-0 left-0 z-50 md:sticky md:z-10 w-64 bg-white border-r border-gray-100 flex flex-col justify-between transition-transform duration-300 transform 
          ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 h-screen`}
      >
        <div>
          {/* Header */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-sky-400 flex items-center justify-center text-white font-bold font-display text-lg shadow-md shadow-emerald-100">
                CF
              </div>
              <div>
                <h2 className="font-display font-extrabold text-[#1E293B] leading-tight text-sm tracking-tight uppercase">
                  Ciencias Periciales
                </h2>
                <p className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider">
                  Piura 2026 • ANCP
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-2 font-medium">Presidencia: Abg. Roxana Balmaceda More</p>
          </div>

          {/* Menu Items */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? "bg-emerald-50 text-emerald-700 shadow-xs" 
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-emerald-500" : "text-gray-400"}`} />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-auto" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50 m-4 rounded-xl">
          <div className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">Organiza:</div>
          <div className="font-bold text-xs text-gray-800 mt-1">Academia Nacional de Ciencias Periciales (ANCP)</div>
          <p className="text-[10px] text-gray-400 mt-1">Garantía académica para la administración de justicia.</p>
        </div>
      </div>
    </>
  );
}
