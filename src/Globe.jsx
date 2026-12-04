import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const continents = [
  {
    color: '#3d7937',
    points: [
      [-168, 70], [-150, 72], [-137, 68], [-130, 59], [-124, 54], [-128, 48],
      [-123, 42], [-117, 33], [-110, 30], [-105, 25], [-98, 20], [-91, 18],
      [-86, 15], [-83, 9], [-78, 8], [-77, 18], [-81, 25], [-80, 31],
      [-75, 36], [-73, 41], [-67, 45], [-61, 48], [-58, 54], [-63, 59],
      [-72, 61], [-78, 67], [-93, 71], [-110, 74], [-130, 73], [-148, 72],
    ],
  },
  {
    color: '#4e823d',
    points: [
      [-81, 12], [-72, 10], [-65, 7], [-57, 5], [-50, 1], [-47, -7],
      [-50, -15], [-54, -23], [-57, -31], [-63, -39], [-68, -49],
      [-73, -55], [-76, -48], [-73, -39], [-77, -28], [-80, -15],
    ],
  },
  {
    color: '#4f813c',
    points: [
      [-11, 72], [3, 70], [20, 72], [35, 68], [48, 62], [65, 60],
      [76, 57], [88, 59], [101, 55], [116, 52], [128, 50], [138, 46],
      [145, 42], [143, 36], [135, 34], [130, 31], [121, 25], [115, 21],
      [109, 18], [105, 10], [108, 4], [103, 1], [99, 7], [95, 14],
      [91, 21], [85, 22], [80, 8], [77, 8], [73, 19], [68, 23],
      [61, 25], [55, 26], [50, 30], [45, 34], [40, 40], [34, 42],
      [28, 40], [24, 48], [17, 54], [12, 59], [5, 58], [-2, 63],
    ],
  },
  {
    color: '#3f7336',
    points: [
      [-17, 35], [-5, 37], [10, 36], [24, 32], [34, 30], [42, 12],
      [50, 10], [49, -2], [42, -12], [39, -19], [32, -26], [25, -34],
      [18, -35], [12, -30], [8, -18], [2, -10], [-5, 1], [-10, 7],
      [-15, 15], [-17, 24],
    ],
  },
  {
    color: '#6d8140',
    points: [
      [112, -11], [117, -14], [124, -15], [131, -12], [137, -13],
      [145, -17], [153, -25], [151, -33], [145, -39], [137, -36],
      [131, -33], [123, -31], [116, -26], [113, -19],
    ],
  },
  {
    color: '#d0d2c7',
    points: [
      [-52, 60], [-45, 61], [-39, 67], [-35, 74], [-39, 81],
      [-48, 84], [-58, 82], [-63, 76], [-60, 68],
    ],
  },
];

function toSphere(latitude, longitude, radius = 1) {
  const phi = ((90 - latitude) * Math.PI) / 180;
  const theta = ((longitude + 180) * Math.PI) / 180;

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function makeRandom(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function createEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the globe texture.');

  const ocean = context.createLinearGradient(0, 0, 0, canvas.height);
  ocean.addColorStop(0, '#184e82');
  ocean.addColorStop(0.35, '#3b84bf');
  ocean.addColorStop(0.68, '#2c75af');
  ocean.addColorStop(1, '#143f6d');
  context.fillStyle = ocean;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const random = makeRandom(70831);
  for (let index = 0; index < 1800; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = 1 + random() * 8;
    context.fillStyle = `rgba(150, 205, 215, ${random() * 0.035})`;
    context.beginPath();
    context.ellipse(x, y, radius * 2, radius, random() * Math.PI, 0, Math.PI * 2);
    context.fill();
  }

  continents.forEach((continent, continentIndex) => {
    const path = new Path2D();
    continent.points.forEach(([longitude, latitude], index) => {
      const x = ((longitude + 180) / 360) * canvas.width;
      const y = ((90 - latitude) / 180) * canvas.height;
      if (index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
    path.closePath();

    const bounds = continent.points.reduce(
      (result, [longitude, latitude]) => ({
        left: Math.min(result.left, ((longitude + 180) / 360) * canvas.width),
        right: Math.max(result.right, ((longitude + 180) / 360) * canvas.width),
        top: Math.min(result.top, ((90 - latitude) / 180) * canvas.height),
        bottom: Math.max(result.bottom, ((90 - latitude) / 180) * canvas.height),
      }),
      { left: canvas.width, right: 0, top: canvas.height, bottom: 0 },
    );
    const land = context.createLinearGradient(0, bounds.top, 0, bounds.bottom);
    land.addColorStop(0, '#689650');
    land.addColorStop(0.48, continent.color);
    land.addColorStop(1, continentIndex === 5 ? '#c8d6d5' : '#2d6336');
    context.fillStyle = land;
    context.fill(path);

    context.save();
    context.clip(path);
    const detailRandom = makeRandom(1051 + continentIndex * 283);
    for (let index = 0; index < 500; index += 1) {
      const x = bounds.left + detailRandom() * (bounds.right - bounds.left);
      const y = bounds.top + detailRandom() * (bounds.bottom - bounds.top);
      const radius = 1 + detailRandom() * 9;
      context.fillStyle = detailRandom() > 0.5
        ? 'rgba(150, 166, 89, 0.08)'
        : 'rgba(33, 74, 38, 0.16)';
      context.beginPath();
      context.ellipse(x, y, radius * 1.8, radius, detailRandom() * Math.PI, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();

    context.strokeStyle = 'rgba(205, 213, 183, 0.45)';
    context.lineWidth = 1.2;
    context.stroke(path);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the cloud texture.');

  const random = makeRandom(94627);
  for (let index = 0; index < 115; index += 1) {
    const centerX = random() * canvas.width;
    const centerY = 30 + random() * (canvas.height - 60);
    const width = 12 + random() * 55;
    const height = 4 + random() * 14;
    context.fillStyle = `rgba(244, 249, 255, ${0.05 + random() * 0.11})`;
    context.beginPath();
    context.ellipse(centerX, centerY, width, height, random() * 0.25, 0, Math.PI * 2);
    context.fill();
    for (let wisp = 0; wisp < 5; wisp += 1) {
      context.beginPath();
      context.ellipse(
        centerX + (random() - 0.5) * width * 1.6,
        centerY + (random() - 0.5) * height * 2,
        width * (0.25 + random() * 0.4),
        height * (0.35 + random() * 0.5),
        random() * 0.25,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function Globe() {
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    element.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.z = 3.3;
    scene.add(new THREE.AmbientLight(0xc9e7f2, 1.25));
    const sunlight = new THREE.DirectionalLight(0xfff2d8, 2.1);
    sunlight.position.set(-3, 2, 4);
    scene.add(sunlight);
    const oceanFill = new THREE.DirectionalLight(0x5ca8db, 0.8);
    oceanFill.position.set(3, -1, -2);
    scene.add(oceanFill);

    const globe = new THREE.Group();
    globe.rotation.y = -2.78;
    globe.rotation.x = 0.35;
    scene.add(globe);

    globe.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(1.065, 48, 48),
        new THREE.MeshBasicMaterial({
          color: 0x5da7d3,
          transparent: true,
          opacity: 0.1,
          side: THREE.BackSide,
        }),
      ),
    );
    globe.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.985, 64, 48),
        new THREE.MeshStandardMaterial({
          map: createEarthTexture(),
          roughness: 0.92,
          metalness: 0,
        }),
      ),
    );

    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(1.006, 64, 48),
      new THREE.MeshBasicMaterial({
        map: createCloudTexture(),
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    );
    globe.add(clouds);

    const pakistan = toSphere(30.4, 69.3, 1.02);
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf0fbff }),
    );
    marker.position.copy(pakistan);
    globe.add(marker);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.05, 0.062, 32),
      new THREE.MeshBasicMaterial({ color: 0x3da9e8, side: THREE.DoubleSide, transparent: true }),
    );
    ring.position.copy(pakistan);
    ring.lookAt(pakistan.clone().multiplyScalar(2));
    globe.add(ring);

    let frameId = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let time = 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const size = element.clientWidth || 1;
      renderer.setSize(size, size, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
    };

    const onPointerDown = (event) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      renderer.domElement.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event) => {
      if (!dragging) return;
      globe.rotation.y += (event.clientX - lastX) * 0.008;
      globe.rotation.x = Math.max(
        -1.1,
        Math.min(1.1, globe.rotation.x + (event.clientY - lastY) * 0.005),
      );
      lastX = event.clientX;
      lastY = event.clientY;
    };

    const onPointerUp = (event) => {
      dragging = false;
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
      }
    };

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      time += 0.03;
      if (!dragging && !reduceMotion) {
        globe.rotation.y += 0.0035;
        clouds.rotation.y += 0.0006;
      }
      const pulse = 1 + (time % 2) / 2;
      ring.scale.setScalar(pulse);
      ring.material.opacity = 1 - (time % 2) / 2;
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(element);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerUp);
    resize();
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      id="gl"
      className="gl"
      ref={elementRef}
      aria-label="Interactive 3D globe. Drag to rotate."
    >
      <span className="tag" style={{ left: '2%', top: '10%' }}>
        Pakistan · KAAF Tech
      </span>
      <span className="tag" style={{ right: 0, bottom: '12%' }}>
        Worldwide · KAAF Wood
      </span>
    </div>
  );
}
