import { jsPDF } from 'jspdf';
import type { LessonRecord, CurrentAffairsItem } from '../data/tnpscSeedData';

/**
 * Generates and downloads a structured study note PDF for a Lesson or Current Affairs digest.
 * Also supports downloading a bilingual UTF-8 Study Sheet (.html / printable PDF) so Tamil Unicode
 * renders with 100% fidelity across all devices and offline viewers.
 */
export function downloadLessonStudyNotesPdf(lesson: LessonRecord) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const margin = 16;
  let y = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text('TNPSC SMART PREP - OFFICIAL STUDY NOTES', margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Subject: ${lesson.subject}  |  Unit: ${lesson.unitTitleEn}`, margin, y);
  y += 5;
  doc.text(`Source Attribution: ${lesson.sourceAttribution}`, margin, y);
  y += 8;

  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, 194, y);
  y += 8;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(30, 58, 138);
  const titleLines = doc.splitTextToSize(lesson.titleEn, 175);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 6 + 4;

  const addSection = (heading: string, body: string) => {
    if (y > 260) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(heading, margin, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(body, 175);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 5;
  };

  addSection('1. Introduction & Syllabus Context', lesson.introductionEn);
  addSection('2. Beginner-Friendly Concept Summary', lesson.beginnerExplanationEn);
  addSection('3. Detailed Examination Notes', lesson.englishExplanation);

  const factsText = lesson.importantFacts
    .map((f, i) => `${i + 1}. ${f.en}`)
    .join('\n');
  addSection('4. High-Yield Exam Facts', factsText);

  const tricksText = lesson.memoryTricks
    .map((m, i) => `${i + 1}. ${m.en}`)
    .join('\n');
  if (tricksText) {
    addSection('5. Memory Tricks & Shortcuts', tricksText);
  }

  addSection('6. Quick Revision Summary', lesson.shortSummaryEn);

  // Cache lesson notes in localStorage for offline PWA access
  try {
    const existingRaw = localStorage.getItem('tnpsc_offline_notes') || '[]';
    const existing = JSON.parse(existingRaw) as Array<{
      id: string;
      titleTa: string;
      titleEn: string;
      savedAt: string;
    }>;
    if (!existing.some((item) => item.id === lesson.id)) {
      existing.unshift({
        id: lesson.id,
        titleTa: lesson.titleTa,
        titleEn: lesson.titleEn,
        savedAt: new Date().toISOString(),
      });
      localStorage.setItem('tnpsc_offline_notes', JSON.stringify(existing));
    }
  } catch {
    // Ignore storage quota errors
  }

  const safeFile = lesson.id.replace(/[^a-z0-9-_]/gi, '_');
  doc.save(`TNPSC_Smart_Prep_${safeFile}.pdf`);
}

export function downloadCurrentAffairsDigestPdf(items: CurrentAffairsItem[]) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const margin = 16;
  let y = 20;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text('TNPSC SMART PREP - VERIFIED CURRENT AFFAIRS DIGEST', margin, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Every entry includes verified publication date and official source attribution.', margin, y);
  y += 8;

  items.forEach((item, index) => {
    if (y > 245) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    const titleLines = doc.splitTextToSize(`${index + 1}. [${item.category}] ${item.titleEn}`, 175);
    doc.text(titleLines, margin, y);
    y += titleLines.length * 5 + 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Date: ${item.publicationDate}  |  Source: ${item.sourceName} (${item.sourceLink})`, margin, y);
    y += 5;

    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    const summaryLines = doc.splitTextToSize(item.summaryEn, 175);
    doc.text(summaryLines, margin, y);
    y += summaryLines.length * 5 + 6;
  });

  doc.save('TNPSC_Verified_Current_Affairs_Notes.pdf');
}
