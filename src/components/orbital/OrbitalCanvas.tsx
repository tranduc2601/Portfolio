"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Canvas, type RootState } from "@react-three/fiber";
import type { ProjectMoon } from "@/content/portfolio.types";
import { OrbitalScene } from "@/components/orbital/OrbitalScene";
import { WebGLErrorBoundary } from "@/components/orbital/WebGLErrorBoundary";
import { clampDpr } from "@/components/orbital/orbital-scene.helpers";

export interface OrbitalCanvasProps {
  readonly projects: readonly ProjectMoon[];
  readonly scrollProgressRef: React.RefObject<number>;
  readonly activeIndex: number;
  readonly reducedMotion: boolean;
  readonly onSelectProject: (index: number) => void;
}

function subscribeDpr(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("resize", onStoreChange);
  return () => {
    window.removeEventListener("resize", onStoreChange);
  };
}

function getClientDevicePixelRatio(): number {
  if (typeof window === "undefined") {
    return 1;
  }

  return window.devicePixelRatio || 1;
}

function getServerDevicePixelRatio(): number {
  return 1;
}

export function OrbitalCanvas({
  projects,
  scrollProgressRef,
  activeIndex,
  reducedMotion,
  onSelectProject,
}: OrbitalCanvasProps): React.ReactElement {
  const [contextLost, setContextLost] = useState(false);
  const cleanupContextListenersRef = useRef<(() => void) | null>(null);

  const rawDpr = useSyncExternalStore(
    subscribeDpr,
    getClientDevicePixelRatio,
    getServerDevicePixelRatio
  );
  const dpr = clampDpr(rawDpr, reducedMotion);

  useEffect(() => {
    return () => {
      cleanupContextListenersRef.current?.();
      cleanupContextListenersRef.current = null;
    };
  }, []);

  const handleCreated = useCallback((state: RootState) => {
    cleanupContextListenersRef.current?.();

    state.gl.setClearColor(0x000000, 0);

    const domElement = state.gl.domElement;
    const handleContextLost = (event: Event): void => {
      event.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = (): void => {
      setContextLost(false);
    };

    domElement.addEventListener("webglcontextlost", handleContextLost, false);
    domElement.addEventListener(
      "webglcontextrestored",
      handleContextRestored,
      false
    );

    cleanupContextListenersRef.current = () => {
      domElement.removeEventListener(
        "webglcontextlost",
        handleContextLost,
        false
      );
      domElement.removeEventListener(
        "webglcontextrestored",
        handleContextRestored,
        false
      );
    };
  }, []);

  return (
    <div className="relative h-full w-full bg-transparent">
      <WebGLErrorBoundary
        projects={projects}
        activeIndex={activeIndex}
        onSelectProject={onSelectProject}
        contextLost={contextLost}
      >
        <div aria-hidden="true" className="h-full w-full">
          <Canvas
            dpr={dpr}
            camera={{ position: [0, 1.42, 12.1], fov: 38, near: 0.1, far: 60 }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: "high-performance",
            }}
            style={{ background: "transparent" }}
            onCreated={handleCreated}
          >
            <OrbitalScene
              projects={projects}
              scrollProgressRef={scrollProgressRef}
              activeIndex={activeIndex}
              reducedMotion={reducedMotion}
              onSelectProject={onSelectProject}
            />
          </Canvas>
        </div>
      </WebGLErrorBoundary>
    </div>
  );
}
