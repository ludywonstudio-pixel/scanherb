import { jsPDF } from "jspdf";
import 'jspdf-autotable';
import { PlantAnalysis } from "../types";

export const exportPlantAnalysisToPDF = (analysis: PlantAnalysis) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - (margin * 2);

  let currentY = 15;

  // Helper to add text and handle page overflow
  const addText = (text: string, x: number, y: number, options?: any) => {
    const lines = doc.splitTextToSize(text, contentWidth);
    doc.text(lines, x, y, options);
    return lines.length * 5; // Return approximate height
  };

  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - 20) {
      doc.addPage();
      drawPageBorder();
      currentY = 20;
    }
  };

  const drawPageBorder = () => {
    doc.setDrawColor(212, 175, 55); // brand-gold
    doc.setLineWidth(0.5);
    doc.rect(margin - 5, margin - 5, contentWidth + 10, pageHeight - (margin * 2) + 10);
  };

  // Draw first page border
  drawPageBorder();

  // 1. BRAND HEADER BANNER
  doc.setFillColor(44, 51, 46); // deep green #2C332E
  doc.rect(margin, currentY, contentWidth, 25, 'F');
  
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(212, 175, 55); // gold
  doc.text("SCANHERB CODEX", margin + 5, currentY + 10);
  
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text("Ficha Educativa y Cultural Botánica", margin + 5, currentY + 18);
  
  const timestamp = new Date().toLocaleDateString('es-ES', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(200, 200, 200);
  doc.text(`Generado: ${timestamp}`, pageWidth - margin - 5, currentY + 15, { align: 'right' });

  currentY += 32;

  // 2. SPECIMEN IDENTIFICATION
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(44, 51, 46);
  doc.text(analysis.commonName.toUpperCase(), margin, currentY);
  currentY += 7;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(13);
  doc.setTextColor(100, 100, 100);
  doc.text(analysis.scientificName, margin, currentY);
  currentY += 8;

  const toxLower = (analysis.toxicity || 'Baja').toLowerCase();
  const safetyClass = toxLower.includes('alta') || toxLower.includes('extrema')
    ? 'Tóxica (Solo referencia preventiva)'
    : toxLower.includes('moderad')
    ? 'Precaución'
    : 'Apta (Referencia educativa)';

  // Metadata Table
  const metaData = [
    ["Familia Botánica:", analysis.family || "No especificada"],
    ["Nivel de Toxicidad:", analysis.toxicity || "Baja"],
    ["Clasificación informativa:", safetyClass]
  ];

  (doc as any).autoTable({
    startY: currentY,
    head: [],
    body: metaData,
    theme: 'plain',
    styles: {
      fontSize: 9,
      cellPadding: 2,
      textColor: [60, 60, 60]
    },
    columnStyles: {
      0: { fontStyle: 'bold', width: 45 },
      1: { width: 100 }
    },
    margin: { left: margin }
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 3. BOTANICAL DESCRIPTION
  checkPageBreak(30);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(44, 51, 46);
  doc.text("DESCRIPCIÓN BOTÁNICA", margin, currentY);
  currentY += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(80, 80, 80);
  const descHeight = addText(analysis.description, margin, currentY);
  currentY += descHeight + 8;

  // 4. ETHNOBOTANICAL PROPERTIES & ACTIVE PRINCIPLES
  checkPageBreak(40);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(44, 51, 46);
  doc.text("PROPIEDADES ETNOBOTÁNICAS Y PRINCIPIOS ACTIVOS", margin, currentY);
  currentY += 5;

  // Table of Active Principles
  if (analysis.activePrinciples && analysis.activePrinciples.length > 0) {
    const principlesBody = analysis.activePrinciples.map(p => [
      p.name, 
      p.percentage !== undefined ? `${p.percentage}% (ref.)` : "Variable", 
      "Compuesto documentado en literatura"
    ]);

    (doc as any).autoTable({
      startY: currentY,
      head: [["Compuesto", "Porcentaje (Ref.)", "Nota Descriptiva"]],
      body: principlesBody,
      theme: 'striped',
      headStyles: {
        fillColor: [74, 93, 80], // brand green accent
        textColor: [255, 255, 255],
        fontSize: 8.5,
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5
      },
      margin: { left: margin }
    });
    currentY = (doc as any).lastAutoTable.finalY + 8;
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text("Principios activos no listados en el codex actual.", margin, currentY);
    currentY += 12;
  }

  // 5. INFUSION AND ALCHEMICAL GUIDES
  if (analysis.infusionGuides && analysis.infusionGuides.length > 0) {
    checkPageBreak(40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(44, 51, 46);
    doc.text("GUÍAS DE INFUSIÓN Y PROPORCIONES TRADICIONALES", margin, currentY);
    currentY += 5;

    const guidesBody = analysis.infusionGuides.map(g => [
      g.part,
      g.method,
      `${g.temperature || '90°C'} / ${g.time || '10 min'}`,
      `${g.householdMeasurement || '1 taza'} (${g.ratio || '1:10'})`
    ]);

    (doc as any).autoTable({
      startY: currentY,
      head: [["Parte Utilizada", "Método", "Temperatura / Tiempo", "Proporción Tradicional"]],
      body: guidesBody,
      theme: 'grid',
      headStyles: {
        fillColor: [212, 175, 55], // gold
        textColor: [44, 51, 46],
        fontSize: 8.5,
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 8,
        cellPadding: 2.5
      },
      margin: { left: margin }
    });
    currentY = (doc as any).lastAutoTable.finalY + 8;
  }

  // 6. SAFETY FLAGS & WARNINGS
  checkPageBreak(35);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(180, 50, 50); // Warning red-ish
  doc.text("ALERTAS DE SEGURIDAD Y RESTRICCIONES", margin, currentY);
  currentY += 5;

  const hasInteractions = analysis.drugInteractions && analysis.drugInteractions.length > 0;
  const safetyData = [
    ["Embarazo:", "No recomendado sin supervisión médica profesional"],
    ["Lactancia:", "No recomendado sin supervisión médica profesional"],
    ["Bebés y niños:", "No recomendado sin supervisión médica profesional"],
    ["Posibles interacciones:", hasInteractions ? "SÍ — Consultar siempre a un médico o farmacéutico" : "No listadas localmente; consultar siempre a un profesional"]
  ];

  (doc as any).autoTable({
    startY: currentY,
    head: [],
    body: safetyData,
    theme: 'plain',
    styles: {
      fontSize: 8.5,
      cellPadding: 2,
      textColor: [80, 80, 80]
    },
    columnStyles: {
      0: { fontStyle: 'bold', width: 50 },
      1: { width: 110 }
    },
    margin: { left: margin }
  });
  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 7. GENERAL STORAGE GUIDANCE (Educational)
  checkPageBreak(28);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(44, 51, 46);
  doc.text("CONSERVACIÓN GENERAL DE MATERIAL SECO", margin, currentY);
  currentY += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  currentY += addText(
    "Referencia educativa general: conservar el material vegetal seco en frasco hermético de vidrio ámbar, en lugar fresco y seco (15–25 °C, humedad relativa < 60 %), lejos de la luz directa. Descartar ante humedad, olor alterado o presencia de moho.",
    margin,
    currentY
  ) + 6;

  // 8. CLINICAL & HEALTH LAW DISCLAIMER (AUTOMATED BOTTOM DISCLAIMER)
  checkPageBreak(25);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.3);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 5;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(120, 120, 120);
  addText(
    "Nota: Esta información y preparación tienen fines puramente educativos, culturales y de bienestar general; no constituyen consejo médico, diagnóstico ni tratamiento profesional. Nunca ingieras ni apliques una planta silvestre sin la verificación de un experto calificado.",
    margin, 
    currentY
  );

  doc.save(`ScanHerb_${analysis.commonName.replace(/\s+/g, '_')}_Codex.pdf`);
};

/**
 * Exports a single traditional/historical preparation in a clean 3-part format
 * (Header + Ingredients, Neutral Steps, Mandatory Legal Disclaimer).
 */
export const exportSinglePreparationToPDF = (params: {
  plantCommonName: string;
  plantScientificName: string;
  title: string;
  method: string;
  usageScope?: string;
  portionLabel?: string;
  ingredients: string[];
  steps: string[];
}) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Header
  doc.setFillColor(31, 111, 74); // #1F6F4A
  doc.rect(margin, y, contentWidth, 24, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text('SCANHERB • PREPARACIÓN TRADICIONAL', margin + 6, y + 10);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Inteligencia Botánica • Referencia educativa', margin + 6, y + 17);
  y += 34;

  // Title & Metadata
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(29, 29, 31);
  doc.text(doc.splitTextToSize(params.title, contentWidth), margin, y);
  y += 10;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(110, 110, 115);
  doc.text(
    `${params.plantCommonName} (${params.plantScientificName}) • ${params.method}${
      params.usageScope ? ` • ${params.usageScope}` : ''
    }${params.portionLabel ? ` • ${params.portionLabel}` : ''}`,
    margin,
    y
  );
  y += 10;

  // Part 1: Ingredients
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(31, 111, 74);
  doc.text('1. INGREDIENTES DE REFERENCIA', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(29, 29, 31);
  params.ingredients.forEach((ing) => {
    const lines = doc.splitTextToSize(`• ${ing}`, contentWidth - 4);
    if (y + lines.length * 5 > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }
    doc.text(lines, margin + 2, y);
    y += lines.length * 5.5;
  });
  y += 6;

  // Part 2: Steps
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(31, 111, 74);
  doc.text('2. PASO A PASO', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(29, 29, 31);
  params.steps.forEach((step, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}. ${step}`, contentWidth - 4);
    if (y + lines.length * 5 > pageHeight - 30) {
      doc.addPage();
      y = 20;
    }
    doc.text(lines, margin + 2, y);
    y += lines.length * 5.5;
  });
  y += 10;

  // Part 3: Legal Disclaimer
  if (y > pageHeight - 35) {
    doc.addPage();
    y = 20;
  }
  doc.setDrawColor(31, 111, 74);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(110, 110, 115);
  doc.text(
    doc.splitTextToSize(
      '3. Nota: Esta información y preparación tienen fines puramente educativos, culturales y de bienestar general; no constituyen consejo médico, diagnóstico ni tratamiento profesional.',
      contentWidth
    ),
    margin,
    y
  );

  doc.save(`ScanHerb_${params.title.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_')}.pdf`);
};
