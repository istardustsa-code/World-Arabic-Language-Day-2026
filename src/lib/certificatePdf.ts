import { jsPDF } from 'jspdf';
import type { CertificateRecord } from '../types';

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;

  // Classic geometric corner motif
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(110, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 110);
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(16, 16);
  ctx.lineTo(80, 16);
  ctx.lineTo(80, 32);
  ctx.lineTo(32, 32);
  ctx.lineTo(32, 80);
  ctx.lineTo(16, 80);
  ctx.closePath();
  ctx.stroke();

  // Diamond jewel
  ctx.fillStyle = '#6E2133';
  ctx.beginPath();
  ctx.moveTo(52, 52);
  ctx.lineTo(66, 38);
  ctx.lineTo(80, 52);
  ctx.lineTo(66, 66);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#B08A42';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawGoldSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // Scalloped rosette
  ctx.fillStyle = '#B08A42';
  ctx.beginPath();
  const points = 24;
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points;
    const radius = i % 2 === 0 ? r : r * 0.88;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Inner ring
  ctx.fillStyle = '#6E2133';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#E5CFA0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FBF8F3';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Amiri", Georgia, serif';
  ctx.fillText('ض', 0, -10);
  ctx.font = '500 20px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillStyle = '#E5CFA0';
  ctx.fillText('٢٠٢٦', 0, 28);
  ctx.restore();
}

function wrapArabicText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates an ultra-crisp print-ready A4 landscape canvas with native Arabic shaping
 * and returns a PNG data URL.
 */
export async function renderCertificateCanvas(cert: CertificateRecord): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  // A4 landscape at ~212 DPI (crisp, fast, lightweight)
  const width = 2480;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('تعذر إنشاء لوحة الشهادة.');

  ctx.direction = 'rtl';

  // Warm ivory paper background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#FDFBF6');
  bg.addColorStop(0.5, '#F8F2E7');
  bg.addColorStop(1, '#F3E9DA');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric lattice
  ctx.strokeStyle = 'rgba(176, 138, 66, 0.06)';
  ctx.lineWidth = 1.5;
  for (let x = -height; x < width + height; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + height, height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + height, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  // Outer burgundy frame
  ctx.strokeStyle = '#6E2133';
  ctx.lineWidth = 16;
  ctx.strokeRect(64, 64, width - 128, height - 128);

  // Inner antique gold frame
  ctx.strokeStyle = '#B08A42';
  ctx.lineWidth = 5;
  ctx.strokeRect(98, 98, width - 196, height - 196);

  // Fine hairline border
  ctx.strokeStyle = 'rgba(110, 33, 51, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(118, 118, width - 236, height - 236);

  // Corner ornaments
  drawCornerOrnament(ctx, 130, 130, 1, 1, '#B08A42');
  drawCornerOrnament(ctx, width - 130, 130, -1, 1, '#B08A42');
  drawCornerOrnament(ctx, 130, height - 130, 1, -1, '#B08A42');
  drawCornerOrnament(ctx, width - 130, height - 130, -1, -1, '#B08A42');

  // Top festival title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4F5D3A';
  ctx.font = '600 32px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('اليوم العالمي للغة العربية 2026  ·  منصة «بحروفنا نرتقي»', width / 2, 240);

  // Subtle divider line under top kicker
  ctx.strokeStyle = '#B08A42';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 220, 282);
  ctx.lineTo(width / 2 + 220, 282);
  ctx.stroke();

  // Main Certificate Heading
  ctx.fillStyle = '#6E2133';
  ctx.font = 'bold 104px "Amiri", Georgia, serif';
  ctx.fillText('شهادة مشاركة وإبداع لغوي', width / 2, 415);

  // Sub-label
  ctx.fillStyle = '#5C4F43';
  ctx.font = '500 36px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('تُمنح هذه الشهادة بكل فخر وتقدير إلى', width / 2, 515);

  // Participant Name
  ctx.fillStyle = '#231B16';
  ctx.font = 'bold 92px "Amiri", Georgia, serif';
  ctx.fillText(cert.participantName, width / 2, 650);

  // Decorative gold flourish beneath name
  ctx.strokeStyle = '#B08A42';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 420, 708);
  ctx.lineTo(width / 2 + 420, 708);
  ctx.stroke();
  ctx.fillStyle = '#B08A42';
  ctx.beginPath();
  ctx.moveTo(width / 2, 694);
  ctx.lineTo(width / 2 + 18, 708);
  ctx.lineTo(width / 2, 722);
  ctx.lineTo(width / 2 - 18, 708);
  ctx.closePath();
  ctx.fill();

  // Citation text
  const citation =
    'تقديراً لمشاركته وإبداعه في الاحتفاء باليوم العالمي للغة العربية 2026، تحت شعار: اللغة العربية والتنوع الثقافي: الاحتفاء بالحوار والتفاهم.';
  ctx.fillStyle = '#3B3029';
  ctx.font = '400 40px "IBM Plex Sans Arabic", sans-serif';
  const lines = wrapArabicText(ctx, citation, 1780);
  let textY = 820;
  for (const line of lines) {
    ctx.fillText(line, width / 2, textY);
    textY += 72;
  }

  // Submission title attribution
  ctx.fillStyle = '#6E2133';
  ctx.font = 'bold 42px "Amiri", Georgia, serif';
  ctx.fillText(`عن مشاركته (${cert.category}): «${cert.submissionTitle}»`, width / 2, textY + 42);

  // Gold seal center
  drawGoldSeal(ctx, width / 2, 1295, 102);

  // Signatures section
  const sigY = 1260;

  // Right side: Teacher Abeer Sharahili
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5C4F43';
  ctx.font = '600 30px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('معلمة اللغة العربية', width - 540, sigY);
  ctx.fillStyle = '#6E2133';
  ctx.font = 'italic bold 56px "Amiri", Georgia, serif';
  ctx.fillText('عبير شراحيلي', width - 540, sigY + 76);
  ctx.strokeStyle = '#B08A42';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width - 740, sigY + 114);
  ctx.lineTo(width - 340, sigY + 114);
  ctx.stroke();

  // Left side: Principal Fatima Sharahili
  ctx.fillStyle = '#5C4F43';
  ctx.font = '600 30px "IBM Plex Sans Arabic", sans-serif';
  ctx.fillText('مديرة المدرسة', 540, sigY);
  ctx.fillStyle = '#6E2133';
  ctx.font = 'italic bold 56px "Amiri", Georgia, serif';
  ctx.fillText('فاطمة شراحيلي', 540, sigY + 76);
  ctx.strokeStyle = '#B08A42';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(340, sigY + 114);
  ctx.lineTo(740, sigY + 114);
  ctx.stroke();

  // Bottom verification metadata bar
  ctx.fillStyle = '#6E6053';
  ctx.font = '500 28px "IBM Plex Sans Arabic", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('التاريخ: 18 ديسمبر 2026', width - 190, 1558);

  ctx.textAlign = 'center';
  ctx.fillText('منصة «بحروفنا نرتقي» للاحتفاء باليوم العالمي للغة العربية', width / 2, 1558);

  ctx.textAlign = 'left';
  ctx.font = '500 28px "IBM Plex Mono", monospace';
  ctx.direction = 'ltr';
  ctx.fillText(`Verification ID: ${cert.verificationCode}`, 190, 1558);

  return canvas;
}

export async function downloadCertificatePdf(cert: CertificateRecord): Promise<void> {
  const canvas = await renderCertificateCanvas(cert);
  const imgData = canvas.toDataURL('image/png', 1.0);
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });
  pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);
  pdf.save(`شهادة-${cert.verificationCode}.pdf`);
}
