(function ($) {
  'use strict';

  const key = 'doodleWeather';
  const defaults = { effect: 'rain', intensity: 0.5, wind: 0, lightning: false, lightningFrequency: 7, lightningFlash: 0.06 };
  const lightPositions = new Map([['left', 0.07], ['center', 0.5], ['right', 0.93]]);
  const sunlightColors = ['rgba(255, 229, 164, 0.38)', 'rgba(255, 210, 125, 0.21)', 'rgba(255, 190, 107, 0.07)', 'rgba(255, 190, 107, 0)'];
  const moonlightColors = ['rgba(207, 226, 255, 0.34)', 'rgba(165, 199, 255, 0.19)', 'rgba(123, 158, 234, 0.06)', 'rgba(123, 158, 234, 0)'];
  const random = (min, max) => min + Math.random() * (max - min);

  function createWeather(target, options) {
    const doc = target.ownerDocument;
    const win = doc.defaultView;
    const fullscreen = target === doc.body || target === doc.documentElement;
    const canvas = doc.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
    const snow = options.effect === 'snow';
    const fogOnly = options.effect === 'fog';
    const sunOnly = options.effect === 'sun';
    const moonOnly = options.effect === 'moon';
    const precipitation = options.effect === 'rain' || snow;
    const lights = [];
    if ((sunOnly || options.sunlight === true) && options.sunlightIntensity > 0) {
      lights.push({ intensity: options.sunlightIntensity, position: options.sunlightPosition, colors: sunlightColors });
    }
    if ((moonOnly || options.moonlight === true) && options.moonlightIntensity > 0) {
      lights.push({ intensity: options.moonlightIntensity, position: options.moonlightPosition, colors: moonlightColors });
    }
    const fogIntensity = fogOnly || options.fog === true ? options.fogIntensity : 0;
    const lightning = options.effect === 'rain' && options.lightning === true && options.lightningFrequency > 0;
    const originalPosition = target.style.position;
    const positionChanged = !fullscreen && win.getComputedStyle(target).position === 'static';

    if (positionChanged) target.style.position = 'relative';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: fullscreen ? 'fixed' : 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      display: 'block',
      pointerEvents: 'none',
      zIndex: '9999'
    });
    (fullscreen ? doc.body : target).appendChild(canvas);

    let flashLayer = null;
    let flashAnimation = null;
    if (lightning && options.lightningFlash > 0) {
      flashLayer = doc.createElement('div');
      flashLayer.setAttribute('aria-hidden', 'true');
      Object.assign(flashLayer.style, {
        position: 'fixed',
        inset: '0',
        pointerEvents: 'none',
        backgroundColor: '#dbe6ff',
        opacity: '0',
        zIndex: '10000'
      });
      doc.body.appendChild(flashLayer);
    }

    const particles = [];
    const mist = fogIntensity > 0 ? Array.from({ length: 10 }, () => ({
      x: Math.random(),
      y: random(0.72, 1.02),
      spread: random(0.26, 0.46),
      depth: random(0.1, 0.24),
      speed: random(0.7, 1.3),
      phase: random(0, Math.PI * 2)
    })) : [];
    let frame = null;
    let previous = null;
    let width = 0;
    let height = 0;
    let ratio = 0;
    let fogBase = null;
    const boltInterval = lightning ? 60 / options.lightningFrequency : Infinity;
    let nextBolt = boltInterval * random(0.5, 1.5);
    let bolt = null;

    // Reuse one soft sprite for the larger flakes throughout the animation.
    let softFlake;
    if (snow) {
      softFlake = doc.createElement('canvas');
      softFlake.width = softFlake.height = 32;
      const brush = softFlake.getContext('2d');
      const edge = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
      edge.addColorStop(0, '#fff');
      edge.addColorStop(0.58, 'rgba(255, 255, 255, 0.96)');
      edge.addColorStop(1, 'rgba(255, 255, 255, 0)');
      brush.fillStyle = edge;
      brush.fillRect(0, 0, 32, 32);
    }

    function makeParticle(y) {
      return {
        x: random(0, width),
        y,
        speed: snow ? random(22, 78) : random(520, 950),
        size: snow ? random(1, 3.4) : random(12, 29),
        phase: random(0, Math.PI * 2),
        opacity: random(0.35, 0.86)
      };
    }

    function resize() {
      const box = canvas.getBoundingClientRect();
      const scale = Math.min(win.devicePixelRatio || 1, 2);
      if (box.width === width && box.height === height && scale === ratio) return;

      width = box.width;
      height = box.height;
      ratio = scale;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      for (const light of lights) {
        const x = width * (lightPositions.get(light.position) ?? lightPositions.get('right'));
        const y = height * 0.06;
        const radius = Math.hypot(width, height) * 0.72;
        light.gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        [0, 0.24, 0.58, 1].forEach((stop, index) => {
          light.gradient.addColorStop(stop, light.colors[index]);
        });
      }
      if (fogIntensity > 0 && height > 0) {
        fogBase = ctx.createLinearGradient(0, height * 0.52, 0, height);
        fogBase.addColorStop(0, 'rgba(213, 225, 239, 0)');
        fogBase.addColorStop(0.45, 'rgba(213, 225, 239, 0.035)');
        fogBase.addColorStop(1, 'rgba(213, 225, 239, 0.20)');
      }
      particles.length = 0;
      const count = !precipitation ? 0 : Math.min(650, Math.round(width * height / 1400 * options.intensity));
      for (let i = 0; i < count; i++) particles.push(makeParticle(random(0, height)));
      bolt = null;
    }

    function drawParticles(dt) {
      for (const particle of particles) {
        particle.phase += dt * 1.5;
        const drift = options.wind + (snow ? Math.sin(particle.phase) * 24 : 0);
        particle.x += drift * dt;
        particle.y += particle.speed * dt;
        if (particle.x < -32) particle.x = width + 32;
        if (particle.x > width + 32) particle.x = -32;
        if (particle.y > height + 32) Object.assign(particle, makeParticle(-32));

        ctx.globalAlpha = particle.opacity;
        ctx.beginPath();
        if (snow && particle.size >= 2.5) {
          const radius = particle.size * 1.12;
          ctx.drawImage(softFlake, particle.x - radius, particle.y - radius, radius * 2, radius * 2);
        } else if (snow) {
          ctx.fillStyle = '#fff';
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const tailX = particle.x - drift / particle.speed * particle.size;
          const tailY = particle.y - particle.size;
          const trail = ctx.createLinearGradient(tailX, tailY, particle.x, particle.y);
          trail.addColorStop(0, 'rgba(192, 215, 242, 0)');
          trail.addColorStop(1, '#c0d7f2');
          ctx.strokeStyle = trail;
          ctx.lineWidth = 1;
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(particle.x, particle.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawFog(dt) {
      ctx.save();
      ctx.globalAlpha = fogIntensity;
      ctx.fillStyle = fogBase;
      ctx.fillRect(0, height * 0.52, width, height * 0.48);
      ctx.restore();
      // Keep the mist slow even at wind speeds intended for rain.
      const wind = Math.max(-45, Math.min(45, options.wind / 20));
      for (const cloud of mist) {
        const drift = options.wind === 0 ? 7 : wind;
        cloud.x += drift * cloud.speed * dt / width;
        cloud.phase += dt * 0.3;
        if (cloud.x < -cloud.spread) cloud.x = 1 + cloud.spread;
        if (cloud.x > 1 + cloud.spread) cloud.x = -cloud.spread;

        ctx.save();
        ctx.translate(cloud.x * width, (cloud.y + Math.sin(cloud.phase) * 0.022) * height);
        ctx.scale(cloud.spread * width, cloud.depth * height);
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        glow.addColorStop(0, 'rgba(221, 231, 244, 0.085)');
        glow.addColorStop(0.45, 'rgba(213, 225, 239, 0.04)');
        glow.addColorStop(1, 'rgba(213, 225, 239, 0)');
        ctx.globalAlpha = fogIntensity;
        ctx.fillStyle = glow;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
    }

    function makeBranch(points, start, direction) {
      const branch = [points[start]];
      const spread = Math.min(width * 0.045, 30);
      for (let i = 0; i < 5; i++) {
        const [x, y] = branch[i];
        branch.push([
          x + direction * random(spread * 0.35, spread) + random(-spread / 3, spread / 3),
          y + random(0.5, 1.15) * height / 28
        ]);
      }
      return branch;
    }

    function taperedPath(points, width) {
      const path = new Path2D();
      const opposite = [];
      for (let i = 0; i < points.length; i++) {
        const [x, y] = points[i];
        const prev = points[Math.max(0, i - 1)];
        const next = points[Math.min(points.length - 1, i + 1)];
        const dx = next[0] - prev[0];
        const dy = next[1] - prev[1];
        const radius = width * 0.5 * (1 - i / (points.length - 1));
        const scale = radius / Math.hypot(dx, dy);
        if (i === 0) path.moveTo(x + dy * scale, y - dx * scale);
        else path.lineTo(x + dy * scale, y - dx * scale);
        opposite.push([x - dy * scale, y + dx * scale]);
      }
      for (const point of opposite.reverse()) path.lineTo(...point);
      path.closePath();
      return path;
    }

    function drawLightning(dt) {
      nextBolt -= dt;
      if (nextBolt <= 0) {
        const points = [[random(width * 0.2, width * 0.8), 0]];
        const spread = Math.min(width * 0.045, 28);
        for (let i = 1; i <= 14; i++) {
          const [x, y] = points[i - 1];
          points.push([x + random(-spread, spread), y + random(0.6, 1.4) * height / 22]);
        }
        const direction = Math.random() < 0.5 ? -1 : 1;
        const branches = [
          makeBranch(points, Math.floor(random(3, 6)), direction),
          makeBranch(points, Math.floor(random(7, 10)), -direction)
        ];
        bolt = {
          core: taperedPath(points, 2.6),
          branches: branches.map(branch => taperedPath(branch, 1.4)),
          remaining: 0.34
        };
        nextBolt += boltInterval * random(0.5, 1.5);
        if (flashLayer) {
          flashAnimation?.cancel();
          flashAnimation = flashLayer.animate(
            [{ opacity: options.lightningFlash }, { opacity: 0 }],
            { duration: 150, easing: 'ease-out' }
          );
        }
      }
      if (!bolt) return;

      ctx.save();
      const alpha = bolt.remaining / 0.34;
      ctx.fillStyle = '#f2f5ff';
      ctx.shadowColor = '#a5b8ff';
      ctx.shadowBlur = 6;
      ctx.globalAlpha = alpha * 0.65;
      for (const branch of bolt.branches) ctx.fill(branch);
      ctx.globalAlpha = alpha;
      ctx.fill(bolt.core);
      ctx.restore();
      bolt.remaining -= dt;
      if (bolt.remaining <= 0) bolt = null;
    }

    function tick(time) {
      const dt = previous === null ? 0 : Math.min((time - previous) / 1000, 0.05);
      previous = time;
      resize();
      ctx.clearRect(0, 0, width, height);
      if (width > 0 && height > 0) {
        if (precipitation) drawParticles(dt);
        if (fogIntensity > 0) drawFog(dt);
        for (const light of lights) {
          ctx.save();
          ctx.globalAlpha = light.intensity;
          ctx.fillStyle = light.gradient;
          ctx.fillRect(0, 0, width, height);
          ctx.restore();
        }
        if (lightning) drawLightning(dt);
      }
      frame = win.requestAnimationFrame(tick);
    }

    function stop() {
      if (frame !== null) win.cancelAnimationFrame(frame);
      flashAnimation?.cancel();
      flashAnimation = null;
      frame = null;
      previous = null;
      bolt = null;
    }

    function syncPlayback() {
      if (motion.matches || doc.hidden) {
        stop();
        ctx.clearRect(0, 0, width, height);
      } else if (frame === null) {
        frame = win.requestAnimationFrame(tick);
      }
    }

    doc.addEventListener('visibilitychange', syncPlayback);
    motion.addEventListener('change', syncPlayback);
    syncPlayback();

    return {
      destroy() {
        stop();
        doc.removeEventListener('visibilitychange', syncPlayback);
        motion.removeEventListener('change', syncPlayback);
        canvas.remove();
        flashLayer?.remove();
        if (positionChanged && target.style.position === 'relative') {
          target.style.position = originalPosition;
        }
      }
    };
  }

  $.fn.doodleWeather = function (settings) {
    if (settings === 'destroy') {
      return this.each(function () {
        const current = $.data(this, key);
        if (current) current.destroy();
        $.removeData(this, key);
      });
    }

    const options = $.extend({}, defaults, settings);
    if (!['rain', 'snow', 'fog', 'sun', 'moon'].includes(options.effect)) {
      throw new RangeError('Doodle Weather supports rain, snow, fog, sun, and moon.');
    }
    options.intensity = Number.isFinite(options.intensity)
      ? Math.max(0, Math.min(1, options.intensity))
      : defaults.intensity;
    options.sunlightIntensity = Number.isFinite(options.sunlightIntensity)
      ? Math.max(0, Math.min(1, options.sunlightIntensity))
      : options.effect === 'sun' ? options.intensity : defaults.intensity;
    options.moonlightIntensity = Number.isFinite(options.moonlightIntensity)
      ? Math.max(0, Math.min(1, options.moonlightIntensity))
      : options.effect === 'moon' ? options.intensity : defaults.intensity;
    options.fogIntensity = Number.isFinite(options.fogIntensity)
      ? Math.max(0, Math.min(1, options.fogIntensity))
      : options.effect === 'fog' ? options.intensity : defaults.intensity;
    options.lightningFrequency = Number.isFinite(options.lightningFrequency)
      ? Math.max(0, Math.min(60, options.lightningFrequency))
      : defaults.lightningFrequency;
    options.lightningFlash = Number.isFinite(options.lightningFlash)
      ? Math.max(0, Math.min(0.15, options.lightningFlash))
      : defaults.lightningFlash;
    options.wind = Number.isFinite(options.wind) ? options.wind : defaults.wind;

    return this.each(function () {
      if (this.nodeType !== 1) return;
      $(this).doodleWeather('destroy');
      const weather = createWeather(this, options);
      if (weather) $.data(this, key, weather);
    });
  };

  $.fn.doodleRain = function (settings) {
    const options = settings || {};
    return this.doodleWeather({
      effect: 'rain',
      intensity: options.intensity ?? (Number.isFinite(options.strength) ? options.strength / 40 : defaults.intensity),
      wind: options.wind,
      fog: options.fog,
      fogIntensity: options.fogIntensity,
      sunlight: options.sunlight,
      sunlightIntensity: options.sunlightIntensity,
      sunlightPosition: options.sunlightPosition,
      moonlight: options.moonlight,
      moonlightIntensity: options.moonlightIntensity,
      moonlightPosition: options.moonlightPosition,
      lightning: options.lightning,
      lightningFrequency: options.lightningFrequency,
      lightningFlash: options.lightningFlash
    });
  };
})(jQuery);
