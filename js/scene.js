/* Hero 3D: a wireframe core inside a particle shell. Three.js is loaded only when it will be used. */
(() => {
  const canvas = document.getElementById('scene');
  const skip = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  if (!canvas || skip) return;

  const load = () => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
    s.onload = init;
    document.head.appendChild(s);
  };
  if (document.readyState === 'complete') load();
  else addEventListener('load', load, { once: true });

  function init() {
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' }); }
    catch (e) { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.z = 9;
    const group = new THREE.Group();
    scene.add(group);

    const wire = (radius, detail, opacity) => new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(radius, detail)),
      new THREE.LineBasicMaterial({ transparent: true, opacity }));
    const core = wire(1.25, 0, 0.9);
    const shell = wire(2.1, 1, 0.28);

    const count = matchMedia('(max-width: 700px)').matches ? 500 : 1300;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.5 + Math.random() * 1.6, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dots = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.028, transparent: true, opacity: 0.8 }));
    group.add(core, shell, dots);

    const paint = () => {
      const css = getComputedStyle(document.documentElement);
      const accent = css.getPropertyValue('--accent').trim(), violet = css.getPropertyValue('--violet').trim();
      core.material.color.set(accent);
      shell.material.color.set(violet);
      dots.material.color.set(violet);
    };
    paint();
    addEventListener('themechange', paint);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const narrow = w < 900;
      group.position.set(narrow ? 1.4 : Math.min(w / h * 1.9, 3.4), narrow ? 1.8 : 0.2, 0);
      group.scale.setScalar(narrow ? 0.6 : 1);
    };
    resize();
    addEventListener('resize', resize);

    const mouse = { x: 0, y: 0 };
    addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });

    let visible = true, frame = 0;
    const tick = (time) => {
      const t = time * 0.001;
      core.rotation.set(t * 0.25, t * 0.35, 0);
      shell.rotation.set(-t * 0.08, -t * 0.12, 0);
      dots.rotation.y = t * 0.04;
      group.rotation.x += (mouse.y * 0.5 - group.rotation.x) * 0.05;
      group.rotation.y += (mouse.x * 0.7 - group.rotation.y) * 0.05;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
    document.addEventListener('visibilitychange', run);
    canvas.classList.add('ready');
  }
})();
