import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

const LocationMessage = ({ location, isOwn }) => {
  if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
    return <p className="italic text-xs opacity-75">Invalid location data</p>;
  }

  const { lat, lng } = location;
  const isValid = lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;

  if (!isValid) {
    return <p className="italic text-xs opacity-75">Invalid location coordinates</p>;
  }

  const googleMapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;

  return (
    <div className={`space-y-3 p-1 min-w-[200px] ${isOwn ? 'text-white' : 'text-text-primary'}`}>
      <div className="flex items-center gap-3 font-semibold">
        <div
          className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs border ${
            isOwn ? 'bg-white/20 border-white/35' : 'bg-white/70 border-white/85'
          }`}
        >
          <MapPin className={`w-4 h-4 ${isOwn ? 'text-white' : 'text-accent-main'}`} />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold">Live Location</span>
          <span className="text-[11px] opacity-80">GPS Coordinates</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => window.open(googleMapsUrl, '_blank', 'noopener,noreferrer')}
        className={`w-full min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition-transform duration-[120ms] active:scale-[0.97] shadow-xs cursor-pointer ${
          isOwn
            ? 'bg-white text-accent-main hover:bg-white/90'
            : 'bg-accent-main text-white hover:bg-accent-hover'
        }`}
      >
        <Navigation className="w-4 h-4" />
        Open Map
      </button>
    </div>
  );
};

export default LocationMessage;
