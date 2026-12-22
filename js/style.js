(function init4KFinTechExperience() {
  const card = document.getElementById('loginCard');
  const glare = document.getElementById('cardGlare');
  const heroLeft = document.querySelector('.hero-left');
  const bgLayer = document.querySelector('.bg-layer');
  const canvas = document.getElementById('fxCanvas');

  /* ---------------------------------------------------------
     1. 4K High-DPI Canvas: Flying 3D Money (Bills + Gold Coins) & Particles
     --------------------------------------------------------- */
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, dpr = 1;

    function resizeCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Ambient Constellation Particles
    const particles = Array.from({ length: 38 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.15 - Math.random() * 0.3,
      alpha: 0.22 + Math.random() * 0.45,
      pulse: Math.random() * Math.PI * 2
    }));

    // 3D Flying Money Items (Banknotes & Gold Coins), weighted toward the right open space
    function createMoneyItem(initial = false) {
      // 70% spawn in the right half (52% - 98% of screen width), 30% across full width
      const inRightZone = Math.random() < 0.7;
      const x = inRightZone
        ? width * (0.52 + Math.random() * 0.45)
        : Math.random() * width;

      return {
        type: Math.random() < 0.55 ? 'bill' : 'coin',
        x,
        y: initial ? Math.random() * height : height + 45 + Math.random() * 80,
        size: 16 + Math.random() * 16,
        vy: -(0.55 + Math.random() * 0.95),
        vx: (Math.random() - 0.5) * 0.45,
        swayAmp: 14 + Math.random() * 24,
        swayFreq: 0.015 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.7,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.035 + Math.random() * 0.04,
        alpha: 0.55 + Math.random() * 0.4
      };
    }

    const moneyItems = Array.from({ length: 24 }, () => createMoneyItem(true));

    function drawBanknote(m, drawX) {
      const w = m.size * 1.95;
      const h = m.size * 0.95;
      const tilt3D = Math.cos(m.flipPhase); // 3D flutter scale

      ctx.save();
      ctx.translate(drawX, m.y);
      ctx.rotate(m.rot + Math.sin(m.phase) * 0.22);
      ctx.scale(1, Math.max(0.28, Math.abs(tilt3D)));
      ctx.globalAlpha = m.alpha;

      // Soft emerald/cyan FinTech glow
      ctx.shadowColor = 'rgba(16, 185, 129, 0.55)';
      ctx.shadowBlur = 12;

      // Banknote body gradient
      const grad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      grad.addColorStop(0, '#059669');
      grad.addColorStop(0.5, '#34d399');
      grad.addColorStop(1, '#047857');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 4);
      ctx.fill();

      // Crisp inner border
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(236, 253, 245, 0.75)';
      ctx.lineWidth = 1.1;
      ctx.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);

      // Center medallion + "$" emblem
      ctx.fillStyle = 'rgba(6, 78, 59, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, h * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ecfdf5';
      ctx.font = `800 ${Math.round(h * 0.48)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0.5);

      ctx.restore();
    }

    function drawGoldCoin(m, drawX) {
      const r = m.size * 0.58;
      const spinScaleX = Math.max(0.22, Math.abs(Math.cos(m.flipPhase)));

      ctx.save();
      ctx.translate(drawX, m.y);
      ctx.rotate(m.rot * 0.5);
      ctx.scale(spinScaleX, 1);
      ctx.globalAlpha = m.alpha;

      // Golden bloom
      ctx.shadowColor = 'rgba(250, 204, 21, 0.65)';
      ctx.shadowBlur = 14;

      // 3D metallic gold gradient
      const coinGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      coinGrad.addColorStop(0, '#fef08a');
      coinGrad.addColorStop(0.45, '#facc15');
      coinGrad.addColorStop(0.85, '#eab308');
      coinGrad.addColorStop(1, '#a16207');

      ctx.fillStyle = coinGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Inner coin rim
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(254, 249, 195, 0.85)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
      ctx.stroke();

      // "$" symbol
      ctx.fillStyle = '#713f12';
      ctx.font = `800 ${Math.round(r * 1.05)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', 0, 0.5);

      ctx.restore();
    }

    function renderScene() {
      ctx.clearRect(0, 0, width, height);

      // 1. Render subtle glowing particles & constellation lines
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.025;

        if (p.y < -10) { p.y = height + 10; p.x = Math.random() * width; }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const glowAlpha = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(125, 211, 252, ${glowAlpha.toFixed(3)})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${((1 - dist / 110) * 0.13).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // 2. Render 3D Flying Money (Banknotes + Spinning Gold Coins)
      for (let i = 0; i < moneyItems.length; i++) {
        const m = moneyItems[i];
        m.y += m.vy;
        m.x += m.vx;
        m.phase += m.swayFreq;
        m.rot += m.rotSpeed;
        m.flipPhase += m.flipSpeed;

        const drawX = m.x + Math.sin(m.phase) * m.swayAmp;

        if (m.type === 'bill') {
          drawBanknote(m, drawX);
        } else {
          drawGoldCoin(m, drawX);
        }

        // Respawn smoothly at bottom when reaching top
        if (m.y < -50) {
          moneyItems[i] = createMoneyItem(false);
        }
      }

      requestAnimationFrame(renderScene);
    }

    requestAnimationFrame(renderScene);
  }

  /* ---------------------------------------------------------
     2. Feature Card Cursor Spotlight Tracking
     --------------------------------------------------------- */
  document.querySelectorAll('.feature-list li').forEach((item) => {
    item.addEventListener('mousemove', (e) => {
      const rect = item.getBoundingClientRect();
      item.style.setProperty('--fx', `${(e.clientX - rect.left).toFixed(1)}px`);
      item.style.setProperty('--fy', `${(e.clientY - rect.top).toFixed(1)}px`);
    });
  });

  /* ---------------------------------------------------------
     3. Smooth 3D Tilt on Login Card + 3D Depth Parallax on Hero
     --------------------------------------------------------- */
  let currentX = 0, currentY = 0;
  let targetX = 0, targetY = 0;
  let isHoveringCard = false;

  if (card) {
    card.addEventListener('mousemove', (e) => {
      if (!card.classList.contains('is-visible')) return;
      isHoveringCard = true;
      const rect = card.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;

      targetY = (relX - 0.5) * 14;
      targetX = (0.5 - relY) * 14;

      if (glare) {
        glare.style.setProperty('--mx', `${(relX * 100).toFixed(1)}%`);
        glare.style.setProperty('--my', `${(relY * 100).toFixed(1)}%`);
      }
    });

    card.addEventListener('mouseleave', () => {
      isHoveringCard = false;
      targetX = 0;
      targetY = 0;
    });
  }

  document.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth) - 0.5;
    const ny = (e.clientY / window.innerHeight) - 0.5;

    if (heroLeft) {
      heroLeft.style.transform = `perspective(1400px) rotateY(${(nx * 5.5).toFixed(2)}deg) rotateX(${(-ny * 5.5).toFixed(2)}deg)`;
    }
    if (bgLayer) {
      bgLayer.style.transform = `scale(1.01) translate3d(${(-nx * 16).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
    }
  });

  function animate3D() {
    if (card && card.classList.contains('is-visible')) {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      if (Math.abs(currentX) > 0.01 || Math.abs(currentY) > 0.01 || isHoveringCard) {
        card.style.transform = `perspective(1200px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg) translateZ(0)`;
      } else {
        card.style.transform = '';
      }
    } else if (card) {
      currentX = 0;
      currentY = 0;
      card.style.transform = '';
    }
    requestAnimationFrame(animate3D);
  }

  requestAnimationFrame(animate3D);
})();
