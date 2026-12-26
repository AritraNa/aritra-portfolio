import * as THREE from 'three';

const viewport = document.getElementById('scene-viewport');
const canvas = document.getElementById('systems-canvas');
const tooltip = document.getElementById('scene-tooltip');
const motionButton = document.getElementById('scene-motion-toggle');
const readoutName = document.getElementById('node-readout-name');
const readoutDetail = document.getElementById('node-readout-detail');
const nodePicker = document.getElementById('node-picker');
const pickerLabel = document.getElementById('node-picker-label');
const pickerOptions = nodePicker ? [...nodePicker.querySelectorAll('.node-option')] : [];
const tabs = [...document.querySelectorAll('.system-tab')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (viewport && canvas && tooltip && motionButton && readoutName && readoutDetail && nodePicker && pickerLabel && pickerOptions.length === 9 && tabs.length === 4) {
  try {
    const styles = getComputedStyle(document.documentElement);
    const tokenColor = (name, fallback) => new THREE.Color(styles.getPropertyValue(name).trim() || fallback);

    const amber = tokenColor('--scene-accent', '#ff985a');
    const pale = tokenColor('--scene-pale', '#f1ebe5');
    const dim = tokenColor('--scene-muted', '#a49283');
    const dark = tokenColor('--scene-dark', '#3a2d29');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 40);
    camera.position.set(0, 0, 6.8);
    scene.add(new THREE.AmbientLight(pale, 0.45));
    const key = new THREE.PointLight(amber, 5, 12);
    key.position.set(2.5, 2, 4);
    scene.add(key);
    const fill = new THREE.PointLight(pale, 2, 10);
    fill.position.set(-3, -1, 3);
    scene.add(fill);

    const topology = new THREE.Group();
    scene.add(topology);
    const core = new THREE.Group();
    topology.add(core);
    const shellGeometry = new THREE.IcosahedronGeometry(0.87, 1);
    const shell = new THREE.Mesh(shellGeometry, new THREE.MeshStandardMaterial({ color: dark, metalness: 0.5, roughness: 0.35, flatShading: true, emissive: amber, emissiveIntensity: 0.12 }));
    core.add(shell);
    core.add(new THREE.LineSegments(new THREE.EdgesGeometry(shellGeometry), new THREE.LineBasicMaterial({ color: amber, transparent: true, opacity: 0.72 })));
    const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshStandardMaterial({ color: amber, emissive: amber, emissiveIntensity: 0.28, metalness: 0.4, roughness: 0.25, flatShading: true }));
    core.add(heart);

    const rings = [
      { radius: 1.48, rx: 0.55, ry: 0.4, color: dim, opacity: 0.62 },
      { radius: 1.79, rx: -0.4, ry: 0.95, color: amber, opacity: 0.5 },
      { radius: 2.06, rx: 1.1, ry: -0.38, color: dim, opacity: 0.34 }
    ].map((config) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(config.radius, 0.013, 6, 128),
        new THREE.MeshBasicMaterial({ color: config.color, transparent: true, opacity: config.opacity })
      );
      ring.rotation.set(config.rx, config.ry, 0);
      topology.add(ring);
      return ring;
    });

    const nodeSpecs = [
      { name: 'FastAPI', detail: 'Microservices serving 200,000+ daily active users.', category: 0, position: [-2.3, 0.9, 0.4] },
      { name: 'WebSockets', detail: 'Live classes, assignments, and dynamic attendance.', category: 0, position: [-2.3, -0.65, 0] },
      { name: 'Celery', detail: 'Report generation and asynchronous notifications.', category: 1, position: [-1.35, 1.95, -0.35] },
      { name: 'Redis', detail: 'Queues, caching, and real-time booking availability.', category: 1, position: [-1.05, -1.95, 0.2] },
      { name: 'MongoDB', detail: 'Indexed aggregation for high-traffic endpoints.', category: 2, position: [0.25, 2.24, -0.25] },
      { name: 'Neo4j', detail: 'Source metadata and filtered vector retrieval.', category: 2, position: [1.6, 1.68, 0.1] },
      { name: 'LangGraph', detail: 'Source-grounded answers with citations.', category: 2, position: [2.35, 0.2, 0.35] },
      { name: 'Docker', detail: 'Standardized deployments for modular services.', category: 3, position: [1.65, -1.67, -0.2] },
      { name: 'GitHub Actions', detail: 'Rolling releases with health checks and safe rollback.', category: 3, position: [0.36, -2.25, 0.3] }
    ];
    const nodeGeometry = new THREE.IcosahedronGeometry(0.19, 1);
    const pulseGeometry = new THREE.SphereGeometry(0.05, 10, 8);
    const nodes = [];
    const pulses = [];
    nodeSpecs.forEach((spec, index) => {
      const position = new THREE.Vector3(...spec.position);
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(),
        position.clone().multiplyScalar(0.55).add(new THREE.Vector3(0, 0, 0.45)),
        position
      );
      topology.add(new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.012, 5, false),
        new THREE.MeshBasicMaterial({ color: dim, transparent: true, opacity: 0.5 })
      ));
      const node = new THREE.Group();
      node.position.copy(position);
      const body = new THREE.Mesh(nodeGeometry, new THREE.MeshStandardMaterial({ color: index === 0 ? amber : pale, emissive: amber, emissiveIntensity: index === 0 ? 0.32 : 0.08, metalness: 0.3, roughness: 0.3, flatShading: true }));
      body.userData.index = index;
      node.add(body);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.012, 6, 48), new THREE.MeshBasicMaterial({ color: amber, transparent: true, opacity: 0.8 }));
      halo.visible = index === 0;
      node.add(halo);
      topology.add(node);
      nodes.push({ node, body, halo });
      const pulse = new THREE.Mesh(pulseGeometry, new THREE.MeshBasicMaterial({ color: amber }));
      pulse.position.copy(curve.getPoint(index * 0.17));
      topology.add(pulse);
      pulses.push({ mesh: pulse, curve, offset: index * 0.23 });
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let selected = 0;
    let hovered = -1;
    let visible = true;
    let paused = false;
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let targetX = -0.12;
    let targetY = 0.38;
    let baseY = 0.38;
    let raf = 0;
    let previousTime = 0;
    let elapsed = 0;

    function resize() {
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 420 ? 7.1 : 6.2;
      camera.updateProjectionMatrix();
      invalidate();
    }

    function selectNode(index) {
      selected = index;
      readoutName.textContent = nodeSpecs[index].name;
      pickerLabel.textContent = nodeSpecs[index].name;
      pickerOptions.forEach((option, current) => option.setAttribute('aria-pressed', String(current === index)));
      readoutDetail.textContent = nodeSpecs[index].detail;
      nodes.forEach(({ body, halo }, current) => {
        const active = current === selected;
        halo.visible = active;
        body.material.color.copy(active ? amber : pale);
        body.material.emissiveIntensity = active ? 0.32 : 0.08;
      });
      invalidate();
    }

    function shouldAnimate() { return visible && !paused && !reduceMotion.matches; }
    function invalidate() { if (!raf && visible) raf = requestAnimationFrame(render); }
    function render(time = 0) {
      raf = 0;
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      if (shouldAnimate()) {
        elapsed += delta;
        if (!dragging) targetY = baseY + Math.sin(elapsed * 0.38) * 0.22;
        rings[0].rotation.z += delta * 0.13;
        rings[1].rotation.z -= delta * 0.08;
        heart.rotation.y += delta * 0.5;
        heart.rotation.x += delta * 0.22;
        pulses.forEach(({ mesh, curve, offset }) => mesh.position.copy(curve.getPoint((elapsed * 0.22 + offset) % 1)));
      }
      topology.rotation.x += (targetX - topology.rotation.x) * (shouldAnimate() ? 0.075 : 1);
      topology.rotation.y += (targetY - topology.rotation.y) * (shouldAnimate() ? 0.075 : 1);
      nodes.forEach(({ node }, index) => {
        const scale = index === hovered ? 1.4 : index === selected ? 1.18 : 1;
        node.scale.setScalar(shouldAnimate() ? THREE.MathUtils.lerp(node.scale.x, scale, 0.16) : scale);
      });
      renderer.render(scene, camera);
      if (shouldAnimate()) invalidate();
    }

    function hitTest(event) {
      const rect = canvas.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodes.map(({ body }) => body), false);
      return hits.length ? hits[0].object.userData.index : -1;
    }

    canvas.addEventListener('pointerdown', (event) => {
      dragging = true;
      moved = false;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (dragging) {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
        baseY += dx * 0.006;
        targetY = baseY;
        targetX = THREE.MathUtils.clamp(targetX + dy * 0.006, -0.9, 0.9);
        lastX = event.clientX;
        lastY = event.clientY;
        invalidate();
        return;
      }
      hovered = hitTest(event);
      canvas.style.cursor = hovered >= 0 ? 'pointer' : 'grab';
      if (hovered >= 0) {
        const rect = viewport.getBoundingClientRect();
        const x = THREE.MathUtils.clamp(event.clientX - rect.left + 14, 0, rect.width - 90);
        const y = THREE.MathUtils.clamp(event.clientY - rect.top - 38, 2, rect.height - 34);
        tooltip.textContent = nodeSpecs[hovered].name;
        tooltip.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        tooltip.classList.add('is-visible');
      } else tooltip.classList.remove('is-visible');
      invalidate();
    });
    canvas.addEventListener('pointerup', (event) => {
      dragging = false;
      if (!moved) {
        const index = hitTest(event);
        if (index >= 0) {
          tabs[nodeSpecs[index].category].click();
          selectNode(index);
        }
      }
      invalidate();
    });
    canvas.addEventListener('pointercancel', () => { dragging = false; invalidate(); });
    canvas.addEventListener('pointerleave', () => { hovered = -1; tooltip.classList.remove('is-visible'); invalidate(); });

    document.addEventListener('system-focus-change', (event) => {
      selectNode(nodeSpecs.findIndex(({ category }) => category === event.detail.index));
    });
    const pickerTrigger = nodePicker.querySelector('summary');
    pickerOptions.forEach((option, index) => option.addEventListener('click', () => {
      tabs[nodeSpecs[index].category].click();
      selectNode(index);
      nodePicker.open = false;
      pickerTrigger.focus();
    }));
    nodePicker.addEventListener('toggle', () => {
      if (nodePicker.open) pickerOptions[selected].focus();
    });
    nodePicker.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nodePicker.open) {
        event.preventDefault();
        nodePicker.open = false;
        pickerTrigger.focus();
        return;
      }
      const current = pickerOptions.indexOf(document.activeElement);
      if (current < 0) return;
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (current + 1) % pickerOptions.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (current - 1 + pickerOptions.length) % pickerOptions.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = pickerOptions.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      pickerOptions[next].focus();
    });
    document.addEventListener('focusin', (event) => {
      if (nodePicker.open && !nodePicker.contains(event.target)) nodePicker.open = false;
    });
    document.addEventListener('pointerdown', (event) => {
      if (nodePicker.open && !nodePicker.contains(event.target)) nodePicker.open = false;
    });
    motionButton.addEventListener('click', () => {
      paused = !paused;
      motionButton.setAttribute('aria-checked', String(!paused));
      previousTime = 0;
      invalidate();
    });
    reduceMotion.addEventListener('change', () => { previousTime = 0; invalidate(); });
    new ResizeObserver(resize).observe(viewport);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previousTime = 0;
      if (visible) invalidate();
    }, { threshold: 0.05 }).observe(viewport);
    resize();
    selectNode(0);
    renderer.render(scene, camera);
    viewport.querySelector('.scene-fallback').setAttribute('aria-hidden', 'true');
    viewport.closest('.system-console').classList.add('scene-ready');
    invalidate();
  } catch (error) {
    console.warn('Interactive system map unavailable:', error);
  }
}
