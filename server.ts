/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables for local testing
dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. API: Server Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    event: "I Congreso Internacional de Peritos Forenses - Piura 2026",
    president: "Abg. Roxana Esther Balmaceda More"
  });
});

// 2. API: Co-pilot for generating or polishing professional "Oficios Formales" (Official Letters) using Gemini-3.5-flash
app.post("/api/generate-oficio", async (req, res) => {
  try {
    const { recipientName, recipientRole, institution, career, tone } = req.body;

    if (!recipientName || !recipientRole || !institution) {
      res.status(400).json({ error: "Faltan campos obligatorios: destinatario, cargo e institución." });
      return;
    }

    const client = getGeminiClient();

    const promptText = `
    Actúa como la Abg. Roxana Esther Balmaceda More, Presidenta de la Academia Nacional de Ciencias Periciales (ANCP).
    Debes redactar una carta formal de invitación auspicio o alianza académica institucional (Oficio Formal) para el "I Congreso Internacional de Peritos Forenses - Piura 2026" que se llevará a cabo en Piura de forma híbrida los días 31 de Julio y 01 de Agosto de 2026.

    Datos del Destinatario:
    - Nombre: ${recipientName}
    - Cargo: ${recipientRole}
    - Institución/Universidad: ${institution}
    - Campo de Especialidad/Carrera afín: ${career || "Multidisciplinario"}
    - Tono: ${tone || "Solemne y Académico"}

    Estructura del Oficio:
    1. Membrete formal: "AÑO DE LA CONSOLIDACIÓN DE LA CIENCIA FORENSE EN EL PERÚ" y logo virtual de la Academia Nacional de Ciencias Periciales (ANCP).
    2. Lugar y Fecha: Piura, Perú.
    3. Destinatario y cargo formal.
    4. Cuerpo formal de invitación/auspicio donde expliques el alto nivel científico del evento, la participación de peritos internacionales de Perú, Ecuador, Colombia y Argentina, y la importancia de la participación de su carrera (${career}).
    5. Cierre solicitando auspicio o promoviendo que sus estudiantes e investigadores participen dándoles facilidades de descuento.
    6. Firma oficial digitalizada de la "Abg. Roxana Esther Balmaceda More - Presidenta de la ANCP".

    Redacta únicamente el texto de la carta con formato profesional. No agregues explicaciones externas al inicio ni al final de la respuesta.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in Gemini integration API:", error.message);
    // Return a graceful fall-back so that if the API key is not configured, we don't break the user experience
    res.json({
      text: null,
      isSimulatedFallback: true,
      error: error.message,
      message: "Por favor define GEMINI_API_KEY en tu Secrets Panel para activar la redacción inteligente con IA."
    });
  }
});

// 3. API: Simulate Slides and Certificate automation triggering
// Google Slides API is simulated here because we are in the Sandbox, and we show how 
// a real production environment hooks up Slides API using Google OAuth variables.
app.post("/api/simulate-certificate", (req, res) => {
  const { studentName, career, certificateCode } = req.body;
  if (!studentName || !career) {
    res.status(400).json({ error: "Datos del alumno incompletos para emitir certificado." });
    return;
  }
  
  // Return the simulated execution steps
  res.json({
    success: true,
    code: certificateCode || `CERT-ANCP-${Math.floor(1000 + Math.random() * 9000)}`,
    verificationUrl: `https://ancp.org.pe/verify/${certificateCode}`,
    logs: [
      `[OAuth] Autenticando credenciales de Google Workspace para: garcia.ingeniero@gmail.com`,
      `[Drive API] Duplicando plantilla original de Google Slides ID: '1SlidesTemplateANCP2026'`,
      `[Slides API] Reemplazando marcadores de texto: {{NOMBRE}} con '${studentName}', {{CARRERA}} con '${career}', {{CODIGO}} con '${certificateCode}'`,
      `[Drive API] Convirtiendo presentación de Slides a formato PDF para su descarga formal`,
      `[Gmail API] Enviando correo electrónico con el certificado PDF adjunto a la dirección registrada`,
      `[Calendar API] Verificando asistencia en el evento enlazado para validación científica`
    ],
    timestamp: new Date().toISOString()
  });
});

// 4. Vite Dev Middleware Integration / Production Asset Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Configurando middleware de Vite para desarrollo local...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Sirviendo archivos estáticos en producción...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CONGRESO SERVER] Listo y escuchando en http://localhost:${PORT}`);
  });
}

startServer();
