/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string; // Acts as custom registration / member ID
  name: string;
  documentId: string; // DNI or CE
  category: "Alumno" | "Profesional" | "Público General";
  university: string; // University or Institution
  career: string; // Profession, e.g., Derecho, Medicina, Contabilidad, Ingeniería, Psicología
  email: string;
  phone: string;
  paymentStatus: "Pendiente" | "Aprobado";
  paymentType?: "Yape/Plin" | "Transferencia" | "Tarjeta";
  paymentVoucherName?: string; // Name of simulated file uploaded to Drive
  membershipExpiry?: string; // Date of 1-year expiration (if Approved)
  certificateIssued: boolean;
  certificateUniqueCode?: string;
  certificateUrl?: string; // Simulated Google Drive PDF URL
  registrationDate: string; // ISO date of registration
}

export interface AdminLog {
  id: string;
  timestamp: string;
  action: string;
  admin: string;
}
