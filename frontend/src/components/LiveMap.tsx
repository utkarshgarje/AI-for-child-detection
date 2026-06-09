import { MapContainer, TileLayer, Marker, Circle, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { motion } from "framer-motion";

interface Props {
  lat: number;
  lng: number;
  childName?: string;
}

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function LiveMap({ lat, lng, childName }: Props) {
  const isCritical = !!childName;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl overflow-hidden bg-white/5 border border-white/10 shadow-2xl p-4"
    >
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-white">
          Live Match Location
        </h2>
        <p className="text-slate-400 text-sm">
          Coordinates: {lat.toFixed(4)}, {lng.toFixed(4)}
        </p>
      </div>

      <MapContainer
        key={`${lat}-${lng}`}
        center={[lat, lng]}
        zoom={15}
        style={{ height: "400px", width: "100%" }}
        scrollWheelZoom={false}
        className="rounded-xl"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <Marker position={[lat, lng]} icon={markerIcon}>
          <Popup>
            <strong>{childName ? "Match Confirmed" : "Location"}</strong>
            <br />
            {childName && <>Child: {childName}</>}
            <br />
            Lat: {lat.toFixed(4)}
            <br />
            Lng: {lng.toFixed(4)}
          </Popup>
        </Marker>

        <Circle
          center={[lat, lng]}
          radius={300}
          pathOptions={{
            color: isCritical ? "#ef4444" : "#22c55e",
            fillColor: isCritical ? "#ef4444" : "#22c55e",
            fillOpacity: 0.25,
          }}
        />
      </MapContainer>
    </motion.div>
  );
}
