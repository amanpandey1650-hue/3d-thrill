import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import {
  ANDAMAN_NICOBAR_POLYGONS,
  INDIA_MAINLAND_POLYGON,
  INDIA_MAP_PROJECTION,
  LAKSHADWEEP_POLYGONS,
  LngLat,
  MapBounds2D,
  getIndiaMapBounds2D,
  latLngToMapWorld,
  latLngToShapeXY,
} from '../../data/indiaMapCoords';
import { ADVENTURE_HUBS, HubLocation } from '../../data/adventures';
import { CanvasLoadingFallback, SceneErrorBoundary } from './SceneErrorBoundary';

interface IndiaMap3DProps {
  selectedHubId: string | null;
  onSelectHub: (hub: HubLocation) => void;
  resetTrigger: number;
  pausedMotion: boolean;
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(-1.35, 10.6, 10.6);
const DEFAULT_CAMERA_TARGET = new THREE.Vector3(-1.45, 0.0, 0.35);

/**
 * Normalizes ExtrudeGeometry UVs into [0, 1] across India's geographic bounding box
 * so our procedural matte topography CanvasTexture aligns cleanly across mainland + islands.
 */
function createExtrudedLandmassGeometry(
  polygon: readonly LngLat[],
  bounds: MapBounds2D,
  depth: number,
  bevelThickness = 0.045
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  polygon.forEach(([lng, lat], idx) => {
    const [x, y] = latLngToShapeXY(lat, lng);
    if (idx === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.032,
    bevelThickness,
    curveSegments: 4,
  });

  const posAttr = geometry.attributes.position;
  const uvAttr = geometry.attributes.uv;
  const spanX = bounds.maxX - bounds.minX || 1;
  const spanY = bounds.maxY - bounds.minY || 1;

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const u = THREE.MathUtils.clamp((x - bounds.minX) / spanX, 0, 1);
    const v = THREE.MathUtils.clamp((y - bounds.minY) / spanY, 0, 1);
    uvAttr.setXY(i, u, v);
  }
  uvAttr.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a daylight matte-clay geographic topography texture mapped in lat/lng space:
 * sage-emerald (#10B981 / #0D9488) across mainland & tropical coasts, warm desert sand
 * (#FDE68A) in Rajasthan/west, and crisp snow-white (#FFFFFF) on northern Himalayan peaks.
 */
function createIndiaTopographyTexture(bounds: MapBounds2D): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const spanX = bounds.maxX - bounds.minX;
  const spanY = bounds.maxY - bounds.minY;

  for (let py = 0; py < size; py++) {
    const v = 1 - py / (size - 1);
    const shapeY = bounds.minY + v * spanY;
    const lat = INDIA_MAP_PROJECTION.centerLat + shapeY / INDIA_MAP_PROJECTION.latScale;

    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const shapeX = bounds.minX + u * spanX;
      const lng = INDIA_MAP_PROJECTION.centerLng + shapeX / INDIA_MAP_PROJECTION.lngScale;

      const waveA = Math.sin(lng * 1.9 + lat * 1.4) * 0.5 + Math.cos(lng * 3.7 - lat * 2.9) * 0.3;
      const waveB = Math.sin(lng * 6.5 + lat * 5.2) * 0.2;
      const terrain = (waveA + waveB) * 0.5 + 0.5;

      // Base clay sage-teal (#10B981 <-> #0D9488)
      let r = THREE.MathUtils.lerp(13, 32, terrain);
      let g = THREE.MathUtils.lerp(148, 185, terrain);
      let b = THREE.MathUtils.lerp(136, 129, terrain);

      // Himalayan snow crown (Kashmir, Ladakh, HP, Uttarakhand, Sikkim, North Arunachal)
      const himalayaWest = Math.max(0, 1 - Math.hypot((lat - 34.4) / 3.8, (lng - 76.5) / 4.8));
      const himalayaCentral = Math.max(0, 1 - Math.hypot((lat - 30.8) / 2.2, (lng - 79.4) / 3.0));
      const himalayaEast = Math.max(0, 1 - Math.hypot((lat - 28.4) / 2.2, (lng - 93.2) / 4.5));
      const snowWeight = THREE.MathUtils.clamp(
        Math.max(himalayaWest * 1.18, himalayaCentral * 0.96, himalayaEast * 0.96) +
          (lat > 32.6 ? 0.36 : 0),
        0,
        1
      );

      // Thar Desert warm sand (#FDE68A -> rgb(253, 230, 138))
      const tharDist = Math.hypot((lat - 26.7) / 3.2, (lng - 71.2) / 3.3);
      const desertWeight = THREE.MathUtils.clamp(1 - tharDist, 0, 1);

      // Lush Northeast / Meghalaya / Western Ghats sage-emerald (#10B981)
      const neDist = Math.hypot((lat - 25.6) / 3.6, (lng - 92.6) / 4.2);
      const neWeight = THREE.MathUtils.clamp(1 - neDist, 0, 1);
      const southLush = THREE.MathUtils.clamp(
        1 - Math.hypot((lat - 12.2) / 5.4, (lng - 76.1) / 2.8),
        0,
        1
      );

      // Andaman & Lakshadweep deep teal (#0D9488)
      const islandWeight = THREE.MathUtils.clamp(
        Math.max(
          1 - Math.hypot((lat - 11.2) / 4.0, (lng - 93.0) / 1.8),
          1 - Math.hypot((lat - 10.2) / 2.6, (lng - 72.5) / 1.6)
        ),
        0,
        1
      );

      // Blend warm desert sand (#FDE68A)
      r = THREE.MathUtils.lerp(r, 253, desertWeight * 0.92);
      g = THREE.MathUtils.lerp(g, 230, desertWeight * 0.92);
      b = THREE.MathUtils.lerp(b, 138, desertWeight * 0.92);

      // Blend sage-emerald lush regions (#10B981)
      const lushWeight = Math.max(neWeight, southLush);
      r = THREE.MathUtils.lerp(r, 16, lushWeight * 0.65);
      g = THREE.MathUtils.lerp(g, 185, lushWeight * 0.65);
      b = THREE.MathUtils.lerp(b, 129, lushWeight * 0.65);

      // Blend island coastal teal (#0D9488)
      r = THREE.MathUtils.lerp(r, 13, islandWeight * 0.85);
      g = THREE.MathUtils.lerp(g, 148, islandWeight * 0.85);
      b = THREE.MathUtils.lerp(b, 136, islandWeight * 0.85);

      // Blend snow-white northern Himalayan crown (#FFFFFF)
      r = THREE.MathUtils.lerp(r, 255, snowWeight * 0.96);
      g = THREE.MathUtils.lerp(g, 255, snowWeight * 0.96);
      b = THREE.MathUtils.lerp(b, 255, snowWeight * 0.96);

      // Subtle architectural latitude/longitude hairline overlay
      const latLine = Math.abs((lat % 2) - 1) > 0.972;
      const lngLine = Math.abs((lng % 2) - 1) > 0.972;
      if (latLine || lngLine) {
        r = THREE.MathUtils.lerp(r, 255, 0.25);
        g = THREE.MathUtils.lerp(g, 255, 0.25);
        b = THREE.MathUtils.lerp(b, 255, 0.25);
      }

      const idx = (py * size + px) * 4;
      data[idx] = Math.min(255, Math.max(0, r));
      data[idx + 1] = Math.min(255, Math.max(0, g));
      data[idx + 2] = Math.min(255, Math.max(0, b));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);

  // Subtle pale coastal-blue river paths (Ganga & Brahmaputra)
  const plotRiver = (points: [number, number][], color: string, width: number) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    points.forEach(([lng, lat], i) => {
      const [sx, sy] = latLngToShapeXY(lat, lng);
      const u = (sx - bounds.minX) / spanX;
      const v = (sy - bounds.minY) / spanY;
      const px = u * size;
      const py = (1 - v) * size;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.restore();
  };

  plotRiver(
    [
      [78.9, 30.9],
      [78.27, 30.08],
      [80.3, 26.4],
      [83.0, 25.3],
      [85.1, 25.6],
      [88.1, 24.5],
      [88.2, 22.1],
    ],
    'rgba(224, 242, 254, 0.72)',
    5
  );
  plotRiver(
    [
      [95.2, 28.4],
      [93.9, 27.0],
      [91.7, 26.2],
      [89.9, 25.8],
    ],
    'rgba(224, 242, 254, 0.65)',
    4
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createOutlineGeometry(polygon: readonly LngLat[], yHeight: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = polygon.map(([lng, lat]) => {
    const [x, y, z] = latLngToMapWorld(lat, lng, yHeight);
    return new THREE.Vector3(x, y, z);
  });
  const [firstLng, firstLat] = polygon[0];
  const [fx, fy, fz] = latLngToMapWorld(firstLat, firstLng, yHeight);
  pts.push(new THREE.Vector3(fx, fy, fz));
  return new THREE.BufferGeometry().setFromPoints(pts);
}

/**
 * Subtle coastal teal-blue architectural grid (#94C5D8 at 0.25 opacity) on the sunlit ocean plane.
 */
function ArchitecturalOceanGrid() {
  const gridObj = useMemo(() => {
    const size = 28;
    const divisions = 34;
    const half = size / 2;
    const step = size / divisions;
    const vertices: number[] = [];

    for (let i = 0; i <= divisions; i++) {
      const k = -half + i * step;
      vertices.push(-half, 0, k, half, 0, k);
      vertices.push(k, 0, -half, k, 0, half);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    const mat = new THREE.LineBasicMaterial({
      color: '#94C5D8',
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
    });
    return new THREE.LineSegments(geo, mat);
  }, []);

  useEffect(() => {
    return () => {
      gridObj.geometry.dispose();
      (gridObj.material as THREE.Material).dispose();
    };
  }, [gridObj]);

  return <primitive object={gridObj} position={[0, 0.046, 0]} renderOrder={-1} />;
}

const OCEAN_PLANE_SIZE = 34;
const COAST_MASK_HALF_SIZE = 8.5;

/**
 * Bakes a 1024x1024 procedural coastal distance & interior mask texture from local
 * India mainland, Andaman & Nicobar, and Lakshadweep polygon coordinates:
 * - R: wide shallow coastal shelf falloff (turquoise transition)
 * - G: tight shoreline surf & ambient depth shadow band
 * - B: crisp interior land mask (suppresses interior under landmass)
 */
function createCoastalMaskTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const texSize = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = texSize;
  canvas.height = texSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, texSize, texSize);

  const allPolygons: readonly (readonly (readonly [number, number])[])[] = [
    INDIA_MAINLAND_POLYGON,
    ...ANDAMAN_NICOBAR_POLYGONS,
    ...LAKSHADWEEP_POLYGONS,
  ];

  const span = COAST_MASK_HALF_SIZE * 2;
  const tracePolygons = () => {
    ctx.beginPath();
    for (const poly of allPolygons) {
      if (poly.length < 3) continue;
      for (let i = 0; i < poly.length; i += 1) {
        const [lng, lat] = poly[i];
        const [sx, sy] = latLngToShapeXY(lat, lng);
        const cx = (sx / span + 0.5) * texSize;
        const cy = (0.5 - sy / span) * texSize;
        if (i === 0) {
          ctx.moveTo(cx, cy);
        } else {
          ctx.lineTo(cx, cy);
        }
      }
      ctx.closePath();
    }
  };

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.globalCompositeOperation = 'lighter';

  // Red channel: broad shallow coastal shelf (~1.15 world units offshore)
  const shelfWidths = [138, 102, 72, 46, 25, 11];
  ctx.strokeStyle = 'rgba(255, 0, 0, 0.18)';
  for (const lw of shelfWidths) {
    ctx.lineWidth = lw;
    tracePolygons();
    ctx.stroke();
  }
  ctx.fillStyle = 'rgb(255, 0, 0)';
  tracePolygons();
  ctx.fill();

  // Green channel: tight surf & coastal shadow band (~0.42 world units offshore)
  const surfWidths = [52, 38, 26, 17, 10, 5];
  ctx.strokeStyle = 'rgba(0, 255, 0, 0.20)';
  for (const lw of surfWidths) {
    ctx.lineWidth = lw;
    tracePolygons();
    ctx.stroke();
  }
  ctx.fillStyle = 'rgb(0, 255, 0)';
  tracePolygons();
  ctx.fill();

  // Blue channel: landmass interior mask (excludes ocean foam inside terrain footprint)
  ctx.fillStyle = 'rgb(0, 0, 255)';
  tracePolygons();
  ctx.fill();

  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

const OCEAN_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec3 vWaveNormal;
  varying float vWaveHeight;
  varying float vWaveEnvelope;

  float gerstnerWave(vec2 p, vec2 dir, float freq, float speed, float amp, float t, inout vec2 grad) {
    float phase = dot(p, dir) * freq + t * speed;
    float s = sin(phase);
    float c = cos(phase);
    grad += dir * (freq * amp * c);
    return amp * s;
  }

  void main() {
    vec3 displaced = position;
    // Map plane local XY to world XZ (Mesh rotation is [-PI/2, 0, 0])
    vec2 oceanXZ = vec2(position.x, -position.y);
    float radialDist = length(oceanXZ);
    float envelope = 1.0 - smoothstep(10.0, 15.8, radialDist);

    vec2 grad = vec2(0.0);
    float h = 0.0;
    h += gerstnerWave(oceanXZ, normalize(vec2(0.82, 0.57)), 0.95, 1.15, 0.0100, uTime, grad);
    h += gerstnerWave(oceanXZ, normalize(vec2(-0.52, 0.85)), 1.65, 1.45, 0.0065, uTime, grad);
    h += gerstnerWave(oceanXZ, normalize(vec2(0.35, -0.94)), 2.65, 1.85, 0.0038, uTime, grad);
    h += gerstnerWave(oceanXZ, normalize(vec2(-0.88, -0.47)), 4.10, 2.25, 0.0022, uTime, grad);

    h *= envelope;
    grad *= envelope;

    // Plane local +Z points along World +Y after [-PI/2, 0, 0] rotation
    displaced.z += h;

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vWaveNormal = normalize(vec3(-grad.x, 1.0, -grad.y));
    vWaveHeight = h;
    vWaveEnvelope = envelope;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const OCEAN_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHasCoastMask;
  uniform float uMaskHalfSize;
  uniform sampler2D tCoastMask;

  varying vec3 vWorldPos;
  varying vec3 vWaveNormal;
  varying float vWaveHeight;
  varying float vWaveEnvelope;

  void main() {
    float radialDist = length(vWorldPos.xz);
    float edgeAlpha = 1.0 - smoothstep(9.8, 16.2, radialDist);
    if (edgeAlpha < 0.004) discard;

    // Sample high-resolution coastal proximity mask covering India & archipelagos
    vec2 maskUv = vec2(
      vWorldPos.x / (uMaskHalfSize * 2.0) + 0.5,
      0.5 - vWorldPos.z / (uMaskHalfSize * 2.0)
    );
    float inMaskBounds =
      step(0.002, maskUv.x) * step(maskUv.x, 0.998) *
      step(0.002, maskUv.y) * step(maskUv.y, 0.998) *
      uHasCoastMask;
    vec4 coastSample = texture2D(tCoastMask, clamp(maskUv, 0.001, 0.999)) * inMaskBounds;

    float shallowShelf = coastSample.r;
    float surfZone = coastSample.g;
    float landInside = coastSample.b;

    // Micro-ripple normal perturbation for organic water shimmer & sunlight glints
    vec2 p = vWorldPos.xz;
    float mx = cos(p.x * 6.8 + p.y * 3.1 + uTime * 2.1) * 0.026
             + cos(p.x * 11.4 - p.y * 5.7 - uTime * 2.7) * 0.016;
    float mz = sin(p.y * 7.2 - p.x * 2.9 - uTime * 1.9) * 0.026
             + sin(p.y * 12.1 + p.x * 4.8 + uTime * 2.5) * 0.016;
    vec3 N = normalize(vWaveNormal + vec3(mx, 0.0, mz) * vWaveEnvelope);

    // Match top-left daylight studio key light [-8, 14, 6]
    vec3 lightDir = normalize(vec3(-8.0, 14.0, 6.0));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 halfDir = normalize(lightDir + viewDir);

    // Soft daylight ocean palette: shallow coastal turquoise -> cerulean mist sea
    vec3 deepCerulean = vec3(0.616, 0.827, 0.902); // #9DD3E6
    vec3 midTurquoise = vec3(0.486, 0.776, 0.851); // #7CC6D9
    vec3 shallowAqua  = vec3(0.357, 0.702, 0.800); // #5BB3CC
    vec3 skyMist      = vec3(0.902, 0.953, 0.969); // #E6F3F7

    vec3 waterColor = mix(deepCerulean, midTurquoise, smoothstep(0.05, 0.56, shallowShelf));
    waterColor = mix(waterColor, shallowAqua, smoothstep(0.42, 0.92, shallowShelf) * 0.76);

    // Subtle wave height tonal lift & wrap lighting
    float diffuse = max(dot(N, lightDir), 0.0);
    float crestLift = smoothstep(-0.016, 0.018, vWaveHeight);
    waterColor = mix(waterColor * 0.95, waterColor * 1.04, 0.45 * crestLift + 0.55 * diffuse);

    // Subtle sunlit water caustics shimmer, slightly richer in coastal shallows
    float c1 = sin(p.x * 4.8 + uTime * 1.25) * sin(p.y * 4.6 - uTime * 1.05);
    float c2 = sin((p.x + p.y) * 3.9 - uTime * 0.95);
    float caustic = pow(clamp(0.5 + 0.5 * (c1 * 0.6 + c2 * 0.4), 0.0, 1.0), 3.0);
    float causticStrength = mix(0.055, 0.145, shallowShelf) * vWaveEnvelope;
    waterColor += vec3(0.878, 0.969, 0.980) * caustic * causticStrength;

    // Gentle grazing sky reflection
    float fresnel = pow(1.0 - max(dot(N, viewDir), 0.0), 3.2);
    waterColor = mix(waterColor, vec3(0.918, 0.965, 0.980), fresnel * 0.24 * vWaveEnvelope);

    // Specular sunlight glints
    float specBase = max(dot(N, halfDir), 0.0);
    float softGlint = pow(specBase, 42.0) * 0.18;
    float crispSparkle = smoothstep(0.925, 0.986, pow(specBase, 26.0)) * 0.44 * vWaveEnvelope;
    waterColor += vec3(1.0, 0.992, 0.965) * (softGlint + crispSparkle);

    // Soft coastal ambient depth shadow hugging extruded terrain base
    float coastAO = smoothstep(0.54, 0.98, surfZone);
    waterColor = mix(waterColor, vec3(0.070, 0.360, 0.400), coastAO * 0.30);

    // Animated outward-pulsing coastal shoreline foam & surf ripples
    float oceanMask = 1.0 - smoothstep(0.74, 0.98, landInside);
    float shoreNoise = 0.5 + 0.5 * sin(p.x * 4.1 + uTime * 0.8) * cos(p.y * 4.5 - uTime * 0.65);
    float distFromShore = clamp(1.0 - surfZone, 0.0, 1.0);
    float rippleWave = sin(distFromShore * 29.0 - uTime * 2.15 + shoreNoise * 1.45);
    float outerSurf = smoothstep(0.56, 0.91, rippleWave)
                    * smoothstep(0.10, 0.52, surfZone)
                    * smoothstep(0.95, 0.48, surfZone)
                    * 0.56;
    float tidePulse = 0.055 * sin(uTime * 1.65 + p.x * 1.25 + p.y * 1.15);
    float innerFoam = smoothstep(0.68 + tidePulse, 0.92 + tidePulse, surfZone)
                    * (0.64 + 0.36 * shoreNoise);
    float foamAmount = clamp((innerFoam * 0.72 + outerSurf * 0.66) * oceanMask, 0.0, 0.88);
    vec3 foamColor = mix(vec3(0.878, 0.969, 0.980), vec3(1.0), innerFoam);
    waterColor = mix(waterColor, foamColor, foamAmount);

    // Delicate translucent white crest shimmer on taller offshore waves
    float crestWhitecap = smoothstep(0.011, 0.020, vWaveHeight)
                        * smoothstep(0.36, 0.85, shoreNoise)
                        * vWaveEnvelope
                        * (1.0 - shallowShelf * 0.5);
    waterColor = mix(waterColor, vec3(1.0), crestWhitecap * 0.22);

    // Seamless blend into outer sunlit sky-mist backdrop (zero hard edges)
    float outerColorFade = smoothstep(8.2, 15.6, radialDist);
    waterColor = mix(waterColor, skyMist, outerColorFade * 0.78);

    gl_FragColor = vec4(waterColor, edgeAlpha * 0.95);
  }
`;

/**
 * 100% procedural GPU-animated 3D sunlit ocean surrounding India, Andaman & Nicobar,
 * and Lakshadweep with multi-octave rolling waves, coastal depth shadow, and shoreline foam.
 */
function SunlitOcean3D({ paused }: { paused: boolean }) {
  const timeRef = React.useRef(0);
  const coastMaskTexture = React.useMemo(() => createCoastalMaskTexture(), []);

  const oceanMaterial = React.useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uHasCoastMask: { value: coastMaskTexture ? 1.0 : 0.0 },
        uMaskHalfSize: { value: COAST_MASK_HALF_SIZE },
        tCoastMask: { value: coastMaskTexture },
      },
      vertexShader: OCEAN_VERTEX_SHADER,
      fragmentShader: OCEAN_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true,
    });
  }, [coastMaskTexture]);

  React.useEffect(() => {
    return () => {
      oceanMaterial.dispose();
    };
  }, [oceanMaterial]);

  React.useEffect(() => {
    return () => {
      coastMaskTexture?.dispose();
    };
  }, [coastMaskTexture]);

  useFrame((_, delta) => {
    if (!paused) {
      timeRef.current += Math.min(delta, 0.05);
    }
    oceanMaterial.uniforms.uTime.value = timeRef.current;
  });

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.018, 0]}
      renderOrder={-2}
      material={oceanMaterial}
    >
      <planeGeometry args={[OCEAN_PLANE_SIZE, OCEAN_PLANE_SIZE, 128, 128]} />
    </mesh>
  );
}

interface PeakSpec {
  pos: [number, number, number];
  scale: [number, number, number];
  rotY: number;
}

const HIMALAYAN_PEAKS_LAT_LNG: readonly { lat: number; lng: number; h: number; r: number }[] = [
  { lat: 35.8, lng: 76.2, h: 0.48, r: 0.28 },
  { lat: 35.1, lng: 74.9, h: 0.44, r: 0.25 },
  { lat: 34.4, lng: 77.7, h: 0.52, r: 0.3 },
  { lat: 33.8, lng: 76.3, h: 0.42, r: 0.24 },
  { lat: 33.1, lng: 78.2, h: 0.38, r: 0.22 },
  { lat: 32.3, lng: 77.1, h: 0.4, r: 0.23 },
  { lat: 31.3, lng: 78.2, h: 0.39, r: 0.22 },
  { lat: 30.7, lng: 79.6, h: 0.43, r: 0.24 },
  { lat: 27.8, lng: 88.4, h: 0.36, r: 0.19 },
  { lat: 28.4, lng: 94.3, h: 0.38, r: 0.23 },
  { lat: 28.9, lng: 95.8, h: 0.34, r: 0.2 },
];

function HimalayanPeaks() {
  const peaks = useMemo<PeakSpec[]>(() => {
    const baseTop = INDIA_MAP_PROJECTION.extrudeDepth + 0.04;
    return HIMALAYAN_PEAKS_LAT_LNG.map((p, idx) => {
      const [x, y, z] = latLngToMapWorld(p.lat, p.lng, baseTop + p.h * 0.45);
      return {
        pos: [x, y, z],
        scale: [p.r, p.h, p.r],
        rotY: idx * 0.9,
      };
    });
  }, []);

  return (
    <group>
      {peaks.map((peak, idx) => (
        <mesh key={idx} position={peak.pos} scale={peak.scale} rotation={[0, peak.rotY, 0]}>
          <coneGeometry args={[1, 1, 5]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.72} metalness={0.04} flatShading />
        </mesh>
      ))}
    </group>
  );
}

interface CloudClusterSpec {
  baseX: number;
  y: number;
  baseZ: number;
  speed: number;
  scale: number;
  phase: number;
}

function FloatingClouds({ paused }: { paused: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const clouds = useMemo<CloudClusterSpec[]>(
    () => [
      { baseX: -2.4, y: 1.65, baseZ: -2.2, speed: 0.16, scale: 0.72, phase: 0.4 },
      { baseX: 1.4, y: 1.9, baseZ: -1.6, speed: 0.12, scale: 0.88, phase: 1.8 },
      { baseX: -0.6, y: 1.5, baseZ: 1.8, speed: 0.19, scale: 0.65, phase: 3.1 },
      { baseX: 3.1, y: 1.7, baseZ: 0.7, speed: 0.14, scale: 0.78, phase: 4.5 },
      { baseX: -3.2, y: 1.75, baseZ: 0.3, speed: 0.11, scale: 0.6, phase: 2.3 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (paused || !groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const spec = clouds[idx];
      if (!spec) return;
      child.position.x = spec.baseX + Math.sin(t * spec.speed + spec.phase) * 0.75;
      child.position.y = spec.y + Math.cos(t * spec.speed * 1.4 + spec.phase) * 0.08;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={[c.baseX, c.y, c.baseZ]} scale={c.scale}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.32, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.7} depthWrite={false} />
          </mesh>
          <mesh position={[0.26, -0.04, 0.06]}>
            <sphereGeometry args={[0.24, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.62} depthWrite={false} />
          </mesh>
          <mesh position={[-0.24, -0.05, -0.04]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.62} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface HubBeaconPinProps {
  hub: HubLocation;
  isSelected: boolean;
  paused: boolean;
  onSelect: (hub: HubLocation) => void;
}

function HubBeaconPin({ hub, isSelected, paused, onSelect }: HubBeaconPinProps) {
  const [hovered, setHovered] = useState(false);
  const headRef = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const secondRingRef = useRef<THREE.Mesh>(null);

  const worldPos = useMemo(
    () =>
      latLngToMapWorld(
        hub.coordinates.lat,
        hub.coordinates.lng,
        INDIA_MAP_PROJECTION.extrudeDepth + 0.055
      ),
    [hub.coordinates.lat, hub.coordinates.lng]
  );

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    if (paused) return;
    const t = clock.getElapsedTime();
    if (headRef.current) {
      const bob = Math.sin(t * 2.6 + hub.coordinates.lng) * 0.04;
      headRef.current.position.y = (isSelected ? 0.64 : 0.48) + bob;
      headRef.current.rotation.y = t * (isSelected ? 1.8 : 0.9);
    }
    if (pulseRingRef.current) {
      const cycle = (t * (isSelected ? 1.4 : 0.85) + hub.coordinates.lat * 0.1) % 1;
      const s = 1 + cycle * (isSelected ? 2.4 : 1.5);
      pulseRingRef.current.scale.set(s, s, 1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * (isSelected ? 0.72 : 0.45);
    }
    if (secondRingRef.current && isSelected) {
      const cycle2 = (t * 1.4 + 0.5) % 1;
      const s2 = 1 + cycle2 * 2.4;
      secondRingRef.current.scale.set(s2, s2, 1);
      const mat2 = secondRingRef.current.material as THREE.MeshBasicMaterial;
      mat2.opacity = (1 - cycle2) * 0.55;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(hub);
  };

  // High-contrast muted terracotta (#C84B31), switching to Obsidian Charcoal (#111827) when selected
  const pinColor = isSelected ? '#111827' : '#C84B31';
  const activeScale = isSelected ? 1.28 : hovered ? 1.15 : 1;

  return (
    <group position={worldPos}>
      {/* Crisp white inner ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <ringGeometry args={[0.06, 0.105, 24]} />
        <meshBasicMaterial color="#FFFFFF" side={THREE.DoubleSide} />
      </mesh>

      {/* Ground center dot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[0.06, 20]} />
        <meshBasicMaterial color={pinColor} />
      </mesh>

      {/* Primary pulsing ring */}
      <mesh ref={pulseRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.017, 0]}>
        <ringGeometry args={[0.11, 0.15, 28]} />
        <meshBasicMaterial color={pinColor} transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>

      {/* Secondary selection pulse ring */}
      {isSelected && (
        <mesh ref={secondRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]}>
          <ringGeometry args={[0.13, 0.17, 28]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Clean architectural stem */}
      <mesh position={[0, isSelected ? 0.28 : 0.21, 0]}>
        <cylinderGeometry args={[0.018, 0.032, isSelected ? 0.52 : 0.4, 10]} />
        <meshStandardMaterial color={pinColor} roughness={0.35} metalness={0.15} />
      </mesh>

      {/* Sculpted diamond beacon head */}
      <mesh ref={headRef} position={[0, isSelected ? 0.64 : 0.48, 0]} scale={activeScale}>
        <octahedronGeometry args={[0.135, 0]} />
        <meshStandardMaterial color={pinColor} roughness={0.28} metalness={0.18} />
      </mesh>

      {/* Generous invisible pointer hit cylinder for effortless pin clicking */}
      <mesh
        position={[0, 0.36, 0]}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
      >
        <cylinderGeometry args={[0.28, 0.28, 0.85, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Frosted white glass HTML label shown on hover or selection */}
      {(hovered || isSelected) && (
        <Html
          position={[0, isSelected ? 0.96 : 0.8, 0]}
          center
          zIndexRange={[4, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-full border border-white/15 bg-[rgba(15,24,30,0.88)] px-3 py-1 text-[11px] font-bold text-[#F8FAFC] shadow-lg backdrop-blur-md">
            <span
              className="mr-1.5 inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: pinColor }}
            />
            {hub.name}
            <span className="ml-1.5 font-mono text-[10px] font-semibold text-[#94A3B8]">
              {hub.code}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}

interface CameraRigProps {
  selectedHub: HubLocation | null;
  resetTrigger: number;
  pausedMotion: boolean;
}

function CameraRig({ selectedHub, resetTrigger, pausedMotion }: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<React.ElementRef<typeof OrbitControls>>(null);
  const isFlyingRef = useRef(false);
  const goalCamRef = useRef(DEFAULT_CAMERA_POS.clone());
  const goalTargetRef = useRef(DEFAULT_CAMERA_TARGET.clone());
  const prevSelectionRef = useRef<string | null>(null);
  const prevResetRef = useRef<number>(resetTrigger);

  useEffect(() => {
    if (resetTrigger !== prevResetRef.current) {
      prevResetRef.current = resetTrigger;
      goalCamRef.current.copy(DEFAULT_CAMERA_POS);
      goalTargetRef.current.copy(DEFAULT_CAMERA_TARGET);
      isFlyingRef.current = true;
      prevSelectionRef.current = selectedHub?.id ?? null;
      return;
    }

    const nextId = selectedHub?.id ?? null;
    if (nextId !== prevSelectionRef.current) {
      prevSelectionRef.current = nextId;
      if (selectedHub) {
        const [tx, ty, tz] = latLngToMapWorld(
          selectedHub.coordinates.lat,
          selectedHub.coordinates.lng,
          INDIA_MAP_PROJECTION.extrudeDepth + 0.1
        );
        goalTargetRef.current.set(tx, ty, tz);
        goalCamRef.current.set(
          tx + selectedHub.cameraZoomOffset[0],
          ty + selectedHub.cameraZoomOffset[1],
          tz + selectedHub.cameraZoomOffset[2]
        );
      } else {
        goalCamRef.current.copy(DEFAULT_CAMERA_POS);
        goalTargetRef.current.copy(DEFAULT_CAMERA_TARGET);
      }
      isFlyingRef.current = true;
    }
  }, [selectedHub, resetTrigger]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isFlyingRef.current) return;

    if (pausedMotion) {
      camera.position.copy(goalCamRef.current);
      controls.target.copy(goalTargetRef.current);
      controls.update();
      isFlyingRef.current = false;
      return;
    }

    const alpha = 1 - Math.exp(-4.4 * Math.min(delta, 0.05));
    camera.position.lerp(goalCamRef.current, alpha);
    controls.target.lerp(goalTargetRef.current, alpha);
    controls.update();

    if (
      camera.position.distanceTo(goalCamRef.current) < 0.03 &&
      controls.target.distanceTo(goalTargetRef.current) < 0.03
    ) {
      camera.position.copy(goalCamRef.current);
      controls.target.copy(goalTargetRef.current);
      controls.update();
      isFlyingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI / 2.25}
      minDistance={2.8}
      maxDistance={15.5}
      enablePan
      panSpeed={0.6}
      rotateSpeed={0.68}
      zoomSpeed={0.8}
      target={[DEFAULT_CAMERA_TARGET.x, DEFAULT_CAMERA_TARGET.y, DEFAULT_CAMERA_TARGET.z]}
      onStart={() => {
        isFlyingRef.current = false;
      }}
    />
  );
}

function IndiaMapSceneContent({
  selectedHubId,
  onSelectHub,
  resetTrigger,
  pausedMotion,
}: IndiaMap3DProps) {
  const bounds = useMemo(() => getIndiaMapBounds2D(), []);

  const mainlandGeometry = useMemo(
    () =>
      createExtrudedLandmassGeometry(
        INDIA_MAINLAND_POLYGON,
        bounds,
        INDIA_MAP_PROJECTION.extrudeDepth
      ),
    [bounds]
  );

  const islandGeometries = useMemo(() => {
    return [...ANDAMAN_NICOBAR_POLYGONS, ...LAKSHADWEEP_POLYGONS].map((poly) =>
      createExtrudedLandmassGeometry(poly, bounds, INDIA_MAP_PROJECTION.extrudeDepth * 0.72, 0.025)
    );
  }, [bounds]);

  const outlineObjects = useMemo(() => {
    const lineMat = new THREE.LineBasicMaterial({
      color: '#0F766E',
      transparent: true,
      opacity: 0.45,
    });
    const mainGeo = createOutlineGeometry(
      INDIA_MAINLAND_POLYGON,
      INDIA_MAP_PROJECTION.extrudeDepth + 0.055
    );
    const mainLine = new THREE.Line(mainGeo, lineMat);
    const islandLines = [...ANDAMAN_NICOBAR_POLYGONS, ...LAKSHADWEEP_POLYGONS].map((poly) => {
      const geo = createOutlineGeometry(poly, INDIA_MAP_PROJECTION.extrudeDepth * 0.72 + 0.035);
      return new THREE.Line(geo, lineMat);
    });
    return { mainLine, islandLines, lineMat };
  }, []);

  const topoTexture = useMemo(() => createIndiaTopographyTexture(bounds), [bounds]);

  const materials = useMemo(() => {
    const topMat = new THREE.MeshStandardMaterial({
      map: topoTexture,
      roughness: 0.82,
      metalness: 0.04,
    });
    const sideMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0F766E'),
      roughness: 0.65,
      metalness: 0.1,
    });
    return [topMat, sideMat];
  }, [topoTexture]);

  useEffect(() => {
    return () => {
      mainlandGeometry.dispose();
      islandGeometries.forEach((g) => g.dispose());
      outlineObjects.mainLine.geometry.dispose();
      outlineObjects.islandLines.forEach((l) => l.geometry.dispose());
      outlineObjects.lineMat.dispose();
      topoTexture.dispose();
      materials.forEach((m) => m.dispose());
    };
  }, [mainlandGeometry, islandGeometries, outlineObjects, topoTexture, materials]);

  const selectedHub = useMemo(
    () => ADVENTURE_HUBS.find((h) => h.id === selectedHubId) ?? null,
    [selectedHubId]
  );

  return (
    <>
      <fog attach="fog" args={['#CEE6F2', 19, 36]} />

      {/* Daylight Architectural Studio Lighting */}
      <ambientLight intensity={1.1} color="#FFFFFF" />
      <directionalLight position={[-8, 14, 6]} intensity={1.6} color="#FFFDF7" />
      <hemisphereLight args={['#FFFFFF', '#BAE6FD', 0.9]} />

      {/* Procedural animated 3D sunlit ocean + coastal shoreline surf + subtle chart grid */}
      <SunlitOcean3D paused={pausedMotion} />
      <ArchitecturalOceanGrid />

      {/* Subtle coastal compass rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.047, -0.2]} renderOrder={-1}>
        <ringGeometry args={[5.9, 5.93, 72]} />
        <meshBasicMaterial color="#94C5D8" transparent opacity={0.14} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.047, -0.2]} renderOrder={-1}>
        <ringGeometry args={[7.4, 7.425, 72]} />
        <meshBasicMaterial color="#94C5D8" transparent opacity={0.10} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Extruded 3D Map of India Mainland */}
      <mesh
        geometry={mainlandGeometry}
        material={materials}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
      />

      {/* Extruded Andaman & Nicobar + Lakshadweep Islands */}
      {islandGeometries.map((geo, idx) => (
        <mesh
          key={idx}
          geometry={geo}
          material={materials}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
        />
      ))}

      {/* Subtle deep teal coastline edges */}
      <primitive object={outlineObjects.mainLine} />
      {outlineObjects.islandLines.map((lineObj, idx) => (
        <primitive key={`io-${idx}`} object={lineObj} />
      ))}

      {/* Crisp snow-white 3D Himalayan peaks */}
      <HimalayanPeaks />

      {/* Soft white volumetric clouds */}
      <FloatingClouds paused={pausedMotion} />

      {/* 8 Unified Sunset Orange / Deep Teal Adventure Hub Beacon Pins */}
      {ADVENTURE_HUBS.map((hub) => (
        <HubBeaconPin
          key={hub.id}
          hub={hub}
          isSelected={hub.id === selectedHubId}
          paused={pausedMotion}
          onSelect={onSelectHub}
        />
      ))}

      <CameraRig
        selectedHub={selectedHub}
        resetTrigger={resetTrigger}
        pausedMotion={pausedMotion}
      />
    </>
  );
}

export function IndiaMap3D(props: IndiaMap3DProps) {
  return (
    <SceneErrorBoundary sceneName="India 3D Map">
      <React.Suspense fallback={<CanvasLoadingFallback label="Rendering Daylight 3D Map of India..." />}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [-1.35, 10.6, 10.6], fov: 44, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          className="h-full w-full"
        >
          <IndiaMapSceneContent {...props} />
        </Canvas>
      </React.Suspense>
    </SceneErrorBoundary>
  );
}
