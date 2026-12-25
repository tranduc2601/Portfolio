"use client";

import React, { useEffect, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { ProjectMoon } from "@/content/portfolio.types";
import { computeAutoOrbitNodes } from "@/lib/orbit-layout";
import {
  ORBIT_REDUCED_MOTION_SPACING,
  ORBIT_STAGE_INCLINATION_DEG,
  ORBIT_STAGE_RADIUS,
  computeCameraTargetOffset,
  computeNodeVisualWeight,
} from "@/components/orbital/orbital-scene.helpers";

export interface OrbitalSceneProps {
  readonly projects: readonly ProjectMoon[];
  readonly scrollProgressRef: React.RefObject<number>;
  readonly activeIndex: number;
  readonly reducedMotion: boolean;
  readonly onSelectProject: (index: number) => void;
}

const STUDIO_BACKDROP_COLOR = "#07080b";
const BASE_CAMERA_X = 0;
const BASE_CAMERA_Y = 1.42;
const BASE_CAMERA_Z = 12.1;
const INCLINATION_RAD = (ORBIT_STAGE_INCLINATION_DEG * Math.PI) / 180;
const CAMERA_DAMP_LAMBDA = 4.5;
const VISUAL_DAMP_LAMBDA = 7.5;

export function OrbitalScene({
  projects,
  scrollProgressRef,
  activeIndex,
  reducedMotion,
  onSelectProject,
}: OrbitalSceneProps): React.ReactElement {
  const elapsedRef = useRef(0);
  const coreGroupRef = useRef<THREE.Group | null>(null);
  const innerCoreRef = useRef<THREE.Mesh | null>(null);
  const satelliteGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const slabMaterialRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const insetMaterialRefs = useRef<Array<THREE.MeshStandardMaterial | null>>(
    []
  );
  const trimMaterialRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const indicatorMaterialRefs = useRef<Array<THREE.MeshStandardMaterial | null>>(
    []
  );

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.cursor = "auto";
      }
    };
  }, []);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(Math.max(delta, 0), 0.1);
    elapsedRef.current += clampedDelta;
    const scrollProgress = scrollProgressRef.current ?? 0;

    const layout = computeAutoOrbitNodes(projects.length, scrollProgress, {
      radius: ORBIT_STAGE_RADIUS,
      inclinationDeg: ORBIT_STAGE_INCLINATION_DEG,
      reducedMotion,
      reducedMotionSpacing: ORBIT_REDUCED_MOTION_SPACING,
    });

    for (let index = 0; index < layout.nodes.length; index += 1) {
      const node = layout.nodes[index];
      const group = satelliteGroupRefs.current[index];
      if (!group) {
        continue;
      }

      group.position.set(node.x, node.y, node.z);
      group.lookAt(0, node.y * 0.35, BASE_CAMERA_Z);

      const isSelected = reducedMotion ? index === activeIndex : node.isActive;
      const weight = computeNodeVisualWeight(node, isSelected);

      // Sharpen foreground-vs-background depth hierarchy while preserving bounded weight ranges.
      const targetScale = isSelected ? weight.scale * 1.04 : weight.scale * 0.94;
      const targetSlabOpacity = isSelected
        ? weight.opacity
        : Math.max(0.28, weight.opacity * 0.68);
      const targetInsetOpacity = isSelected
        ? Math.min(1, weight.opacity)
        : Math.max(0.24, weight.opacity * 0.6);
      const targetSlabEmissive = isSelected
        ? weight.emissiveIntensity * 0.42
        : weight.emissiveIntensity * 0.14;
      const targetTrimOpacity = isSelected
        ? 1
        : Math.max(0.32, weight.opacity * 0.72);
      const targetTrimEmissive = isSelected
        ? weight.emissiveIntensity * 1.38
        : weight.emissiveIntensity * 0.38;
      const targetIndicatorOpacity = isSelected
        ? 1
        : Math.max(0.22, weight.opacity * 0.52);
      const targetIndicatorEmissive = isSelected
        ? weight.emissiveIntensity * 1.72
        : weight.emissiveIntensity * 0.28;

      if (reducedMotion) {
        group.scale.setScalar(targetScale);
      } else {
        const nextScale = THREE.MathUtils.damp(
          group.scale.x,
          targetScale,
          VISUAL_DAMP_LAMBDA,
          clampedDelta
        );
        group.scale.setScalar(nextScale);
      }

      const slabMaterial = slabMaterialRefs.current[index];
      if (slabMaterial) {
        slabMaterial.opacity = reducedMotion
          ? targetSlabOpacity
          : THREE.MathUtils.damp(
              slabMaterial.opacity,
              targetSlabOpacity,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
        slabMaterial.emissiveIntensity = reducedMotion
          ? targetSlabEmissive
          : THREE.MathUtils.damp(
              slabMaterial.emissiveIntensity,
              targetSlabEmissive,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
      }

      const insetMaterial = insetMaterialRefs.current[index];
      if (insetMaterial) {
        insetMaterial.opacity = reducedMotion
          ? targetInsetOpacity
          : THREE.MathUtils.damp(
              insetMaterial.opacity,
              targetInsetOpacity,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
      }

      const trimMaterial = trimMaterialRefs.current[index];
      if (trimMaterial) {
        trimMaterial.opacity = reducedMotion
          ? targetTrimOpacity
          : THREE.MathUtils.damp(
              trimMaterial.opacity,
              targetTrimOpacity,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
        trimMaterial.emissiveIntensity = reducedMotion
          ? targetTrimEmissive
          : THREE.MathUtils.damp(
              trimMaterial.emissiveIntensity,
              targetTrimEmissive,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
      }

      const indicatorMaterial = indicatorMaterialRefs.current[index];
      if (indicatorMaterial) {
        indicatorMaterial.opacity = reducedMotion
          ? targetIndicatorOpacity
          : THREE.MathUtils.damp(
              indicatorMaterial.opacity,
              targetIndicatorOpacity,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
        indicatorMaterial.emissiveIntensity = reducedMotion
          ? targetIndicatorEmissive
          : THREE.MathUtils.damp(
              indicatorMaterial.emissiveIntensity,
              targetIndicatorEmissive,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
      }
    }

    if (coreGroupRef.current && !reducedMotion) {
      coreGroupRef.current.rotation.y += clampedDelta * 0.2;
      coreGroupRef.current.rotation.x =
        Math.sin(elapsedRef.current * 0.32) * 0.075;
    }

    if (innerCoreRef.current && !reducedMotion) {
      innerCoreRef.current.rotation.y -= clampedDelta * 0.14;
    }

    const offset = computeCameraTargetOffset(
      state.pointer.x,
      state.pointer.y,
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

  const handleSatelliteClick = (
    event: ThreeEvent<MouseEvent>,
    index: number
  ): void => {
    event.stopPropagation();
    onSelectProject(index);
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>): void => {
    event.stopPropagation();
    if (typeof document !== "undefined") {
      document.body.style.cursor = "pointer";
    }
  };

  const handlePointerOut = (): void => {
    if (typeof document !== "undefined") {
      document.body.style.cursor = "auto";
    }
  };

  return (
    <>
      <color attach="background" args={[STUDIO_BACKDROP_COLOR]} />
      <fog attach="fog" args={[STUDIO_BACKDROP_COLOR, 13.5, 26.5]} />

      {/* Calibrated 3-point obsidian studio lighting rig */}
      <ambientLight intensity={0.24} color="#cfd8ea" />
      <hemisphereLight args={["#f7f0e4", "#0c0f17", 0.48]} />
      <directionalLight position={[5.5, 7.5, 8.5]} intensity={2.45} color="#fff7eb" />
      <directionalLight
        position={[-7.5, 4.5, -6.5]}
        intensity={1.65}
        color="#bfd2f2"
      />
      <pointLight
        position={[0, -2.9, 3.9]}
        intensity={0.95}
        distance={13}
        decay={2}
        color="#e8d2ac"
      />
      <pointLight
        position={[0, 1.35, 7.2]}
        intensity={0.68}
        distance={11}
        decay={2}
        color="#f5ead6"
      />

      {/* Sculptural obsidian glass and anodized-metal architectural core */}
      <group ref={coreGroupRef} position={[0, 0, 0]}>
        <mesh>
          <octahedronGeometry args={[1.06, 0]} />
          <meshPhysicalMaterial
            color="#151923"
            roughness={0.09}
            metalness={0.18}
            transmission={0.58}
            ior={1.52}
            thickness={0.9}
            clearcoat={1}
            clearcoatRoughness={0.05}
            reflectivity={0.92}
          />
        </mesh>

        <mesh ref={innerCoreRef} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial
            color="#262b38"
            metalness={0.92}
            roughness={0.18}
            emissive="#d6c7a9"
            emissiveIntensity={0.22}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2.25, 0, 0]}>
          <torusGeometry args={[1.44, 0.009, 16, 120]} />
          <meshStandardMaterial
            color="#d6c7a9"
            metalness={0.9}
            roughness={0.2}
            emissive="#c9b48d"
            emissiveIntensity={0.12}
          />
        </mesh>

        <mesh rotation={[Math.PI / 3.4, Math.PI / 2.6, 0]}>
          <torusGeometry args={[1.68, 0.005, 12, 120]} />
          <meshStandardMaterial
            color="#8b95ab"
            metalness={0.75}
            roughness={0.3}
            transparent
            opacity={0.28}
          />
        </mesh>
      </group>

      {/* Crisp architectural hairline orbital guide rings (matches orbit-layout.ts tilt) */}
      {!reducedMotion ? (
        <group rotation={[0, 0, INCLINATION_RAD]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[ORBIT_STAGE_RADIUS, 0.009, 16, 192]} />
            <meshStandardMaterial
              color="#8d96ab"
              metalness={0.75}
              roughness={0.28}
              transparent
              opacity={0.44}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[ORBIT_STAGE_RADIUS + 0.32, 0.0045, 12, 192]} />
            <meshStandardMaterial
              color="#d6c7a9"
              metalness={0.7}
              roughness={0.35}
              transparent
              opacity={0.16}
            />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, -0.58, -0.15]}>
          <boxGeometry
            args={[
              Math.max(projects.length - 1, 1) * ORBIT_REDUCED_MOTION_SPACING +
                1.4,
              0.011,
              0.011,
            ]}
          />
          <meshStandardMaterial
            color="#8d96ab"
            metalness={0.72}
            roughness={0.3}
            transparent
            opacity={0.44}
          />
        </mesh>
      )}

      {/* Architectural anodized obsidian project monoliths */}
      {projects.map((project, index) => (
        <group
          key={project.id}
          ref={(element) => {
            satelliteGroupRefs.current[index] = element;
          }}
          onClick={(event) => handleSatelliteClick(event, index)}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          {/* Main matte obsidian architectural slab */}
          <mesh>
            <boxGeometry args={[1.24, 0.76, 0.14]} />
            <meshStandardMaterial
              ref={(material) => {
                slabMaterialRefs.current[index] = material;
              }}
              color="#151821"
              metalness={0.74}
              roughness={0.22}
              emissive="#c9b48d"
              emissiveIntensity={0.08}
              transparent
              opacity={0.85}
            />
          </mesh>

          {/* Recessed machined front plate for sharper studio specular contrast */}
          <mesh position={[0, -0.02, 0.072]}>
            <boxGeometry args={[1.1, 0.6, 0.01]} />
            <meshStandardMaterial
              ref={(material) => {
                insetMaterialRefs.current[index] = material;
              }}
              color="#0e1118"
              metalness={0.82}
              roughness={0.18}
              transparent
              opacity={0.85}
            />
          </mesh>

          {/* Upper brushed champagne-anodized hairline trim */}
          <mesh position={[0, 0.388, 0]}>
            <boxGeometry args={[1.27, 0.024, 0.164]} />
            <meshStandardMaterial
              ref={(material) => {
                trimMaterialRefs.current[index] = material;
              }}
              color="#e3d4b7"
              metalness={0.9}
              roughness={0.16}
              emissive="#ebd9b5"
              emissiveIntensity={0.24}
              transparent
              opacity={0.92}
            />
          </mesh>

          {/* Precision warm status datum bar on front face */}
          <mesh position={[-0.26, -0.19, 0.081]}>
            <boxGeometry args={[0.4, 0.028, 0.014]} />
            <meshStandardMaterial
              ref={(material) => {
                indicatorMaterialRefs.current[index] = material;
              }}
              color="#f5e9d2"
              metalness={0.45}
              roughness={0.2}
              emissive="#f3ddb2"
              emissiveIntensity={0.34}
              transparent
              opacity={0.92}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}
