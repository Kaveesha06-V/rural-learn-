/**
 * RuralLearn - Achievement Certificate Generator
 * Produces crisp high-res diplomas on HTML5 Canvas for student motivation
 */

function generateCertificate({ studentName, subject, scorePct, totalScore, totalQuestions, dateStr, xpEarned }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1100;
  const ctx = canvas.getContext('2d');

  // Background gradient (warm parchment / academic gold)
  const bgGrad = ctx.createLinearGradient(0, 0, 1600, 1100);
  bgGrad.addColorStop(0, '#0F1B2B');
  bgGrad.addColorStop(0.5, '#16283D');
  bgGrad.addColorStop(1, '#0F1B2B');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1600, 1100);

  // Outer decorative border
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#D4AF37'; // Antique Gold
  ctx.strokeRect(40, 40, 1520, 1020);

  // Inner thin border
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#F1C40F';
  ctx.strokeRect(60, 60, 1480, 980);

  // Corner decorations
  const corners = [
    { x: 75, y: 75 },
    { x: 1525, y: 75 },
    { x: 75, y: 1025 },
    { x: 1525, y: 1025 }
  ];
  corners.forEach(c => {
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(c.x, c.y, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // Header Title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F1C40F';
  ctx.font = 'bold 36px "Segoe UI", sans-serif';
  ctx.letterSpacing = '8px';
  ctx.fillText('RURALLEARN ACADEMY', 800, 150);

  // Subtitle
  ctx.fillStyle = '#2ECC71';
  ctx.font = '600 24px "Segoe UI", sans-serif';
  ctx.letterSpacing = '4px';
  ctx.fillText('CERTIFICATE OF ACADEMIC EXCELLENCE', 800, 210);

  // Decorative divider line
  ctx.strokeStyle = '#3498DB';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(500, 245);
  ctx.lineTo(1100, 245);
  ctx.stroke();

  // "This is proudly presented to"
  ctx.fillStyle = '#B2C5D4';
  ctx.font = 'italic 28px "Segoe UI", sans-serif';
  ctx.letterSpacing = '1px';
  ctx.fillText('This certificate is proudly awarded to', 800, 320);

  // Student Name
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 64px "Segoe UI", sans-serif';
  ctx.fillText(studentName || 'Dedicated Learner', 800, 410);

  // Underline for student name
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(400, 435);
  ctx.lineTo(1200, 435);
  ctx.stroke();

  // Achievement description
  ctx.fillStyle = '#E0E6ED';
  ctx.font = '28px "Segoe UI", sans-serif';
  const descText = `for outstanding mastery and exceptional dedication in`;
  ctx.fillText(descText, 800, 520);

  // Subject Name Highlight
  ctx.fillStyle = '#FFD700';
  ctx.font = 'bold 44px "Segoe UI", sans-serif';
  ctx.fillText(subject || 'General Knowledge & Science', 800, 590);

  // Stats Box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.roundRect ? ctx.roundRect(450, 640, 700, 140, 20) : ctx.fillRect(450, 640, 700, 140);
  ctx.fill();
  ctx.strokeStyle = 'rgba(241, 196, 15, 0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Stats text
  ctx.font = 'bold 30px "Segoe UI", sans-serif';
  ctx.fillStyle = '#2ECC71';
  ctx.fillText(`Score: ${totalScore}/${totalQuestions} (${scorePct}%)`, 620, 700);

  ctx.fillStyle = '#F39C12';
  ctx.fillText(`XP Earned: +${xpEarned}`, 980, 700);

  ctx.font = '22px "Segoe UI", sans-serif';
  ctx.fillStyle = '#95A5A6';
  ctx.fillText(`Demonstrating excellence in offline and digital learning`, 800, 750);

  // Seal / Badge Graphic on bottom center
  ctx.fillStyle = '#D4AF37';
  ctx.beginPath();
  ctx.arc(800, 890, 55, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0F1B2B';
  ctx.beginPath();
  ctx.arc(800, 890, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = 'bold 38px "Segoe UI Emoji", sans-serif';
  ctx.fillText('🌟', 800, 902);

  // Date and Signatures
  ctx.textAlign = 'left';
  ctx.font = '22px "Segoe UI", sans-serif';
  ctx.fillStyle = '#B2C5D4';
  ctx.fillText(`Issued Date: ${dateStr || new Date().toLocaleDateString()}`, 140, 960);
  ctx.fillText(`Certificate ID: RL-${Date.now().toString(36).toUpperCase()}`, 140, 995);

  ctx.textAlign = 'right';
  ctx.font = 'italic 26px "Brush Script MT", "Segoe UI", cursive';
  ctx.fillStyle = '#F1C40F';
  ctx.fillText('RuralLearn Academic Board', 1460, 950);

  ctx.strokeStyle = '#7F8C8D';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1160, 965);
  ctx.lineTo(1460, 965);
  ctx.stroke();

  ctx.font = '20px "Segoe UI", sans-serif';
  ctx.fillStyle = '#95A5A6';
  ctx.fillText('Authorized Signature & Verification', 1460, 995);

  return canvas;
}

function showCertificateModal(attemptData) {
  const profile = window.RuralStorage.loadProfile();
  const canvas = generateCertificate({
    studentName: profile.student_name,
    subject: attemptData.subject,
    scorePct: attemptData.pct,
    totalScore: attemptData.score,
    totalQuestions: attemptData.total,
    dateStr: attemptData.date,
    xpEarned: attemptData.xp
  });

  const modal = document.getElementById('certificate-modal');
  const previewImg = document.getElementById('cert-preview-img');
  const downloadBtn = document.getElementById('cert-download-btn');

  if (previewImg && modal && downloadBtn) {
    const dataUrl = canvas.toDataURL('image/png');
    previewImg.src = dataUrl;

    downloadBtn.onclick = () => {
      const link = document.createElement('a');
      link.download = `RuralLearn_Certificate_${attemptData.subject}_${profile.student_name.replace(/\s+/g, '_')}.png`;
      link.href = dataUrl;
      link.click();
    };

    modal.classList.add('active');
  }
}

window.RuralCertificate = {
  generateCertificate,
  showCertificateModal
};
