import { useState, useCallback } from "react";
import { toast } from "sonner";

export interface GeolocationResult {
  latitude: number;
  longitude: number;
  locationName: string;
  accuracy?: number;
}

export interface GeolocationError {
  code: number;
  message: string;
  userMessage: string;
}

interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  onSuccess?: (result: GeolocationResult) => void;
  onError?: (error: GeolocationError) => void;
}

/**
 * Custom hook for handling geolocation with proper error handling
 * and reverse geocoding
 */
export function useGeolocation(options: UseGeolocationOptions = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 15000,
    maximumAge = 0,
    onSuccess,
    onError,
  } = options;

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<GeolocationError | null>(null);
  const [result, setResult] = useState<GeolocationResult | null>(null);

  /**
   * Get current location using browser's Geolocation API
   */
  const getCurrentLocation = useCallback(async () => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      const error: GeolocationError = {
        code: 0,
        message: "Geolocation is not supported by this browser",
        userMessage: "Your browser doesn't support location detection. Please enter your location manually.",
      };
      setError(error);
      toast.error(error.userMessage);
      onError?.(error);
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Get position from browser
      const position = await new Promise<GeolocationPosition>(
        (resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy,
            timeout,
            maximumAge,
          });
        }
      );

      const { latitude, longitude, accuracy } = position.coords;

      // Try to get human-readable location name
      let locationName: string;
      
      try {
        const geocodeData = await reverseGeocode(latitude, longitude);
        locationName = geocodeData.locationName;
      } catch (geocodeError) {
        // Fallback to coordinates if reverse geocoding fails
        console.warn("Reverse geocoding failed:", geocodeError);
        locationName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        toast.success("Location coordinates detected");
      }

      const locationResult: GeolocationResult = {
        latitude,
        longitude,
        locationName,
        accuracy,
      };

      setResult(locationResult);
      toast.success(`Location detected: ${locationName}`);
      onSuccess?.(locationResult);
      
      return locationResult;
    } catch (err: any) {
      console.error("Geolocation error:", err);

      const geolocationError = handleGeolocationError(err);
      setError(geolocationError);
      toast.error(geolocationError.userMessage);
      onError?.(geolocationError);
      
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [enableHighAccuracy, timeout, maximumAge, onSuccess, onError]);

  /**
   * Get coordinates from a location name using forward geocoding
   */
  const getCoordinatesFromLocation = useCallback(
    async (locationName: string): Promise<GeolocationResult | null> => {
      if (!locationName.trim()) {
        toast.error("Please enter a location name");
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?` +
          `format=json&q=${encodeURIComponent(locationName)}&limit=1`,
          {
            headers: {
              "User-Agent": "Venda Shop App",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Geocoding service unavailable");
        }

        const data = await response.json();

        if (!data || data.length === 0) {
          const error: GeolocationError = {
            code: -1,
            message: "Location not found",
            userMessage: `Could not find coordinates for "${locationName}". Please try a different location or enter coordinates manually.`,
          };
          setError(error);
          toast.error(error.userMessage);
          onError?.(error);
          return null;
        }

        const { lat, lon, display_name } = data[0];
        const locationResult: GeolocationResult = {
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
          locationName: display_name || locationName,
        };

        setResult(locationResult);
        toast.success(`Location found: ${display_name || locationName}`);
        onSuccess?.(locationResult);
        
        return locationResult;
      } catch (err: any) {
        console.error("Forward geocoding error:", err);
        
        const error: GeolocationError = {
          code: -1,
          message: err.message || "Failed to fetch coordinates",
          userMessage: "Unable to search for location. Please check your internet connection and try again.",
        };
        setError(error);
        toast.error(error.userMessage);
        onError?.(error);
        
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [onSuccess, onError]
  );

  return {
    getCurrentLocation,
    getCoordinatesFromLocation,
    isLoading,
    error,
    result,
  };
}

/**
 * Reverse geocode coordinates to get location name
 */
async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<{ locationName: string }> {
  const response = await fetch(
    `https://api.bigdatacloud.net/data/reverse-geocode-client?` +
    `latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
  );

  if (!response.ok) {
    throw new Error("Reverse geocoding failed");
  }

  const data = await response.json();

  const locationName =
    data.city ||
    data.locality ||
    data.principalSubdivision ||
    data.countryName ||
    "Unknown Location";

  return { locationName };
}

/**
 * Handle geolocation errors and provide user-friendly messages
 */
function handleGeolocationError(error: any): GeolocationError {
  const errorCode = error.code || 0;
  
  switch (errorCode) {
    case 1: // PERMISSION_DENIED
      return {
        code: 1,
        message: "User denied the request for Geolocation",
        userMessage: "Location permission denied. Please allow location access in your browser settings and try again.",
      };
    
    case 2: // POSITION_UNAVAILABLE
      return {
        code: 2,
        message: "Location information is unavailable",
        userMessage: "Location information is unavailable. Please check your device's location settings and ensure you have a GPS signal.",
      };
    
    case 3: // TIMEOUT
      return {
        code: 3,
        message: "The request to get user location timed out",
        userMessage: "Location request timed out. Please try again or enter your location manually.",
      };
    
    default:
      return {
        code: 0,
        message: error.message || "Unknown error occurred",
        userMessage: "Unable to retrieve your location. Please enter manually.",
      };
  }
}
