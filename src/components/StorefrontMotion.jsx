import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import * as THREE from 'three';
import { useCart } from '../context/CartContext';

const makeLeafGeometry = () => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.34);
    shape.quadraticCurveTo(0.2, 0.08, 0, -0.34);
    shape.quadraticCurveTo(-0.2, 0.08, 0, 0.34);
    return new THREE.ShapeGeometry(shape);
};

const StorefrontMotion = () => {
    const location = useLocation();
    const canvasRef = useRef(null);
    const lenisRef = useRef(null);
    const isHome = location.pathname === '/';
    const { isCartDrawerOpen } = useCart();

    useEffect(() => {
        if (isHome || typeof window === 'undefined') return undefined;
        const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) return undefined;

        const lenis = new Lenis({
            duration: 0.82,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 1.02,
            touchMultiplier: 1.18,
        });
        lenisRef.current = lenis;

        let rafId = 0;
        const raf = (time) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
        };
    }, [isHome, location.pathname]);

    useEffect(() => {
        if (!lenisRef.current) return;
        if (isCartDrawerOpen) lenisRef.current.stop();
        else lenisRef.current.start();
    }, [isCartDrawerOpen]);

    useEffect(() => {
        if (isHome) return undefined;
        const canvas = canvasRef.current;
        if (!canvas) return undefined;

        const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) return undefined;

        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
        camera.position.z = 8;

        const group = new THREE.Group();
        scene.add(group);

        const leafGeometry = makeLeafGeometry();
        const goldGeometry = new THREE.TorusGeometry(0.16, 0.035, 10, 24);
        const leafMaterial = new THREE.MeshStandardMaterial({
            color: 0x0a4d0d,
            roughness: 0.45,
            metalness: 0.08,
            transparent: true,
            opacity: 0.26,
            side: THREE.DoubleSide,
        });
        const goldMaterial = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            roughness: 0.32,
            metalness: 0.45,
            transparent: true,
            opacity: 0.24,
        });

        const meshes = [];
        for (let i = 0; i < 16; i += 1) {
            const mesh = new THREE.Mesh(i % 3 === 0 ? goldGeometry : leafGeometry, i % 3 === 0 ? goldMaterial : leafMaterial);
            mesh.position.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 4);
            mesh.rotation.z = Math.random() * Math.PI;
            mesh.userData.speed = 0.15 + Math.random() * 0.25;
            group.add(mesh);
            meshes.push(mesh);
        }

        scene.add(new THREE.AmbientLight(0xffffff, 0.9));
        const key = new THREE.DirectionalLight(0xfff4d6, 0.85);
        key.position.set(3, 4, 6);
        scene.add(key);

        const resize = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            renderer.setSize(width, height, false);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        };
        resize();

        let frame = 0;
        let rafId = 0;
        const animate = () => {
            frame += 0.008;
            const footer = document.querySelector('footer');
            const footerTop = footer ? footer.getBoundingClientRect().top : window.innerHeight;
            const hideForFooter = footerTop < window.innerHeight - 8;
            canvas.style.opacity = hideForFooter ? '0' : '0.7';
            if (!hideForFooter) {
                const scroll = window.scrollY * 0.0011;
                camera.position.y = -scroll * 1.4;
                group.rotation.y = frame * 0.28 + scroll;
                group.rotation.x = Math.sin(frame) * 0.08;
                meshes.forEach((mesh, index) => {
                    mesh.position.y += Math.sin(frame * mesh.userData.speed + index) * 0.002;
                    mesh.rotation.x += 0.003;
                    mesh.rotation.y += 0.004;
                });
                renderer.render(scene, camera);
            }
            rafId = requestAnimationFrame(animate);
        };
        animate();
        window.addEventListener('resize', resize);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
            leafGeometry.dispose();
            goldGeometry.dispose();
            leafMaterial.dispose();
            goldMaterial.dispose();
            renderer.dispose();
        };
    }, [isHome, location.pathname]);

    if (isHome) return null;

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-70"
        />
    );
};

export default StorefrontMotion;
