import { useEffect, useRef } from "react";
import Globe from "globe.gl";
import type { GlobeInstance } from "globe.gl";
import type { Place } from "../types";
import { CATEGORY_META } from "../types";

interface Props {
  places: Place[];
  selectedId: number | null;
  onSelect: (place: Place) => void;
  picking?: boolean;
  onGlobePick?: (lat: number, lng: number) => void;
}

/** Convert a #rrggbb hex to an `rgba(r,g,b,a)` string. */
function rgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function GlobeView({ places, selectedId, onSelect, picking = false, onGlobePick }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const globeRef = useRef<GlobeInstance | null>(null);
  const onSelectRef = useRef(onSelect);
  const selectedIdRef = useRef<number | null>(selectedId);
  const pickingRef = useRef(picking);
  const onGlobePickRef = useRef(onGlobePick);
  onSelectRef.current = onSelect;
  selectedIdRef.current = selectedId;
  pickingRef.current = picking;
  onGlobePickRef.current = onGlobePick;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const isSelected = (d: object) => (d as Place).id === selectedIdRef.current;

    const globe = new Globe(el)
      .backgroundColor("rgba(0,0,0,0)")
      .globeImageUrl("/globe/earth-blue-marble.jpg")
      .bumpImageUrl("/globe/earth-topology.png")
      .backgroundImageUrl("/globe/night-sky.png")
      .showAtmosphere(true)
      .atmosphereColor("#7fb8ff")
      .atmosphereAltitude(0.18)
      .showGraticules(false)
      .pointOfView({ lat: 20, lng: 10, altitude: 2.4 });

    // Glossy category-colored dots that lift and enlarge when selected.
    globe
      .pointLat((d: object) => (d as Place).lat)
      .pointLng((d: object) => (d as Place).lng)
      .pointColor((d: object) => CATEGORY_META[(d as Place).category].color)
      .pointAltitude((d: object) => (isSelected(d) ? 0.045 : 0.02))
      .pointRadius((d: object) => (isSelected(d) ? 0.8 : 0.5))
      .pointResolution(24)
      .pointLabel(
        (d: object) => `<div style="
              font: 600 13px system-ui;
              background: rgba(10,16,28,.9);
              color: #fff;
              padding: 6px 10px;
              border-radius: 8px;
              border: 1px solid ${CATEGORY_META[(d as Place).category].color};
              box-shadow: 0 4px 14px rgba(0,0,0,.4);
              white-space: nowrap;">
            ${CATEGORY_META[(d as Place).category].emoji} ${(d as Place).name}<br/>
            <span style="opacity:.7; font-weight:400">${(d as Place).city ? (d as Place).city + ", " : ""}${(d as Place).country}</span>
          </div>`
      )
      .onPointClick((d: object) => {
        const p = d as Place;
        if (pickingRef.current) onGlobePickRef.current?.(p.lat, p.lng);
        else onSelectRef.current(p);
      })
      .onGlobeClick((coords: { lat: number; lng: number }) => {
        if (pickingRef.current) onGlobePickRef.current?.(coords.lat, coords.lng);
      })
      .enablePointerInteraction(true);

    // Pulsing "radar ping" halo under each pin, in its category color.
    globe
      .ringLat((d: object) => (d as Place).lat)
      .ringLng((d: object) => (d as Place).lng)
      .ringAltitude(0.011)
      .ringResolution(64)
      .ringColor((d: object) => {
        const color = CATEGORY_META[(d as Place).category].color;
        return (t: number) => rgba(color, 1 - t);
      })
      .ringMaxRadius((d: object) => (isSelected(d) ? 5 : 2.6))
      .ringPropagationSpeed((d: object) => (isSelected(d) ? 3 : 1.6))
      .ringRepeatPeriod((d: object) => (isSelected(d) ? 800 : 1600));

    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;
    controls.enableDamping = true;
    controls.addEventListener("start", () => {
      controls.autoRotate = false;
    });

    globeRef.current = globe;

    const resize = () => {
      if (!el) return;
      globe.width(el.clientWidth).height(el.clientHeight);
    };
    resize();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      (globe as unknown as { _destructor?: () => void })._destructor?.();
      el.innerHTML = "";
      globeRef.current = null;
    };
  }, []);

  // Feed data to both the dots and the rings (re-run when selection changes so
  // the selected pin's enlarged dot + faster halo are re-evaluated).
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    globe.pointsData(places);
    globe.ringsData(places);
  }, [places, selectedId]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || selectedId == null) return;
    const place = places.find((p) => p.id === selectedId);
    if (!place) return;
    const controls = globe.controls();
    controls.autoRotate = false;
    globe.pointOfView({ lat: place.lat, lng: place.lng, altitude: 1.4 }, 1200);
  }, [selectedId, places]);

  // While the user is picking a location, stop the globe spinning and show a
  // crosshair so it's clear they should click a spot.
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;
    if (picking) globe.controls().autoRotate = false;
    const el = containerRef.current;
    if (el) el.style.cursor = picking ? "crosshair" : "";
  }, [picking]);

  return <div ref={containerRef} className="globe-container" />;
}
