export type LngLat = readonly [lng: number, lat: number];

export const INDIA_MAP_PROJECTION = {
  centerLng: 82.0,
  centerLat: 22.0,
  latScale: 0.34,
  // cos(22 deg) ~ 0.9272 to preserve geographic aspect ratio across India
  lngScale: 0.34 * 0.9272,
  extrudeDepth: 0.42,
} as const;

export interface MapBounds2D {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/**
 * Converts geographic coordinates [lat, lng] into 2D THREE.Shape coordinates (shapeX, shapeY).
 */
export function latLngToShapeXY(lat: number, lng: number): [number, number] {
  const x = (lng - INDIA_MAP_PROJECTION.centerLng) * INDIA_MAP_PROJECTION.lngScale;
  const y = (lat - INDIA_MAP_PROJECTION.centerLat) * INDIA_MAP_PROJECTION.latScale;
  return [x, y];
}

/**
 * Converts geographic coordinates [lat, lng] into Three.js 3D world coordinates
 * after the extruded map shape is rotated by [-Math.PI / 2, 0, 0].
 */
export function latLngToMapWorld(
  lat: number,
  lng: number,
  elevationOffset = INDIA_MAP_PROJECTION.extrudeDepth + 0.06
): [number, number, number] {
  const [shapeX, shapeY] = latLngToShapeXY(lat, lng);
  return [shapeX, elevationOffset, -shapeY];
}

/**
 * Simplified, self-intersection-free clockwise polygon of India's mainland [lng, lat].
 * Traces Gujarat -> Rajasthan -> Punjab -> Kashmir/Ladakh -> Himalayas -> Northeast -> East Coast -> Kanyakumari -> West Coast.
 */
export const INDIA_MAINLAND_POLYGON: readonly LngLat[] = [
  // Gujarat (Kutch & Western Tip)
  [68.25, 23.68],
  [68.92, 23.86],
  [69.72, 24.30],
  [71.05, 24.42],
  [71.15, 24.80],
  // Rajasthan (Thar Desert)
  [70.45, 25.75],
  [69.52, 26.85],
  [70.35, 27.65],
  [72.25, 28.45],
  [73.58, 29.75],
  // Punjab & Jammu
  [74.55, 30.80],
  [74.85, 31.65],
  [75.20, 32.35],
  [74.45, 32.85],
  [73.85, 33.75],
  // Kashmir & Ladakh Northern Crown
  [73.75, 34.45],
  [74.30, 34.95],
  [73.90, 35.75],
  [74.80, 36.85],
  [76.10, 37.05],
  [77.60, 36.60],
  [79.10, 35.85],
  [79.75, 34.80],
  [78.95, 33.70],
  [79.05, 32.60],
  // Himachal Pradesh & Uttarakhand
  [78.70, 31.90],
  [78.90, 31.20],
  [80.20, 30.75],
  [81.00, 30.15],
  [80.10, 29.05],
  // Uttar Pradesh & Bihar (Nepal Border)
  [81.15, 28.35],
  [82.75, 27.70],
  [84.30, 27.45],
  [86.00, 26.65],
  [87.95, 26.55],
  // Sikkim & Darjeeling
  [88.05, 27.15],
  [88.15, 27.95],
  [88.85, 28.05],
  [88.90, 27.25],
  [88.80, 26.85],
  // Bhutan Border & Assam
  [89.85, 26.75],
  [91.50, 26.85],
  [92.10, 26.95],
  // Arunachal Pradesh
  [91.65, 27.60],
  [92.75, 27.95],
  [94.20, 28.80],
  [95.85, 29.25],
  [97.38, 28.15],
  [96.45, 27.25],
  // Nagaland, Manipur, Mizoram, Tripura, Meghalaya
  [95.30, 26.65],
  [94.70, 25.60],
  [94.35, 24.30],
  [93.45, 23.75],
  [93.15, 22.10],
  [92.35, 22.85],
  [92.20, 23.95],
  [91.25, 23.05],
  [91.20, 24.05],
  [92.35, 24.85],
  [91.80, 25.12],
  [90.10, 25.25],
  [89.85, 25.95],
  // West Bengal & Bangladesh Boundary
  [88.90, 26.35],
  [88.15, 25.35],
  [88.65, 24.15],
  [88.95, 22.70],
  [89.05, 21.75],
  // East Coast (Odisha, Andhra Pradesh, Tamil Nadu)
  [88.05, 21.65],
  [87.05, 21.50],
  [86.95, 20.65],
  [85.80, 19.75],
  [84.80, 19.15],
  [83.35, 17.70],
  [82.25, 16.95],
  [81.15, 15.85],
  [80.10, 15.10],
  [80.28, 13.08],
  [79.85, 11.95],
  [79.88, 10.30],
  [79.30, 9.28],
  [78.15, 8.80],
  [77.55, 8.08],
  // West Coast (Kerala, Karnataka, Goa, Maharashtra, Gujarat)
  [76.95, 8.48],
  [76.25, 9.95],
  [75.75, 11.25],
  [74.85, 12.90],
  [74.45, 14.40],
  [73.70, 15.48],
  [73.30, 16.98],
  [72.80, 18.95],
  [72.70, 20.40],
  [72.60, 21.65],
  [72.22, 22.15],
  [71.00, 20.90],
  [69.60, 21.65],
  [68.96, 22.24],
  [70.15, 22.75],
  [69.85, 23.02],
  [68.60, 23.25],
];

/**
 * Andaman & Nicobar Islands archipelago polygons [lng, lat].
 * Includes Havelock / Swaraj Dweep at ~[93.00, 11.98].
 */
export const ANDAMAN_NICOBAR_POLYGONS: readonly (readonly LngLat[])[] = [
  // North & Middle Andaman
  [
    [92.85, 13.55],
    [93.08, 13.25],
    [93.00, 12.60],
    [92.88, 12.35],
    [92.68, 12.75],
    [92.75, 13.30],
  ],
  // South Andaman
  [
    [92.65, 12.30],
    [92.82, 12.05],
    [92.78, 11.55],
    [92.58, 11.55],
    [92.55, 12.05],
  ],
  // Havelock Island (Swaraj Dweep) & Ritchie's Archipelago
  [
    [92.95, 12.16],
    [93.14, 12.02],
    [93.08, 11.82],
    [92.88, 11.88],
  ],
  // Little Andaman
  [
    [92.45, 10.92],
    [92.65, 10.85],
    [92.62, 10.52],
    [92.42, 10.58],
  ],
  // Car Nicobar
  [
    [92.72, 9.28],
    [92.89, 9.22],
    [92.84, 9.04],
    [92.67, 9.10],
  ],
  // Great Nicobar
  [
    [93.65, 7.25],
    [93.94, 7.12],
    [93.88, 6.72],
    [93.63, 6.84],
  ],
];

/**
 * Lakshadweep coral atoll islands off Kerala coast [lng, lat].
 */
export const LAKSHADWEEP_POLYGONS: readonly (readonly LngLat[])[] = [
  // North Atolls (Chetlat / Bitra)
  [
    [72.16, 11.54],
    [72.36, 11.46],
    [72.29, 11.27],
    [72.10, 11.35],
  ],
  // Central Atolls (Agatti / Kavaratti)
  [
    [72.52, 10.74],
    [72.74, 10.63],
    [72.66, 10.42],
    [72.46, 10.52],
  ],
  // Minicoy
  [
    [72.94, 8.40],
    [73.16, 8.33],
    [73.09, 8.13],
    [72.88, 8.21],
  ],
];

/**
 * Computes the overall 2D shape bounding box across mainland + islands for consistent UV mapping.
 */
export function getIndiaMapBounds2D(): MapBounds2D {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const allPolys = [
    INDIA_MAINLAND_POLYGON,
    ...ANDAMAN_NICOBAR_POLYGONS,
    ...LAKSHADWEEP_POLYGONS,
  ];

  for (const poly of allPolys) {
    for (const [lng, lat] of poly) {
      const [x, y] = latLngToShapeXY(lat, lng);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  return { minX, maxX, minY, maxY };
}
