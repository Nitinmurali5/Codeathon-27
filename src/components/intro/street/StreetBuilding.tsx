"use client";

import { useMemo } from "react";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { getToonMaterial } from "../RelayTrack";
import {
  getBrickTexture,
  getCachedStandardMaterial,
  getJaaliPatternTexture,
  getPlasterTexture,
  getWoodenDoorTexture,
} from "../textures/proceduralTextures";
import { STREET_PALETTE } from "./streetPalette";
import { ShopFront, type ShopCategory } from "./ShopFront";
import { BougainvilleaCluster, ContactShadow, ForwardDebugArrow, PlanterPot } from "./StreetProps";
import { getBevelledBoxGeo, getCuspedArchGeo } from "./streetGeometry";

export type BuildingStyle = "traditional" | "market" | "heritage" | "commercial";

export interface StreetBuildingProps {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  floors?: 1 | 2 | 3;
  styleVariant?: BuildingStyle;
  wallColor?: string;
  trimColor?: string;
  shutterColor?: string;
  accentColor?: string;
  useBrick?: boolean;
  hasBalcony?: boolean;
  hasWaterTank?: boolean;
  hasSlopedRoof?: boolean;
  hasVerticalPipe?: boolean;
  hasBougainvillea?: boolean;
  hasExternalStairs?: boolean;
  hasPorchColonnade?: boolean;
  hasShop?: boolean;
  shopCategory?: ShopCategory;
  shopTitle?: string;
  shopSubtitle?: string;
  shopTamil?: string;
}

function ArchedWindow({
  position,
  trimColor,
  shutterColor,
  hasChhajja = true,
}: {
  position: [number, number, number];
  trimColor: string;
  shutterColor: string;
  hasChhajja?: boolean;
}) {
  const frameMat = getToonMaterial(trimColor, { rim: false });
  const glassMat = getToonMaterial("#25364F", { emissive: "#FFD99B", glow: 0.14, rim: false });
  const shutterMat = getToonMaterial(shutterColor, { rim: false });

  return (
    <group position={position}>
      {/* Recessed window box & sill */}
      <mesh position={[0, 0, 0.03]} material={glassMat}>
        <boxGeometry args={[0.88, 1.22, 0.09]} />
      </mesh>
      <mesh position={[0, 0.61, 0.03]} rotation-x={Math.PI / 2} material={glassMat}>
        <cylinderGeometry args={[0.44, 0.44, 0.09, 10, 1, false, 0, Math.PI]} />
      </mesh>
      {/* Raised outer arch frame */}
      <mesh position={[0, 0.61, 0.07]} rotation-x={Math.PI / 2} material={frameMat}>
        <cylinderGeometry args={[0.53, 0.53, 0.08, 10, 1, false, 0, Math.PI]} />
      </mesh>
      {/* Window sill */}
      <mesh position={[0, -0.66, 0.13]} material={frameMat}>
        <boxGeometry args={[1.2, 0.12, 0.26]} />
      </mesh>
      {/* Sloped chhajja rain ledge above window */}
      {hasChhajja && (
        <mesh position={[0, 1.12, 0.24]} rotation-x={0.28} material={frameMat}>
          <boxGeometry args={[1.38, 0.08, 0.46]} />
          <Outlines thickness={0.015} color={STREET_PALETTE.charcoal} />
        </mesh>
      )}
      {/* Angled wooden shutters */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.58, 0, 0.13]}
          rotation-y={side * -0.42}
          material={shutterMat}
        >
          <boxGeometry args={[0.32, 1.15, 0.06]} />
          <Outlines thickness={0.016} color={STREET_PALETTE.charcoal} />
        </mesh>
      ))}
    </group>
  );
}

export function StreetBuilding({
  position = [0, 0, 0],
  rotationY = 0,
  width = 5.4,
  depth = 4.8,
  floors = 2,
  styleVariant = "traditional",
  wallColor = STREET_PALETTE.terracotta,
  trimColor = STREET_PALETTE.cream,
  shutterColor = STREET_PALETTE.teal,
  accentColor = STREET_PALETTE.mustard,
  useBrick = false,
  hasBalcony = true,
  hasWaterTank = false,
  hasSlopedRoof = false,
  hasVerticalPipe = false,
  hasBougainvillea = false,
  hasExternalStairs = false,
  hasPorchColonnade = false,
  hasShop = true,
  shopCategory = "grocery",
  shopTitle = "BHARAT GENERAL",
  shopSubtitle = "EST. 1998",
  shopTamil = "",
}: StreetBuildingProps) {
  const floorH = 3.25;
  const bodyH = floors * floorH + 0.5;

  const wallMat = useMemo(
    () =>
      getCachedStandardMaterial(
        `wallMat2:${useBrick}:${wallColor}:${trimColor}:${accentColor}`,
        () => {
          const tex = useBrick
            ? getBrickTexture(wallColor, trimColor)
            : getPlasterTexture(wallColor, accentColor);
          return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
        }
      ),
    [useBrick, wallColor, trimColor, accentColor]
  );

  const doorMat = useMemo(
    () =>
      getCachedStandardMaterial("bldg:woodenDoor", () => {
        const tex = getWoodenDoorTexture(STREET_PALETTE.woodTeak);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    []
  );

  const jaaliMat = useMemo(
    () =>
      getCachedStandardMaterial(`bldg:jaali:${trimColor}`, () => {
        const tex = getJaaliPatternTexture(trimColor, STREET_PALETTE.charcoal);
        return new THREE.MeshToonMaterial({ map: tex, color: "#ffffff" });
      }),
    [trimColor]
  );

  const trimMat = getToonMaterial(trimColor, { rim: false });
  const accentMat = getToonMaterial(accentColor, { rim: false });
  const plinthMat = getToonMaterial("#705C4E", { rim: false });
  const tankMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });
  const darkMat = getToonMaterial(STREET_PALETTE.charcoal, { rim: false });

  const windowCols = width >= 6 ? [-1.8, 0, 1.8] : [-1.25, 1.25];
  const isHeritage = styleVariant === "heritage";
  const isCommercial = styleVariant === "commercial";

  return (
    <group position={position} rotation-y={rotationY}>
      <ForwardDebugArrow position={[0, 2.2, depth / 2 + 1.4]} />
      {/* Ground ambient contact shadow */}
      <ContactShadow position={[0, 0.02, 0.25]} scale={[width + 1.4, depth + 1.4]} />

      {/* Grounded masonry foundation plinth */}
      <mesh
        position={[0, -0.65, 0]}
        geometry={getBevelledBoxGeo(width + 0.45, 1.4, depth + 0.45, 0.05)}
        material={plinthMat}
      />

      {/* Main bevelled building volume */}
      <mesh
        position={[0, bodyH / 2, 0]}
        geometry={getBevelledBoxGeo(width, bodyH, depth, 0.09)}
        material={wallMat}
        castShadow
        receiveShadow
      >
        <Outlines thickness={0.028} color={STREET_PALETTE.charcoal} />
      </mesh>

      {/* Architectural side pilasters / heritage columns */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (width / 2 - 0.16), bodyH / 2, depth / 2 + 0.06]}
          geometry={getBevelledBoxGeo(isHeritage ? 0.42 : 0.3, bodyH, 0.18, 0.03)}
          material={trimMat}
        />
      ))}

      {/* Decorative bevelled cornice bands between storeys */}
      {Array.from({ length: floors }).map((_, f) => {
        const y = (f + 1) * floorH + 0.25;
        return (
          <mesh
            key={f}
            position={[0, y, depth / 2 + 0.1]}
            geometry={getBevelledBoxGeo(width + 0.4, 0.22, 0.28, 0.03)}
            material={trimMat}
          />
        );
      })}

      {/* Stepped terrace parapet, Mangalore-tiled sloped roof, or heritage domelets */}
      <mesh
        position={[0, bodyH + 0.32, 0]}
        geometry={getBevelledBoxGeo(width + 0.34, 0.42, depth + 0.34, 0.04)}
        material={accentMat}
      >
        <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
      </mesh>
      {hasSlopedRoof ? (
        <group position={[0, bodyH + 0.54, 0]}>
          <mesh position={[0, 0.65, 0]} rotation-y={Math.PI / 4} material={getToonMaterial(STREET_PALETTE.terracotta, { rim: false })} castShadow>
            <cylinderGeometry args={[0.35, Math.max(width, depth) * 0.78, 1.35, 4]} />
            <Outlines thickness={0.025} color={STREET_PALETTE.charcoal} />
          </mesh>
          <mesh position={[0, 1.36, 0]} material={accentMat}>
            <boxGeometry args={[width * 0.45, 0.16, 0.22]} />
          </mesh>
        </group>
      ) : isHeritage ? (
        /* Heritage domelet finials on parapet corners */
        [-width * 0.38, 0, width * 0.38].map((px, i) => (
          <mesh key={i} position={[px, bodyH + 0.72, depth / 2 - 0.12]} material={trimMat}>
            <sphereGeometry args={[0.28, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
          </mesh>
        ))
      ) : (
        <mesh position={[0, bodyH + 0.68, depth / 2 - 0.14]} material={trimMat}>
          <boxGeometry args={[width * (isCommercial ? 0.72 : 0.5), 0.36, 0.34]} />
        </mesh>
      )}

      {/* External vertical rainwater drainpipe & wall clamps */}
      {hasVerticalPipe && (
        <group position={[-width / 2 + 0.26, bodyH / 2, depth / 2 + 0.09]}>
          <mesh material={darkMat}>
            <cylinderGeometry args={[0.055, 0.055, bodyH, 6]} />
          </mesh>
          {[-bodyH * 0.3, 0, bodyH * 0.3].map((cy, idx) => (
            <mesh key={idx} position={[0, cy, -0.03]} material={trimMat}>
              <boxGeometry args={[0.16, 0.08, 0.12]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Rooftop water tank */}
      {hasWaterTank && (
        <group position={[width * 0.22, bodyH + 0.54, -depth * 0.15]}>
          <mesh position-y={0.22} material={trimMat}>
            <boxGeometry args={[0.92, 0.44, 0.92]} />
          </mesh>
          <mesh position-y={0.9} material={tankMat}>
            <cylinderGeometry args={[0.46, 0.46, 0.92, 12]} />
            <Outlines thickness={0.02} color={STREET_PALETTE.charcoal} />
          </mesh>
          <mesh position-y={1.42} material={accentMat}>
            <cylinderGeometry args={[0.24, 0.46, 0.14, 12]} />
          </mesh>
        </group>
      )}

      {/* External side staircase for two-storey market / traditional houses */}
      {hasExternalStairs && floors >= 2 && (
        <group position={[width / 2 + 0.32, 0, 0.2]}>
          {Array.from({ length: 7 }).map((_, s) => (
            <mesh
              key={s}
              position={[0, 0.25 + s * 0.45, 1.4 - s * 0.42]}
              material={trimMat}
            >
              <boxGeometry args={[0.64, 0.22, 0.48]} />
            </mesh>
          ))}
          <mesh position={[0.3, 1.9, 0.1]} rotation-x={-0.78} material={darkMat}>
            <boxGeometry args={[0.06, 0.08, 3.8]} />
          </mesh>
        </group>
      )}

      {/* Upper storeys: Arched windows, louvers & projecting balconies */}
      {Array.from({ length: floors - 1 }).map((_, idx) => {
        const floorIndex = idx + 1;
        const wy = floorIndex * floorH + 1.75;
        return (
          <group key={floorIndex}>
            {windowCols.map((wx) => (
              <ArchedWindow
                key={wx}
                position={[wx, wy, depth / 2]}
                trimColor={trimColor}
                shutterColor={shutterColor}
                hasChhajja={!isCommercial}
              />
            ))}

            {/* Heritage/traditional projecting balcony with jaali screen & brackets */}
            {hasBalcony && floorIndex === 1 && (
              <group position={[0, floorIndex * floorH + 0.45, depth / 2 + 0.5]}>
                <mesh
                  geometry={getBevelledBoxGeo(width * 0.78, 0.16, 0.98, 0.03)}
                  material={trimMat}
                >
                  <Outlines thickness={0.02} color={STREET_PALETTE.charcoal} />
                </mesh>
                {/* Corbel support brackets beneath balcony */}
                {[-width * 0.3, 0, width * 0.3].map((bx) => (
                  <mesh key={bx} position={[bx, -0.22, -0.25]} material={accentMat}>
                    <boxGeometry args={[0.18, 0.32, 0.48]} />
                  </mesh>
                ))}
                {/* Balcony top rail & jaali lattice / balusters */}
                <mesh position={[0, 0.48, 0.44]} material={accentMat}>
                  <boxGeometry args={[width * 0.78, 0.1, 0.08]} />
                </mesh>
                {isHeritage ? (
                  <mesh position={[0, 0.24, 0.44]} material={jaaliMat}>
                    <boxGeometry args={[width * 0.72, 0.44, 0.05]} />
                  </mesh>
                ) : (
                  Array.from({ length: 7 }).map((_, b) => {
                    const bx = ((b / 6) - 0.5) * (width * 0.7);
                    return (
                      <mesh key={b} position={[bx, 0.24, 0.44]} material={darkMat}>
                        <cylinderGeometry args={[0.03, 0.03, 0.48, 6]} />
                      </mesh>
                    );
                  })
                )}
                {hasBougainvillea && (
                  <BougainvilleaCluster
                    position={[width * 0.32, 0.35, 0.48]}
                    scale={0.82}
                  />
                )}
              </group>
            )}
          </group>
        );
      })}

      {/* Ground floor: Shopfront OR Residential recessed wooden veranda door */}
      {hasShop ? (
        <group position={[0, 0, depth / 2]}>
          <ShopFront
            width={width}
            title={shopTitle}
            subtitle={shopSubtitle}
            tamil={shopTamil}
            category={shopCategory}
            awningA={accentColor}
            awningB={trimColor}
            shutterColor={shutterColor}
          />
        </group>
      ) : (
        <group position={[0, 0, depth / 2]}>
          {/* Residential stone porch steps + cusped arch frame + recessed wooden door */}
          <mesh
            position={[0, 0.1, 0.42]}
            geometry={getBevelledBoxGeo(2.1, 0.2, 0.78, 0.03)}
            material={plinthMat}
          />
          <mesh position={[0, 1.32, 0.06]} material={doorMat}>
            <boxGeometry args={[1.38, 2.24, 0.12]} />
            <Outlines thickness={0.02} color={STREET_PALETTE.charcoal} />
          </mesh>
          <mesh
            position={[0, 1.48, 0.14]}
            geometry={getCuspedArchGeo(1.75, 1.3, 0.16)}
            material={trimMat}
          />
          <mesh position={[0, 2.65, 0.24]} rotation-x={0.25} material={trimMat}>
            <boxGeometry args={[1.8, 0.1, 0.52]} />
          </mesh>
          {hasPorchColonnade &&
            [-0.95, 0.95].map((px) => (
              <mesh key={px} position={[px, 1.32, 0.52]} material={trimMat}>
                <cylinderGeometry args={[0.09, 0.11, 2.55, 8]} />
              </mesh>
            ))}
          <PlanterPot position={[-1.4, 0, 0.52]} scale={0.85} flowerColor={STREET_PALETTE.marigold} />
          <PlanterPot position={[1.4, 0, 0.52]} scale={0.85} flowerColor={STREET_PALETTE.raniPink} />
          {hasBougainvillea && (
            <BougainvilleaCluster position={[-width * 0.34, 2.4, 0.26]} scale={0.9} />
          )}
        </group>
      )}
    </group>
  );
}
