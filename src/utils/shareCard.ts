/**
 * Generates a high-resolution Islamic luxury quote/evidence card (1080x1350 PNG)
 * using Canvas 2D with zero shadowBlur for crisp 60fps rendering.
 */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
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

export async function shareQuoteCard(params: {
  badge: string;
  title: string;
  body: string;
  source: string;
  isQuran?: boolean;
}): Promise<void> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background emerald-navy gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#064E3B');
  grad.addColorStop(0.55, '#047857');
  grad.addColorStop(1, '#1E3A5F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Inner parchment frame
  ctx.fillStyle = '#FBF8F1';
  ctx.fillRect(54, 54, width - 108, height - 108);

  // Double gold borders
  ctx.strokeStyle = '#C69320';
  ctx.lineWidth = 5;
  ctx.strokeRect(72, 72, width - 144, height - 144);
  ctx.lineWidth = 2;
  ctx.strokeRect(86, 86, width - 172, height - 172);

  // Top emblem bar
  ctx.fillStyle = '#047857';
  ctx.fillRect(width / 2 - 220, 128, 440, 56);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 28px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';
  ctx.fillText(params.badge, width / 2, 166);

  // Title
  ctx.fillStyle = '#1E3A5F';
  ctx.font = '700 40px Cairo, sans-serif';
  ctx.fillText(params.title, width / 2, 255);

  // Gold divider
  ctx.fillStyle = '#C69320';
  ctx.fillRect(width / 2 - 120, 285, 240, 4);

  // Body text
  ctx.fillStyle = '#172536';
  const bodyFont = params.isQuran
    ? '400 44px "Amiri Quran", Amiri, serif'
    : '400 38px Amiri, serif';
  ctx.font = bodyFont;
  const maxWidth = width - 240;
  const lines = wrapText(
    ctx,
    params.isQuran ? `﴿ ${params.body} ﴾` : params.body,
    maxWidth
  ).slice(0, 11);

  const lineHeight = params.isQuran ? 82 : 68;
  const startY = Math.max(380, (height - lines.length * lineHeight) / 2);

  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Source badge
  ctx.fillStyle = '#C69320';
  ctx.font = '700 30px Cairo, sans-serif';
  ctx.fillText(params.source, width / 2, height - 210);

  // Footer app signature
  ctx.fillStyle = '#047857';
  ctx.fillRect(110, height - 160, width - 220, 58);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 26px Cairo, sans-serif';
  ctx.fillText('موسوعة قصص النور برو — Qasas Al-Noor Pro', width / 2, height - 122);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return;

  const file = new File([blob], 'qasas-al-noor-card.png', { type: 'image/png' });
  if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: params.title,
        text: `${params.body}\n— ${params.source}\nموسوعة قصص النور برو`,
        files: [file]
      });
      return;
    } catch {
      // Fallback to direct download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'qasas-al-noor-card.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
