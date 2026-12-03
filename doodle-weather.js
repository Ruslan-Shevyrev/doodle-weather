(function ($) {
  'use strict';

  const key = 'doodleWeather';
  const defaults = { effect: 'rain', intensity: 0.5, wind: 0, lightning: false };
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
    const lightning = !snow && options.lightning === true;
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

    const particles = [];
    let frame = null;
    let previous = null;
    let width = 0;
    let height = 0;
    let ratio = 0;
    let nextBolt = random(4, 9);
    let bolt = null;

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
      particles.length = 0;
      const count = Math.min(650, Math.round(width * height / 1400 * options.intensity));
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
        if (snow) {
          ctx.fillStyle = '#fff';
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = '#c0d7f2';
          ctx.lineWidth = 1;
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(
            particle.x - drift / particle.speed * particle.size,
            particle.y - particle.size
          );
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawLightning(dt) {
      nextBolt -= dt;
      if (nextBolt <= 0) {
        const points = [[random(width * 0.2, width * 0.8), 0]];
        for (let i = 1; i <= 14; i++) {
          const [x, y] = points[i - 1];
          points.push([x + random(-28, 28), y + random(0.6, 1.4) * height / 22]);
        }
        bolt = { points, remaining: 0.34 };
        nextBolt = random(5, 12);
      }
      if (!bolt) return;

      ctx.save();
      ctx.globalAlpha = bolt.remaining / 0.34;
      ctx.strokeStyle = '#e5eaff';
      ctx.shadowColor = '#a5b8ff';
      ctx.shadowBlur = 13;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(...bolt.points[0]);
      for (const point of bolt.points.slice(1)) ctx.lineTo(...point);
      ctx.stroke();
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
        drawParticles(dt);
        if (lightning) drawLightning(dt);
      }
      frame = win.requestAnimationFrame(tick);
    }

    function stop() {
      if (frame !== null) win.cancelAnimationFrame(frame);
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
    if (options.effect !== 'rain' && options.effect !== 'snow') {
      throw new RangeError('Doodle Weather supports rain and snow.');
    }
    options.intensity = Number.isFinite(options.intensity)
      ? Math.max(0, Math.min(1, options.intensity))
      : defaults.intensity;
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
      lightning: options.lightning
    });
  };
})(jQuery);
