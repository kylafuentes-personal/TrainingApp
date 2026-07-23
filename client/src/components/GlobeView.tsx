import { useEffect, useRef } from "react";
import Globe from "globe.gl";
import type { GlobeInstance } from "globe.gl";
import * as THREE from "three";
import type { Place } from "../types";
import { CATEGORY_META } from "../types";

interface Props {
  places: Place[];
  selectedId: number | null;
  onSelect: (place: Place) => void;
}

export default function GlobeView({ places, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const globeRef = useRef<GlobeInstance | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const globe = new Globe(el)
      .backgroundColor("rgba(0,0,0,0)")
      .showAtmosphere(true)
      .atmosphereColor("#7fb8ff")
      .atmosphereAltitude(0.2)
      .showGraticules(true)
      .pointOfView({ lat: 20, lng: 10, altitude: 2.4 });

    globe.globeMaterial(
      new THREE.MeshPhongMaterial({
        color: new THREE.Color("#0e2140"),
        emissive: new THREE.Color("#050b18"),
        shininess: 6,
      })
    );

    globe
      .pointLat((d: object) => (d as Place).lat)
      .pointLng((d: object) => (d as Place).lng)
      .pointColor((d: object) => CATEGORY_META[(d as Place).category].color)
      .pointAltitude(0.012)
      .pointRadius(0.45)
      .pointLabel(
        (d: object) => `<div style="font: 600 13px system-ui; padding:2px 4px;">
            ${CATEGORY_META[(d as Place).category].emoji} ${(d as Place).name}<br/>
            <span style="opacity:.75; font-weight:400">${(d as Place).city ? (d as Place).city + ", " : ""}${(d as Place).country}</span>
          </div>`
      )
      .onPointClick((d: object) => onSelectRef.current(d as Place))
      .enablePointerInteraction(true);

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

  useEffect(() => {
    globeRef.current?.pointsData(places);
  }, [places]);

  useEffect(() => {
    const globe = globeRef.current;
    if (!globe || selectedId == null) return;
    const place = places.find((p) => p.id === selectedId);
    if (!place) return;
    const controls = globe.controls();
    controls.autoRotate = false;
    globe.pointOfView({ lat: place.lat, lng: place.lng, altitude: 1.4 }, 1200);
  }, [selectedId, places]);

  return <div ref={containerRef} className="globe-container" />;
}
