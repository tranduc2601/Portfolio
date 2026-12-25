"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ProjectMoon } from "@/content/portfolio.types";
import {
  computeCameraTargetOffset,
  computeSculptureRotation,
  getOrbitalRingSpecs,
  getStudioLightformerSpecs,
  normalizeWindowPointer,
  type NormalizedPointer,
} from "@/components/orbital/orbital-scene.helpers";

export interface OrbitalSceneProps {
  readonly projects: readonly ProjectMoon[];
  readonly scrollProgressRef: React.RefObject<number>;
  readonly activeIndex: number;
  readonly reducedMotion: boolean;
  readonly onSelectProject: (index: number) => void;
}

const BASE_CAMERA_X = 0;
const BASE_CAMERA_Y = 1.42;
const BASE_CAMERA_Z = 12.1;
const CAMERA_DAMP_LAMBDA = 4.5;
const SCULPTURE_DAMP_LAMBDA = 5.5;
const INNER_CORE_TILT: [number, number, number] = [0.25, 0, 0];
const COLLAR_RING_TILT: [number, number, number] = [Math.PI / 2.35, 0.18, 0];
const RING_PLANE_ROTATION: [number, number, number] = [Math.PI / 2, 0, 0];

const StudioEnvironment = React.memo(function StudioEnvironment() {
  const lightformers = useMemo(() => getStudioLightformerSpecs(), []);

  return (
    <Environment resolution={256} frames={1} environmentIntensity={0.95}>
      {lightformers.map((strip) => (
        <Lightformer
          key={strip.id}
          form={strip.form}
          intensity={strip.intensity}
          color={strip.color}
          position={strip.position}
          rotation={strip.rotation}
          scale={strip.scale}
        />
      ))}
    </Environment>
  );
});

export function OrbitalScene({
  scrollProgressRef,
  reducedMotion,
}: OrbitalSceneProps): React.ReactElement {
  const elapsedRef = useRef(0);
  const pointerRef = useRef<NormalizedPointer>({ x: 0, y: 0 });
  const coreGroupRef = useRef<THREE.Group | null>(null);
  const innerCoreRef = useRef<THREE.Mesh | null>(null);
  const collarRingRef = useRef<THREE.Mesh | null>(null);

  const orbitalRings = useMemo(() => getOrbitalRingSpecs(), []);
  const ringInclinationRotation = useMemo<[number, number, number]>(
    () => [0, 0, orbitalRings[0]?.inclinationRad ?? 0],
    [orbitalRings]
  );

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") {
      pointerRef.current = { x: 0, y: 0 };
      return;
    }

    const handlePointerMove = (event: PointerEvent): void => {
      pointerRef.current = normalizeWindowPointer(
        event.clientX,
        event.clientY,
        window.innerWidth,
        window.innerHeight
      );
    };

    const resetPointer = (): void => {
      pointerRef.current = { x: 0, y: 0 };
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("blur", resetPointer);
    document.addEventListener("pointerleave", resetPointer);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("blur", resetPointer);
      document.removeEventListener("pointerleave", resetPointer);
    };
  }, [reducedMotion]);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(Math.max(delta, 0), 0.1);
    if (!reducedMotion) {
      elapsedRef.current += clampedDelta;
    }

    const scrollProgress = scrollProgressRef.current ?? 0;
    const targetRotation = computeSculptureRotation(
      elapsedRef.current,
      scrollProgress,
      reducedMotion
    );

    if (coreGroupRef.current) {
      if (reducedMotion) {
        coreGroupRef.current.rotation.set(
          targetRotation.outerX,
          targetRotation.outerY,
          targetRotation.outerZ
        );
      } else {
        coreGroupRef.current.rotation.x = THREE.MathUtils.damp(
          coreGroupRef.current.rotation.x,
          targetRotation.outerX,
          SCULPTURE_DAMP_LAMBDA,
          clampedDelta
        );
        coreGroupRef.current.rotation.y = THREE.MathUtils.damp(
          coreGroupRef.current.rotation.y,
          targetRotation.outerY,
          SCULPTURE_DAMP_LAMBDA,
          clampedDelta
        );
        coreGroupRef.current.rotation.z = THREE.MathUtils.damp(
          coreGroupRef.current.rotation.z,
          targetRotation.outerZ,
          SCULPTURE_DAMP_LAMBDA,
          clampedDelta
        );
      }
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y = reducedMotion
        ? targetRotation.innerY
        : THREE.MathUtils.damp(
            innerCoreRef.current.rotation.y,
            targetRotation.innerY,
            SCULPTURE_DAMP_LAMBDA,
            clampedDelta
          );
    }

    if (collarRingRef.current) {
      collarRingRef.current.rotation.z = reducedMotion
        ? targetRotation.collarZ
        : THREE.MathUtils.damp(
            collarRingRef.current.rotation.z,
            targetRotation.collarZ,
            SCULPTURE_DAMP_LAMBDA,
            clampedDelta
          );
    }

    const offset = computeCameraTargetOffset(
      pointerRef.current.x,
      pointerRef.current.y,
      reducedMotion
    );

    if (reducedMotion) {
      state.camera.position.set(BASE_CAMERA_X, BASE_CAMERA_Y, BASE_CAMERA_Z);
    } else {
      state.camera.position.x = THREE.MathUtils.damp(
        state.camera.position.x,
        BASE_CAMERA_X + offset.x,
        CAMERA_DAMP_LAMBDA,
        clampedDelta
      );
      state.camera.position.y = THREE.MathUtils.damp(
        state.camera.position.y,
        BASE_CAMERA_Y + offset.y,
        CAMERA_DAMP_LAMBDA,
        clampedDelta
      );
      state.camera.position.z = THREE.MathUtils.damp(
        state.camera.position.z,
        BASE_CAMERA_Z,
        CAMERA_DAMP_LAMBDA,
        clampedDelta
      );
    }

    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      {/* Local procedural studio reflections — zero external HDR/CDN fetches */}
      <StudioEnvironment />

      {/* Soft subtle ambient + key/rim studio lighting */}
      <ambientLight intensity={0.18} color="#d6dff0" />
      <hemisphereLight args={["#f7efe2", "#0b0e16", 0.35]} />
      <directionalLight
        position={[5.5, 7.2, 8.2]}
        intensity={1.55}
        color="#fff6e8"
      />
      <directionalLight
        position={[-7.2, 4.2, -6.4]}
        intensity={1.25}
        color="#bcd0f2"
      />
      <pointLight
        position={[1.8, -2.6, 4.2]}
        intensity={0.65}
        distance={14}
        decay={2}
        color="#e8d2ac"
      />

      {/* High-segment sculptural obsidian anodized torus-knot + faceted inner core */}
      <group ref={coreGroupRef} position={[0, 0, 0]}>
        <mesh>
          <torusKnotGeometry args={[1.18, 0.29, 256, 48, 2, 3]} />
          <meshPhysicalMaterial
            color="#111520"
            metalness={0.86}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.07}
            reflectivity={0.95}
            envMapIntensity={1.35}
          />
        </mesh>

        <group rotation={INNER_CORE_TILT}>
          <mesh ref={innerCoreRef}>
            <icosahedronGeometry args={[0.5, 1]} />
            <meshPhysicalMaterial
              color="#1b202d"
              metalness={0.94}
              roughness={0.14}
              clearcoat={0.85}
              clearcoatRoughness={0.08}
              emissive="#d6c7a9"
              emissiveIntensity={0.14}
              envMapIntensity={1.4}
              flatShading
            />
          </mesh>
        </group>

        <group rotation={COLLAR_RING_TILT}>
          <mesh ref={collarRingRef}>
            <torusGeometry args={[1.88, 0.0085, 24, 192]} />
            <meshStandardMaterial
              color="#d6c7a9"
              metalness={0.92}
              roughness={0.18}
              emissive="#c9b48d"
              emissiveIntensity={0.1}
            />
          </mesh>
        </group>
      </group>

      {/* Dual precision hairline orbital rings aligned with orbit-layout inclination */}
      <group rotation={ringInclinationRotation}>
        {orbitalRings.map((ring) => (
          <mesh key={ring.id} rotation={RING_PLANE_ROTATION}>
            <torusGeometry
              args={[
                ring.radius,
                ring.tube,
                ring.radialSegments,
                ring.tubularSegments,
              ]}
            />
            <meshStandardMaterial
              color={ring.color}
              metalness={ring.metalness}
              roughness={ring.roughness}
              transparent
              opacity={ring.opacity}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}
