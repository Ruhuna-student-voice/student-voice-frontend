import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
export default function Campus({ points = {}, counts, select, pin }) {
  const ref = useRef();
  useEffect(() => {
    const map = L.map(ref.current).setView([5.938, 80.576], 16);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);
    const markers = [];
    for (const [name, position] of Object.entries(points)) {
      if (counts && !counts[name]) continue;
      const n = counts
        ? Object.values(counts[name]).reduce((a, b) => a + b, 0)
        : 0;
      const color = counts
        ? n > 25
          ? "#dc2626"
          : n > 10
            ? "#ea8500"
            : "#128251"
        : "#7925d1";
      const label = document.createElement("span");
      label.textContent = name + (counts ? " · " + n : "");
      L.circleMarker(position, {
        radius: counts ? Math.min(40, 8 + Math.sqrt(n) * 3) : 8,
        color,
        fillOpacity: 0.5,
      })
        .addTo(map)
        .bindTooltip(label, { permanent: true })
        .on("click", () => select(name));
      markers.push(position);
    }
    if (markers.length)
      map.fitBounds(markers, { padding: [40, 40], maxZoom: 17 });
    if (pin) map.on("click", (e) => pin([e.latlng.lat, e.latlng.lng]));
    return () => map.remove();
  }, [points, counts, select, pin]);
  return (
    <div
      ref={ref}
      style={{ height: 320, isolation: "isolate", borderRadius: 14 }}
    />
  );
}
