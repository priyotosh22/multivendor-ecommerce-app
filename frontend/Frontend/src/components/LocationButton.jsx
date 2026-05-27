import { useEffect, useState } from "react";

const LOCATION_STORAGE_KEY = "liveLocations";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getSavedLocations = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCATION_STORAGE_KEY) || "{}");
  } catch (error) {
    console.error("Unable to read saved locations:", error);
    return {};
  }
};

export const fetchSavedLocations = async () => {
  const response = await fetch(`${API_BASE_URL}/locations`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Unable to load locations");
  }

  const locations = await response.json();
  localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(locations));
  return locations;
};

export const getMapLink = (location) => {
  if (location?.latitude == null || location?.longitude == null) {
    return "";
  }

  return `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
};

const saveLocationFallback = (role, location) => {
  const savedLocations = getSavedLocations();
  const updatedLocations = {
    ...savedLocations,
    [role]: location,
  };

  localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(updatedLocations));
  window.dispatchEvent(new Event("live-location-updated"));
};

const saveRoleLocation = async (role, position) => {
  const normalizedRole = role.toLowerCase();
  const locationPayload = {
    role: normalizedRole,
    latitude: Number(position.coords.latitude.toFixed(6)),
    longitude: Number(position.coords.longitude.toFixed(6)),
    accuracy: Math.round(position.coords.accuracy || 0),
  };
  const fallbackLocation = {
    ...locationPayload,
    updatedAt: new Date().toISOString(),
  };

  try {
    const response = await fetch(`${API_BASE_URL}/locations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },
      body: JSON.stringify(locationPayload),
    });

    if (!response.ok) {
      throw new Error("Unable to save location");
    }

    const savedLocation = await response.json();
    saveLocationFallback(normalizedRole, savedLocation);
    return savedLocation;
  } catch (error) {
    console.error("Unable to save location in backend:", error);
    saveLocationFallback(normalizedRole, fallbackLocation);
    return fallbackLocation;
  }
};

const getPositionPreview = (role, position) => {
  return {
    role: role.toLowerCase(),
    latitude: Number(position.coords.latitude.toFixed(6)),
    longitude: Number(position.coords.longitude.toFixed(6)),
    accuracy: Math.round(position.coords.accuracy || 0),
    updatedAt: new Date().toISOString(),
  };
};

const LocationButton = ({ role = "customer", label = "Location", onLocation }) => {
  const [status, setStatus] = useState("");
  const [watchId, setWatchId] = useState(null);
  const isSharing = watchId !== null;

  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  const handleSuccess = async (position) => {
    const previewLocation = getPositionPreview(role, position);
    onLocation?.(previewLocation);

    const savedLocation = await saveRoleLocation(role, position);
    setStatus("Location updated");
    onLocation?.(savedLocation);
  };

  const handleError = (error) => {
    setStatus(error.message || "Unable to get location");
  };

  const shareLocation = () => {
    if (!navigator.geolocation) {
      setStatus("Location is not supported in this browser");
      return;
    }

    setStatus("Getting location...");
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });

    if (watchId === null) {
      const nextWatchId = navigator.geolocation.watchPosition(
        handleSuccess,
        handleError,
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 5000,
        },
      );
      setWatchId(nextWatchId);
    }
  };

  const stopSharing = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setStatus("Live sharing stopped");
    }
  };

  return (
    <div className="location-control">
      <button
        className={`location-icon-btn ${isSharing ? "sharing" : ""}`}
        type="button"
        onClick={isSharing ? stopSharing : shareLocation}
        title={isSharing ? "Stop live location" : `Share ${role} live location`}
      >
        <i className="bi bi-geo-alt-fill" aria-hidden="true"></i>
        <span>{isSharing ? "Live" : label}</span>
      </button>
      {status && <small>{status}</small>}
    </div>
  );
};

export default LocationButton;
