/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Check, ShieldCheck, Ticket, CreditCard, Landmark, QrCode, 
  FileCheck, Download, Award, GraduationCap, Users, Calendar, 
  MapPin, HelpCircle, ArrowRight, Share2, Printer, CloudLightning, Search, ShieldAlert, Lock
} from "lucide-react";
import { Student } from "../types";
import AncpLogo from "./AncpLogo";
import YapeQr from "./YapeQr";

interface RegistrationFormProps {
  onAddStudent: (newStudent: Omit<Student, "id" | "certificateIssued">) => void;
  onAddAdminLog: (action: string) => void;
  students: Student[];
  customLogoUrl: string | null;
  customQrUrl: string | null;
  customBannerUrl: string | null;
  customBannerVerticalUrl: string | null;
  customBannerY?: number;
  customTextY?: number;
}

export default function RegistrationForm({ 
  onAddStudent, 
  onAddAdminLog, 
  students,
  customLogoUrl,
  customQrUrl,
  customBannerUrl,
  customBannerVerticalUrl,
  customBannerY = 15,
  customTextY = 0
}: RegistrationFormProps) {
  // Input fields
  const [name, setName] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [category, setCategory] = useState<"Alumno" | "Profesional" | "Público General">("Alumno");
  const [university, setUniversity] = useState("");
  const [career, setCareer] = useState("Derecho / Litigio Forense");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  
  // Payment states
  const [paymentType, setPaymentType] = useState<"Yape/Plin" | "Transferencia" | "Tarjeta">("Yape/Plin");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [voucherFile, setVoucherFile] = useState<File | null>(null);
  const [simulatedFileName, setSimulatedFileName] = useState("");

  const [step, setStep] = useState<"form" | "success">("form");
  const [generatedRegId, setGeneratedRegId] = useState("");
  const [finalPrice, setFinalPrice] = useState(150);

  // Verifier states
  const [verifyCodeOrDni, setVerifyCodeOrDni] = useState("");
  const [verifiedResult, setVerifiedResult] = useState<Student | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [showVerifierBox, setShowVerifierBox] = useState(false);

  // Sharing states
  const [copiedLink, setCopiedLink] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVertical, setIsVertical] = useState(false);

  React.useEffect(() => {
    const checkLayout = () => {
      setIsMobile(window.innerWidth < 640);
      setIsVertical(window.innerWidth < window.innerHeight || window.innerWidth < 768);
    };
    checkLayout();
    window.addEventListener("resize", checkLayout);
    return () => window.removeEventListener("resize", checkLayout);
  }, []);

  const handleCopyShareLink = () => {
    // Generate absolute sharing url
    const shareUrl = window.location.origin;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }).catch(() => {
      alert("Enlace de matrícula: " + shareUrl);
    });
  };

  // Dynamic price calculation
  const handleCategoryChange = (cat: "Alumno" | "Profesional" | "Público General") => {
    setCategory(cat);
    if (cat === "Alumno") {
      setFinalPrice(150);
    } else {
      setFinalPrice(250);
    }
  };

  // Search logic for verifier
  const handleVerifySearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    if (!verifyCodeOrDni.trim()) {
      setVerifiedResult(null);
      return;
    }
    const cleanQuery = verifyCodeOrDni.trim().toLowerCase();
    const found = students.find(s => 
      s.documentId === cleanQuery || 
      s.id.toLowerCase() === cleanQuery || 
      (s.certificateUniqueCode && s.certificateUniqueCode.toLowerCase() === cleanQuery)
    );
    setVerifiedResult(found || null);
  };

  // Drag & drop file simulation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setVoucherFile(file);
      setSimulatedFileName(file.name);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setVoucherFile(file);
      setSimulatedFileName(file.name);
    }
  };

  const generateMockVoucherName = () => {
    const ext = paymentType === "Yape/Plin" ? "png" : "pdf";
    const cleanedName = name.toLowerCase().replace(/\s+/g, "_");
    return `${paymentType.toLowerCase().replace("/", "_")}_voucher_${cleanedName}_compra.${ext}`;
  };

  const handleSubmitRegistration = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !documentId || !email || !phone || !university) {
      alert("Por favor, complete todos los campos obligatorios (*).");
      return;
    }

    // Assign temporary simulated file name if none dragged
    const activeFileName = simulatedFileName || generateMockVoucherName();

    // Generate unique code inside the designated Piura event registry
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const regCode = `ANCP-2026-${randomHex}`;
    setGeneratedRegId(regCode);

    // Instant approval if credit card, otherwise pending confirmation
    const isApprovedDirectly = paymentType === "Tarjeta";

    onAddStudent({
      name,
      documentId,
      category,
      university,
      career,
      email,
      phone,
      paymentStatus: isApprovedDirectly ? "Aprobado" : "Pendiente",
      paymentType,
      paymentVoucherName: activeFileName,
      registrationDate: new Date().toISOString(),
      ...(isApprovedDirectly ? {
        membershipExpiry: new Date(Date.now() + 365 * 86400 * 1000).toISOString().split("T")[0]
      } : {})
    });

    onAddAdminLog(
      `Nuevo enrolamiento web: ${name} (${category}) - S/. ${finalPrice} pagados por ${paymentType}. Guardado digitalmente en Google Drive.`
    );

    setStep("success");
  };

  const isPaymentGiven = simulatedFileName !== "" || paymentType === "Tarjeta";

  // Intelligently choose the optimal banner based on the user's viewport aspect ratio
  const activeBanner = isVertical
    ? (customBannerVerticalUrl || customBannerUrl || null)
    : (customBannerUrl || customBannerVerticalUrl || null);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero Header Area */}
      <div 
        className={`bg-sky-950 text-white rounded-3xl p-5 shadow-xl relative overflow-hidden transition-all ${
          activeBanner
            ? "pt-32 pb-2 px-4 xs:px-6 sm:pt-72 sm:pb-3.5 sm:px-12 min-h-[490px] sm:min-h-[540px] flex items-end" 
            : "p-6 sm:p-10 flex items-center"
        }`}
      >
        {/* Dynamic Responsive Banner Component */}
        {activeBanner && (
          <div 
            className="absolute inset-0 bg-cover bg-no-repeat transition-all duration-300 pointer-events-none z-0"
            style={{ 
              backgroundImage: `url(${activeBanner})`, 
              backgroundPosition: `center ${customBannerY}%` 
            }}
          />
        )}

        {/* Cinematic dark overlay: from-black/95 at the base (to protect text) to transparent/20 at center-top (protecting faces) */}
        {activeBanner ? (
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/20 to-transparent z-0 pointer-events-none" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-sky-950 via-sky-900 to-slate-900 z-0 pointer-events-none" />
        )}

        {/* Ambient glow details if no banner uploaded */}
        {!activeBanner && (
          <>
            <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none" />
          </>
        )}
        
        <div 
          className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 w-full transition-transform duration-150 ease-out"
          style={{ transform: `translateY(${(isMobile ? customTextY * 0.3 : customTextY) + 20}px)` }}
        >
          <div className="space-y-1.5 sm:space-y-2 flex-1 select-none">
            <h1 className="text-lg xs:text-xl sm:text-2.5xl md:text-2.8xl font-black font-display tracking-tight leading-[1.1] sm:leading-[1.15] md:leading-[1.15] max-w-3xl drop-shadow-[0_4px_12px_rgba(2,6,23,0.95)]">
              I Congreso Internacional de Peritos Forenses: La Actuación Profesional y la Eficacia del Dictamen Pericial en el Proceso Penal y Civil - Piura 2026
            </h1>
            
            <p className="text-sky-100/90 text-[10.5px] xs:text-[11.5px] sm:text-xs md:text-[13px] max-w-2.5xl font-medium leading-tight sm:leading-snug drop-shadow-[0_2px_8px_rgba(2,6,23,0.95)]">
              Únete al evento forense más prestigioso del norte peruano. Tu inscripción incluye acceso completo al seminario presencial/virtual y la membresía anual gratuita como Perito Asociado de la ANCP.
            </p>

            <div className="flex flex-wrap items-center gap-2 gap-y-1.5 pt-1 text-[10px] sm:text-xs font-semibold">
              <div className="inline-flex items-center gap-1 bg-sky-500/25 text-sky-300 py-0.5 px-2 rounded-full text-[9px] sm:text-[10px] font-bold font-mono uppercase tracking-wide backdrop-blur-xs shadow-lg shadow-black/10">
                <CloudLightning size={11} className="animate-bounce" />
                Cupos Limitados • Piura 2026
              </div>
              <span className="flex items-center gap-1 bg-black/45 py-0.5 px-2 rounded-md border border-white/10 backdrop-blur-md shadow-md text-[9px] sm:text-[10px] text-sky-200">
                <Calendar size={11} className="text-sky-400" />
                31 de Julio y 01 de Agosto, 2026
              </span>
            </div>
          </div>
        </div>
      </div>

      {step === "form" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Side */}
          <form onSubmit={handleSubmitRegistration} className="lg:col-span-12 bg-white p-6 sm:p-8 rounded-2xl border border-sky-100 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-gray-800 border-b border-sky-50/80 pb-3 flex items-center gap-2">
              <Ticket className="text-sky-500" /> Formulario Oficial de Matrícula
            </h2>

            {/* Price Selector Cards */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">1. Seleccione su Categoría de Matrícula</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Alumno Card */}
                <button
                  type="button"
                  onClick={() => handleCategoryChange("Alumno")}
                  className={`border-2 p-4 rounded-xl text-left transition-all duration-200 relative overflow-hidden flex flex-col justify-between h-36 ${
                    category === "Alumno"
                      ? "border-sky-500 bg-sky-50/20 ring-2 ring-sky-500/20"
                      : "border-gray-100 hover:border-gray-200 bg-gray-50/30"
                  }`}
                >
                  {category === "Alumno" && (
                    <div className="absolute top-2 right-2 bg-sky-500 text-white rounded-full p-0.5">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="text-sky-700 font-bold text-xs uppercase tracking-wider block font-mono">Alumnos Pregrado</span>
                    <h3 className="text-lg font-bold text-gray-800">Estudiantes</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-gray-900 font-mono">S/. 150</span>
                    <span className="text-xs text-gray-400 font-medium">pago único</span>
                  </div>
                </button>

                {/* Profesional Card */}
                <button
                  type="button"
                  onClick={() => handleCategoryChange("Profesional")}
                  className={`border-2 p-4 rounded-xl text-left transition-all duration-200 relative overflow-hidden flex flex-col justify-between h-36 ${
                    category === "Profesional"
                      ? "border-sky-500 bg-sky-50/20 ring-2 ring-sky-500/20"
                      : "border-gray-100 hover:border-gray-200 bg-gray-50/30"
                  }`}
                >
                  {category === "Profesional" && (
                    <div className="absolute top-2 right-2 bg-sky-500 text-white rounded-full p-0.5">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="text-sky-700 font-bold text-xs uppercase tracking-wider block font-mono">Peritos y Doctores</span>
                    <h3 className="text-lg font-bold text-gray-800">Profesionales</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-gray-900 font-mono">S/. 250</span>
                    <span className="text-xs text-gray-400 font-medium">pago único</span>
                  </div>
                </button>

                {/* Public General Card */}
                <button
                  type="button"
                  onClick={() => handleCategoryChange("Público General")}
                  className={`border-2 p-4 rounded-xl text-left transition-all duration-200 relative overflow-hidden flex flex-col justify-between h-36 ${
                    category === "Público General"
                      ? "border-sky-500 bg-sky-50/20 ring-2 ring-sky-500/20"
                      : "border-gray-100 hover:border-gray-200 bg-gray-50/30"
                  }`}
                >
                  {category === "Público General" && (
                    <div className="absolute top-2 right-2 bg-sky-500 text-white rounded-full p-0.5">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                  <div className="space-y-1">
                    <span className="text-sky-700 font-bold text-xs uppercase tracking-wider block font-mono">Interesados y Público</span>
                    <h3 className="text-lg font-bold text-gray-800">Público General</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-gray-900 font-mono">S/. 250</span>
                    <span className="text-xs text-gray-400 font-medium">pago único</span>
                  </div>
                </button>
              </div>

              {/* What is included notice banner */}
              <div className="bg-sky-50/60 border border-sky-100 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-sky-850 mt-2">
                <ShieldCheck size={18} className="text-sky-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">¿Qué incluye este cargo único de matrícula?</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sky-700 font-medium">
                    <li className="flex items-center gap-1.5"><GraduationCap size={14} className="text-sky-600 shrink-0" /> Acceso completo al Congreso Académico.</li>
                    <li className="flex items-center gap-1.5"><Users size={14} className="text-sky-600 shrink-0" /> Membresía por 1 año en la Academia ANCP.</li>
                    <li className="flex items-center gap-1.5"><Award size={14} className="text-sky-600 shrink-0" /> Código de Perito Grado 1 Verificado.</li>
                    <li className="flex items-center gap-1.5"><FileCheck size={14} className="text-sky-600 shrink-0" /> Emisión del Diploma Digital en Google Drive.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Payment Section */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">2. Método de Pago Virtual (Prioritario Yape / Plin)</label>
                <span className="bg-purple-100 text-[#742284] text-[9px] font-black font-mono py-0.5 px-2 rounded-full uppercase">Pague Primero Aquí</span>
              </div>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentType("Yape/Plin")}
                  className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 text-xs font-extrabold cursor-pointer transition-all ${
                    paymentType === "Yape/Plin"
                      ? "border-sky-500 bg-sky-55/35 text-sky-800"
                      : "border-gray-150 hover:border-gray-200 text-gray-600"
                  }`}
                >
                  <QrCode size={16} />
                  Yape / Plin QR
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentType("Transferencia")}
                  className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 text-xs font-extrabold cursor-pointer transition-all ${
                    paymentType === "Transferencia"
                      ? "border-sky-500 bg-sky-50/35 text-sky-800"
                      : "border-gray-150 hover:border-gray-200 text-gray-600"
                  }`}
                >
                  <Landmark size={16} />
                  CCI Bancaria
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentType("Tarjeta")}
                  className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 text-xs font-extrabold cursor-pointer transition-all ${
                    paymentType === "Tarjeta"
                      ? "border-amber-500 bg-amber-55/35 text-amber-850"
                      : "border-gray-150 hover:border-gray-200 text-gray-600"
                  }`}
                >
                  <CreditCard size={16} />
                  Tarjeta Visa/MC
                </button>
              </div>

              {/* Dynamic Payment Body */}
              {paymentType === "Yape/Plin" && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-sky-50/10 p-5 rounded-2xl border border-sky-100 items-center">
                  <div className="md:col-span-5 flex flex-col items-center justify-center">
                    <YapeQr 
                      size={200}
                      paymentPhone="+51 968 915 367"
                      recipientName="Academia Nacional de Ciencias Periciales"
                      customQrUrl={customQrUrl}
                    />
                  </div>
                  
                  <div className="md:col-span-7 flex flex-col justify-center space-y-3">
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#00D494] animate-ping" />
                        Abono móvil inmediato con Yape / Plin
                      </h4>
                      <p className="text-xs text-gray-700 leading-relaxed font-semibold">
                        Escanee el código QR desde su celular usando la App de Yape o Plin. El monto a pagar conforme a la categoría seleccionada es de <strong className="font-extrabold text-sky-850 font-mono text-[13px]">S/. {finalPrice}.00 PEN</strong>.
                      </p>
                    </div>

                    <div className="bg-purple-50/50 border border-purple-100 p-2.5 rounded-xl text-[10.5px] text-[#742284] font-medium space-y-0.5">
                      <p className="font-bold flex items-center gap-1">⚡ Validación contable y acreditación:</p>
                      <p>
                        Se verificará el abono contra el número <strong className="font-bold">+51 968 915 367</strong> (Academia Nacional de Ciencias Periciales).
                      </p>
                    </div>
                    
                    {/* Simulated Voucher Upload Drag Box */}
                    <div 
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className="border-2 border-dashed border-sky-300 hover:border-sky-500 rounded-xl p-4 bg-white text-center cursor-pointer transition-all relative shadow-sm"
                    >
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <p className="text-[11px] font-bold text-sky-800">
                        {simulatedFileName ? `✓ Archivo cargado: ${simulatedFileName}` : "Suelte su boucher de pago aquí o haga clic para subir y activar formulario"}
                      </p>
                      <span className="text-[9.5px] text-gray-400 block mt-1">Soporte para PNG, JPG o PDF. Subida real-time a Drive 196CI2GqX...</span>
                    </div>
                  </div>
                </div>
              )}

              {paymentType === "Transferencia" && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-sky-50/10 p-4 rounded-xl border border-sky-100">
                  <div className="md:col-span-5 space-y-2 text-[11px] text-sky-900 leading-snug">
                    <p className="font-extrabold text-xs text-sky-950 uppercase">Cuentas ANCP Oficiales:</p>
                    <div className="p-2.5 bg-white rounded-lg border border-sky-100 space-y-1 font-mono">
                      <p><strong>BCP Soles:</strong> 305-9614207-0-45</p>
                      <p className="text-[10px] text-gray-500">CCI: 00230500961420704541</p>
                      <p className="pt-1.5"><strong>Interbank:</strong> 410-3004891-2-12</p>
                      <p className="text-[10px] text-gray-500">CCI: 00341000300489121221</p>
                    </div>
                  </div>

                  <div className="md:col-span-7 flex flex-col justify-center space-y-3">
                    <p className="text-xs text-gray-700 leading-relaxed font-medium">
                      Realice la transferencia bancaria por un total de <strong className="font-bold text-sky-800 font-mono">S/. {finalPrice}.00 PEN</strong> y cargue su constancia de transferencia:
                    </p>

                    {/* Voucher file upload box */}
                    <div 
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className="border-2 border-dashed border-sky-300 hover:border-sky-500 rounded-lg p-4 bg-white text-center cursor-pointer transition-all relative shadow-sm"
                    >
                      <input 
                        type="file" 
                        accept="image/*,application/pdf"
                        onChange={handleFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <p className="text-[11px] font-bold text-sky-800">
                        {simulatedFileName ? `✓ Archivo cargado: ${simulatedFileName}` : "Arrastre el boucher de transferencia aquí o haga clic para cargarlo y desbloquear formulario"}
                      </p>
                      <span className="text-[9.5px] text-gray-400 block mt-1">Soporte para PDF o imágenes. Almacenado oficial en Drive</span>
                    </div>
                  </div>
                </div>
              )}

              {paymentType === "Tarjeta" && (
                <div className="bg-amber-50/40 p-4 rounded-xl border border-amber-100 space-y-3">
                  <p className="text-xs text-amber-900 leading-relaxed font-medium">
                    Simulación de pago en línea inmediato. Obtenga aprobación instantánea para certificados y membresías.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs font-medium">
                    <div className="md:col-span-6 space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">Número de Tarjeta *</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4111 2222 3333 4444"
                        className="w-full p-2 bg-white border border-gray-200 rounded focus:outline-amber-500 font-mono"
                      />
                    </div>
                    
                    <div className="md:col-span-3 space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">Expiración (MM/AA) *</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="12/28"
                        maxLength={5}
                        className="w-full p-2 bg-white border border-gray-200 rounded focus:outline-amber-500 font-mono text-center"
                      />
                    </div>

                    <div className="md:col-span-3 space-y-1">
                      <label className="text-[10px] font-bold text-gray-500">CVV *</label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="123"
                        maxLength={3}
                        className="w-full p-2 bg-white border border-gray-200 rounded focus:outline-amber-500 font-mono text-center"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Registration Details (Step 3: Unlocked only after payment voucher or card) */}
            <div className="space-y-4 pt-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">3. Datos del Solicitante</label>
              
              {!isPaymentGiven ? (
                <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-xl flex items-start gap-3 text-amber-900 shadow-sm animate-pulse-subtle">
                  <Lock className="text-amber-600 shrink-0 mt-0.5" size={18} />
                  <div className="space-y-1 text-xs">
                    <p className="font-extrabold">🔒 Paso Bloqueado: Requiere Voucher de Abono Yape/Banco</p>
                    <p className="text-amber-850 leading-relaxed font-semibold">
                      Para activar el llenado de sus datos personales, primero cargue su boucher de pago o transferencia arriba. Si desea simularlo, pulse sobre el casillero de subida de boucher arriba para continuar instantáneamente con los datos.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-start gap-3 text-emerald-900 shadow-xs">
                  <ShieldCheck className="text-emerald-600 shrink-0 mt-0.5" size={18} />
                  <div className="space-y-1 text-xs">
                    <p className="font-extrabold">🔓 ¡Paso Desbloqueado! Voucher Registrado</p>
                    <p className="text-emerald-850 leading-relaxed font-medium">
                      Su constancia de pago ha sido detectada <strong>{simulatedFileName ? `(${simulatedFileName})` : ""}</strong>. Por favor, rellene de forma verídica sus datos de contacto y procedencia académica abajo para matricularse.
                    </p>
                  </div>
                </div>
              )}

              <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 transition-all duration-300 ${!isPaymentGiven ? "opacity-30 pointer-events-none select-none grayscale-[50%]" : "opacity-100"}`}>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Nombre Completo *</label>
                  <input
                    type="text"
                    required
                    disabled={!isPaymentGiven}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Milagros Smith Mendoza"
                    className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-sky-500 text-gray-800 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Documento de Identidad (DNI / CE) *</label>
                  <input
                    type="text"
                    required
                    disabled={!isPaymentGiven}
                    value={documentId}
                    onChange={(e) => setDocumentId(e.target.value)}
                    placeholder="74512030"
                    maxLength={10}
                    className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-sky-500 text-gray-800 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Correo Electrónico *</label>
                  <input
                    type="email"
                    required
                    disabled={!isPaymentGiven}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="milagrosf@gmail.com"
                    className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-sky-500 text-gray-800 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Teléfono / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    disabled={!isPaymentGiven}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="968532451"
                    className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-sky-500 text-gray-800 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Universidad / Entidad de Procedencia *</label>
                  <input
                    type="text"
                    required
                    disabled={!isPaymentGiven}
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="Universidad Nacional de Piura (UNP)"
                    className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-sky-500 text-gray-800 font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-600">Especialidad de Interés / Carrera *</label>
                  <select
                    disabled={!isPaymentGiven}
                    value={career}
                    onChange={(e) => setCareer(e.target.value)}
                    className="w-full text-sm p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-sky-500 text-gray-800 font-bold"
                  >
                    <option value="Derecho / Litigio Forense">Derecho / Litigio Forense</option>
                    <option value="Medicina Legal / Tanatología">Medicina Legal / Tanatología</option>
                    <option value="Contabilidad / Auditoría Forense">Contabilidad / Auditoría Forense</option>
                    <option value="Ingeniería / Accidentología Forense">Ingeniería / Accidentología Forense</option>
                    <option value="Psicología / Autopsia Psicológica">Psicología / Autopsia Psicológica</option>
                    <option value="Criminalística General">Criminalística General</option>
                  </select>
                </div>
              </div>

              {/* Explicit Admin Approval and QR Code notice for entry validation */}
              <div className="bg-sky-55/40 border border-sky-150 p-3.5 rounded-xl text-[11px] text-sky-950 font-semibold leading-relaxed space-y-1">
                <p className="flex items-center gap-1.5 text-sky-850 font-extrabold text-[12px]">
                  <ShieldAlert size={14} className="text-sky-600" />
                  ⚠️ Procedimiento de Aprobación & Pase de Portería con QR:
                </p>
                <p className="font-medium text-sky-850">
                  Todo registro virtual requiere la posterior verificación contable de la administración. Una vez aprobado su abono en la base de datos de control, se le habilitará su estado definitivo de <strong className="font-extrabold text-[#006400]">Aprobado</strong> y se le generará de manera síncrona su <strong>Código QR de Matriculado Oficial</strong>. Este código QR digital servirá como credencial y pase de asistencia para el ingreso al Auditorio en Piura.
                </p>
              </div>
            </div>

            {/* Submit Action */}
            <div className="border-t border-gray-100 pt-5 flex items-center justify-between gap-4">
              <span className="text-xs text-gray-400 font-medium">
                Al enviar, aprueba cumplir el reglamento de membresías de la ANCP Piura.
              </span>
              <button
                type="submit"
                disabled={!isPaymentGiven}
                className={`font-extrabold text-sm py-3 px-6 rounded-xl flex items-center gap-2 shadow-md transition-all ${
                  isPaymentGiven 
                    ? "bg-sky-600 hover:bg-sky-700 text-white shadow-sky-100 cursor-pointer" 
                    : "bg-gray-150 text-gray-400 border border-gray-200 cursor-not-allowed"
                }`}
              >
                Completar Matrícula S/. {finalPrice}.00
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Success screen outputting pass / ticket details printable */
        <div className="bg-white rounded-2xl border border-sky-100 p-6 sm:p-10 shadow-sm space-y-6 animate-fade-in">
          <div className="text-center space-y-2 border-b border-gray-100 pb-5">
            <div className="w-14 h-14 bg-sky-100 text-sky-600 rounded-full flex items-center justify-center mx-auto text-2xl">
              <FileCheck size={28} />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 font-display">¡Matrícula Procesada de Forma Exitosa!</h2>
            <p className="text-xs text-sky-700 font-bold bg-sky-50 py-1.5 px-3 rounded-full inline-block">
              Sincronizado digitalmente con Google Drive y Google Sheets
            </p>
          </div>

          <div id="printable-receipt" className="border-2 border-dashed border-gray-200 bg-gray-50/55 p-6 rounded-2xl space-y-4 max-w-lg mx-auto text-xs text-gray-700 relative overflow-hidden">
            <div className="absolute top-2 right-2 flex items-center gap-1 text-[9px] font-mono text-sky-600 font-bold bg-sky-50 py-0.5 px-1.5 rounded uppercase tracking-wider">
              <span>Drive Guardado</span>
            </div>
            
            <div className="text-center font-display border-b border-gray-100 pb-3">
              <h3 className="font-extrabold text-sm text-slate-800 uppercase">Academia Nacional de Ciencias Periciales</h3>
              <p className="text-[10px] text-gray-400 tracking-wider">REGISTRO DE MATRÍCULA & MIEMBRO ACTIVO</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium font-sans">ID de Miembro:</span>
                <span className="font-mono font-black text-gray-950 text-right">{generatedRegId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">Estudiante / Profesional:</span>
                <span className="font-bold text-gray-950 text-right">{name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">DNI del Titular:</span>
                <span className="font-bold text-gray-950 font-mono">{documentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">Categoría de Matrícula:</span>
                <span className="font-semibold text-sky-800 bg-sky-50 px-1.5 rounded">{category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">Organismo / Alma Mater:</span>
                <span className="font-semibold text-gray-800 text-right">{university}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">Especialidad Registrada:</span>
                <span className="font-semibold text-sky-600 text-right">{career}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">Método Utilizado:</span>
                <span className="font-medium text-gray-700">{paymentType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">Voucher en Google Drive:</span>
                <span className="font-mono text-gray-500 text-right truncate max-w-[200px]">{simulatedFileName || generateMockVoucherName()}</span>
              </div>
              
              <div className="flex justify-between border-t border-gray-100 pt-3 text-sm">
                <span className="font-bold text-gray-800">Monto Cancelado:</span>
                <span className="font-mono font-extrabold text-sky-700">S/. {finalPrice}.00 PEN</span>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-[10px] text-amber-850 leading-relaxed space-y-1">
              <p className="font-bold">✓ Estado de Membresía ANCP:</p>
              <p>
                {paymentType === "Tarjeta" 
                  ? "Aprobada instantáneamente. Su credencial y diploma de perito por un año están habilitados en Google Drive."
                  : "Pendiente de verificación. Nuestro administrador validará el voucher en el panel de control antes del 31 de Julio de 2026."}
              </p>
            </div>
            
            {/* Real Verifiable QR code displayed on receipt card too */}
            <div className="flex flex-col items-center justify-center border-t border-gray-100 pt-3.5 space-y-1">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(`https://ancp.org.pe/verificar/piura2026/dni=${documentId}/id=${generatedRegId}`)}`}
                alt="Ticket QR"
                className="w-20 h-20 border border-gray-200 bg-white p-1 rounded"
                referrerPolicy="no-referrer"
              />
              <span className="text-[8.5px] text-gray-400 font-semibold uppercase tracking-wider">Código Virtual QR Auténtico</span>
            </div>

            <div className="text-center pt-1.5">
              <span className="text-[8.5px] text-gray-400 uppercase tracking-widest block">Sede de Operación: Piura, Perú</span>
            </div>
          </div>

          {/* Quick Sharing Section on Success */}
          <div className="max-w-md mx-auto bg-slate-50 border border-slate-150 p-4 rounded-xl text-center space-y-3 shadow-inner">
            <p className="font-extrabold text-slate-700 text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5">
              <Share2 size={13} className="text-sky-500" />
              📢 Difunde el Congreso con tu red académica
            </p>
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Invita a tus colegas, compañeros o alumnos de Piura y el norte peruano para registrarse y obtener la membresía ANCP.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 items-center justify-center pt-1">
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="w-full sm:w-auto py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-[10.5px] rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
              >
                {copiedLink ? "¡Enlace Copiado!" : "Copiar Enlace"}
              </button>
              
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Estimado colega, le invito a participar del I Congreso Internacional de Peritos Forenses: La Actuación Profesional y la Eficacia del Dictamen Pericial en el Proceso Penal y Civil (ANCP Piura 2026). Registre su matrícula oficial y membresía ANCP aquí: ${window.location.origin}`)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10.5px] rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
              >
                <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                  <path d="M12.011 2C6.485 2 2 6.48 2 12.004c0 1.834.496 3.614 1.437 5.178L2 22l4.981-1.309c1.514.825 3.23 1.258 5.023 1.259h.004c5.525 0 10.012-4.48 10.012-10.005C22.02 6.48 17.534 2 12.011 2zm4.5 13.5c-.2.5-.9 1-1.4 1.1-.4.1-1 .2-2.9-.5-2.5-1-4.1-3.6-4.2-3.8-.1-.2-.8-1.1-.8-2.1 0-1 .5-1.5.7-1.7.2-.2.4-.3.6-.3h.4c.1 0 .3 0 .5.4.2.5.7 1.7.8 1.9.1.2 0 .4-.1.6-.1.1-.3.4-.4.6-.2.2-.3.4-.1.8.2.4 1 1.7 2.2 2.7 1.5 1.3 2.7 1.8 3.1 2 .4.2.6.1.8-.1.2-.2.9-1 1.1-1.4.2-.4.4-.3.7-.2.3.1 1.9.9 2.2 1.1.3.1.5.2.6.4.1.3.1.9-.1 1.4z" />
                </svg>
                Compartir WhatsApp
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <button
              onClick={() => window.print()}
              className="py-2.5 px-5 border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Printer size={15} />
              Imprimir Ticket
            </button>
            <button
              onClick={() => {
                setStep("form");
                setName("");
                setDocumentId("");
                setUniversity("");
                setEmail("");
                setPhone("");
                setVoucherFile(null);
                setSimulatedFileName("");
              }}
              className="py-2.5 px-5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold rounded-xl transition-all cursor-pointer"
            >
              Matricular Otro Participante
            </button>
          </div>
        </div>
      )}
      
      {/* PUBLIC QR CERTIFICATE VERIFIER ACCORDION */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <button 
          onClick={() => {
            setShowVerifierBox(!showVerifierBox);
            setHasSearched(false);
          }}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-sky-50/20 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-50 text-sky-600 rounded-lg flex items-center justify-center">
              <QrCode size={20} className={showVerifierBox ? "animate-spin" : ""} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-sm">Verificador Público de Certificados y Credenciales (QR)</h3>
              <p className="text-xs text-gray-450 font-normal">Valide de forma descentralizada la autenticidad y firmas de las diplomas ANCP.</p>
            </div>
          </div>
          <span className="text-xs font-bold text-sky-600 uppercase tracking-widest bg-sky-50 py-1.3 px-3 rounded-md">
            {showVerifierBox ? "Cerrar" : "Abrir Consultas"}
          </span>
        </button>

        {showVerifierBox && (
          <div className="p-6 border-t border-sky-50 bg-sky-50/10 space-y-5 animate-fade-in">
            <form onSubmit={handleVerifySearch} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-3 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Ingrese DNI (ej: 74512030), Código de Miembro o Código de Certificado (ej: CERT-ANCP-2026-X)"
                  value={verifyCodeOrDni}
                  onChange={(e) => setVerifyCodeOrDni(e.target.value)}
                  className="w-full text-xs bg-white border border-gray-200 pl-10 pr-4 py-3 rounded-xl focus:outline-sky-500 focus:border-sky-500 font-medium placeholder-gray-400"
                />
              </div>
              <button 
                type="submit"
                className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs py-3 px-6 rounded-xl transition-all cursor-pointer"
              >
                Buscar Registro
              </button>
            </form>

            {hasSearched && (
              <div className="animate-fade-in border-t border-dashed border-sky-100 pt-4">
                {verifiedResult ? (
                  <div className="bg-white border border-sky-200 rounded-2xl p-5 shadow-inner grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                    <div className="md:col-span-8 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="bg-sky-100 text-sky-800 text-[10px] font-black font-mono py-0.5 px-2 rounded-md uppercase">
                          ✓ Registro Auténtico ANCP
                        </span>
                        <span className="text-[10px] text-gray-450 font-bold font-mono">ID: {verifiedResult.id}</span>
                      </div>

                      <h4 className="text-base font-black text-slate-800">{verifiedResult.name}</h4>
                      
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                        <p className="text-gray-500">DNI: <strong className="text-gray-800 font-mono font-bold">{verifiedResult.documentId}</strong></p>
                        <p className="text-gray-500">Membresía: <strong className="text-sky-700 font-bold">Válida por 1 Año</strong></p>
                        <p className="text-gray-500">Especialidad: <strong className="text-gray-800 font-semibold">{verifiedResult.career}</strong></p>
                        <p className="text-gray-500">Categoría: <strong className="text-gray-800 font-semibold">{verifiedResult.category}</strong></p>
                        <p className="text-gray-500 col-span-2">Centro Académico: <strong className="text-gray-800 font-semibold">{verifiedResult.university}</strong></p>
                      </div>

                      {verifiedResult.paymentStatus !== "Aprobado" ? (
                        <div className="p-3 bg-amber-50 border border-amber-100 text-amber-800 rounded-lg text-xs leading-relaxed">
                          ⚠️ Su matrícula está en fila de revisión. Nuestro departamento contable está verificando la transferencia bancaria para autorizar la emisión formal del Diploma Digital final.
                        </div>
                      ) : (
                        <div className="p-3 bg-sky-50 border border-sky-100 text-sky-850 rounded-lg text-xs leading-relaxed space-y-1.5">
                          <p className="font-bold text-sky-900 flex items-center gap-1.5 font-mono">
                            <ShieldCheck size={15} /> Diploma N° {verifiedResult.certificateUniqueCode || "Pendiente Lote"}
                          </p>
                          <p>
                            Membresía activa del programa PIURA 2026. Habilitado para firmas de peritaje en todo el territorio nacional según estatuto de la ANCP, presidida por la Abg. Roxana Esther Balmaceda More.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-4 flex flex-col items-center justify-center p-3 bg-slate-50 rounded-xl border border-gray-100 text-center space-y-3">
                      <div>
                        {/* Genuine dynamic QR code generation from api.qrserver.com pointing to app status portal validation */}
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(`https://ancp.org.pe/verificar/piura2026/dni=${verifiedResult.documentId}/code=${verifiedResult.certificateUniqueCode || "PENDING"}`)}`}
                          alt="QR Verificable"
                          className="w-28 h-28 border-2 border-white bg-white shadow-xs rounded"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[9px] font-mono font-bold text-gray-400 block mt-1.5 uppercase">Escanear para Autenticidad QR</span>
                      </div>
                      <a 
                        href="https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6?usp=sharing"
                        target="_blank" 
                        rel="noreferrer"
                        className="w-full py-1.5 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded font-bold text-[10px] transition-all block uppercase"
                      >
                        Ver Carpeta Drive
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-150 p-4 rounded-xl text-center flex flex-col items-center justify-center space-y-1.5 text-red-800">
                    <ShieldAlert className="text-red-500" size={24} />
                    <h5 className="font-bold text-xs uppercase font-mono">Código / DNI no Habilitado</h5>
                    <p className="text-xs text-red-700 max-w-md">
                      No se localizó ningún certificado ni matrícula aprobado bajo el código "{verifyCodeOrDni}". Verifique por favor el identificador o complete el formulario de matrícula inferior.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* WhatsApp Support & Refer-a-Friend Webapp Share Widget */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Contact/WhatsApp Card */}
        <div className="bg-emerald-50/65 border border-emerald-150 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-sm shadow-emerald-100">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M12.011 2C6.485 2 2 6.48 2 12.004c0 1.834.496 3.614 1.437 5.178L2 22l4.981-1.309c1.514.825 3.23 1.258 5.023 1.259h.004c5.525 0 10.012-4.48 10.012-10.005C22.02 6.48 17.534 2 12.011 2zm4.5 13.5c-.2.5-.9 1-1.4 1.1-.4.1-1 .2-2.9-.5-2.5-1-4.1-3.6-4.2-3.8-.1-.2-.8-1.1-.8-2.1 0-1 .5-1.5.7-1.7.2-.2.4-.3.6-.3h.4c.1 0 .3 0 .5.4.2.5.7 1.7.8 1.9.1.2 0 .4-.1.6-.1.1-.3.4-.4.6-.2.2-.3.4-.1.8.2.4 1 1.7 2.2 2.7 1.5 1.3 2.7 1.8 3.1 2 .4.2.6.1.8-.1.2-.2.9-1 1.1-1.4.2-.4.4-.3.7-.2.3.1 1.9.9 2.2 1.1.3.1.5.2.6.4.1.3.1.9-.1 1.4z" />
              </svg>
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-tight">WhatsApp de Consultas</h4>
              <p className="text-[10px] text-slate-600 leading-snug">Dudas con pagos o acreditaciones. Soporte inmediato.</p>
              <span className="font-mono text-emerald-700 font-extrabold text-xs block mt-0.5">+51 968 915 367</span>
            </div>
          </div>
          <a
            href="https://wa.me/51968915367?text=Hola%20Academia%20ANCP%2C%20tengo%20consultas%20sobre%20la%20matricula%20del%20Congreso%20de%20Ciencias%20Periciales%20Piura%202026"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] py-2 px-3.5 rounded-xl transition-all uppercase tracking-wide cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            Escribir
          </a>
        </div>

        {/* Share Webapp Link Card */}
        <div className="bg-sky-50/65 border border-sky-150 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center text-white shrink-0 shadow-sm shadow-sky-100">
              <Share2 size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-tight">Compartir Webapp</h4>
              <p className="text-[10px] text-sky-700 leading-snug">Invita a tus colegas y alumnos al Congreso.</p>
              <span className="font-mono text-[10px] text-sky-800 font-bold block mt-0.5 truncate">
                {window.location.origin}/
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const valText = `Estimado colega, le invito a registrarse en el I Congreso Internacional de Peritos Forenses: La Actuación Profesional y la Eficacia del Dictamen Pericial en el Proceso Penal y Civil (ANCP Piura 2026) y obtener su de Perito Asociado. Complete su inscripción aquí: ${window.location.origin}`;
              window.open(`https://wa.me/?text=${encodeURIComponent(valText)}`, "_blank");
              try {
                navigator.clipboard.writeText(window.location.origin);
              } catch (e) {}
            }}
            className="shrink-0 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] py-2 px-3.5 rounded-xl transition-all uppercase tracking-wide cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
              <path d="M12.011 2C6.485 2 2 6.48 2 12.004c0 1.834.496 3.614 1.437 5.178L2 22l4.981-1.309c1.514.825 3.23 1.258 5.023 1.259h.004c5.525 0 10.012-4.48 10.012-10.005C22.02 6.48 17.534 2 12.011 2zm4.5 13.5c-.2.5-.9 1-1.4 1.1-.4.1-1 .2-2.9-.5-2.5-1-4.1-3.6-4.2-3.8-.1-.2-.8-1.1-.8-2.1 0-1 .5-1.5.7-1.7.2-.2.4-.3.6-.3h.4c.1 0 .3 0 .5.4.2.5.7 1.7.8 1.9.1.2 0 .4-.1.6-.1.1-.3.4-.4.6-.2.2-.3.4-.1.8.2.4 1 1.7 2.2 2.7 1.5 1.3 2.7 1.8 3.1 2 .4.2.6.1.8-.1.2-.2.9-1 1.1-1.4.2-.4.4-.3.7-.2.3.1 1.9.9 2.2 1.1.3.1.5.2.6.4.1.3.1.9-.1 1.4z" />
            </svg>
            Compartir Wasap
          </button>
        </div>
      </div>
    </div>
  );
}
