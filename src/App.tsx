/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Building2, Ticket, Lock, FolderOpen, Send, Globe, Mail, Phone, Calendar, MapPin
} from "lucide-react";
import RegistrationForm from "./components/RegistrationForm";
import AdminConsole from "./components/AdminConsole";
import AncpLogo from "./components/AncpLogo";
import { Student, AdminLog } from "./types";
import { INITIAL_STUDENTS } from "./data/initialData";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"register" | "admin">("register");
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  
  // Custom safe localStorage helper
  const safeGetItem = (key: string, fallback: string | null = null): string | null => {
    try {
      return localStorage.getItem(key) || fallback;
    } catch (e) {
      return fallback;
    }
  };

  const safeSetItem = (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  };

  const safeRemoveItem = (key: string) => {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  };

  // Custom uploaded assets
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(() => {
    return safeGetItem("ancp_custom_logo");
  });
  const [customQrUrl, setCustomQrUrl] = useState<string | null>(() => {
    return safeGetItem("ancp_custom_qr");
  });
  const [customBannerUrl, setCustomBannerUrl] = useState<string | null>(() => {
    return safeGetItem("ancp_custom_banner");
  });
  const [customBannerVerticalUrl, setCustomBannerVerticalUrl] = useState<string | null>(() => {
    return safeGetItem("ancp_custom_banner_vertical");
  });
  const [customBannerY, setCustomBannerY] = useState<number>(() => {
    return Number(safeGetItem("ancp_banner_y", "15"));
  });
  const [customTextY, setCustomTextY] = useState<number>(() => {
    return Number(safeGetItem("ancp_text_y", "0"));
  });
  const [autoBypassAdmin, setAutoBypassAdmin] = useState(false);

  // Persistence triggers
  const handleUpdateLogo = (url: string | null) => {
    setCustomLogoUrl(url);
    if (url) {
      safeSetItem("ancp_custom_logo", url);
    } else {
      safeRemoveItem("ancp_custom_logo");
    }
  };

  const handleUpdateQr = (url: string | null) => {
    setCustomQrUrl(url);
    if (url) {
      safeSetItem("ancp_custom_qr", url);
    } else {
      safeRemoveItem("ancp_custom_qr");
    }
  };

  const handleUpdateBanner = (url: string | null) => {
    setCustomBannerUrl(url);
    if (url) {
      safeSetItem("ancp_custom_banner", url);
    } else {
      safeRemoveItem("ancp_custom_banner");
    }
  };

  const handleUpdateBannerVertical = (url: string | null) => {
    setCustomBannerVerticalUrl(url);
    if (url) {
      safeSetItem("ancp_custom_banner_vertical", url);
    } else {
      safeRemoveItem("ancp_custom_banner_vertical");
    }
  };

  const handleUpdateBannerY = (y: number) => {
    setCustomBannerY(y);
    safeSetItem("ancp_banner_y", String(y));
  };

  const handleUpdateTextY = (y: number) => {
    setCustomTextY(y);
    safeSetItem("ancp_text_y", String(y));
  };

  // Global listener for 3 taps anywhere on the screen to enter admin console
  useEffect(() => {
    let clickEntries: number[] = [];
    const handleTripleClick = () => {
      const now = Date.now();
      clickEntries.push(now);
      if (clickEntries.length > 3) {
        clickEntries.shift();
      }
      if (clickEntries.length === 3) {
        const timeDiff = clickEntries[2] - clickEntries[0];
        if (timeDiff < 1500) { // 3 taps in 1.5s
          setCurrentTab("admin");
          setAutoBypassAdmin(true);
          clickEntries = [];
          alert("🔑 Acceso Directo de Administrador Activado (Ingreso con 3 toques)");
        }
      }
    };
    window.addEventListener("click", handleTripleClick);
    return () => window.removeEventListener("click", handleTripleClick);
  }, []);
  
  // Real-time API Logs simulating Drive sheets callbacks
  const [adminLogs, setAdminLogs] = useState<AdminLog[]>([
    {
      id: "LOG-01",
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      action: "Sincronizó base de datos de matriculados con matriz Sheets 'Base_Alumnos_ANCP_2026'",
      admin: "sistemas.ancp@gmail.com"
    },
    {
      id: "LOG-02",
      timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
      action: "Conectó webhook de Gmail para notificaciones automáticas de membresía de 1 año",
      admin: "sistemas.ancp@gmail.com"
    },
    {
      id: "LOG-03",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      action: "Publicó formulario virtual para categorías: Alumno (S/. 150) y Profesionales (S/. 250)",
      admin: "sistemas.ancp@gmail.com"
    },
    {
      id: "LOG-04",
      timestamp: new Date(Date.now() - 2 * 3600000).toISOString(),
      action: "Creó repositorio seguro de certificados en Drive: ID 196CI2GqX-csvRNNymyly1qdHDc09N7C6",
      admin: "sistemas.ancp@gmail.com"
    }
  ]);

  // Helper: Append a new audit log
  const handleAddAdminLog = (action: string) => {
    const newLog: AdminLog = {
      id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      action,
      admin: "sistemas.ancp@gmail.com"
    };
    setAdminLogs((prev) => [newLog, ...prev]);
  };

  // Helper: Create student registration from form
  const handleAddStudent = (newStudentData: Omit<Student, "id" | "certificateIssued">) => {
    const generatedId = `ANCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const studentWithId: Student = {
      ...newStudentData,
      id: generatedId,
      certificateIssued: false
    };

    setStudents((prev) => [studentWithId, ...prev]);
  };

  // Helper: Approve payment manually from admin board
  const handleApprovePayment = (studentId: string, paymentMethod: string) => {
    setStudents((prev) =>
      prev.map((student) => {
        if (student.id === studentId) {
          const certCode = `CERT-ANCP-2026-${Math.floor(100 + Math.random() * 899)}`;
          return {
            ...student,
            paymentStatus: "Aprobado",
            paymentType: paymentMethod as any,
            membershipExpiry: new Date(Date.now() + 365 * 86400 * 1000).toISOString().split("T")[0],
            certificateIssued: true,
            certificateUniqueCode: certCode,
            certificateUrl: `https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6`
          };
        }
        return student;
      })
    );
    handleAddAdminLog(`Verificó y aprobó pago virtual. Habilitó membresía forense de 1 año para ID rep: ${studentId}`);
  };

  // Helper: Deletes registration
  const handleDeleteStudent = (studentId: string) => {
    setStudents((prev) => prev.filter((student) => student.id !== studentId));
  };

  // Helper: Updates single student record (e.g. inline edits)
  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents((prev) =>
      prev.map((student) => (student.id === updatedStudent.id ? updatedStudent : student))
    );
  };

  return (
    <div className="min-h-screen bg-[#F0F6FC] flex flex-col font-sans text-slate-800 antialiased selection:bg-sky-500 selection:text-white">
      {/* Dynamic Header */}
      <header className="bg-white border-b border-sky-100 shadow-xs sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Brand Logo & Event identity */}
          <div className="flex items-center gap-3 py-1 select-none">
            <AncpLogo size={46} customUrl={customLogoUrl} className="filter drop-shadow-[0_4px_6px_rgba(11,43,92,0.15)]" />
            <div>
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight font-display leading-tight">
                Academia Nacional de Ciencias Periciales
              </h2>
              <p className="text-[10px] text-sky-600 font-extrabold uppercase tracking-wider">
                Sede Piura 2026 • ANCP Oficial
              </p>
            </div>
          </div>

          {/* Navigation Mode Control Cards Switcher */}
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner">
            <button
              onClick={() => {
                setCurrentTab("register");
                setAutoBypassAdmin(false);
              }}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                currentTab === "register"
                  ? "bg-white text-sky-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Ticket size={14} className={currentTab === "register" ? "text-sky-500" : ""} />
              Matriculación Virtual
            </button>
            
            <button
              onClick={() => setCurrentTab("admin")}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all duration-150 cursor-pointer ${
                currentTab === "admin"
                  ? "bg-white text-sky-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Lock size={14} className={currentTab === "admin" ? "text-sky-500" : ""} />
              Consola de Administración
            </button>
          </div>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col justify-center">
        {currentTab === "register" ? (
          <RegistrationForm 
            onAddStudent={handleAddStudent} 
            onAddAdminLog={handleAddAdminLog} 
            students={students}
            customLogoUrl={customLogoUrl}
            customQrUrl={customQrUrl}
            customBannerUrl={customBannerUrl}
            customBannerVerticalUrl={customBannerVerticalUrl}
            customBannerY={customBannerY}
            customTextY={customTextY}
          />
        ) : (
          <AdminConsole
            students={students}
            onApprovePayment={handleApprovePayment}
            onDeleteStudent={handleDeleteStudent}
            onUpdateStudent={handleUpdateStudent}
            onAddStudent={handleAddStudent}
            adminLogs={adminLogs}
            onAddAdminLog={handleAddAdminLog}
            autoBypassAdmin={autoBypassAdmin}
            customLogoUrl={customLogoUrl}
            customQrUrl={customQrUrl}
            customBannerUrl={customBannerUrl}
            customBannerVerticalUrl={customBannerVerticalUrl}
            customBannerY={customBannerY}
            customTextY={customTextY}
            onUpdateLogo={handleUpdateLogo}
            onUpdateQr={handleUpdateQr}
            onUpdateBanner={handleUpdateBanner}
            onUpdateBannerVertical={handleUpdateBannerVertical}
            onUpdateBannerY={handleUpdateBannerY}
            onUpdateTextY={handleUpdateTextY}
          />
        )}
      </main>

      {/* Elegant Standardized Footer mentioning Drive */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 py-8 px-4 mt-12 text-xs">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          
          <div className="space-y-1">
            <p className="font-extrabold text-white text-xs">
              © 2026 Academia Nacional de Ciencias Periciales (ANCP). Todos los derechos reservados.
            </p>
            <p className="text-[11px] text-slate-500">
              Garantía científica y probidad forense para la óptima administración de justicia en el Perú.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-end gap-2.5">
            <div className="flex items-center gap-2 bg-sky-500/10 text-sky-300 py-1 px-3 rounded-lg border border-sky-500/20 text-[11px] font-semibold">
              <FolderOpen size={14} className="text-sky-400 shrink-0" />
              <span>Base de Datos vinculada en Google Drive</span>
            </div>
            <a 
              href="https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6?usp=sharing"
              target="_blank"
              rel="noreferrer"
              className="font-mono text-[10px] text-slate-500 hover:text-sky-300 transition-colors underline truncate max-w-[280px]"
              title="Ir a carpeta Google Drive"
            >
              196CI2GqX-csvRNNymyly1qdHDc09N7C6
            </a>
          </div>

        </div>
      </footer>
    </div>
  );
}
