import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

interface VirtualAssistantProps {
  isActive?: boolean;
  className?: string;
}

export const VirtualAssistant: React.FC<VirtualAssistantProps> = ({ 
  isActive = false, 
  className = '' 
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameIdRef = useRef<number>();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true 
    });

    renderer.setSize(300, 300);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    // Create futuristic AI character geometry
    const geometry = new THREE.Group();

    // Core sphere (head)
    const headGeometry = new THREE.SphereGeometry(0.8, 32, 32);
    const headMaterial = new THREE.MeshPhongMaterial({
      color: 0x00ffff,
      emissive: 0x004444,
      shininess: 100,
      transparent: true,
      opacity: 0.9
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    geometry.add(head);

    // Neural network lines
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.6
    });

    const linePoints = [];
    for (let i = 0; i < 50; i++) {
      linePoints.push(
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3
      );
    }

    lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePoints, 3));
    const lines = new THREE.Line(lineGeometry, lineMaterial);
    geometry.add(lines);

    // Orbital rings
    for (let i = 0; i < 3; i++) {
      const ringGeometry = new THREE.RingGeometry(1.2 + i * 0.3, 1.3 + i * 0.3, 32);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = Math.random() * Math.PI;
      ring.rotation.y = Math.random() * Math.PI;
      geometry.add(ring);
    }

    scene.add(geometry);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x00ffff, 1, 100);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);

    camera.position.z = 5;

    sceneRef.current = scene;
    rendererRef.current = renderer;

    // Animation loop
    const animate = () => {
      frameIdRef.current = requestAnimationFrame(animate);

      // Rotate the entire geometry
      geometry.rotation.y += 0.005;
      geometry.rotation.x += 0.002;

      // Pulse effect when active
      if (isActive) {
        const pulse = Math.sin(Date.now() * 0.005) * 0.1 + 1;
        geometry.scale.setScalar(pulse);
        
        // Change material emissive for glow effect
        (head.material as THREE.MeshPhongMaterial).emissive.setHex(0x006666);
      } else {
        geometry.scale.setScalar(1);
        (head.material as THREE.MeshPhongMaterial).emissive.setHex(0x004444);
      }

      renderer.render(scene, camera);
    };

    animate();
    setIsLoaded(true);

    return () => {
      if (frameIdRef.current) {
        cancelAnimationFrame(frameIdRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isActive]);

  return (
    <div className={`relative ${className}`}>
      <div 
        ref={mountRef} 
        className="w-[300px] h-[300px] mx-auto"
      />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-pulse-glow w-8 h-8 border-2 border-primary rounded-full border-t-transparent animate-spin"></div>
        </div>
      )}
      {isActive && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
          <div className="px-3 py-1 rounded-full bg-primary/20 border border-primary/40 text-xs text-primary font-medium">
            AI Active
          </div>
        </div>
      )}
    </div>
  );
};