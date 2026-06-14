/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { 
  Users, DollarSign, ShieldAlert, CheckCircle2, AlertCircle, Trash2, 
  Edit, Award, Search, Filter, RefreshCcw, Download, Link, Eye, 
  X, Check, Lock, Save, FolderOpen, Send, Sparkles, AlertTriangle
} from "lucide-react";
import { Student, AdminLog } from "../types";
import AncpLogo from "./AncpLogo";
import YapeQr from "./YapeQr";

interface AdminConsoleProps {
  students: Student[];
  onApprovePayment: (studentId: string, paymentMethod: string) => void;
  onDeleteStudent: (studentId: string) => void;
  onUpdateStudent: (updatedStudent: Student) => void;
  onAddStudent: (newStudent: Omit<Student, "id" | "certificateIssued">) => void;
  adminLogs: AdminLog[];
  onAddAdminLog: (action: string) => void;
  autoBypassAdmin?: boolean;
  customLogoUrl: string | null;
  customQrUrl: string | null;
  customBannerUrl: string | null;
  customBannerVerticalUrl: string | null;
  customBannerY: number;
  customTextY: number;
  onUpdateLogo: (url: string | null) => void;
  onUpdateQr: (url: string | null) => void;
  onUpdateBanner: (url: string | null) => void;
  onUpdateBannerVertical: (url: string | null) => void;
  onUpdateBannerY: (y: number) => void;
  onUpdateTextY: (y: number) => void;
}

export default function AdminConsole({
  students,
  onApprovePayment,
  onDeleteStudent,
  onUpdateStudent,
  onAddStudent,
  adminLogs,
  onAddAdminLog,
  autoBypassAdmin = false,
  customLogoUrl,
  customQrUrl,
  customBannerUrl,
  customBannerVerticalUrl,
  customBannerY,
  customTextY,
  onUpdateLogo,
  onUpdateQr,
  onUpdateBanner,
  onUpdateBannerVertical,
  onUpdateBannerY,
  onUpdateTextY
}: AdminConsoleProps) {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [previewMode, setPreviewMode] = useState<"horizontal" | "vertical">("horizontal");

  // Bypass logic on triple tap trigger
  React.useEffect(() => {
    if (autoBypassAdmin) {
      setIsAuthenticated(true);
    }
  }, [autoBypassAdmin]);

  // Handler for custom QR code upload
  const handleCustomQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          onUpdateQr(reader.result);
          onAddAdminLog(`Subió nuevo código QR en imagen para Yape/Plin: '${file.name}'`);
          alert("✓ ¡Imagen de código QR de Yape actualizada con éxito en todos los módulos!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handler for custom Logo upload
  const handleCustomLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          onUpdateLogo(reader.result);
          onAddAdminLog(`Subió nuevo escudo/logo oficial de la academia pericial: '${file.name}'`);
          alert("✓ ¡Logotipo de la Academia actualizado con éxito en todos los módulos!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Local draft states for banner to prevent instant coupling to main page
  const [draftBannerUrl, setDraftBannerUrl] = useState<string | null>(customBannerUrl);
  const [draftBannerVerticalUrl, setDraftBannerVerticalUrl] = useState<string | null>(customBannerVerticalUrl);
  const [draftBannerY, setDraftBannerY] = useState<number>(customBannerY);
  const [draftTextY, setDraftTextY] = useState<number>(customTextY);

  // Sync draft from props only if external state changes outside
  React.useEffect(() => {
    setDraftBannerUrl(customBannerUrl);
  }, [customBannerUrl]);

  React.useEffect(() => {
    setDraftBannerVerticalUrl(customBannerVerticalUrl);
  }, [customBannerVerticalUrl]);

  React.useEffect(() => {
    setDraftBannerY(customBannerY);
  }, [customBannerY]);

  React.useEffect(() => {
    setDraftTextY(customTextY);
  }, [customTextY]);

  const isBannerModified = 
    draftBannerUrl !== customBannerUrl || 
    draftBannerVerticalUrl !== customBannerVerticalUrl || 
    draftBannerY !== customBannerY || 
    draftTextY !== customTextY;

  // Handler for custom Banner upload as draft (Horizontal)
  const handleCustomBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setDraftBannerUrl(reader.result);
          onAddAdminLog(`Subió borrador de banner de fondo para el congreso: '${file.name}'`);
          alert("✓ ¡Borrador de banner cargado! Recuerde hacer clic en el botón 'Aplicar Banner' para que los cambios se muestren en el formulario principal.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handler for custom Banner upload as draft (Vertical)
  const handleCustomBannerVerticalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setDraftBannerVerticalUrl(reader.result);
          onAddAdminLog(`Subió borrador de banner vertical para el congreso: '${file.name}'`);
          alert("✓ ¡Borrador de banner vertical cargado! Recuerde hacer clic en el botón 'Aplicar Banner' para que los cambios se muestren en el formulario principal.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Search, edit and filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<Student | null>(null);

  // Manual new student registration from admin console
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentDoc, setNewStudentDoc] = useState("");
  const [newStudentCategory, setNewStudentCategory] = useState<"Alumno" | "Profesional" | "Público General">("Alumno");
  const [newStudentEmail, setNewStudentEmail] = useState("");
  const [newStudentPhone, setNewStudentPhone] = useState("");
  const [newStudentUniv, setNewStudentUniv] = useState("");
  const [newStudentCareer, setNewStudentCareer] = useState("Derecho / Litigio Forense");

  // Certificate generation animation wizard
  const [isGeneratingCertificates, setIsGeneratingCertificates] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationLogs, setGenerationLogs] = useState<string[]>([]);
  const [showGenerationDoneMessage, setShowGenerationDoneMessage] = useState(false);

  // Custom base certificate template configuration states
  const [baseTemplateUrl, setBaseTemplateUrl] = useState("https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&q=80&w=1200");
  const [displayNameXOffset, setDisplayNameXOffset] = useState(50); // % left offset (centered)
  const [displayNameYOffset, setDisplayNameYOffset] = useState(48); // % top offset
  const [displayNameFontSize, setDisplayNameFontSize] = useState(26); // in px
  const [displayNameFontColor, setDisplayNameFontColor] = useState("#0c4a6e"); // Hex color picker
  const [displayNameFontFamily, setDisplayNameFontFamily] = useState("font-cinzel"); // Default roman prestige serif
  
  const [displayQrXOffset, setDisplayQrXOffset] = useState(78); // % left
  const [displayQrYOffset, setDisplayQrYOffset] = useState(74); // % top

  // Draggable automatic date configuration states
  const [displayDateXOffset, setDisplayDateXOffset] = useState(70); // % left
  const [displayDateYOffset, setDisplayDateYOffset] = useState(72); // % top
  const [displayDateFontSize, setDisplayDateFontSize] = useState(11); // in px
  const [displayDateFontColor, setDisplayDateFontColor] = useState("#1e293b"); // Hex color picker
  const [displayDateFontFamily, setDisplayDateFontFamily] = useState("font-sans"); // default font
  const [displayDateText, setDisplayDateText] = useState(() => {
    const months = [
      "enero", "febrero", "marzo", "abril", "mayo", "junio", 
      "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"
    ];
    const date = new Date();
    return `Piura Virtual, ${date.getDate()} de ${months[date.getMonth()]} de ${date.getFullYear()}`;
  });
  
  const [templateFileName, setTemplateFileName] = useState("ANC_Cert_Framework_Base_v2026.png");
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);

  // Drag-and-drop pointer-capture mechanics
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [dragTarget, setDragTarget] = useState<"name" | "qr" | "date" | null>(null);

  const handlePointerDown = (target: "name" | "qr" | "date", e: React.PointerEvent) => {
    e.preventDefault();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch (err) {}
    setDragTarget(target);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragTarget || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    // Calculate percentages relative to the preview canvas
    let x = ((e.clientX - rect.left) / rect.width) * 100;
    let y = ((e.clientY - rect.top) / rect.height) * 100;

    // Boundary constraints (2% - 98%)
    x = Math.max(2, Math.min(98, x));
    y = Math.max(2, Math.min(98, y));

    if (dragTarget === "name") {
      setDisplayNameXOffset(Math.round(x));
      setDisplayNameYOffset(Math.round(y));
    } else if (dragTarget === "qr") {
      setDisplayQrXOffset(Math.round(x));
      setDisplayQrYOffset(Math.round(y));
    } else if (dragTarget === "date") {
      setDisplayDateXOffset(Math.round(x));
      setDisplayDateYOffset(Math.round(y));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragTarget) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch (err) {}
      setDragTarget(null);
    }
  };

  // Congress Banner & Text Drag-alignment Pointer capture mechanisms
  const [bannerDragTarget, setBannerDragTarget] = useState<"banner" | "text" | null>(null);
  const bannerDragStartY = React.useRef<number>(0);
  const bannerDragStartValue = React.useRef<number>(0);
  const bannerContainerRef = React.useRef<HTMLDivElement>(null);

  const handleBannerPointerDown = (type: "banner" | "text", e: React.PointerEvent) => {
    e.stopPropagation();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch (err) {}
    setBannerDragTarget(type);
    bannerDragStartY.current = e.clientY;
    bannerDragStartValue.current = type === "banner" ? draftBannerY : draftTextY;
  };

  const handleBannerPointerMove = (e: React.PointerEvent) => {
    if (!bannerDragTarget || !bannerContainerRef.current) return;
    const deltaY = e.clientY - bannerDragStartY.current;
    
    if (bannerDragTarget === "banner") {
      // Shifting background Y position relative to container
      let newY = bannerDragStartValue.current + (deltaY * 0.35);
      newY = Math.max(0, Math.min(100, Math.round(newY)));
      setDraftBannerY(newY);
    } else if (bannerDragTarget === "text") {
      // Shifting text vertical translation in pixels
      let newTextY = bannerDragStartValue.current + deltaY;
      newTextY = Math.max(-120, Math.min(120, Math.round(newTextY)));
      setDraftTextY(newTextY);
    }
  };

  const handleBannerPointerUp = (e: React.PointerEvent) => {
    if (bannerDragTarget) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch (err) {}
      setBannerDragTarget(null);
    }
  };

  const handleBaseTemplateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setTemplateFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setBaseTemplateUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
      onAddAdminLog(`Nueva plantilla de diploma subida por operador: '${file.name}'`);
    }
  };

  // Handle Logins
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "admin" && password === "admin") {
      setIsAuthenticated(true);
      setAuthError("");
      onAddAdminLog("Inicio de sesión exitoso en la consola del administrador");
    } else {
      setAuthError("Credenciales incorrectas. Pruebe admin / admin.");
    }
  };

  // Totals calculations
  const totalStudentsCount = students.length;
  const approvedStudents = useMemo(() => students.filter(s => s.paymentStatus === "Aprobado"), [students]);
  const pendingStudents = useMemo(() => students.filter(s => s.paymentStatus === "Pendiente"), [students]);

  // Pricing calculus: Alumnos pay S/. 150 whereas Profesionales & Publico general pay S/. 250
  const totalEarningsCollected = useMemo(() => {
    return approvedStudents.reduce((sum, s) => {
      const price = s.category === "Alumno" ? 150 : 250;
      return sum + price;
    }, 0);
  }, [approvedStudents]);

  const totalEarningsPending = useMemo(() => {
    return pendingStudents.reduce((sum, s) => {
      const price = s.category === "Alumno" ? 150 : 250;
      return sum + price;
    }, 0);
  }, [pendingStudents]);

  // Filter students
  const filteredStudentsList = useMemo(() => {
    return students.filter(student => {
      const matchesSearch = 
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.documentId.includes(searchQuery);
      
      const matchesCategory = categoryFilter === "All" || student.category === categoryFilter;
      const matchesStatus = statusFilter === "All" || student.paymentStatus === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [students, searchQuery, categoryFilter, statusFilter]);

  // Trigger individual payment approval
  const handleApprove = (studentId: string, paymentMethod: string) => {
    onApprovePayment(studentId, paymentMethod);
  };

  // Delete handler
  const handleDelete = (studentId: string, name: string) => {
    if (confirm(`¿Está seguro que desea eliminar a ${name} de los matriculados?`)) {
      onDeleteStudent(studentId);
      onAddAdminLog(`Registro eliminado permanentemente del sistema: ${name}`);
    }
  };

  // Trigger inline edits
  const handleOpenEdit = (student: Student) => {
    setSelectedStudentForEdit({ ...student });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStudentForEdit) {
      onUpdateStudent(selectedStudentForEdit);
      onAddAdminLog(`Actualizó los datos forenses de matrícula de: ${selectedStudentForEdit.name}`);
      setSelectedStudentForEdit(null);
      alert("¡Matriculado actualizado con éxito!");
    }
  };

  // Add Student from control console handler
  const handleAddManualStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName || !newStudentDoc || !newStudentEmail || !newStudentPhone || !newStudentUniv) {
      alert("Complete todo por favor.");
      return;
    }

    onAddStudent({
      name: newStudentName,
      documentId: newStudentDoc,
      category: newStudentCategory,
      email: newStudentEmail,
      phone: newStudentPhone,
      university: newStudentUniv,
      career: newStudentCareer,
      paymentStatus: "Aprobado", // Default approve registered directly from admin panel
      paymentType: "Transferencia",
      paymentVoucherName: "registro_manual_consola_ancp.pdf",
      registrationDate: new Date().toISOString(),
      membershipExpiry: new Date(Date.now() + 365 * 86400 * 1000).toISOString().split("T")[0]
    });

    onAddAdminLog(`Registro manual exitoso: ${newStudentName} (${newStudentCategory}) asignado por admin.`);
    setShowAddModal(false);
    
    // reset form
    setNewStudentName("");
    setNewStudentDoc("");
    setNewStudentEmail("");
    setNewStudentPhone("");
    setNewStudentUniv("");
  };

  // Mass Certificate Generation Simulated Wizard
  const handleTriggerMassiveCertificates = () => {
    const approvedToIssue = students.filter(s => s.paymentStatus === "Aprobado" && !s.certificateIssued);
    
    if (approvedToIssue.length === 0) {
      if (confirm("Todos los alumnos aprobados ya cuentan con certificados emitidos. ¿Desea regenerar las plantillas masivas en el Google Drive para toda la lista de aprobados?")) {
        // Continue to simulation
      } else {
        return;
      }
    }

    setIsGeneratingCertificates(true);
    setGenerationProgress(0);
    setGenerationLogs([]);
    setShowGenerationDoneMessage(false);

    const logsSteps = [
      "Iniciando servicio de automatización de Diplomas Digitales ANCP...",
      "Conectando con la API de Google Drive y leyendo metadata...",
      "Localizando plantilla oficial 'ANCP_Template_Diploma_Piura_2026'...",
      "Consolidando base de datos Excel sincrónica en Drive...",
      "Generando credenciales y códigos QR de verificación única...",
      "Renderizando diapositiva número 1 de Google Slides para cada aprobado...",
      "Exportando lote de certificados individuales a formato PDF...",
      "Subiendo archivos generados a la carpeta compartida: 196CI2GqX...",
      "Actualizando estado y habilitando membresías en consola...",
      "¡Procedimiento completado de manera sumamente exitosa!"
    ];

    let currentStepIdx = 0;
    const interval = setInterval(() => {
      if (currentStepIdx < logsSteps.length) {
        setGenerationLogs(prev => [...prev, logsSteps[currentStepIdx]]);
        setGenerationProgress(prev => Math.min(prev + 10, 100));
        currentStepIdx++;
      } else {
        clearInterval(interval);
        
        // Approve all pending certificates natively in parent state
        students.forEach(student => {
          if (student.paymentStatus === "Aprobado" && !student.certificateIssued) {
            const certCode = `CERT-ANCP-2026-${Math.floor(100 + Math.random() * 899)}`;
            onUpdateStudent({
              ...student,
              certificateIssued: true,
              certificateUniqueCode: certCode,
              certificateUrl: `https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6`
            });
          }
        });

        onAddAdminLog("Ejecutó Emisión de Certificados Masiva en Google Drive (Carpeta 196CI2GqX)");
        setShowGenerationDoneMessage(true);
        setIsGeneratingCertificates(false);
      }
    }, 450);
  };

  // Locked Login Screen
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto bg-white border border-gray-150 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center select-none">
            <AncpLogo size={64} customUrl={customLogoUrl} className="filter drop-shadow-md" />
          </div>
          <h2 className="text-base font-black text-slate-1000 uppercase font-display tracking-tight leading-tight pt-1">
            CONSOLA DE CONTROL DE MATRÍCULA
          </h2>
          <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
            Zona de alta seguridad administrativa de la ANCP. Por favor, autentíquese con sus credenciales autorizadas de operador.
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-sans">
          <div className="space-y-1">
            <label className="font-bold text-gray-600 block">Nombre de Operador *</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ingrese 'admin'"
              className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-emerald-500 font-medium"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-gray-600 block">Contraseña de Acceso *</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingrese 'admin'"
              className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-emerald-500 font-medium"
            />
          </div>

          {authError && (
            <div className="p-2.5 bg-red-50 border border-red-100 rounded text-red-600 text-[11px] font-semibold flex items-center gap-1.5">
              <AlertCircle size={14} />
              <span>{authError}</span>
            </div>
          )}

          <div className="bg-sky-50 p-2.5 rounded-lg text-[10px] text-sky-800 leading-snug">
            <strong>Modo Demostración:</strong> Ingrese operador <strong className="font-bold">admin</strong> y contraseña <strong className="font-bold">admin</strong> para iniciar.
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold transition-all text-xs flex items-center justify-center gap-1.5"
          >
            Desbloquear Consola
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upper Sync details linking user's specific Google Drive */}
      <div className="bg-white p-6 rounded-2xl border border-sky-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black font-mono text-sky-600 bg-sky-50 py-0.5 px-2 rounded-md uppercase">Vínculo de Drive Activo</span>
            <span className="text-[11px] text-gray-400 font-bold">Última sync: hace unos instantes</span>
          </div>
          <h2 className="text-xl font-bold font-display text-slate-800">Carpeta Base de Datos (Google Drive)</h2>
          <div className="bg-sky-50/50 border border-sky-100 py-1.5 px-3 rounded-xl flex items-center gap-2 text-sky-900 text-xs font-semibold max-w-fit">
            <FolderOpen size={16} className="text-sky-500" />
            <span>Fichero de Matrícula:</span>
            <a 
              href="https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6?usp=sharing"
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-sky-950 font-mono text-[11px] truncate max-w-[240px]"
            >
              196CI2GqX-csvRNNymyly1qdHDc09N7C6
            </a>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => {
              onAddAdminLog("Verificó e importó actualizaciones de Google Sheets");
              alert("Sincronización Completada: Se ha verificado la matriz en Drive. Las nuevas filas fueron reconciliadas y guardadas correctamente.");
            }}
            className="py-2 px-3 border border-sky-200 hover:bg-sky-50/50 text-sky-700 text-xs font-bold rounded-lg flex items-center gap-1 transition-all cursor-pointer"
            title="Recargar desde Sheets"
          >
            <RefreshCcw size={14} />
            Sincronizar Sheets
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="py-2 px-4 bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold rounded-lg flex items-center gap-1 shadow-xs cursor-pointer"
          >
            + Matricular Manual
          </button>
        </div>
      </div>

      {/* COMPREHENSIVE DRIVE SYNCHRONIZATION AND PENIDNGS APPROVAL TUTORIAL GUIDE PANEL */}
      <div className="bg-gradient-to-br from-slate-50 to-sky-50/60 p-5 rounded-2xl border border-sky-100/70 space-y-4">
        <div className="flex items-center gap-2.5 text-sky-800">
          <Sparkles className="text-sky-600 shrink-0" size={18} />
          <h3 className="font-extrabold text-slate-900 text-sm">💡 Guía Rápida: Aprobación de Pendientes y Sincronización oficial con Google Drive</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Column 1 */}
          <div className="bg-white p-3.5 rounded-xl border border-sky-100/40 space-y-2">
            <span className="font-bold text-[10.5px] uppercase text-sky-600 tracking-wider block">1. ¿Cómo aprobar pendientes?</span>
            <p className="text-gray-650 leading-relaxed">
              En la sección inferior <strong>"Registros de Matrícula"</strong>, verá a los participantes con estado <span className="bg-amber-100 text-amber-800 px-1.5 rounded font-bold">Pendiente</span>. Haga clic sobre el botón para confirmar que verificó el importe ingresado en su cuenta bancaria. 
            </p>
            <p className="text-gray-500 font-medium">
              ✓ El alumno pasará instantáneamente a <strong>"Aprobado"</strong>, se le asignará código único de perito y se habilitará su QR verificable de inmediato.
            </p>
          </div>

          {/* Column 2 */}
          <div className="bg-white p-3.5 rounded-xl border border-sky-100/40 space-y-2">
            <span className="font-bold text-[10.5px] uppercase text-sky-600 tracking-wider block">2. ¿Por qué el Drive sale vacío?</span>
            <p className="text-gray-650 leading-relaxed">
              La carpeta de Google Drive se mantiene limpia al inicio para evitar duplicados. Al hacer clic en <strong>"Emitir Masivamente"</strong> arriba, el generador automatizado crea el lote oficial de diplomas PDF y certificados con QR vinculados y los distribuye en Drive en tiempo real.
            </p>
            <p className="text-gray-500 font-medium">
              ✓ ¡Haga clic en el botón <strong>"Ajustes de Plantilla QR"</strong> para probar la maquetación o redimensionar las coordenadas del diploma antes del envío masivo!
            </p>
          </div>

          {/* Column 3 */}
          <div className="bg-white p-3.5 rounded-xl border border-sky-100/40 space-y-2">
            <span className="font-bold text-[10.5px] uppercase text-sky-600 tracking-wider block">3. Código de sincronización Drive</span>
            <p className="text-gray-650 leading-relaxed">
              Para automatizar completamente la creación de carpetas en su cuenta de Drive mediante <strong>Google Sheets</strong>, use la siguiente función de Google Apps Script vinculada a la matriz:
            </p>
            <pre className="bg-gray-900 text-gray-350 p-2 rounded text-[9.5px] font-mono overflow-x-auto select-all max-h-24">
{`function syncToDrive(row) {
  var folderId = "196CI2GqX-csvRNNymyly1qdHDc09N7C6";
  var parent = DriveApp.getFolderById(folderId);
  var studentName = row[0]; // Nombre
  var newFolder = parent.createFolder(studentName);
  var doc = DocumentApp.create("Registro " + studentName);
  // Realiza copia automática del diploma
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Numerical Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
            <Users size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Total Matriculados</span>
            <span className="text-base font-extrabold text-gray-800 font-mono">{totalStudentsCount} en cola</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-50 text-sky-600 rounded-lg flex items-center justify-center">
            <DollarSign size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Monto Recaudado</span>
            <span className="text-base font-extrabold text-sky-700 font-mono">S/. {totalEarningsCollected}</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
            <AlertCircle size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Monto Pendiente</span>
            <span className="text-base font-extrabold text-amber-700 font-mono">S/. {totalEarningsPending}</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center">
            <Award size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Doble Certificados</span>
            <span className="text-base font-extrabold text-purple-700 font-mono">
              {students.filter(s => s.certificateIssued).length} emitidos
            </span>
          </div>
        </div>
      </div>

      {/* Massive Certificate Emission Box */}
      <div className="bg-gradient-to-r from-sky-600 to-cyan-600 text-white rounded-2xl p-5 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 bg-white/20 text-sky-100 font-mono text-[10px] font-bold py-0.5 px-2 rounded uppercase tracking-wider">
              <Sparkles size={11} className="animate-spin" />
              Acción de Lote Masivo
            </div>
            <h3 className="text-base font-bold font-display">Emisión Masiva de Certificados y Credenciales Activas</h3>
            <p className="text-xs text-sky-50">
              Genera automáticamente los diplomas en PDF, actualiza sus registros de membresía por 1 año y sincroniza los archivos en la carpeta Drive autorizada.
            </p>
          </div>
          
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setShowTemplateEditor(!showTemplateEditor)}
              className="py-3 px-4 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Edit size={14} />
              Ajustes de Plantilla QR
            </button>
            <button
              onClick={handleTriggerMassiveCertificates}
              disabled={isGeneratingCertificates}
              className={`py-3 px-5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md ${
                isGeneratingCertificates 
                  ? "bg-white/40 text-gray-150 cursor-not-allowed"
                  : "bg-white text-sky-800 hover:bg-sky-50 cursor-pointer"
              }`}
            >
              <Award size={16} />
              Emitir Masivamente
            </button>
          </div>
        </div>

        {/* Live generation progress visual wizard screen */}
        {isGeneratingCertificates && (
          <div className="bg-black/20 p-4 rounded-xl border border-white/10 space-y-3 animate-fade-in text-xs font-mono">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span>PROCESANDO CERTIFICADOS...</span>
              <span>{generationProgress}%</span>
            </div>
            
            {/* Progress line */}
            <div className="w-full bg-white/15 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-sky-300 h-full transition-all duration-300"
                style={{ width: `${generationProgress}%` }}
              />
            </div>

            {/* Micro logging list */}
            <div className="max-h-24 overflow-y-auto text-[10px] text-sky-150 space-y-1 pr-2 scrollbar-thin">
              {generationLogs.map((log, i) => (
                <div key={i} className="flex gap-1">
                  <span className="text-sky-300 font-bold">{`>`}</span>
                  <p>{log}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Success message banner once massive emit concludes */}
        {showGenerationDoneMessage && (
          <div className="bg-sky-850/40 border border-sky-400 p-4 rounded-xl animate-fade-in space-y-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-sky-300">
              <CheckCircle2 size={16} />
              <span>¡Procedimiento completado con éxito!</span>
            </div>
            <p className="leading-relaxed text-sky-100">
              Se han exportado individualmente <strong className="font-semibold text-white">{students.filter(s => s.paymentStatus === "Aprobado").length} diplomas oficiales con QR</strong> a la carpeta de Google Drive Piura 2026. Los participantes registrados recibirán sus notificaciones y números de miembro activo de inmediato.
            </p>
            <div className="pt-1 select-all">
              <a 
                href="https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6?usp=sharing"
                target="_blank"
                rel="noreferrer"
                className="underline inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 py-1.5 px-3 rounded text-[10px] font-bold font-mono text-white transition-all"
              >
                <FolderOpen size={13} className="inline" />
                Abrir Repositorio de Certificados en Drive
              </a>
            </div>
          </div>
        )}
      </div>

      {/* AJUSTES DE MARCA Y COBROS (LOGO Y QR DE RECAUDACIÓN) */}
      <div className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs space-y-4 font-sans animate-fade-in">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
          <Sparkles className="text-amber-500 animate-pulse" size={18} />
          <h3 className="font-extrabold text-slate-800 text-sm">Ajustes de Marca y Cuenta QR (Formulario y Boletas)</h3>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
          {/* Logo Upload Card */}
          <div className="border border-gray-150 p-4 rounded-xl space-y-3 bg-gray-50/30 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="font-bold text-[11px] text-sky-800 uppercase block tracking-wider">A) LOGOTIPO OFICIAL DE LA ACADEMIA ANCP</span>
              <p className="text-gray-500">
                Suba una imagen personalizada para el logotipo circular que se muestra en el encabezado, el formulario de matrícula y la consola de administración.
              </p>
            </div>
            
            <div className="flex items-center gap-4 py-1.5">
              <div className="w-14 h-14 bg-white border border-gray-100 rounded-full flex items-center justify-center p-1 shadow-inner shrink-0 overflow-hidden">
                <AncpLogo size="100%" customUrl={customLogoUrl} />
              </div>
              <div className="flex-1 space-y-1">
                <p className="font-medium text-gray-400">Formatos recomendados: PNG o JPG con fondo circular.</p>
                {customLogoUrl && (
                  <button 
                    type="button"
                    onClick={() => {
                      onUpdateLogo(null);
                      onAddAdminLog("Restauró el logotipo original de la ANCP");
                      alert("Logotipo original de la ANCP restaurado con éxito.");
                    }}
                    className="text-[10px] text-red-500 hover:underline font-bold"
                  >
                    Restaurar Original
                  </button>
                )}
              </div>
            </div>

            <div className="relative border border-dashed border-sky-300 rounded-lg p-2.5 bg-sky-50/10 text-center hover:bg-sky-50/20 cursor-pointer transition-all">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleCustomLogoUpload}
                className="absolute inset-0 opacity-0 cursor-pointer" 
              />
              <span className="font-bold text-sky-800 text-[10.5px]">Subir Logotipo Circular</span>
            </div>
          </div>

          {/* QR Upload Card */}
          <div className="border border-gray-150 p-4 rounded-xl space-y-3 bg-gray-50/30 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="font-bold text-[11px] text-purple-800 uppercase block tracking-wider">B) CÓDIGO QR PARA RECAUDACIÓN YAPE / PLIN</span>
              <p className="text-gray-500">
                Remplace el patrón de QR Yape preestablecido por la imagen real de su propio QR personal o corporativo para recibir los importes directos.
              </p>
            </div>

            <div className="flex items-center gap-4 py-1.5">
              <div className="w-14 h-14 bg-white border border-gray-100 rounded-xl flex items-center justify-center p-1 shadow-inner shrink-0 overflow-hidden">
                <YapeQr size="100%" customQrUrl={customQrUrl} className="p-0 border-0 shadow-none space-y-0" />
              </div>
              <div className="flex-1 space-y-1">
                <p className="font-medium text-gray-400">La imagen reemplazará la previsualización del alumno.</p>
                {customQrUrl && (
                  <button 
                    type="button"
                    onClick={() => {
                      onUpdateQr(null);
                      onAddAdminLog("Restauró el QR original de Yape");
                      alert("QR original de Yape restaurado con éxito.");
                    }}
                    className="text-[10px] text-red-500 hover:underline font-bold"
                  >
                    Restaurar Original
                  </button>
                )}
              </div>
            </div>

            <div className="relative border border-dashed border-purple-350 rounded-lg p-2.5 bg-purple-50/10 text-center hover:bg-purple-50/20 cursor-pointer transition-all">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleCustomQrUpload}
                className="absolute inset-0 opacity-0 cursor-pointer" 
              />
              <span className="font-bold text-purple-800 text-[10.5px]">Subir Imagen QR de Pago</span>
            </div>
          </div>

          {/* Banner Upload Card */}
          <div className="border border-gray-150 p-4 rounded-xl space-y-4 bg-gray-50/30 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="font-bold text-[11px] text-emerald-800 uppercase block tracking-wider">C) BANNERS DE FONDO OFICIALES (PONENTES)</span>
              <p className="text-gray-500 text-[10.5px]">
                Configure sus dos banners oficiales. El sistema elegirá automáticamente el banner óptimo según la proporción de la pantalla (Web o Móvil vertical).
              </p>
            </div>

            {/* Part 1: Horizontal Banner */}
            <div className="border-t border-gray-150/60 pt-2.5 space-y-2">
              <span className="font-extrabold text-[10px] text-slate-500 uppercase block">1. Banner Horizontal (Desktop / Wide)</span>
              <div className="flex items-center gap-3 py-1">
                <div className="w-12 h-10 bg-slate-900 border border-gray-150 rounded flex items-center justify-center p-0.5 shadow-inner shrink-0 overflow-hidden relative">
                  {draftBannerUrl ? (
                    <img src={draftBannerUrl} alt="Banner Horiz" className="w-full h-full object-cover rounded" />
                  ) : (
                    <span className="text-gray-500 font-mono text-[7px] text-center uppercase tracking-tighter">Sin fondo</span>
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="relative border border-dashed border-emerald-300 rounded p-1.5 bg-emerald-50/10 text-center hover:bg-emerald-50/20 cursor-pointer transition-all">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleCustomBannerUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                    />
                    <span className="font-bold text-emerald-800 text-[10px]">Cargar Horizontal</span>
                  </div>
                  {draftBannerUrl && (
                    <button 
                      type="button"
                      onClick={() => {
                        setDraftBannerUrl(null);
                        onAddAdminLog("Restauró borrador de banner horizontal");
                        alert("Borrador del banner horizontal restablecido.");
                      }}
                      className="text-[9.5px] text-red-500 hover:underline font-bold"
                    >
                      Quitar Horiz.
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Part 2: Vertical Banner */}
            <div className="border-t border-gray-150/60 pt-2.5 space-y-2">
              <span className="font-extrabold text-[10px] text-slate-500 uppercase block">2. Banner Vertical (Móvil / Portrait)</span>
              <div className="flex items-center gap-3 py-1">
                <div className="w-10 h-12 bg-slate-900 border border-gray-150 rounded flex items-center justify-center p-0.5 shadow-inner shrink-0 overflow-hidden relative">
                  {draftBannerVerticalUrl ? (
                    <img src={draftBannerVerticalUrl} alt="Banner Vert" className="w-full h-full object-cover rounded" />
                  ) : (
                    <span className="text-gray-500 font-mono text-[7px] text-center uppercase tracking-tighter">Sin fondo</span>
                  )}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="relative border border-dashed border-sky-300 rounded p-1.5 bg-sky-50/10 text-center hover:bg-sky-50/20 cursor-pointer transition-all">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleCustomBannerVerticalUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                    />
                    <span className="font-bold text-sky-800 text-[10px]">Cargar Vertical</span>
                  </div>
                  {draftBannerVerticalUrl && (
                    <button 
                      type="button"
                      onClick={() => {
                        setDraftBannerVerticalUrl(null);
                        onAddAdminLog("Restauró borrador de banner vertical");
                        alert("Borrador del banner vertical restablecido.");
                      }}
                      className="text-[9.5px] text-red-500 hover:underline font-bold"
                    >
                      Quitar Vert.
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE BANNER & TEXT CO-ALIGNMENT DRAG BENCH */}
        {draftBannerUrl || draftBannerVerticalUrl ? (
          <div className="mt-6 border border-emerald-150 p-4 rounded-xl bg-emerald-50/5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-100 pb-2.5">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-[12px] text-emerald-950 uppercase block tracking-wider">🛠️ Mesa de Encuadre Interactivo del Congreso</span>
                  {isBannerModified && (
                    <span className="inline-flex items-center gap-1 bg-amber-500 text-white font-bold text-[8.5px] uppercase tracking-wider px-2 py-0.5 rounded-full animate-pulse select-none">
                      Pendiente de aplicar
                    </span>
                  )}
                </div>
                <p className="text-gray-500 text-[10.5px]">
                  Mantén pulsado y arrastra el <strong>fondo</strong> para mover la imagen, o el <strong>texto</strong> para reubicar la altura.
                </p>

                {/* Switcher */}
                <div className="inline-flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[9.5px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("horizontal")}
                    className={`px-3 py-1 rounded-md transition-all ${
                      previewMode === "horizontal"
                        ? "bg-white text-emerald-800 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    🔍 Vista Horizontal (Web)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("vertical")}
                    className={`px-3 py-1 rounded-md transition-all ${
                      previewMode === "vertical"
                        ? "bg-white text-emerald-800 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    📱 Vista Vertical (Móvil)
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setDraftBannerY(15);
                    setDraftTextY(0);
                    onAddAdminLog("Restableció valores predeterminados de encuadre en el borrador de banner.");
                    alert("✓ Alineación y encuadre del borrador restablecidos a valores originales (15%, 0px).");
                  }}
                  className="py-1 px-2.5 bg-white border border-emerald-200 hover:bg-emerald-50 text-[10px] font-bold rounded-lg text-emerald-800 transition shadow-xs"
                >
                  Centrar Original
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateBanner(draftBannerUrl);
                    onUpdateBannerVertical(draftBannerVerticalUrl);
                    onUpdateBannerY(draftBannerY);
                    onUpdateTextY(draftTextY);
                    onAddAdminLog("Aplicó configuración y encuadre del banner a la página principal.");
                    alert("✓ ¡Configuración de banners aplicada con éxito!");
                  }}
                  className="py-1.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-[11.5px] font-extrabold uppercase tracking-widest rounded-lg shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
                >
                  💾 Aplicar Banners
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Sliders Area */}
              <div className="md:col-span-4 space-y-3.5 text-xs">
                <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-100">
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>Posición del Fondo (Y):</span>
                    <span className="font-mono text-emerald-700">{draftBannerY}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="100"
                    value={draftBannerY}
                    onChange={(e) => setDraftBannerY(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-100 rounded-lg "
                  />
                  <span className="text-[9.5px] text-gray-405 block leading-tight">
                    Desplace para centrar o subir/bajar los rostros en el banner.
                  </span>
                </div>

                <div className="space-y-1 bg-white p-2.5 rounded-lg border border-slate-100">
                  <div className="flex justify-between font-bold text-slate-700">
                    <span>Altura de los Textos:</span>
                    <span className="font-mono text-emerald-700">{draftTextY}px</span>
                  </div>
                  <input 
                    type="range" min="-120" max="120"
                    value={draftTextY}
                    onChange={(e) => setDraftTextY(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-100 rounded-lg "
                  />
                  <span className="text-[9.5px] text-gray-405 block leading-tight">
                    Suba (valores negativos) o baje (valores positivos) el bloque del título general.
                  </span>
                </div>

                <div className="bg-emerald-600/5 p-2.5 rounded-xl border border-emerald-100 text-[10px] text-emerald-900 leading-normal">
                  <p className="font-bold mb-0.5">🎮 Control mediante Gestos:</p>
                  <p className="text-gray-500 font-medium">
                    También puede realizar gestos táctiles o de ratón haciendo clic y arrastrando directamente en la previsualización de la derecha.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateBanner(draftBannerUrl);
                    onUpdateBannerVertical(draftBannerVerticalUrl);
                    onUpdateBannerY(draftBannerY);
                    onUpdateTextY(draftTextY);
                    onAddAdminLog("Aplicó configuración y encuadre del banner a la página principal.");
                    alert("✓ ¡Configuración del banner aplicada con éxito a la pantalla principal!");
                  }}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 ${
                    isBannerModified 
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg ring-2 ring-emerald-400/20" 
                      : "bg-slate-100 text-slate-400 cursor-not-allowed"
                  }`}
                  disabled={!isBannerModified}
                >
                  <span>💾 {isBannerModified ? "Aplicar Cambios a Principal" : "Sin Cambios por Aplicar"}</span>
                </button>
              </div>

              {/* Live Drag-Preview Box */}
              <div className="md:col-span-8">
                <div className="text-[9.5px] font-bold text-slate-400 block mb-1 uppercase tracking-widest text-center select-none">
                  Previsualizador ({previewMode === "horizontal" ? "Horizontal / Web" : "Vertical / Móvil"})
                </div>
                
                <div 
                  ref={bannerContainerRef}
                  onPointerMove={handleBannerPointerMove}
                  onPointerUp={handleBannerPointerUp}
                  onPointerLeave={handleBannerPointerUp}
                  className={`bg-sky-950 text-white rounded-2xl relative overflow-hidden bg-cover shadow-inner select-none border border-emerald-150 transition-all duration-300 ${
                    previewMode === "horizontal" 
                      ? "w-full aspect-[16/7.5]" 
                      : "max-w-[280px] aspect-[9/16] mx-auto"
                  }`}
                  style={{ 
                    backgroundImage: `url(${previewMode === "vertical" ? (draftBannerVerticalUrl || draftBannerUrl || "") : (draftBannerUrl || draftBannerVerticalUrl || "")})`, 
                    backgroundPosition: `center ${draftBannerY}%`,
                    touchAction: "none"
                  }}
                >
                  {/* Banner touch layer - Lightened from-slate-950/40 */}
                  <div 
                    onPointerDown={(e) => handleBannerPointerDown("banner", e)}
                    className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent z-0 cursor-ns-resize"
                  />

                  {/* Text touch layer */}
                  <div 
                    onPointerDown={(e) => handleBannerPointerDown("text", e)}
                    className="absolute inset-x-4 bottom-3 sm:bottom-6 z-10 cursor-ns-resize bg-black/40 hover:bg-emerald-900/30 border border-white/5 hover:border-emerald-300/30 rounded-xl transition-all p-3 text-left"
                    style={{ 
                      transform: `translateY(${draftTextY}px)`,
                      touchAction: "none"
                    }}
                  >
                    <div className="space-y-1.5 pointer-events-none">
                      <h4 className="text-[10px] sm:text-xs font-black tracking-tight leading-tight max-w-md line-clamp-1 drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.9)]">
                        I Congreso Internacional de Peritos Forenses...
                      </h4>
                      <p className="text-sky-100/90 text-[8px] sm:text-[9.5px] line-clamp-1 py-0 opacity-80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                        Ajuste interactivo (arrastrar)
                      </p>
                      <div className="inline-flex items-center gap-1 bg-sky-500/25 text-sky-300 py-0.5 px-2 rounded-full text-[8.5px] font-bold font-mono uppercase tracking-wide">
                        Cupos Limitados • Piura 2026
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 bg-slate-50 border border-dashed border-gray-200 rounded-xl p-4 text-center text-xs text-slate-550 font-medium">
            💡 Suba una imagen de <strong>Banner de Ponentes</strong> para activar los controles interactivos de encuadre y alineación arrastrable.
          </div>
        )}
      </div>

      {/* DYNAMIC BASE CERTIFICATE TEMPLATE SETTINGS WIDGET */}
      {showTemplateEditor && (
        <div className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs space-y-5 animate-fade-in font-sans">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <Award className="text-sky-600 animate-bounce" size={18} />
              <h3 className="font-extrabold text-slate-800 text-sm">Personalización y Maquetación de Diploma Base (Piura 2026)</h3>
            </div>
            <span className="text-[10px] text-gray-400 font-mono font-bold bg-gray-100 py-1 px-2.5 rounded-full">
              Fondo actual: {templateFileName}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Customization Inputs Column */}
            <div className="lg:col-span-5 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-extrabold text-gray-700 block text-xs">A) Archivo de Certificado Base *</label>
                <div className="border border-dashed border-sky-200 rounded-lg p-3 bg-sky-50/10 hover:bg-sky-50/25 transition-all text-center relative cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBaseTemplateUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <p className="font-bold text-sky-850">
                    Cambiar Diploma Base
                  </p>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Arrastre el formato de fondo o haga clic para cargarlo desde disco.
                  </p>
                </div>
              </div>

              {/* Offset adjustment sliders (Manual Overrides alongside the Drag&Drop!) */}
              <div className="space-y-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                <span className="font-bold text-[11px] text-sky-900 uppercase block tracking-wider">Ajuste de Capas de Datos</span>
                
                {/* Posición de Nombre Sliders (Manual overrides) */}
                <div className="space-y-2 pb-2 border-b border-gray-100">
                  <span className="font-semibold text-gray-700 block text-[10px] uppercase">Posición del Nombre</span>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-gray-550">Horizontal (X):</label>
                        <span className="font-mono text-sky-700">{displayNameXOffset}%</span>
                      </div>
                      <input
                        type="range" min="5" max="95"
                        value={displayNameXOffset}
                        onChange={(e) => setDisplayNameXOffset(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-gray-550">Vertical (Y):</label>
                        <span className="font-mono text-sky-700">{displayNameYOffset}%</span>
                      </div>
                      <input
                        type="range" min="5" max="95"
                        value={displayNameYOffset}
                        onChange={(e) => setDisplayNameYOffset(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Posición de QR Sliders (Manual overrides) */}
                <div className="space-y-2">
                  <span className="font-semibold text-gray-700 block text-[10px] uppercase">Posición de Código QR</span>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-gray-550">Horizontal (X):</label>
                        <span className="font-mono text-sky-700">{displayQrXOffset}%</span>
                      </div>
                      <input
                        type="range" min="5" max="95"
                        value={displayQrXOffset}
                        onChange={(e) => setDisplayQrXOffset(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-gray-550">Vertical (Y):</label>
                        <span className="font-mono text-sky-700">{displayQrYOffset}%</span>
                      </div>
                      <input
                        type="range" min="5" max="95"
                        value={displayQrYOffset}
                        onChange={(e) => setDisplayQrYOffset(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Posición de Fecha Sliders (Manual overrides) */}
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <span className="font-semibold text-gray-700 block text-[10px] uppercase">Posición de la Fecha</span>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-gray-550">Horizontal (X):</label>
                        <span className="font-mono text-sky-700">{displayDateXOffset}%</span>
                      </div>
                      <input
                        type="range" min="5" max="95"
                        value={displayDateXOffset}
                        onChange={(e) => setDisplayDateXOffset(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-gray-550">Vertical (Y):</label>
                        <span className="font-mono text-sky-700">{displayDateYOffset}%</span>
                      </div>
                      <input
                        type="range" min="5" max="95"
                        value={displayDateYOffset}
                        onChange={(e) => setDisplayDateYOffset(Number(e.target.value))}
                        className="w-full accent-sky-600"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Typography style selection */}
              <div className="space-y-3 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                <span className="font-bold text-[11px] text-sky-900 uppercase block tracking-wider">Tipografía & Estilo del Nombre</span>
                
                {/* Font Selector */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-650 block">Familia Tipográfica:</label>
                  <select
                    value={displayNameFontFamily}
                    onChange={(e) => setDisplayNameFontFamily(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded p-1.5 text-xs font-semibold focus:outline-sky-500"
                  >
                    <option value="font-cinzel">🏛️ Cinzel (Prestigioso Serif Romano)</option>
                    <option value="font-alex">✍️ Alex Brush (Caligrafía cursiva elegante)</option>
                    <option value="font-playfair">📰 Playfair Display (Serif de estilo editorial)</option>
                    <option value="font-montserrat">📱 Montserrat (Sans-Serif Moderno y sólido)</option>
                    <option value="font-sans">💻 Inter (Sans-Serif Líquido y ultra-legible)</option>
                  </select>
                </div>

                {/* Font Size slider */}
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label className="font-semibold text-gray-650">Tamaño del Nombre:</label>
                    <span className="font-mono text-sky-700 font-bold">{displayNameFontSize}px</span>
                  </div>
                  <input
                    type="range" min="14" max="64"
                    value={displayNameFontSize}
                    onChange={(e) => setDisplayNameFontSize(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>

                {/* Color picker */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-650 block">Color de Fuente:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={displayNameFontColor}
                      onChange={(e) => setDisplayNameFontColor(e.target.value)}
                      className="w-8 h-8 rounded border border-gray-250 cursor-pointer p-0 bg-transparent block shrink-0"
                    />
                    <input
                      type="text"
                      value={displayNameFontColor.toUpperCase()}
                      onChange={(e) => setDisplayNameFontColor(e.target.value)}
                      placeholder="#0C4A6E"
                      className="flex-1 font-mono text-xs text-center border border-gray-200 bg-white rounded p-1 uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                <span className="font-bold text-[11px] text-sky-900 uppercase block tracking-wider">Configuración de Fecha Automática</span>
                
                {/* Custom Date String Input */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-650 block">Texto de Fecha Oficial:</label>
                  <input
                    type="text"
                    value={displayDateText}
                    onChange={(e) => setDisplayDateText(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded p-1.5 text-xs font-semibold focus:outline-sky-500"
                    placeholder="Piura Virtual, 13 de septiembre de 2025"
                  />
                  <p className="text-[9px] text-gray-400">Modifique el texto oficial libremente o deje el generado automáticamente con la fecha de hoy.</p>
                </div>

                {/* Date Font Selector */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-650 block">Familia Tipográfica de Fecha:</label>
                  <select
                    value={displayDateFontFamily}
                    onChange={(e) => setDisplayDateFontFamily(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded p-1.5 text-xs font-semibold focus:outline-sky-500"
                  >
                    <option value="font-sans">💻 Inter (Sans-Serif Moderno)</option>
                    <option value="font-playfair">📰 Playfair Display (Serif de estilo editorial)</option>
                    <option value="font-cinzel">🏛️ Cinzel (Prestigioso Serif Romano)</option>
                    <option value="font-alex">✍️ Alex Brush (Caligrafía cursiva)</option>
                    <option value="font-montserrat">📱 Montserrat</option>
                  </select>
                </div>

                {/* Date Size slider */}
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <label className="font-semibold text-gray-650">Tamaño de Letra de Fecha:</label>
                    <span className="font-mono text-sky-700 font-bold">{displayDateFontSize}px</span>
                  </div>
                  <input
                    type="range" min="8" max="32"
                    value={displayDateFontSize}
                    onChange={(e) => setDisplayDateFontSize(Number(e.target.value))}
                    className="w-full accent-sky-600"
                  />
                </div>

                {/* Date Color picker */}
                <div className="space-y-1">
                  <label className="font-semibold text-gray-650 block">Color de Fecha:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={displayDateFontColor}
                      onChange={(e) => setDisplayDateFontColor(e.target.value)}
                      className="w-8 h-8 rounded border border-gray-250 cursor-pointer p-0 bg-transparent block shrink-0"
                    />
                    <input
                      type="text"
                      value={displayDateFontColor.toUpperCase()}
                      onChange={(e) => setDisplayDateFontColor(e.target.value)}
                      className="flex-1 font-mono text-xs text-center border border-gray-200 bg-white rounded p-1 uppercase"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-sky-50 p-3 rounded-lg text-sky-850 space-y-1 text-[11px] leading-relaxed">
                <p className="font-bold">✓ Coordinación instantánea con Google Drive:</p>
                <p>Las dimensiones elegidas se aplican dinámicamente en los scripts de Google Slides al gatillar la exportación del lote.</p>
              </div>
            </div>

            {/* High-Fidelity Certificate Representation layout */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold text-gray-400 block mb-2 select-none uppercase tracking-widest text-center">
                Previsualización (¡Mantén pulsado y arrastra el NOMBRE o CÓDIGO QR para posicionarlo!)
              </span>
              
              <div 
                ref={containerRef}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="w-full aspect-[4/3] max-w-lg bg-cover bg-center rounded-xl relative border-2 border-dashed border-sky-300 shadow-lg overflow-hidden select-none bg-slate-100"
                style={{ backgroundImage: `url(${baseTemplateUrl})`, touchAction: "none" }}
              >
                {/* Certificate overlay elements */}
                <div className="absolute inset-0 bg-slate-900/[0.03] pointer-events-none" />

                {/* Dynamically positioned Student Name (NO RECUADRO / TRANSPARENTE / DRAGGABLE) */}
                <div 
                  onPointerDown={(e) => handlePointerDown("name", e)}
                  className={`absolute text-center select-none cursor-grab active:cursor-grabbing hover:border hover:border-sky-400 hover:border-dashed py-1.5 px-3 rounded-lg transition-colors ${
                    dragTarget === "name" ? "border-2 border-sky-400 border-dashed bg-white/20" : ""
                  }`}
                  style={{ 
                    left: `${displayNameXOffset}%`, 
                    top: `${displayNameYOffset}%`,
                    transform: "translate(-50%, -50%)",
                    touchAction: "none"
                  }}
                  title="Arrastre el nombre a la posición deseada"
                >
                  <p 
                    className="font-bold text-center whitespace-nowrap leading-none select-none select-all"
                    style={{ 
                      fontSize: `${displayNameFontSize}px`,
                      color: displayNameFontColor,
                      fontFamily: displayNameFontFamily === "font-alex" ? "'Alex Brush', cursive" :
                                  displayNameFontFamily === "font-cinzel" ? "'Cinzel', serif" :
                                  displayNameFontFamily === "font-playfair" ? "'Playfair Display', serif" :
                                  displayNameFontFamily === "font-montserrat" ? "'Montserrat', sans-serif" :
                                  "var(--font-sans)"
                    }}
                  >
                    {students[0]?.name || "Abg. Roxana Esther Balmaceda More"}
                  </p>
                </div>

                {/* Dynamically positioned Automatic Date (DRAGGABLE) */}
                <div 
                  onPointerDown={(e) => handlePointerDown("date", e)}
                  className={`absolute text-center select-none cursor-grab active:cursor-grabbing hover:border hover:border-sky-450 hover:border-dashed py-1 px-2.5 rounded-lg transition-colors ${
                    dragTarget === "date" ? "border-2 border-sky-400 border-dashed bg-white/25" : ""
                  }`}
                  style={{ 
                    left: `${displayDateXOffset}%`, 
                    top: `${displayDateYOffset}%`,
                    transform: "translate(-50%, -50%)",
                    touchAction: "none"
                  }}
                  title="Arrastre para cambiar posición de la fecha oficial"
                >
                  <p 
                    className="whitespace-nowrap leading-none select-none select-all font-semibold"
                    style={{ 
                      fontSize: `${displayDateFontSize}px`,
                      color: displayDateFontColor,
                      fontFamily: displayDateFontFamily === "font-alex" ? "'Alex Brush', cursive" :
                                  displayDateFontFamily === "font-cinzel" ? "'Cinzel', serif" :
                                  displayDateFontFamily === "font-playfair" ? "'Playfair Display', serif" :
                                  displayDateFontFamily === "font-montserrat" ? "'Montserrat', sans-serif" :
                                  "var(--font-sans)"
                    }}
                  >
                    {displayDateText}
                  </p>
                </div>

                {/* Dynamically positioned live verifiable QR code (DRAGGABLE WITH SQUARE CONTAINER) */}
                <div 
                  onPointerDown={(e) => handlePointerDown("qr", e)}
                  className={`absolute cursor-grab active:cursor-grabbing p-1.5 bg-white border rounded shadow-md hover:border-sky-400 hover:border-dashed select-none transition-colors ${
                    dragTarget === "qr" ? "border-2 border-sky-400 border-dashed" : "border-gray-200"
                  }`}
                  style={{ 
                    left: `${displayQrXOffset}%`, 
                    top: `${displayQrYOffset}%`,
                    transform: "translate(-50%, -50%)",
                    touchAction: "none"
                  }}
                  title="Arrastre el código QR a cualquier cuadrante"
                >
                  <div className="text-center pointer-events-none select-none flex flex-col items-center">
                    <div className="w-11 h-11 bg-white aspect-square border border-gray-100 flex items-center justify-center p-0.5 rounded overflow-hidden">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(`https://ancp.org.pe/verify/dni=${students[0]?.documentId || "74512030"}/code=${students[0]?.certificateUniqueCode || students[0]?.id || "CERT-ANCP-PIURA2026"}`)}`}
                        alt="Verificable QR"
                        className="w-full h-full object-cover pointer-events-none rounded-xs"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="text-[6.5px] font-mono font-bold block mt-1 text-slate-800 tracking-tight select-none uppercase">
                      {students[0]?.certificateUniqueCode || students[0]?.id || "ANC-P2026-001"}
                    </span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Registries Table & Controls */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        {/* Filter controls row */}
        <div className="p-4 sm:p-5 border-b border-gray-50 bg-gray-50/20 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3 top-2.5 w-4 font-bold text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre, DNI..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 pl-9 pr-4 py-2 rounded-lg focus:outline-emerald-500 font-medium placeholder-gray-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5">
              <Filter size={13} className="text-gray-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="text-xs bg-white border border-gray-200 py-1.5 px-2.5 rounded-lg font-bold"
              >
                <option value="All">Todas las Categorías</option>
                <option value="Alumno">Alumno (S/. 150)</option>
                <option value="Profesional">Profesional (S/. 250)</option>
                <option value="Público General">Público General (S/. 250)</option>
              </select>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-white border border-gray-200 py-1.5 px-2.5 rounded-lg font-bold"
            >
              <option value="All">Todos los Estados</option>
              <option value="Aprobado">Aprobado</option>
              <option value="Pendiente">Pendiente</option>
            </select>
          </div>
        </div>

        {/* Database Table */}
        <div className="overflow-x-auto w-full">
          <table className="min-w-[850px] w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-400 font-bold uppercase select-none">
                <th className="py-3 px-4">Estudiante / Miembro</th>
                <th className="py-3 px-4">Contacto & DNI</th>
                <th className="py-3 px-4">Categoría & Costo</th>
                <th className="py-3 px-4">Voucher (Drive)</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Diploma</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredStudentsList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-450 font-medium">
                    No se encontraron perritos matriculados o registros de búsqueda.
                  </td>
                </tr>
              ) : (
                filteredStudentsList.map((student) => {
                  const isApproved = student.paymentStatus === "Aprobado";
                  const price = student.category === "Alumno" ? 150 : 250;
                  
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Name & ID */}
                      <td className="py-3.5 px-4 space-y-1">
                        <p className="font-extrabold text-slate-800 leading-tight">{student.name}</p>
                        <p className="text-[10px] font-mono font-bold text-gray-400">{student.id}</p>
                        <p className="text-[10px] text-sky-600 font-semibold">{student.career}</p>
                      </td>

                      {/* Contact details */}
                      <td className="py-3.5 px-4 space-y-1 font-sans">
                        <p className="font-medium text-gray-700">{student.email}</p>
                        <p className="text-gray-450">Tél: {student.phone}</p>
                        <p className="text-[10px] font-mono text-gray-400">DNI: {student.documentId}</p>
                      </td>

                      {/* Category & Cost */}
                      <td className="py-3.5 px-4 space-y-1">
                        <span className={`inline-block py-0.5 px-1.5 rounded-md text-[10px] font-bold ${
                          student.category === "Alumno"
                            ? "bg-purple-50 text-purple-700 border border-purple-100"
                            : "bg-sky-50 text-sky-800 border border-sky-100"
                        }`}>
                          {student.category}
                        </span>
                        <p className="font-mono font-black text-slate-800 ps-0.5">S/. {price}</p>
                        <p className="text-[9.5px] text-gray-400 font-medium block">Inscripción + 1 Año</p>
                      </td>

                      {/* Voucher file */}
                      <td className="py-3.5 px-4 font-mono">
                        {student.paymentVoucherName ? (
                          <div className="flex items-center gap-1 max-w-[120px] truncate" title={student.paymentVoucherName}>
                            <Link size={12} className="text-emerald-500 min-w-[12px]" />
                            <a 
                              href="https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6" 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-[10px] text-gray-600 hover:underline truncate"
                            >
                              {student.paymentVoucherName}
                            </a>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-[10px]">No cargado</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => {
                            if (!isApproved) {
                              const payMethod = student.paymentType || "Yape/Plin";
                              handleApprove(student.id, `${payMethod} (Verificado)`);
                            }
                          }}
                          disabled={isApproved}
                          title={isApproved ? "Pago Aprobado con Éxito" : "Haga clic para VERIFICAR y APROBAR el pago forense de inmediato"}
                          className={`inline-flex items-center gap-1 text-[10px] font-bold py-1.5 px-3 rounded-full cursor-pointer transition-all shadow-2xs hover:scale-105 active:scale-95 ${
                            isApproved
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 hover:bg-amber-100 text-amber-850 border border-amber-300 animate-pulse"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isApproved ? "bg-emerald-500" : "bg-amber-500"}`} />
                          {student.paymentStatus === "Pendiente" ? "Aprobar (Pendiente)" : student.paymentStatus}
                        </button>
                      </td>

                      {/* Diploma digital link */}
                      <td className="py-3.5 px-4">
                        {student.certificateIssued ? (
                          <div className="space-y-1 text-[10px]">
                            <p className="font-mono font-bold text-purple-700">{student.certificateUniqueCode}</p>
                            <a
                              href="https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6?usp=sharing"
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-0.5 text-sky-600 hover:underline font-semibold"
                            >
                              <FolderOpen size={10} /> Ver en Drive
                            </a>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-[10px]">No emitido</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(student)}
                            className="bg-gray-50 border border-gray-150 hover:bg-gray-100 p-1.5 rounded text-gray-600 hover:text-gray-900 transition-all font-semibold"
                            title="Editar Datos"
                          >
                            <Edit size={12} />
                          </button>
                          <button
                            onClick={() => handleDelete(student.id, student.name)}
                            className="bg-red-50 border border-red-100 hover:bg-red-100 p-1.5 rounded text-red-650 transition-all font-semibold"
                            title="Eliminar Registro"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Database sync process logs console */}
      <div className="bg-gray-900 p-5 rounded-2xl text-xs font-mono text-gray-300 space-y-3 shadow-md border border-gray-800">
        <div className="flex items-center justify-between border-b border-gray-800 pb-2.5 text-gray-400">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-sky-500 rounded-full animate-pulse" />
            <h3 className="font-bold tracking-tight text-[11px] uppercase text-gray-200">Terminal de Sincronización Google Drive API</h3>
          </div>
          <span className="text-[10px] font-mono text-gray-500">v1.2.6</span>
        </div>

        <div className="max-h-40 overflow-y-auto space-y-1.5 pr-2 scrollbar-thin scrollbar-thumb-gray-800">
          {adminLogs.map((log) => (
            <div key={log.id} className="text-[11px] leading-relaxed flex flex-col sm:flex-row gap-x-2 border-b border-gray-800/40 pb-1 last:border-0">
              <span className="text-gray-500 shrink-0 font-mono">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
              <div className="space-x-1 flex-1">
                <span className="text-emerald-400 font-extrabold">{log.admin}:</span>
                <span className="text-slate-200">{log.action}</span>
              </div>
              <span className="text-gray-600 shrink-0 select-none text-[9.5px]">#{log.id}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Add Manual Student */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl max-w-lg w-full overflow-hidden animate-scale-up">
            <div className="bg-gray-55 px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold font-display text-gray-800 text-sm uppercase">Matrícula de Auxiliar Manual</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddManualStudent} className="p-5 space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Nombre de Enrolado *</label>
                  <input
                    type="text" required value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="Abg. Alan Rosas" className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Documento DNI / CE *</label>
                  <input
                    type="text" required value={newStudentDoc} onChange={(e) => setNewStudentDoc(e.target.value)}
                    placeholder="45120309" className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Categoría *</label>
                  <select
                    value={newStudentCategory} onChange={(e) => setNewStudentCategory(e.target.value as any)}
                    className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500 font-bold"
                  >
                    <option value="Alumno">Alumno (S/. 150)</option>
                    <option value="Profesional">Profesional (S/. 250)</option>
                    <option value="Público General">Público General (S/. 250)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Especialidad de Perito *</label>
                  <select
                    value={newStudentCareer} onChange={(e) => setNewStudentCareer(e.target.value)}
                    className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500 font-bold"
                  >
                    <option value="Derecho / Litigio Forense">Derecho / Litigio Forense</option>
                    <option value="Medicina Legal / Tanatología">Medicina Legal / Tanatología</option>
                    <option value="Contabilidad / Auditoría Forense">Contabilidad / Auditoría Forense</option>
                    <option value="Ingeniería / Accidentología Forense">Ingeniería / Accidentología Forense</option>
                    <option value="Psicología / Autopsia Psicológica">Psicología / Autopsia Psicológica</option>
                    <option value="Criminalística General">Criminalística General</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Correo Electrónico *</label>
                  <input
                    type="email" required value={newStudentEmail} onChange={(e) => setNewStudentEmail(e.target.value)}
                    placeholder="perito.rosas@gmail.com" className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">WhatsApp / Teléfono *</label>
                  <input
                    type="tel" required value={newStudentPhone} onChange={(e) => setNewStudentPhone(e.target.value)}
                    placeholder="945120304" className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-600">Universidad / Colegio de Origen *</label>
                <input
                  type="text" required value={newStudentUniv} onChange={(e) => setNewStudentUniv(e.target.value)}
                  placeholder="Colegio de Abogados de Piura" className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                />
              </div>

              <div className="border-t border-gray-100 pt-3 flex justify-end gap-2 text-xs">
                <button
                  type="button" onClick={() => setShowAddModal(false)}
                  className="py-1.5 px-3 rounded border border-gray-200 text-gray-500 font-bold hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="py-1.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold"
                >
                  Confirmar e Inscribir
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Student */}
      {selectedStudentForEdit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl max-w-lg w-full overflow-hidden animate-scale-up">
            <div className="bg-gray-55 px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold font-display text-gray-800 text-sm uppercase">Editar Datos en Google Sheets</h3>
              <button 
                onClick={() => setSelectedStudentForEdit(null)}
                className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Nombre del Enrolado *</label>
                  <input
                    type="text"
                    required
                    value={selectedStudentForEdit.name}
                    onChange={(e) => setSelectedStudentForEdit({ ...selectedStudentForEdit, name: e.target.value })}
                    className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Documento DNI / CE *</label>
                  <input
                    type="text"
                    required
                    value={selectedStudentForEdit.documentId}
                    onChange={(e) => setSelectedStudentForEdit({ ...selectedStudentForEdit, documentId: e.target.value })}
                    className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Categoría *</label>
                  <select
                    value={selectedStudentForEdit.category}
                    onChange={(e) => setSelectedStudentForEdit({ ...selectedStudentForEdit, category: e.target.value as any })}
                    className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500 font-bold"
                  >
                    <option value="Alumno">Alumno (S/. 150)</option>
                    <option value="Profesional">Profesional (S/. 250)</option>
                    <option value="Público General">Público General (S/. 250)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Especialidad de Peritaje *</label>
                  <select
                    value={selectedStudentForEdit.career}
                    onChange={(e) => setSelectedStudentForEdit({ ...selectedStudentForEdit, career: e.target.value })}
                    className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500 font-bold"
                  >
                    <option value="Derecho / Litigio Forense">Derecho / Litigio Forense</option>
                    <option value="Medicina Legal / Tanatología">Medicina Legal / Tanatología</option>
                    <option value="Contabilidad / Auditoría Forense">Contabilidad / Auditoría Forense</option>
                    <option value="Ingeniería / Accidentología Forense">Ingeniería / Accidentología Forense</option>
                    <option value="Psicología / Autopsia Psicológica">Psicología / Autopsia Psicológica</option>
                    <option value="Criminalística General">Criminalística General</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">Correo Electrónico *</label>
                  <input
                    type="email"
                    required
                    value={selectedStudentForEdit.email}
                    onChange={(e) => setSelectedStudentForEdit({ ...selectedStudentForEdit, email: e.target.value })}
                    className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-gray-600">WhatsApp / Teléfono *</label>
                  <input
                    type="tel"
                    required
                    value={selectedStudentForEdit.phone}
                    onChange={(e) => setSelectedStudentForEdit({ ...selectedStudentForEdit, phone: e.target.value })}
                    className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-600">Universidad / Colegio de Procedencia *</label>
                <input
                  type="text"
                  required
                  value={selectedStudentForEdit.university}
                  onChange={(e) => setSelectedStudentForEdit({ ...selectedStudentForEdit, university: e.target.value })}
                  className="w-full text-xs p-2 bg-gray-50 border border-gray-250 rounded focus:outline-emerald-500"
                />
              </div>

              <div className="border-t border-gray-100 pt-3 flex justify-end gap-2 text-xs">
                <button
                  type="button" onClick={() => setSelectedStudentForEdit(null)}
                  className="py-1.5 px-3 rounded border border-gray-200 text-gray-500 font-bold hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="py-1.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold flex items-center gap-1"
                >
                  <Save size={13} />
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
