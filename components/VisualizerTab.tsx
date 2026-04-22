"use client";

import { useEffect, useRef, useState } from 'react';
import * as Spacekit from 'spacekit.js';
import * as THREE from 'three'; // ← important: we need THREE for custom geometry & materials
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Zap } from 'lucide-react';
import { OrbitalData } from '../api/types';

type VisualizerProps = {
  asteroidName?: string;
  orbitalData?: OrbitalData;
};

export default function VisualizerTab({ asteroidName, orbitalData }: VisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<any>(null);
  const [isSimReady, setIsSimReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || !orbitalData) return;

    setIsSimReady(false);

    // Prevent duplicate canvases / memory leaks
    simRef.current?.destroy?.();
    simRef.current = null;
    containerRef.current.innerHTML = '';

    let timer: ReturnType<typeof setTimeout> | null = null;

    try {
      const viz = new Spacekit.Simulation(containerRef.current as any, {
        basePath: 'https://typpo.github.io/spacekit/src',
        startDate: new Date(),
        unitsPerAu: 10.0,
        jdPerSecond: 1.0,
        camera: {
          initialPosition: [-10, 5, 3],
          enableDrift: true,
        },
      });

      // ────────────────────────────────────────────────
      // Solar System Setup
      // ────────────────────────────────────────────────
      viz.createStars();
      viz.createObject('sun', Spacekit.SpaceObjectPresets.SUN);
      viz.createObject('mercury', Spacekit.SpaceObjectPresets.MERCURY);
      viz.createObject('venus', Spacekit.SpaceObjectPresets.VENUS);
      viz.createObject('mars', Spacekit.SpaceObjectPresets.MARS);
      viz.createObject('jupiter', Spacekit.SpaceObjectPresets.JUPITER);
      viz.createObject('saturn', Spacekit.SpaceObjectPresets.SATURN);
      viz.createObject('uranus', Spacekit.SpaceObjectPresets.URANUS);
      viz.createObject('neptune', Spacekit.SpaceObjectPresets.NEPTUNE);

      // ────────────────────────────────────────────────
      // Custom Earth with fixes + grid + protection band
      // ────────────────────────────────────────────────
      const earthObj = viz.createSphere('earth', {
        textureUrl: './images/textures/earthtexture.jpeg',
        radius: 0.01,
        ephem: Spacekit.EphemPresets.EARTH,
        levelsOfDetail: [
          { radii: 0, segments: 64 },
          { radii: 30, segments: 16 },
          { radii: 60, segments: 8 },
        ],
        atmosphere: { enable: true, color: 0x00FF00 }, // slightly greener tint
        rotation: {
          enable: true,
          period: 0.99726968,
          speed: 0.25,
          lambdaDeg: 0,
          betaDeg: 90,
          phi0: 0,
          jd0: 2451545.0,
        },
      });

      // Fix texture + add grid + protection band
      earthObj?.startRotation?.();

      const earthRoot = earthObj?.get3jsObjects?.()?.[0] as THREE.Object3D | undefined;
      if (earthRoot) {
        let radius = 0.01;

        earthRoot.traverse((node) => {
          if (node instanceof THREE.Mesh) {
            const mesh = node as THREE.Mesh;
            const material = mesh.material as THREE.MeshPhongMaterial | THREE.MeshStandardMaterial;
            if (material?.map) {
              material.map.needsUpdate = true;
            }

            const geometry = mesh.geometry as THREE.BufferGeometry;
            geometry.computeBoundingSphere();
            const r = geometry.boundingSphere?.radius ?? 0;
            if (r > radius) radius = r;
          }
        });

        // 2. Guaranteed-visible Earth grid (LOD-safe)
        const gridGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(radius * 1.02, 26, 18));
        const gridMat = new THREE.LineBasicMaterial({
          color: 0x00ff66,
          transparent: true,
          opacity: 0.9,
          depthTest: false,
          depthWrite: false,
          toneMapped: false,
        });
        const gridOverlay = new THREE.LineSegments(gridGeo, gridMat);
        gridOverlay.renderOrder = 20;
        earthRoot.add(gridOverlay);

        // 3. Protection area — green equatorial glow band
        const bandGeo = new THREE.RingGeometry(radius * 1.03, radius * 1.12, 128);
        const bandMat = new THREE.MeshBasicMaterial({
          color: 0x22ff66,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.24,
          blending: THREE.AdditiveBlending,
          depthTest: false,
          depthWrite: false,
          toneMapped: false,
        });
        const protectionBand = new THREE.Mesh(bandGeo, bandMat);
        protectionBand.rotation.x = Math.PI / 2; // equatorial plane
        protectionBand.renderOrder = 19;
        earthRoot.add(protectionBand);
      }

      // ────────────────────────────────────────────────
      // Asteroid
      // ────────────────────────────────────────────────
      const ephem = new Spacekit.Ephem(
        {
          epoch: Number(orbitalData.epoch_osculation),
          a: Number(orbitalData.semi_major_axis),
          e: Number(orbitalData.eccentricity),
          i: Number(orbitalData.inclination),
          om: Number(orbitalData.ascending_node_longitude),
          w: Number(orbitalData.perihelion_argument),
          ma: Number(orbitalData.mean_anomaly),
        },
        'deg',
      );

      const asteroid = viz.createShape('asteroid', {
        ephem,
        labelText: asteroidName,
        ecliptic: {
          displayLines: true,
          lineColor: 0xff0000,
        },
        shape: {
          shapeUrl: './A1046.M1863.obj',
        },
        rotation: {
          lambdaDeg: 251,
          betaDeg: -63,
          period: 3.755067,
          yorp: 1.9e-8,
          phi0: 0,
          jd0: 2443568.0,
        },
      });

      asteroid?.initRotation?.();
      asteroid?.startRotation?.();

      // ────────────────────────────────────────────────
      // Lighting & Camera
      // ────────────────────────────────────────────────
      viz.createLight([0, 0, 0]);
      viz.createAmbientLight(0x333333);

      simRef.current = viz;

      void viz.zoomToFit(asteroid, 0.5);
      viz.getViewer().followObject(asteroid, [-0.05, -0.05, 0.05]);

      // Give WebGL time to render first frame
      timer = setTimeout(() => setIsSimReady(true), 1200);
    } catch (error) {
      console.error('Simulation initialization failed:', error);
      setIsSimReady(true);
    }

    // Cleanup
    return () => {
      if (timer) clearTimeout(timer);
      simRef.current?.destroy?.();
      simRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, [orbitalData, asteroidName]);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden rounded-[1.5rem] border border-zinc-800/50">
      {/* 3D Container */}
      <div
        ref={containerRef}
        className="w-full h-full min-h-[550px] cursor-grab active:cursor-grabbing"
      />

      {/* HUD Overlay */}
      <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between z-10">
        <div className="flex justify-between items-start">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800 p-5 rounded-2xl"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <p className="text-[9px] font-black text-red-500 uppercase tracking-widest">
                Orbital System
              </p>
            </div>
            <h2 className="text-xl font-black text-white tracking-tighter uppercase italic">
              {asteroidName || 'Tracking...'}
            </h2>
            <div className="mt-3 flex gap-3 text-zinc-500 font-mono text-[8px]">
              <span className="flex items-center gap-1">
                <Activity size={10} /> SCANNING
              </span>
              <span className="flex items-center gap-1 text-blue-400">
                <Zap size={10} /> J2000 REF
              </span>
            </div>
          </motion.div>
        </div>

        <div className="flex justify-between items-end">
          <div className="px-4 py-2 bg-zinc-950/80 border border-zinc-800 rounded-xl backdrop-blur-md">
            <p className="text-[8px] font-bold text-zinc-600 uppercase mb-1">
              Controls
            </p>
            <p className="text-[10px] font-mono text-zinc-300 uppercase">
              Left Click: Rotate • Scroll: Zoom
            </p>
          </div>

          <div className="hidden md:block text-right">
            <p className="text-[8px] font-mono text-zinc-700 uppercase">
              Visualizing Keplerian Elements
              <br />
              Generated from NASA NeoWs API
            </p>
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      <AnimatePresence>
        {!isSimReady && (
          <motion.div
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black z-50 flex flex-col items-center justify-center gap-4"
          >
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 border-2 border-blue-500/20 rounded-full" />
              <div className="absolute inset-0 border-t-2 border-blue-500 rounded-full animate-spin" />
            </div>
            <p className="text-[10px] font-black text-zinc-500 tracking-[0.4em] uppercase animate-pulse">
              Constructing Solar System
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}