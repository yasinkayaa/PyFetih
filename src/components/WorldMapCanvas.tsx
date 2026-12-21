import React, { useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { Minus, Plus, RotateCcw, Crosshair } from 'lucide-react';
import {
  COUNTRY_BY_ID,
  COUNTRY_BY_NUMERIC_ID,
  type WorldCountry,
} from '../data/worldCountries';
import type { TerritoryDoc } from '../types/game';
import { soundFx } from '../utils/sound';

interface WorldMapCanvasProps {
  territories: Record<string, TerritoryDoc>;
  currentUserId: string | null;
  selectedCountryId: string | null;
  neighborTargetIds: Set<string>;
  onSelectCountry: (countryId: string) => void;
  focusCountryId?: string | null;
}

const MAP_WIDTH = 1040;
const MAP_HEIGHT = 560;

interface CountryShape {
  country: WorldCountry;
  pathD: string;
  centroid: [number, number];
}

export const WorldMapCanvas: React.FC<WorldMapCanvasProps> = ({
  territories,
  currentUserId,
  selectedCountryId,
  neighborTargetIds,
  onSelectCountry,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const movedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const { playableShapes, backdropPaths, graticulePath, centroidById } = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<{ name: string }>;
    }>;
    const fc = feature(topology, topology.objects.countries) as unknown as FeatureCollection<
      Geometry,
      { name: string }
    >;

    const projection = geoNaturalEarth1()
      .scale(192)
      .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2 + 18]);

    const pathGen = geoPath(projection);
    const graticule = pathGen(geoGraticule10()) ?? '';

    const shapes: CountryShape[] = [];
    const backdrop: { key: string; d: string }[] = [];
    const centroids: Record<string, [number, number]> = {};

    for (let i = 0; i < fc.features.length; i++) {
      const f = fc.features[i] as Feature<Geometry, { name: string }> & { id?: string | number };
      const rawId = f.id !== undefined ? String(f.id).padStart(3, '0') : '';
      // Skip Antarctica for cleaner tactical map framing
      if (rawId === '010') continue;

      const d = pathGen(f);
      if (!d) continue;

      const matched = COUNTRY_BY_NUMERIC_ID[rawId];
      if (matched) {
        const c = pathGen.centroid(f);
        const safeCentroid: [number, number] =
          Number.isFinite(c[0]) && Number.isFinite(c[1]) ? [c[0], c[1]] : [MAP_WIDTH / 2, MAP_HEIGHT / 2];
        // Slight manual nudge for multi-part countries (USA, Russia, France, Canada)
        let adjusted = safeCentroid;
        if (matched.id === 'USA') adjusted = [245, 228];
        if (matched.id === 'FRA') adjusted = [513, 198];
        if (matched.id === 'RUS') adjusted = [700, 145];
        if (matched.id === 'CAN') adjusted = [240, 152];
        if (matched.id === 'NOR') adjusted = [533, 134];
        if (matched.id === 'IDN') adjusted = [825, 344];

        centroids[matched.id] = adjusted;
        shapes.push({
          country: matched,
          pathD: d,
          centroid: adjusted,
        });
      } else {
        backdrop.push({ key: `bg-${rawId || i}`, d });
      }
    }

    return {
      playableShapes: shapes,
      backdropPaths: backdrop,
      graticulePath: graticule,
      centroidById: centroids,
    };
  }, []);

  const selectedNeighbors = useMemo(() => {
    if (!selectedCountryId) return new Set<string>();
    const c = COUNTRY_BY_ID[selectedCountryId];
    return new Set(c?.neighbors ?? []);
  }, [selectedCountryId]);

  const connectionLines = useMemo(() => {
    if (!selectedCountryId) return [];
    const origin = COUNTRY_BY_ID[selectedCountryId];
    const originPos = centroidById[selectedCountryId];
    if (!origin || !originPos) return [];

    return origin.neighbors
      .map((nId) => {
        const targetPos = centroidById[nId];
        if (!targetPos) return null;
        // Avoid awkward wrap-around lines across full width (e.g. USA <-> RUS or JPN)
        const dx = Math.abs(originPos[0] - targetPos[0]);
        if (dx > MAP_WIDTH * 0.6) return null;
        return {
          key: `${selectedCountryId}-${nId}`,
          x1: originPos[0],
          y1: originPos[1],
          x2: targetPos[0],
          y2: targetPos[1],
          isSea: origin.seaRoutes?.includes(nId) ?? false,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [selectedCountryId, centroidById]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.22 : -0.22;
    setZoom((prev) => Math.max(1, Math.min(3.2, Number((prev + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    movedRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setTooltipPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      movedRef.current = true;
    }
    const maxOffset = 280 * zoom;
    setPan({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragStartRef.current.panX + dx)),
      y: Math.max(-maxOffset * 0.7, Math.min(maxOffset * 0.7, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const hoveredCountry = hoveredId ? COUNTRY_BY_ID[hoveredId] : null;
  const hoveredTerritory = hoveredId ? territories[hoveredId] : undefined;

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        setHoveredId(null);
        handlePointerUp();
      }}
      className={`relative w-full h-full min-h-[420px] bg-[#09121D] overflow-hidden select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Subtle ocean radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 48%, rgba(30, 58, 95, 0.24) 0%, rgba(9, 18, 29, 0.92) 100%)',
        }}
      />

      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="w-full h-full block"
        role="img"
        aria-label="PyFetih Dünya Fetih Haritası"
      >
        <g
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '50% 50%',
            transition: isDragging ? 'none' : 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Cartographic Graticule */}
          <path
            d={graticulePath}
            fill="none"
            stroke="#1E324B"
            strokeWidth={0.6}
            strokeOpacity={0.35}
          />

          {/* Non-playable landmass backdrop */}
          <g>
            {backdropPaths.map((bg) => (
              <path
                key={bg.key}
                d={bg.d}
                fill="#121E2E"
                stroke="#1C2C42"
                strokeWidth={0.5}
              />
            ))}
          </g>

          {/* 50 Playable World Territories */}
          <g>
            {playableShapes.map(({ country, pathD }) => {
              const territory = territories[country.id];
              const isOwned = Boolean(territory);
              const isMine = Boolean(currentUserId && territory?.ownerId === currentUserId);
              const isSelected = selectedCountryId === country.id;
              const isHovered = hoveredId === country.id;
              const isAttackableNeighbor =
                Boolean(currentUserId) && !isMine && neighborTargetIds.has(country.id);
              const isSelectedNeighbor = selectedNeighbors.has(country.id);

              const baseFill = isOwned ? territory.ownerColor : '#1D2F47';
              const fillOpacity = isSelected
                ? 1
                : isHovered
                  ? 0.95
                  : isOwned
                    ? 0.82
                    : isAttackableNeighbor
                      ? 0.9
                      : 0.72;

              let strokeColor = '#0A1320';
              let strokeWidth = 0.75;
              if (isSelected) {
                strokeColor = '#FBBF24';
                strokeWidth = 2.1 / Math.sqrt(zoom);
              } else if (isHovered) {
                strokeColor = '#F8FAFC';
                strokeWidth = 1.4 / Math.sqrt(zoom);
              } else if (isAttackableNeighbor) {
                strokeColor = '#F59E0B';
                strokeWidth = 1.1 / Math.sqrt(zoom);
              } else if (isSelectedNeighbor) {
                strokeColor = '#94A3B8';
                strokeWidth = 1 / Math.sqrt(zoom);
              }

              return (
                <path
                  key={country.id}
                  d={pathD}
                  fill={baseFill}
                  fillOpacity={fillOpacity}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  className="cursor-pointer transition-opacity duration-150"
                  onMouseEnter={() => setHoveredId(country.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === country.id ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (movedRef.current) return;
                    soundFx.playSelect();
                    onSelectCountry(country.id);
                  }}
                />
              );
            })}
          </g>

          {/* Border / Sea-route tactical links for the selected territory */}
          {connectionLines.length > 0 && (
            <g className="pointer-events-none">
              {connectionLines.map((line) => (
                <line
                  key={line.key}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke={line.isSea ? '#38BDF8' : '#FBBF24'}
                  strokeWidth={1.1 / Math.sqrt(zoom)}
                  strokeOpacity={0.55}
                  strokeDasharray={line.isSea ? '4 4' : '2 3'}
                />
              ))}
            </g>
          )}

          {/* Territory Capital Stars & Fortification Shields */}
          <g className="pointer-events-none">
            {playableShapes.map(({ country, centroid }) => {
              const territory = territories[country.id];
              if (!territory) return null;
              const isSelected = selectedCountryId === country.id;
              const scale = 1 / Math.sqrt(zoom);

              return (
                <g key={`marker-${country.id}`} transform={`translate(${centroid[0]}, ${centroid[1]}) scale(${scale})`}>
                  {territory.isCapital ? (
                    <>
                      <circle r={6.5} fill="#09121D" fillOpacity={0.85} stroke="#FBBF24" strokeWidth={1.4} />
                      <text
                        y={3.2}
                        textAnchor="middle"
                        fill="#FBBF24"
                        fontSize={8.5}
                        fontWeight={700}
                      >
                        ★
                      </text>
                    </>
                  ) : territory.defenseLevel > 1 ? (
                    <>
                      <circle r={5.2} fill="#09121D" fillOpacity={0.85} stroke="#E2E8F0" strokeWidth={1.1} />
                      <text
                        y={2.8}
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize={7}
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight={600}
                      >
                        {territory.defenseLevel}
                      </text>
                    </>
                  ) : isSelected ? (
                    <circle r={3.5} fill="#FBBF24" />
                  ) : null}
                </g>
              );
            })}
          </g>
        </g>
      </svg>

      {/* Zoom & Map Controls (Top-Right inside map viewport) */}
      <div className="absolute top-4 right-4 flex flex-col gap-1 bg-[#111C2D]/95 border border-slate-800 rounded-lg p-1">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(3.2, Number((z + 0.35).toFixed(2))))}
          aria-label="Haritayı yakınlaştır"
          className="w-9 h-9 flex items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
          aria-label="Haritayı uzaklaştır"
          className="w-9 h-9 flex items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Haritayı sıfırla"
          className="w-9 h-9 flex items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Map Legend (Bottom-Left — clean unboxed text + swatches, zero pills) */}
      <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 bg-[#111C2D]/90 border border-slate-800/90 rounded-lg px-3.5 py-2 text-xs text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-[#1D2F47] border border-slate-600" />
          Tarafsız Bölge
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-xs bg-transparent border border-amber-500" />
          Komşu Hedef
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="text-amber-400 font-bold leading-none">★</span>
          Başkent
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Crosshair className="w-3 h-3 text-sky-400" />
          Uzak Sefer (Tüm Dünya)
        </span>
      </div>

      {/* Hover Tooltip */}
      {hoveredCountry && tooltipPos && !isDragging && (
        <div
          className="pointer-events-none absolute z-20 bg-[#0F1A2A]/95 border border-slate-700/90 rounded-lg px-3 py-2 shadow-lg max-w-[240px]"
          style={{
            left: Math.min(tooltipPos.x + 14, (containerRef.current?.clientWidth ?? 600) - 230),
            top: Math.max(12, tooltipPos.y - 68),
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-white truncate">
              {hoveredCountry.name}
            </span>
            <span className="text-xs text-slate-400 shrink-0">{hoveredCountry.continent}</span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-300">
            {hoveredTerritory ? (
              <>
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: hoveredTerritory.ownerColor }}
                />
                <span className="truncate font-medium text-slate-200">
                  {hoveredTerritory.ownerName}
                </span>
                <span className="text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums text-slate-400">
                  Sav.{hoveredTerritory.defenseLevel}
                </span>
              </>
            ) : (
              <span className="text-slate-400">Tarafsız Bölge · 1 Python Sorusu</span>
            )}
          </div>
          {currentUserId && hoveredTerritory?.ownerId !== currentUserId && (
            <div className="mt-1 text-xs text-amber-400">
              {!hoveredTerritory
                ? 'Fethetmek için tıkla'
                : neighborTargetIds.has(hoveredCountry.id)
                  ? `Komşu Saldırısı (${1 + hoveredTerritory.defenseLevel} soru)`
                  : `Uzak Sefer (${2 + hoveredTerritory.defenseLevel} soru)`}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
