import { useEffect, useRef } from 'react';

export default function MapInput({ lat, lng, onSelect, className = "" }) {
    const mapRef = useRef(null);
    const markerRef = useRef(null);

    useEffect(() => {
        if (!window.L) return;
        
        const mapEl = document.getElementById('map-input');
        if (!mapEl || mapEl._leaflet_id) return;

        const initialLat = lat || 31.9539; // Amman default
        const initialLng = lng || 35.9106;

        const map = L.map('map-input').setView([initialLat, initialLng], 12);
        mapRef.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(map);

        const marker = L.marker([initialLat, initialLng], { draggable: true }).addTo(map);
        markerRef.current = marker;

        marker.on('dragend', function() {
            const position = marker.getLatLng();
            onSelect(position.lat, position.lng);
        });

        map.on('click', function(e) {
            marker.setLatLng(e.latlng);
            onSelect(e.latlng.lat, e.latlng.lng);
        });

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
            }
        };
    }, []);

    return (
        <div className={`relative ${className}`}>
            <div id="map-input" className="h-[300px] w-full rounded-xl border-2 border-gray-100 dark:border-gray-800 z-0"></div>
            <p className="text-[10px] text-gray-400 mt-1 italic">قم بسحب العلامة لتحديد الموقع بدقة</p>
        </div>
    );
}
