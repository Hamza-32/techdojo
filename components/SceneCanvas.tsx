"use client";

import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { Canvas, ThreeEvent, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { SceneObject, Vector3 } from "@/lib/types";

type SceneCanvasProps = {
  objects: SceneObject[];
  resetKey: number;
  onMoveObject: (id: string, position: Vector3) => void;
};

export default function SceneCanvas({ objects, resetKey, onMoveObject }: SceneCanvasProps) {
  return (
    <div className="scene-canvas">
      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[6, 5, 8]} fov={45} />
        <CameraControls resetKey={resetKey} />
        <color attach="background" args={["#dfe8df"]} />
        <ambientLight intensity={0.58} />
        <directionalLight castShadow intensity={1.4} position={[4, 7, 5]} />
        <Floor />
        {objects.map((object) => (
          <DraggableObject
            key={object.id}
            object={object}
            onMoveObject={onMoveObject}
          />
        ))}
      </Canvas>
    </div>
  );
}

function CameraControls({ resetKey }: { resetKey: number }) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(6, 5, 8);
    camera.lookAt(0, 0.4, 0);
    controls.current?.target.set(0, 0.4, 0);
    controls.current?.update();
  }, [camera, resetKey]);

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      enablePan={false}
      enableRotate={false}
      maxDistance={14}
      minDistance={4}
      target={[0, 0.4, 0]}
    />
  );
}

function Floor() {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#eef1e8" roughness={0.82} />
      </mesh>
      <gridHelper args={[18, 18, "#6c8f83", "#c2ccc2"]} position={[0, 0.012, 0]} />
    </group>
  );
}

function DraggableObject({
  object,
  onMoveObject
}: {
  object: SceneObject;
  onMoveObject: (id: string, position: Vector3) => void;
}) {
  const [active, setActive] = useState(false);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const point = useMemo(() => new THREE.Vector3(), []);

  function handlePointerDown(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    setActive(true);
    document.body.style.cursor = "grabbing";
    capturePointer(event);
  }

  function handlePointerMove(event: ThreeEvent<PointerEvent>) {
    if (!active) return;
    event.stopPropagation();

    if (event.ray.intersectPlane(plane, point)) {
      onMoveObject(object.id, [clamp(point.x), object.position[1], clamp(point.z)]);
    }
  }

  function handlePointerUp(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation();
    setActive(false);
    document.body.style.cursor = "";
    releasePointer(event);
  }

  return (
    <group
      castShadow
      position={object.position}
      rotation={object.rotation}
      scale={active ? object.scale * 1.08 : object.scale}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <ObjectMesh object={object} active={active} />
    </group>
  );
}

function ObjectMesh({ object, active }: { object: SceneObject; active: boolean }) {
  const material = (
    <meshStandardMaterial
      color={object.color}
      emissive={active ? object.color : "#000000"}
      emissiveIntensity={active ? 0.16 : 0}
      metalness={0.08}
      roughness={0.48}
    />
  );

  if (object.kind === "sphere") {
    return (
      <mesh castShadow>
        <sphereGeometry args={[0.6, 32, 32]} />
        {material}
      </mesh>
    );
  }

  if (object.kind === "cylinder") {
    return (
      <mesh castShadow>
        <cylinderGeometry args={[0.45, 0.45, 1.1, 32]} />
        {material}
      </mesh>
    );
  }

  if (object.kind === "custom") {
    return (
      <group>
        <mesh castShadow position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.36, 0.5, 0.56, 8]} />
          {material}
        </mesh>
        <mesh castShadow position={[0, 0.88, 0]}>
          <coneGeometry args={[0.55, 0.78, 8]} />
          {material}
        </mesh>
        <mesh castShadow position={[0, 1.32, 0]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial color="#f3d36b" emissive="#d7a642" emissiveIntensity={0.18} />
        </mesh>
      </group>
    );
  }

  return (
    <mesh castShadow>
      <boxGeometry args={[1, 1, 1]} />
      {material}
    </mesh>
  );
}

function capturePointer(event: ThreeEvent<PointerEvent>) {
  const target = event.target as unknown as { setPointerCapture?: (id: number) => void };
  target.setPointerCapture?.(event.pointerId);
}

function releasePointer(event: ThreeEvent<PointerEvent>) {
  const target = event.target as unknown as { releasePointerCapture?: (id: number) => void };
  target.releasePointerCapture?.(event.pointerId);
}

function clamp(value: number): number {
  return Math.round(Math.max(-8, Math.min(8, value)) * 1000) / 1000;
}
