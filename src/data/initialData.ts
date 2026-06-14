/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student } from "../types";

export const INITIAL_STUDENTS: Student[] = [
  {
    id: "ANCP-2026-8941",
    name: "María Milagros Farfán Guerrero",
    documentId: "74512030",
    category: "Alumno",
    university: "Universidad Nacional de Piura (UNP)",
    career: "Derecho",
    email: "milagros.smith@unp.edu.pe",
    phone: "968532451",
    paymentStatus: "Aprobado",
    paymentType: "Yape/Plin",
    paymentVoucherName: "yape_voucher_milagros_farfan.png",
    membershipExpiry: "2027-06-13",
    certificateIssued: true,
    certificateUniqueCode: "CERT-ANCP-2026-001",
    certificateUrl: "https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6",
    registrationDate: "2026-06-11T10:42:00.000Z"
  },
  {
    id: "ANCP-2026-3029",
    name: "Dr. Sergio Calderón Palacios",
    documentId: "08453210",
    category: "Profesional",
    university: "Colegio de Médicos de Piura",
    career: "Medicina Forense",
    email: "sergio.calderon@udep.pe",
    phone: "951478235",
    paymentStatus: "Aprobado",
    paymentType: "Transferencia",
    paymentVoucherName: "bcp_transferencia_calderon.pdf",
    membershipExpiry: "2027-06-13",
    certificateIssued: true,
    certificateUniqueCode: "CERT-ANCP-2026-002",
    certificateUrl: "https://drive.google.com/drive/folders/196CI2GqX-csvRNNymyly1qdHDc09N7C6",
    registrationDate: "2026-06-12T15:20:00.000Z"
  },
  {
    id: "ANCP-2026-1024",
    name: "Abg. Diana Carolina Zapata Farfán",
    documentId: "14562130",
    category: "Profesional",
    university: "Universidad César Vallejo",
    career: "Derecho Penal",
    email: "carolina.farfan@ucv.edu.pe",
    phone: "945621307",
    paymentStatus: "Pendiente",
    paymentType: "Transferencia",
    paymentVoucherName: "voucher_interbank_diana.jpg",
    certificateIssued: false,
    registrationDate: "2026-06-13T09:12:00.000Z"
  },
  {
    id: "ANCP-2026-3022",
    name: "Alex Roberto Seminario Cruz",
    documentId: "78120304",
    category: "Alumno",
    university: "Universidad de Piura (UDEP)",
    career: "Ingeniería Química",
    email: "alex.seminario@unp.edu.pe",
    phone: "978120304",
    paymentStatus: "Pendiente",
    paymentType: "Yape/Plin",
    paymentVoucherName: "yape_alex_seminario_150.png",
    certificateIssued: false,
    registrationDate: "2026-06-13T14:35:00.000Z"
  },
  {
    id: "ANCP-2026-8854",
    name: "Psic. Guadalupe del Pilar Timaná",
    documentId: "32144885",
    category: "Público General",
    university: "IPSS Piura",
    career: "Psicología Clínica",
    email: "gtimanas@upao.edu.pe",
    phone: "921448855",
    paymentStatus: "Aprobado",
    paymentType: "Tarjeta",
    paymentVoucherName: "cargo_tarjeta_timana.pdf",
    membershipExpiry: "2027-06-13",
    certificateIssued: false,
    registrationDate: "2026-06-13T16:05:00.000Z"
  }
];

export const CAREERS = [
  "Derecho / Litigio Forense",
  "Medicina Legal / Tanatología",
  "Contabilidad / Auditoría Forense",
  "Ingeniería / Accidentología Forense",
  "Psicología / Autopsia Psicológica",
  "Odontología Forense",
  "Criminalística General"
];
