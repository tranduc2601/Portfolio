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

const STUDIO_BACKDROP_COLOR = "#090a0d";
const BASE_CAMERA_X = 0;
const BASE_CAMERA_Y = 1.35;
const BASE_CAMERA_Z = 11.2;
const INCLINATION_RAD = (ORBIT_STAGE_INCLINATION_DEG * Math.PI) / 180;
const CAMERA_DAMP_LAMBDA = 4.5;
const VISUAL_DAMP_LAMBDA = 7;

export function OrbitalScene({
  projects,
  scrollProgressRef,
  activeIndex,
  reducedMotion,
  onSelectProject,
}: OrbitalSceneProps): React.ReactElement {
  const coreGroupRef = useRef<THREE.Group | null>(null);
  const satelliteGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const slabMaterialRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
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

      if (reducedMotion) {
        group.scale.setScalar(weight.scale);
      } else {
        const nextScale = THREE.MathUtils.damp(
          group.scale.x,
          weight.scale,
          VISUAL_DAMP_LAMBDA,
          clampedDelta
        );
        group.scale.setScalar(nextScale);
      }

      const slabMaterial = slabMaterialRefs.current[index];
      if (slabMaterial) {
        slabMaterial.opacity = reducedMotion
          ? weight.opacity
          : THREE.MathUtils.damp(
              slabMaterial.opacity,
              weight.opacity,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
        slabMaterial.emissiveIntensity = reducedMotion
          ? weight.emissiveIntensity * 0.35
          : THREE.MathUtils.damp(
              slabMaterial.emissiveIntensity,
              weight.emissiveIntensity * 0.35,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
      }

      const trimMaterial = trimMaterialRefs.current[index];
      if (trimMaterial) {
        trimMaterial.opacity = reducedMotion
          ? weight.opacity
          : THREE.MathUtils.damp(
              trimMaterial.opacity,
              weight.opacity,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
        trimMaterial.emissiveIntensity = reducedMotion
          ? weight.emissiveIntensity
          : THREE.MathUtils.damp(
              trimMaterial.emissiveIntensity,
              weight.emissiveIntensity,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
      }

      const indicatorMaterial = indicatorMaterialRefs.current[index];
      if (indicatorMaterial) {
        indicatorMaterial.opacity = reducedMotion
          ? weight.opacity
          : THREE.MathUtils.damp(
              indicatorMaterial.opacity,
              weight.opacity,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
        indicatorMaterial.emissiveIntensity = reducedMotion
          ? weight.emissiveIntensity * 1.15
          : THREE.MathUtils.damp(
              indicatorMaterial.emissiveIntensity,
              weight.emissiveIntensity * 1.15,
              VISUAL_DAMP_LAMBDA,
              clampedDelta
            );
      }
    }

    if (coreGroupRef.current && !reducedMotion) {
      coreGroupRef.current.rotation.y += clampedDelta * 0.22;
      coreGroupRef.current.rotation.x =
        Math.sin(state.clock.elapsedTime * 0.35) * 0.08;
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
      <fog attach="fog" args={[STUDIO_BACKDROP_COLOR, 14, 28]} />

      <ambientLight intensity={0.3} color="#dce1ec" />
      <hemisphereLight args={["#f4ede2", "#11141c", 0.55]} />
      <directionalLight position={[6, 8, 7]} intensity={2.15} color="#fff6e8" />
      <directionalLight
        position={[-7, 4, -6]}
        intensity={1.35}
        color="#c9d7ef"
      />
      <pointLight
        position={[0, -3.4, 4.2]}
        intensity={0.75}
        distance={14}
        decay={2}
        color="#e6cfa8"
      />

      {/* Minimal dark studio geometric core */}
      <group ref={coreGroupRef} position={[0, 0, 0]}>
        <mesh>
          <octahedronGeometry args={[1.08, 0]} />
          <meshPhysicalMaterial
            color="#1b1f29"
            roughness={0.14}
            metalness={0.2}
            transmission={0.52}
            ior={1.45}
            thickness={0.75}
            clearcoat={1}
            clearcoatRoughness={0.08}
          />
        </mesh>

        <mesh rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.56, 0]} />
          <meshStandardMaterial
            color="#2c313e"
            metalness={0.88}
            roughness={0.22}
            emissive="#c9b48d"
            emissiveIntensity={0.16}
          />
        </mesh>

        <mesh rotation={[Math.PI / 2.25, 0, 0]}>
          <torusGeometry args={[1.48, 0.011, 16, 96]} />
          <meshStandardMaterial
            color="#c8ba9f"
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Hairline architectural orbital guide ring (matches orbit-layout.ts tilt) */}
      {!reducedMotion ? (
        <group rotation={[0, 0, INCLINATION_RAD]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[ORBIT_STAGE_RADIUS, 0.012, 16, 160]} />
            <meshStandardMaterial
              color="#767d8f"
              metalness={0.65}
              roughness={0.35}
              transparent
              opacity={0.45}
            />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, -0.58, -0.15]}>
          <boxGeometry
            args={[
              Math.max(projects.length - 1, 1) * ORBIT_REDUCED_MOTION_SPACING +
                1.4,
              0.014,
              0.014,
            ]}
          />
          <meshStandardMaterial
            color="#767d8f"
            metalness={0.65}
            roughness={0.35}
            transparent
            opacity={0.45}
          />
        </mesh>
      )}

      {/* Architectural floating project satellites */}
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
          {/* Main matte obsidian architectural monolith */}
          <mesh>
            <boxGeometry args={[1.22, 0.74, 0.14]} />
            <meshStandardMaterial
              ref={(material) => {
                slabMaterialRefs.current[index] = material;
              }}
              color="#171a22"
              metalness={0.68}
              roughness={0.26}
              emissive="#c9b48d"
              emissiveIntensity={0.08}
              transparent
              opacity={0.85}
            />
          </mesh>

          {/* Upper brushed-metal hairline trim */}
          <mesh position={[0, 0.38, 0]}>
            <boxGeometry args={[1.26, 0.026, 0.165]} />
            <meshStandardMaterial
              ref={(material) => {
                trimMaterialRefs.current[index] = material;
              }}
              color="#d6c7a9"
              metalness={0.86}
              roughness={0.2}
              emissive="#e5d3b0"
              emissiveIntensity={0.2}
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* Subtle warm architectural status bar on front face */}
          <mesh position={[-0.24, -0.18, 0.078]}>
            <boxGeometry args={[0.42, 0.032, 0.016]} />
            <meshStandardMaterial
              ref={(material) => {
                indicatorMaterialRefs.current[index] = material;
              }}
              color="#efe3cb"
              metalness={0.4}
              roughness={0.25}
              emissive="#f0d9ad"
              emissiveIntensity={0.3}
              transparent
              opacity={0.9}
            />
          </mesh>
        </group>
      ))}
    </>
  );
}
