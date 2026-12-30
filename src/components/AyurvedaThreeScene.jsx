import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive Three.js 3D Ayurvedic ambient & botanical sphere scene.
 * Auto-pauses via IntersectionObserver when offscreen so scrolling stays 60-120fps.
 */
const AyurvedaThreeScene = ({ className = '', variant = 'hero' }) => {
    const mountRef = useRef(null);

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return;

        const prefersReducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let renderer;
        let animationFrameId = null;
        let isVisible = true;
        const disposables = [];

        try {
            const width = container.clientWidth || 600;
            const height = container.clientHeight || 400;

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
            camera.position.z = variant === 'hero' ? 6.8 : 7.6;

            renderer = new THREE.WebGLRenderer({
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance',
            });
            renderer.setSize(width, height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
            renderer.setClearColor(0x000000, 0);
            container.innerHTML = '';
            container.appendChild(renderer.domElement);

            // Warm Ayurvedic Lighting for 3D botanical/gold drops
            const ambientLight = new THREE.AmbientLight(0xfff6df, 1.4);
            scene.add(ambientLight);
            const goldLight = new THREE.DirectionalLight(0xd4af37, 2.2);
            goldLight.position.set(4, 5, 6);
            scene.add(goldLight);
            const greenLight = new THREE.DirectionalLight(0x0a4d0d, 1.4);
            greenLight.position.set(-4, -3, 3);
            scene.add(greenLight);

            const group = new THREE.Group();
            scene.add(group);

            // 1. Floating Golden Swarna & Herbal Particle Cloud
            const particleCount = variant === 'hero' ? 110 : 75;
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);
            const goldColor = new THREE.Color('#D4AF37');
            const herbalGreen = new THREE.Color('#0A4D0D');
            const warmAmber = new THREE.Color('#8C6812');

            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                positions[i3] = (Math.random() - 0.5) * 11.5;
                positions[i3 + 1] = (Math.random() - 0.5) * 6.8;
                positions[i3 + 2] = (Math.random() - 0.5) * 4.5;

                const pick = i % 3 === 0 ? goldColor : i % 3 === 1 ? herbalGreen : warmAmber;
                colors[i3] = pick.r;
                colors[i3 + 1] = pick.g;
                colors[i3 + 2] = pick.b;
            }

            const particleGeom = new THREE.BufferGeometry();
            particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            particleGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const particleMat = new THREE.PointsMaterial({
                size: variant === 'hero' ? 0.095 : 0.08,
                vertexColors: true,
                transparent: true,
                opacity: 0.72,
                sizeAttenuation: true,
            });
            disposables.push(particleGeom, particleMat);

            const points = new THREE.Points(particleGeom, particleMat);
            group.add(points);

            // 2. Floating 3D Translucent Golden Oil / Swarna Drops
            const dropGeom = new THREE.SphereGeometry(0.18, 24, 24);
            const dropMatGold = new THREE.MeshStandardMaterial({
                color: 0xd4af37,
                roughness: 0.22,
                metalness: 0.55,
                transparent: true,
                opacity: 0.52,
            });
            const dropMatGreen = new THREE.MeshStandardMaterial({
                color: 0x0a4d0d,
                roughness: 0.3,
                metalness: 0.25,
                transparent: true,
                opacity: 0.35,
            });
            disposables.push(dropGeom, dropMatGold, dropMatGreen);

            const floatingDrops = [];
            const dropAnchors =
                variant === 'hero'
                    ? [
                          { x: -3.9, y: 1.65, z: -0.6, s: 0.9, gold: true },
                          { x: 0.4, y: 2.05, z: -1.1, s: 0.65, gold: false },
                          { x: 4.1, y: -1.55, z: -0.4, s: 1.15, gold: true },
                          { x: -3.2, y: -1.75, z: -0.9, s: 0.72, gold: false },
                      ]
                    : [
                          { x: -3.8, y: 1.2, z: -0.8, s: 0.85, gold: true },
                          { x: 3.7, y: -1.1, z: -0.7, s: 0.95, gold: true },
                      ];

            dropAnchors.forEach((cfg, idx) => {
                const mesh = new THREE.Mesh(dropGeom, cfg.gold ? dropMatGold : dropMatGreen);
                mesh.position.set(cfg.x, cfg.y, cfg.z);
                mesh.scale.setScalar(cfg.s);
                mesh.userData = { baseY: cfg.y, phase: idx * 1.4 };
                group.add(mesh);
                floatingDrops.push(mesh);
            });

            // 3. Sacred Ayurvedic Orbital Torus Rings & Wireframe Polyhedron
            const anchorX = variant === 'hero' ? 2.45 : 0;
            const ringGeom = new THREE.TorusGeometry(2.25, 0.018, 16, 90);
            const ringMat = new THREE.MeshBasicMaterial({
                color: 0xd4af37,
                transparent: true,
                opacity: 0.32,
            });
            const outerRing = new THREE.Mesh(ringGeom, ringMat);
            outerRing.rotation.x = Math.PI * 0.36;
            outerRing.rotation.y = Math.PI * 0.14;
            outerRing.position.set(anchorX, 0, -1.25);
            group.add(outerRing);

            const innerRingGeom = new THREE.TorusGeometry(1.5, 0.014, 16, 72);
            const innerRingMat = new THREE.MeshBasicMaterial({
                color: 0x053807,
                transparent: true,
                opacity: 0.2,
            });
            const innerRing = new THREE.Mesh(innerRingGeom, innerRingMat);
            innerRing.rotation.x = -Math.PI * 0.28;
            innerRing.position.copy(outerRing.position);
            group.add(innerRing);

            const crystalGeom = new THREE.IcosahedronGeometry(0.92, 1);
            const crystalMat = new THREE.MeshBasicMaterial({
                color: 0x8c6812,
                wireframe: true,
                transparent: true,
                opacity: 0.16,
            });
            const crystal = new THREE.Mesh(crystalGeom, crystalMat);
            crystal.position.copy(outerRing.position);
            group.add(crystal);
            disposables.push(ringGeom, ringMat, innerRingGeom, innerRingMat, crystalGeom, crystalMat);

            const target = { x: 0, y: 0, scrollFactor: 0 };
            const handlePointerMove = (e) => {
                const rect = container.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 2;
                const ny = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * 2;
                target.x = nx * 0.4;
                target.y = -ny * 0.28;
            };
            const handleScroll = () => {
                target.scrollFactor = Math.min(window.scrollY / 900, 1.8);
            };

            window.addEventListener('pointermove', handlePointerMove, { passive: true });
            window.addEventListener('scroll', handleScroll, { passive: true });

            const resizeObserver = new ResizeObserver(() => {
                if (!container || !renderer) return;
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 400;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h);
            });
            resizeObserver.observe(container);

            const clock = new THREE.Clock();
            const animate = () => {
                if (!isVisible) {
                    animationFrameId = null;
                    return;
                }
                const elapsed = clock.getElapsedTime();

                if (!prefersReducedMotion) {
                    points.rotation.y = elapsed * 0.04 + target.x * 0.28;
                    points.rotation.x = Math.sin(elapsed * 0.15) * 0.05 + target.y * 0.25;

                    outerRing.rotation.z = elapsed * 0.14;
                    outerRing.rotation.y = Math.PI * 0.14 + target.scrollFactor * 0.5;
                    innerRing.rotation.z = -elapsed * 0.2;
                    crystal.rotation.x = elapsed * 0.14;
                    crystal.rotation.y = elapsed * 0.22 + target.scrollFactor * 0.4;

                    floatingDrops.forEach((drop) => {
                        drop.position.y = drop.userData.baseY + Math.sin(elapsed * 1.1 + drop.userData.phase) * 0.18;
                        drop.rotation.y = elapsed * 0.35;
                    });

                    group.position.x += (target.x * 0.35 - group.position.x) * 0.05;
                    group.position.y += (target.y * 0.3 - target.scrollFactor * 0.4 - group.position.y) * 0.05;
                }

                renderer.render(scene, camera);
                if (!prefersReducedMotion) {
                    animationFrameId = requestAnimationFrame(animate);
                }
            };

            const intersectionObserver = new IntersectionObserver(
                (entries) => {
                    const entry = entries[0];
                    isVisible = Boolean(entry?.isIntersecting);
                    if (isVisible && animationFrameId === null && !prefersReducedMotion) {
                        clock.getDelta();
                        animationFrameId = requestAnimationFrame(animate);
                    }
                },
                { rootMargin: '0px' }
            );
            intersectionObserver.observe(container);

            animate();

            return () => {
                if (animationFrameId) cancelAnimationFrame(animationFrameId);
                window.removeEventListener('pointermove', handlePointerMove);
                window.removeEventListener('scroll', handleScroll);
                resizeObserver.disconnect();
                intersectionObserver.disconnect();
                disposables.forEach((d) => d.dispose && d.dispose());
                renderer.dispose();
                if (renderer.domElement && renderer.domElement.parentNode === container) {
                    container.removeChild(renderer.domElement);
                }
            };
        } catch {
            return undefined;
        }
    }, [variant]);

    return (
        <div
            ref={mountRef}
            aria-hidden="true"
            className={`pointer-events-none select-none overflow-hidden ${className}`}
        />
    );
};

export default AyurvedaThreeScene;
