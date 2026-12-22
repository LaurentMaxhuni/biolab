import { Canvas } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { animal, plant, palettes } from "./atlas";
import { useMemo } from "react";
import * as T from "three";
function Fold({ n, k }: { n: number; k: number }) {
  const line = useMemo(
    () =>
      new T.CatmullRomCurve3(
        Array.from(
          { length: 16 },
          (_, i) =>
            new T.Vector3(
              (i - 7.5) * 0.095,
              0.14 * Math.sin(i * 0.34 + k * 0.25),
              0.07 * Math.sin(i * 0.8),
            ),
        ),
      ),
    [k],
  );
  return (
    <mesh position={[0, k * 0.14, 0]} scale={[1, 1, 3]}>
      <tubeGeometry args={[line, 32, 0.066, 10, false]} />
      <meshStandardMaterial color={palettes[n][1]} />
    </mesh>
  );
}
function Org({ n }: { n: number }) {
  const color = palettes[n][1];
  if ([2, 3, 12].includes(n))
    return (
      <>
        {[-2, -1, 0, 1, 2].map((i) => (
          <Fold key={i} n={n} k={i} />
        ))}
      </>
    );
  if (n === 7)
    return (
      <>
        {[-1, 1].map((k) => (
          <mesh key={k} position={[k * 0.19, 0, 0]} rotation={[0, 0, k * 0.8]}>
            <cylinderGeometry args={[0.14, 0.14, 0.5, 12]} />
            <meshStandardMaterial color={color} />
          </mesh>
        ))}
      </>
    );
  let size = n === 0 ? 0.8 : n === 10 ? 1 : 0.29;
  return (
    <>
      <mesh scale={[n === 1 || n === 9 ? 2 : 1, 1, 1]}>
        <sphereGeometry args={[size, 48, 32]} />
        <meshStandardMaterial
          color={color}
          roughness={0.35}
          transparent={n === 10 || n === 0 || n === 1}
          opacity={n === 10 ? 0.55 : 0.78}
        />
      </mesh>
      {n === 0 && (
        <>
          <mesh>
            <sphereGeometry args={[0.34]} />
            <meshStandardMaterial color="#531484" />
          </mesh>
          {Array.from({ length: 45 }, (_, j) => (
            <mesh
              key={j}
              position={new T.Vector3().setFromSphericalCoords(
                0.8,
                Math.acos(1 - (2 * j + 1) / 45),
                j * 2.4,
              )}
            >
              <sphereGeometry args={[0.045, 10, 8]} />
              <meshStandardMaterial color="#7847bd" />
            </mesh>
          ))}
        </>
      )}
      {(n === 1 || n === 9) &&
        Array.from({ length: 6 }, (_, j) => (
          <mesh
            key={j}
            position={[(j - 2.5) * 0.14, 0, n === 9 ? 0.21 : 0.1]}
            scale={[0.2, 1, 1]}
          >
            <sphereGeometry args={[0.185]} />
            <meshStandardMaterial color={n === 1 ? "#ffe38b" : "#195e30"} />
          </mesh>
        ))}
    </>
  );
}
export default function Space({
  green,
  pick,
  zoom,
}: {
  green: boolean;
  pick: (n: number) => void;
  zoom: number;
}) {
  return (
    <Canvas
      frameloop="demand"
      style={{ position: "absolute", inset: 0 }}
      camera={{ position: [0, 0, green ? 11 : 9], fov: 42 }}
      dpr={[1, 1.6]}
    >
      <ambientLight intensity={1.45} />
      <directionalLight position={[-4, 7, 5]} intensity={2.3} />
      <directionalLight position={[4, -1, -4]} color="#a4e5ff" intensity={2} />
      <group scale={zoom}>
        <group>
          {(green ? plant : animal).map(([n, x, y, s = 1, t = 0], i) =>
            n === 8 ? null : n === 4 || n === 11 ? (
              <group
                key={i}
                onClick={(e) => {
                  if (
                    e.intersections.every(
                      (hit) =>
                        hit.object.type === "Mesh" &&
                        (hit.object as T.Mesh<T.BufferGeometry, T.Material>)
                          .material.depthWrite === false,
                    )
                  )
                    pick(n);
                }}
              >
                {green ? (
                  <RoundedBox
                    args={n === 4 ? [6, 4.4, 4] : [6.26, 4.66, 4.26]}
                    radius={0.66}
                  >
                    <meshPhysicalMaterial
                      color={n === 11 ? "#a0df70" : "#6acfea"}
                      transparent
                      opacity={0.13}
                      side={T.DoubleSide}
                      depthWrite={false}
                    />
                  </RoundedBox>
                ) : (
                  <mesh>
                    <sphereGeometry args={[2.48, 64, 48]} />
                    <meshPhysicalMaterial
                      color="#7ed8ff"
                      transparent
                      opacity={0.21}
                      side={T.DoubleSide}
                      depthWrite={false}
                    />
                  </mesh>
                )}
              </group>
            ) : (
              <group
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  pick(n);
                }}
                position={[
                  (x - 400) / 104,
                  (300 - y) / 104,
                  n === 0 || n === 10 ? 0 : Math.sin(i * 9) * 0.65,
                ]}
                rotation={[0.23, 0.14, (-t * Math.PI) / 180]}
                scale={s}
              >
                <Org n={n} />
              </group>
            ),
          )}
        </group>
      </group>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
      />
    </Canvas>
  );
}
