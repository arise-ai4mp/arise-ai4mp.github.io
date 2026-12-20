// Project a (2, 3) torus knot and draw the circular cross-sections of its tube.
    const canvas = document.querySelector("#surface");
    const context = canvas.getContext("2d");

    function drawSurface() {
      const { width, height } = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      const scale = Math.min(width, height) * 0.162;
      const rotation = 0.66;
      const cos = Math.cos(rotation);
      const sin = Math.sin(rotation);

      function point(t, angle) {
        const radial = 1.4 + 0.56 * Math.cos(3 * t) + 0.25 * Math.cos(angle);
        const x = radial * Math.cos(2 * t);
        const y = radial * Math.sin(2 * t);
        const z = 0.62 * Math.sin(3 * t) + 0.25 * Math.sin(angle);
        return [width * 0.54 + (cos * x - sin * y) * scale,
          height * 0.51 + (0.74 * (sin * x + cos * y) + 0.68 * z) * scale];
      }

      function trace(samples, getPoint) {
        context.beginPath();
        for (let i = 0; i <= samples; i++) {
          const [x, y] = getPoint(2 * Math.PI * i / samples);
          if (i === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.stroke();
      }

      context.lineWidth = 0.8;
      for (let i = 0; i < 110; i++) {
        const t = 2 * Math.PI * i / 110;
        const brightness = 0.26 + 0.39 * (0.5 + 0.5 * Math.sin(3 * t + 0.18));
        context.strokeStyle = `rgba(217, 249, 114, ${brightness})`;
        trace(26, angle => point(t, angle));
      }
      context.strokeStyle = "rgba(217, 249, 114, .36)";
      for (let i = 0; i < 12; i++) {
        const angle = 2 * Math.PI * i / 12;
        trace(300, t => point(t, angle));
      }
    }

    drawSurface();
    new ResizeObserver(drawSurface).observe(canvas);
