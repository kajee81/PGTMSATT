import { MONTHS_LIST, type GradeLevel, type MediumType } from './instituteLogic';

export function generateSampleReceiptDataUrl(params: {
  studentName: string;
  grade: GradeLevel;
  medium: MediumType;
  monthIndex: number;
  amount: number;
  referenceNo: string;
}): string {
  const monthDef = MONTHS_LIST[params.monthIndex] || MONTHS_LIST[9];
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  }

  // Receipt paper background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 640, 420);

  // Outer border
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 608, 388);

  // Header band
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(16, 16, 608, 72);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('VICTORY INSTITUTE — விக்டரி இன்ஸ்டிடியூட்', 36, 48);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '13px monospace';
  ctx.fillText('OFFICIAL TUITION FEE BANK DEPOSIT SLIP / கட்டணப் பற்றுச்சீட்டு', 36, 72);

  // Details
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`Month / மாதம்: ${monthDef.nameEn} (${monthDef.nameTa}) 2026`, 36, 128);

  ctx.fillStyle = '#334155';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Student / மாணவர்: ${params.studentName}`, 36, 166);
  ctx.fillText(
    `Class / வகுப்பு: ${params.grade} — ${params.medium === 'Tamil' ? 'தமிழ் மீடியம் (Tamil)' : 'இங்கிலீஷ் மீடியம் (English)'}`,
    36,
    200
  );
  ctx.fillText(`Reference No: ${params.referenceNo}`, 36, 234);
  ctx.fillText(`Date: ${new Date().toISOString().slice(0, 10)}`, 36, 268);

  // Amount box
  ctx.fillStyle = '#EFF6FF';
  ctx.fillRect(36, 296, 320, 68);
  ctx.strokeStyle = '#93C5FD';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 296, 320, 68);

  ctx.fillStyle = '#1E3A8A';
  ctx.font = 'bold 22px monospace';
  ctx.fillText(`PAID: Rs. ${params.amount.toLocaleString()}.00`, 54, 338);

  // Verified Bank Stamp
  ctx.save();
  ctx.translate(480, 310);
  ctx.rotate(-0.14);
  ctx.strokeStyle = '#16A34A';
  ctx.lineWidth = 3;
  ctx.strokeRect(-90, -34, 180, 68);
  ctx.fillStyle = '#16A34A';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('BANK VERIFIED', -72, -4);
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`${monthDef.nameEn.toUpperCase()} 2026`, -58, 18);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
