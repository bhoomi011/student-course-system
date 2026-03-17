/**
 * character.js — Canvas-drawn animated 2D character
 * The character has idle, typing, happy, and peek-away states.
 */
(function() {
  const canvas = document.getElementById('characterCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const W = canvas.width;
  const H = canvas.height;

  // ── State ───────────────────────────────────────
  let state = 'idle'; // idle | typing | password | happy | wave
  let tick = 0;
  let blinkTimer = 0;
  let isBlinking = false;
  let armSwing = 0;
  let bodyBob = 0;
  let eyeOffset = { x: 0, y: 0 };
  let targetEyeOffset = { x: 0, y: 0 };
  let coverEyes = false;

  // Expose to other scripts
  window.characterSetState = function(newState) {
    state = newState;
  };
  window.characterSetSpeech = function(text) {
    const el = document.getElementById('speechText');
    if (el) {
      el.textContent = text;
      const bubble = document.getElementById('speechBubble');
      if (bubble) {
        bubble.style.transform = 'scale(0.8)';
        bubble.style.opacity = '0';
        setTimeout(() => {
          bubble.style.transition = 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
          bubble.style.transform = 'scale(1)';
          bubble.style.opacity = '1';
        }, 20);
      }
    }
  };

  // ── Colors ──────────────────────────────────────
  const C = {
    skin: '#F5CBA7',
    skinDark: '#E59866',
    hair: '#1A1A2E',
    shirt: '#5C6BC0',
    shirtDark: '#3949AB',
    pants: '#2C3E50',
    shoe: '#1A1A2E',
    white: '#FFFFFF',
    pupil: '#1A1A2E',
    cheek: 'rgba(245,88,88,0.2)',
    eyebrow: '#3D2B1F',
    highlight: 'rgba(255,255,255,0.7)'
  };

  // ── Drawing helpers ─────────────────────────────
  function drawRoundRect(x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function ease(current, target, factor) {
    return current + (target - current) * factor;
  }

  // ── Character Drawing ────────────────────────────
  function drawCharacter() {
    const cx = W / 2;
    const baseY = H - 30;

    // Compute animation values
    const t = tick * 0.04;
    bodyBob = Math.sin(t) * (state === 'typing' ? 4 : 2);
    armSwing = Math.sin(t * 1.5) * (state === 'typing' ? 12 : 5);

    // Smooth eye follow
    eyeOffset.x = ease(eyeOffset.x, targetEyeOffset.x, 0.08);
    eyeOffset.y = ease(eyeOffset.y, targetEyeOffset.y, 0.08);

    const by = bodyBob;

    // ── Legs ──────────────────────────────────────
    const legSwing = Math.sin(t * 2) * (state === 'typing' ? 3 : 0);
    // Left leg
    ctx.save();
    ctx.translate(cx - 14, baseY - 95 + by);
    ctx.rotate((legSwing * Math.PI) / 180);
    drawRoundRect(-10, 0, 20, 55, 10, C.pants);
    ctx.restore();
    // Right leg
    ctx.save();
    ctx.translate(cx + 14, baseY - 95 + by);
    ctx.rotate((-legSwing * Math.PI) / 180);
    drawRoundRect(-10, 0, 20, 55, 10, C.pants);
    ctx.restore();

    // ── Shoes ──────────────────────────────────────
    drawRoundRect(cx - 28, baseY - 42 + by, 26, 14, 7, C.shoe);
    drawRoundRect(cx + 2, baseY - 42 + by, 26, 14, 7, C.shoe);

    // ── Body / Torso ────────────────────────────────
    const torsoGrad = ctx.createLinearGradient(cx - 28, baseY - 170 + by, cx + 28, baseY - 100 + by);
    torsoGrad.addColorStop(0, C.shirt);
    torsoGrad.addColorStop(1, C.shirtDark);
    drawRoundRect(cx - 28, baseY - 165 + by, 56, 72, 16, torsoGrad);

    // Shirt collar
    ctx.beginPath();
    ctx.moveTo(cx - 12, baseY - 165 + by);
    ctx.lineTo(cx, baseY - 148 + by);
    ctx.lineTo(cx + 12, baseY - 165 + by);
    ctx.fillStyle = C.shirtDark;
    ctx.fill();

    // ── Arms ─────────────────────────────────────────
    // Left arm
    ctx.save();
    ctx.translate(cx - 28, baseY - 158 + by);
    ctx.rotate((-20 + armSwing) * Math.PI / 180);
    drawRoundRect(-10, 0, 20, 48, 10, C.skin);
    // Left hand
    ctx.beginPath();
    ctx.ellipse(0, 52, 11, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.skin;
    ctx.fill();
    ctx.restore();

    // Right arm
    ctx.save();
    ctx.translate(cx + 28, baseY - 158 + by);
    ctx.rotate((20 - armSwing) * Math.PI / 180);
    drawRoundRect(-10, 0, 20, 48, 10, C.skin);
    // Right hand
    ctx.beginPath();
    ctx.ellipse(0, 52, 11, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.skin;
    ctx.fill();
    ctx.restore();

    // If cover-eyes state, draw hands over face
    if (coverEyes) {
      // Left hand covering left eye
      ctx.save();
      ctx.translate(cx - 15, baseY - 218 + by);
      ctx.rotate((-40) * Math.PI / 180);
      drawRoundRect(-10, 0, 20, 40, 10, C.skin);
      ctx.beginPath();
      ctx.ellipse(0, 44, 12, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = C.skin;
      ctx.fill();
      ctx.restore();
      // Right hand covering right eye
      ctx.save();
      ctx.translate(cx + 15, baseY - 218 + by);
      ctx.rotate((40) * Math.PI / 180);
      drawRoundRect(-10, 0, 20, 40, 10, C.skin);
      ctx.beginPath();
      ctx.ellipse(0, 44, 12, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = C.skin;
      ctx.fill();
      ctx.restore();
    }

    // ── Neck ───────────────────────────────────────
    drawRoundRect(cx - 10, baseY - 178 + by, 20, 18, 8, C.skin);

    // ── Head ───────────────────────────────────────
    // Head wobble
    const headWobble = state === 'typing' ? Math.sin(t * 3) * 2 : 0;
    ctx.save();
    ctx.translate(cx, baseY - 230 + by);
    ctx.rotate(headWobble * Math.PI / 180);

    // Head base
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 42, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.skin;
    ctx.fill();

    // ── Hair ─────────────────────────────────────
    ctx.beginPath();
    ctx.ellipse(0, -22, 38, 26, 0, Math.PI, 0);
    ctx.fillStyle = C.hair;
    ctx.fill();
    // Hair detail / swoosh
    ctx.beginPath();
    ctx.moveTo(-20, -35);
    ctx.quadraticCurveTo(0, -52, 22, -32);
    ctx.lineWidth = 6;
    ctx.strokeStyle = C.hair;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 1;

    // ── Ears ─────────────────────────────────────
    ctx.beginPath();
    ctx.ellipse(-39, 4, 8, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.skin;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(39, 4, 8, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.skin;
    ctx.fill();

    // ── Cheeks ───────────────────────────────────
    ctx.beginPath();
    ctx.ellipse(-22, 12, 10, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.cheek;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(22, 12, 10, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = C.cheek;
    ctx.fill();

    // ── Eyes ──────────────────────────────────────
    if (!coverEyes) {
      const blinkH = isBlinking ? 1 : 14;
      const ey = eyeOffset.y;
      const ex = eyeOffset.x;

      // Eye whites
      ctx.beginPath();
      ctx.ellipse(-14 + ex, -4 + ey, 11, blinkH / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = C.white;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(14 + ex, -4 + ey, 11, blinkH / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = C.white;
      ctx.fill();

      if (!isBlinking) {
        // Pupils
        ctx.beginPath();
        ctx.ellipse(-14 + ex * 0.7, -4 + ey * 0.7, 6, 7, 0, 0, Math.PI * 2);
        ctx.fillStyle = C.pupil;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(14 + ex * 0.7, -4 + ey * 0.7, 6, 7, 0, 0, Math.PI * 2);
        ctx.fillStyle = C.pupil;
        ctx.fill();
        // Highlights
        ctx.beginPath();
        ctx.ellipse(-12 + ex * 0.7, -6 + ey * 0.7, 2.5, 3, 0.5, 0, Math.PI * 2);
        ctx.fillStyle = C.highlight;
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(16 + ex * 0.7, -6 + ey * 0.7, 2.5, 3, 0.5, 0, Math.PI * 2);
        ctx.fillStyle = C.highlight;
        ctx.fill();
      }

      // Eyebrows
      const browRaise = state === 'happy' ? -4 : (state === 'typing' ? -1 : 0);
      ctx.beginPath();
      ctx.moveTo(-24 + ex * 0.3, -20 + browRaise + ey * 0.3);
      ctx.quadraticCurveTo(-14 + ex * 0.3, -25 + browRaise + ey * 0.3, -4 + ex * 0.3, -20 + browRaise + ey * 0.3);
      ctx.lineWidth = 3; ctx.strokeStyle = C.eyebrow; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4 + ex * 0.3, -20 + browRaise + ey * 0.3);
      ctx.quadraticCurveTo(14 + ex * 0.3, -25 + browRaise + ey * 0.3, 24 + ex * 0.3, -20 + browRaise + ey * 0.3);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    // ── Mouth ───────────────────────────────────
    if (state === 'happy') {
      // Big smile
      ctx.beginPath();
      ctx.moveTo(-16, 18);
      ctx.quadraticCurveTo(0, 34, 16, 18);
      ctx.lineWidth = 3; ctx.strokeStyle = '#c0392b'; ctx.lineCap = 'round'; ctx.stroke();
      // Teeth
      ctx.beginPath();
      ctx.moveTo(-10, 20);
      ctx.quadraticCurveTo(0, 30, 10, 20);
      ctx.fillStyle = C.white;
      ctx.fill();
    } else if (state === 'typing') {
      // Concentrated mouth (slightly open)
      ctx.beginPath();
      ctx.moveTo(-10, 20);
      ctx.quadraticCurveTo(0, 26, 10, 20);
      ctx.lineWidth = 2.5; ctx.strokeStyle = C.skinDark; ctx.lineCap = 'round'; ctx.stroke();
    } else {
      // Neutral smile
      ctx.beginPath();
      ctx.moveTo(-12, 18);
      ctx.quadraticCurveTo(0, 28, 12, 18);
      ctx.lineWidth = 2.5; ctx.strokeStyle = C.skinDark; ctx.lineCap = 'round'; ctx.stroke();
    }

    ctx.restore(); // head

    // ── Floating dots (idle decoration) ──────────
    if (state === 'idle') {
      for (let i = 0; i < 3; i++) {
        const dx = Math.cos(t + i * 2.1) * 55;
        const dy = Math.sin(t + i * 2.1) * 20 - 20;
        ctx.beginPath();
        ctx.arc(cx + dx, baseY - 230 + by + dy, 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(92,107,192,${0.3 + Math.sin(t + i) * 0.2})`;
        ctx.fill();
      }
    }
  }

  // ── Animation loop ──────────────────────────────
  function animate() {
    ctx.clearRect(0, 0, W, H);
    tick++;

    // Blink logic
    blinkTimer++;
    if (blinkTimer > 180 && !isBlinking) {
      isBlinking = true;
      setTimeout(() => { isBlinking = false; blinkTimer = 0; }, 120);
    }

    // Eye target based on state
    if (state === 'password' || coverEyes) {
      targetEyeOffset = { x: 0, y: 8 };
    } else if (state === 'typing') {
      targetEyeOffset = { x: 0, y: 6 };
    } else if (state === 'happy') {
      targetEyeOffset = { x: 0, y: -2 };
    } else {
      // Idle: look around slightly
      const lt = tick * 0.02;
      targetEyeOffset = { x: Math.sin(lt) * 3, y: Math.cos(lt * 0.7) * 2 };
    }

    // Cover eyes for password
    coverEyes = (state === 'password');

    drawCharacter();
    requestAnimationFrame(animate);
  }

  animate();

})();
