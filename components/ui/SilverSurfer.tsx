"use client";

import {
  Suspense,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type CSSProperties,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Center, Environment, useGLTF } from "@react-three/drei";
import {
  Group,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
} from "three";

export interface SilverSurferHandle {
  setScrollProgress: (progress: number) => void;
  setPointer: (x: number, y: number) => void;
  resetPointer: () => void;
}

interface SilverSurferProps {
  className?: string;
  style?: CSSProperties;
  onReady?: () => void;
}

interface MotionState {
  scroll: number;
  pointerX: number;
  pointerY: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const START_SCALE = 0.45;
const END_SCALE = 0.96;
// Straight approach: scroll changes only scale and depth.
const FIXED_YAW = 0;
const BASE_Y = -0.82;

const SurferModel = forwardRef<SilverSurferHandle, Pick<SilverSurferProps, "onReady">>(
  ({ onReady }, ref) => {
  const invalidate = useThree((state) => state.invalidate);
  const modelRef = useRef<Group>(null);
  const motionRef = useRef<MotionState>({
    scroll: 0,
    pointerX: 0,
    pointerY: 0,
  });
  const { scene } = useGLTF("/models/silver_surfer.glb");
  const model = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    model.traverse((object: Object3D) => {
      if (!(object instanceof Mesh)) return;

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      materials.forEach((material) => {
        if (!(material instanceof MeshStandardMaterial)) return;
        const name = `${object.name} ${material.name}`.toLowerCase();
        const isEyes = name.includes("eyes");
        const isBoard = name.includes("board");

        material.envMapIntensity = isBoard ? 0.72 : isEyes ? 1 : 1.2;
        if (isEyes) {
          material.color.set("#ffffff");
          material.emissive.set("#dbeaff");
          material.emissiveIntensity = 2;
        }
        material.needsUpdate = true;
      });
    });
    onReady?.();
  }, [model, onReady]);

  useImperativeHandle(
    ref,
    () => ({
      setScrollProgress: (progress) => {
        motionRef.current.scroll = clamp(progress);
        invalidate();
      },
      setPointer: (x, y) => {
        motionRef.current.pointerX = Math.min(1, Math.max(-1, x));
        motionRef.current.pointerY = Math.min(1, Math.max(-1, y));
        invalidate();
      },
      resetPointer: () => {
        motionRef.current.pointerX = 0;
        motionRef.current.pointerY = 0;
        invalidate();
      },
    }),
    [invalidate],
  );

  useFrame(() => {
    const group = modelRef.current;
    if (!group) return;

    const motion = motionRef.current;
    const targetScale = START_SCALE + motion.scroll * (END_SCALE - START_SCALE);
    const targetZ = -0.9 + motion.scroll * 1.05;

    group.rotation.x = 0;
    group.rotation.y = FIXED_YAW;
    group.rotation.z = 0;
    group.scale.setScalar(targetScale);
    group.position.x = 0;
    group.position.y = BASE_Y;
    group.position.z = targetZ;
  });

  return (
    <group
      ref={modelRef}
      position={[0, BASE_Y, -0.9]}
      rotation={[0, FIXED_YAW, 0]}
      scale={START_SCALE}
      dispose={null}
    >
      <Center>
        <primitive object={model} />
      </Center>
    </group>
  );
  },
);

SurferModel.displayName = "SurferModel";

const SilverSurfer = forwardRef<SilverSurferHandle, SilverSurferProps>(
  ({ className = "", style, onReady }, ref) => (
    <div
      className={`h-full w-full ${className}`.trim()}
      style={style}
      aria-hidden="true"
    >
      <Canvas
        frameloop="demand"
        camera={{ position: [0, 0, 7.5], fov: 32, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.toneMappingExposure = 1;
        }}
      >
        <ambientLight intensity={0.1} />
        <directionalLight position={[-4, 6, 5]} intensity={1.25} />
        <directionalLight position={[5, 1, -3]} intensity={0.45} color="#dce7f7" />

        <Suspense fallback={null}>
          <SurferModel ref={ref} onReady={onReady} />
          <Environment preset="studio" environmentIntensity={0.9} />
        </Suspense>
      </Canvas>
    </div>
  ),
);

SilverSurfer.displayName = "SilverSurfer";

useGLTF.preload("/models/silver_surfer.glb");

export default SilverSurfer;
