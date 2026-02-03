/**
 * Génération PDF - Fiche personnalisée de l'agent
 * Contient : logo, photo, informations agent, résumé période, détail pointages
 */

import jsPDF from 'jspdf';
import { applyPlugin } from 'jspdf-autotable';
applyPlugin(jsPDF);

// Couleurs de la charte graphique
const COLORS = {
  primary: [73, 101, 90],    // #49655a
  orange: [243, 147, 35],    // #f39323
  green: [76, 175, 80],      // #4CAF50
  red: [198, 40, 40],        // #c62828
  gray: [107, 114, 128],
  lightGray: [243, 244, 246],
  white: [255, 255, 255],
  black: [31, 41, 55],
};

/**
 * Charger une image en base64 depuis une URL
 */
async function loadImageAsBase64(url) {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Formater une date ISO en format lisible
 */
function formatDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

/**
 * Formater une date courte
 */
function formatDateShort(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

/**
 * Dessiner un rectangle arrondi
 */
function roundedRect(doc, x, y, w, h, r) {
  doc.roundedRect(x, y, w, h, r, r);
}

/**
 * Générer la fiche PDF d'un agent
 * @param {Object} params
 * @param {Object} params.agent - Données de l'agent
 * @param {Object} params.resume - Résumé de la période
 * @param {Array}  params.details - Détails des pointages
 * @param {Object} params.periode - Période (date_debut, date_fin)
 * @param {string} params.logoBase64 - Logo en base64 (optionnel)
 * @param {string} params.photoBase64 - Photo agent en base64 (optionnel)
 */
export async function generateAgentPDF({ agent, resume, details = [], periode, logoBase64, photoBase64 }) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // ============================================================
  // EN-TÊTE fond blanc avec logo visible
  // ============================================================
  // Fond blanc (par défaut)
  doc.setFillColor(...COLORS.white);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Logo à gauche (respect du ratio original ~2.65:1)
  const logoW = 40;
  const logoH = 15;
  if (logoBase64) {
    try {
      doc.addImage(logoBase64, 'PNG', margin, 6, logoW, logoH, undefined, 'FAST');
    } catch {
      // Logo non chargé
    }
  }

  // Titre et sous-titre décalés à droite du logo
  const textStartX = margin + logoW + 6;
  const textCenterX = textStartX + (pageWidth - textStartX - margin) / 2;

  // Titre
  doc.setTextColor(...COLORS.primary);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('FICHE INDIVIDUELLE DE POINTAGE', textCenterX, 12, { align: 'center' });

  // Sous-titre
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...COLORS.gray);
  doc.text('ANSTAT - Direction des Ressources Humaines et des Affaires Juridiques et Sociales', textCenterX, 19, { align: 'center' });

  // Période
  if (periode) {
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.orange);
    doc.setFont('helvetica', 'bold');
    doc.text(
      `Période : ${formatDateShort(periode.date_debut)} - ${formatDateShort(periode.date_fin)}`,
      textCenterX, 26, { align: 'center' }
    );
  }

  // Ligne verte + orange sous l'en-tête
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 34, pageWidth, 1.5, 'F');
  doc.setFillColor(...COLORS.orange);
  doc.rect(0, 35.5, pageWidth, 1, 'F');

  y = 42;

  // ============================================================
  // INFORMATIONS DE L'AGENT
  // ============================================================
  // Cadre principal
  doc.setFillColor(250, 251, 252);
  doc.setDrawColor(229, 231, 235);
  roundedRect(doc, margin, y, contentWidth, 42, 3);
  doc.fillStroke();

  // Photo de l'agent (cercle à gauche)
  const photoX = margin + 6;
  const photoY = y + 6;
  const photoSize = 30;

  if (photoBase64) {
    try {
      // Cadre arrondi pour la photo
      doc.setDrawColor(...COLORS.primary);
      doc.setLineWidth(0.5);
      doc.roundedRect(photoX, photoY, photoSize, photoSize, 2, 2);
      doc.stroke();
      doc.addImage(photoBase64, 'JPEG', photoX + 0.5, photoY + 0.5, photoSize - 1, photoSize - 1);
    } catch {
      drawInitials(doc, photoX, photoY, photoSize, agent?.nom_complet);
    }
  } else {
    drawInitials(doc, photoX, photoY, photoSize, agent?.nom_complet);
  }

  // Informations textuelles à droite de la photo
  const infoX = photoX + photoSize + 8;

  // Nom complet
  doc.setTextColor(...COLORS.primary);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(agent?.nom_complet || '-', infoX, y + 12);

  // Matricule
  doc.setTextColor(...COLORS.gray);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Matricule : ${agent?.matricule || '-'}`, infoX, y + 19);

  // Direction et Site sur la même ligne
  doc.text(`Direction : ${agent?.direction_nom || agent?.direction_code || '-'}`, infoX, y + 26);
  doc.text(`Site : ${agent?.site || agent?.site_code || '-'}`, infoX + 90, y + 26);

  // Statut
  const statut = agent?.actif ? 'Actif' : 'Inactif';
  const statutColor = agent?.actif ? COLORS.green : COLORS.red;
  doc.text('Statut : ', infoX, y + 33);
  doc.setTextColor(...statutColor);
  doc.setFont('helvetica', 'bold');
  doc.text(statut, infoX + 15, y + 33);

  // Date de génération en haut à droite
  doc.setTextColor(...COLORS.gray);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  const dateGen = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  doc.text(`Généré le ${dateGen}`, pageWidth - margin - 2, y + 38, { align: 'right' });

  y += 50;

  // ============================================================
  // RÉSUMÉ DE LA PÉRIODE
  // ============================================================
  if (resume) {
    // Titre section
    doc.setFillColor(...COLORS.primary);
    roundedRect(doc, margin, y, contentWidth, 7, 2);
    doc.fill();
    doc.setTextColor(...COLORS.white);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('RESUME DE LA PERIODE', margin + 4, y + 5);

    y += 11;

    // Grille de statistiques (2 rangées de 4)
    const cardW = (contentWidth - 9) / 4;
    const cardH = 18;
    const gap = 3;

    const statsRow1 = [
      { label: 'Jours travaillés', value: `${resume.jours_travailles ?? '-'}`, color: COLORS.primary },
      { label: 'Total heures', value: `${resume.total_heures ?? '-'}h`, color: COLORS.primary },
      { label: 'Moyenne/jour', value: `${resume.moyenne_heures ?? '-'}h`, color: COLORS.primary },
      { label: 'Retards', value: `${resume.nb_retards ?? '-'}`, color: COLORS.orange },
    ];

    const statsRow2 = [
      { label: 'Heures sup.', value: `${resume.heures_sup ?? '-'}h`, color: COLORS.green },
      { label: 'H. manquantes', value: `${resume.heures_manquantes ?? '-'}h`, color: COLORS.red },
      { label: 'Total matin', value: `${resume.total_matin ?? '-'}h`, color: [33, 150, 243] },
      { label: 'Total soir', value: `${resume.total_soir ?? '-'}h`, color: [99, 102, 241] },
    ];

    // Dessiner les cartes
    [statsRow1, statsRow2].forEach((row, rowIdx) => {
      row.forEach((stat, colIdx) => {
        const cx = margin + colIdx * (cardW + gap);
        const cy = y + rowIdx * (cardH + gap);

        // Fond carte
        doc.setFillColor(250, 251, 252);
        doc.setDrawColor(229, 231, 235);
        roundedRect(doc, cx, cy, cardW, cardH, 2);
        doc.fillStroke();

        // Valeur
        doc.setTextColor(...stat.color);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(String(stat.value), cx + cardW / 2, cy + 9, { align: 'center' });

        // Label
        doc.setTextColor(...COLORS.gray);
        doc.setFontSize(7);
        doc.setFont('helvetica', 'normal');
        doc.text(stat.label, cx + cardW / 2, cy + 15, { align: 'center' });
      });
    });

    y += 2 * (cardH + gap) + 4;

    // Ligne d'infos supplémentaires
    if (resume.arrivee_plus_tot || resume.depart_plus_tard) {
      doc.setFillColor(250, 251, 252);
      doc.setDrawColor(229, 231, 235);
      roundedRect(doc, margin, y, contentWidth, 10, 2);
      doc.fillStroke();

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...COLORS.gray);
      doc.text(`1re arrivée : `, margin + 4, y + 6.5);
      doc.setTextColor(...COLORS.green);
      doc.setFont('helvetica', 'bold');
      doc.text(resume.arrivee_plus_tot || '-', margin + 28, y + 6.5);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...COLORS.gray);
      doc.text(`Dernier départ : `, margin + 65, y + 6.5);
      doc.setTextColor(...COLORS.red);
      doc.setFont('helvetica', 'bold');
      doc.text(resume.depart_plus_tard || '-', margin + 93, y + 6.5);

      y += 14;
    } else {
      y += 2;
    }
  }

  // ============================================================
  // TABLEAU DÉTAIL DES POINTAGES
  // ============================================================
  // Titre section
  doc.setFillColor(...COLORS.primary);
  roundedRect(doc, margin, y, contentWidth, 7, 2);
  doc.fill();
  doc.setTextColor(...COLORS.white);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`DETAIL DES POINTAGES (${details.length} jour${details.length > 1 ? 's' : ''})`, margin + 4, y + 5);

  y += 10;

  if (details.length > 0) {
    // Préparer les données du tableau
    const tableData = details.map(p => {
      const statut = p.statut_retard || p.statut || '-';
      return [
        formatDateShort(p.day || p.date),
        p.arrivee || '-',
        p.pause || '-',
        p.retour || '-',
        p.depart || '-',
        p.heures_matin || '-',
        p.heures_soir || '-',
        p.total_heures || '-',
        statut
      ];
    });

    doc.autoTable({
      startY: y,
      head: [['Date', 'Arrivée', 'Pause', 'Retour', 'Départ', 'H. Matin', 'H. Soir', 'Total', 'Statut']],
      body: tableData,
      margin: { left: margin, right: margin },
      styles: {
        fontSize: 7.5,
        cellPadding: 2,
        lineColor: [229, 231, 235],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: COLORS.primary,
        textColor: COLORS.white,
        fontStyle: 'bold',
        fontSize: 7.5,
        halign: 'center',
      },
      bodyStyles: {
        textColor: COLORS.black,
        halign: 'center',
      },
      columnStyles: {
        0: { halign: 'left', cellWidth: 28 },
        7: { fontStyle: 'bold', textColor: COLORS.primary },
      },
      alternateRowStyles: {
        fillColor: [249, 250, 251],
      },
      didParseCell: function (data) {
        // Colorier la colonne statut
        if (data.section === 'body' && data.column.index === 8) {
          const val = data.cell.raw;
          if (val === 'OK') {
            data.cell.styles.textColor = COLORS.green;
            data.cell.styles.fontStyle = 'bold';
          } else if (val === 'RETARD') {
            data.cell.styles.textColor = COLORS.orange;
            data.cell.styles.fontStyle = 'bold';
          } else if (val === 'ABSENT') {
            data.cell.styles.textColor = COLORS.red;
            data.cell.styles.fontStyle = 'bold';
          }
        }
        // Colorier arrivée en vert
        if (data.section === 'body' && data.column.index === 1) {
          data.cell.styles.textColor = COLORS.green;
        }
        // Colorier départ en rouge
        if (data.section === 'body' && data.column.index === 4) {
          data.cell.styles.textColor = COLORS.red;
        }
      },
      // Pied de page sur chaque page
      didDrawPage: function (data) {
        drawFooter(doc, pageWidth, pageHeight);
      }
    });
  } else {
    doc.setTextColor(...COLORS.gray);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text('Aucun pointage sur cette période', pageWidth / 2, y + 8, { align: 'center' });
    drawFooter(doc, pageWidth, pageHeight);
  }

  // ============================================================
  // SAUVEGARDER
  // ============================================================
  const fileName = `fiche-${agent?.matricule || 'agent'}-${periode?.date_debut || 'periode'}.pdf`;
  doc.save(fileName);
}

/**
 * Dessiner les initiales dans un carré (quand pas de photo)
 */
function drawInitials(doc, x, y, size, nomComplet) {
  doc.setFillColor(...COLORS.primary);
  doc.roundedRect(x, y, size, size, 2, 2, 'F');

  const initials = (nomComplet || '?')
    .split(' ')
    .slice(0, 2)
    .map(n => n[0] || '')
    .join('')
    .toUpperCase();

  doc.setTextColor(...COLORS.white);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(initials, x + size / 2, y + size / 2 + 2, { align: 'center' });
}

/**
 * Dessiner le pied de page
 */
function drawFooter(doc, pageWidth, pageHeight) {
  const footerY = pageHeight - 10;

  // Ligne de séparation
  doc.setDrawColor(...COLORS.orange);
  doc.setLineWidth(0.5);
  doc.line(15, footerY - 2, pageWidth - 15, footerY - 2);

  // Texte footer
  doc.setTextColor(...COLORS.gray);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('ANSTAT - Système de Pointage DRHAJS', 15, footerY + 2);

  // Numéro de page
  const pageNum = doc.internal.getNumberOfPages();
  doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber} / ${pageNum}`, pageWidth - 15, footerY + 2, { align: 'right' });

  // Document confidentiel
  doc.setFontSize(6);
  doc.text('Document confidentiel - Usage interne uniquement', pageWidth / 2, footerY + 2, { align: 'center' });
}
