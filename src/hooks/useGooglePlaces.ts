import { useEffect, useState, useCallback } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import type { AutocompletePrediction, SelectedAddress } from '../types/google-places';

interface UseGooglePlacesReturn {
  isLoaded: boolean;
  error: string | null;
  getPlacePredictions: (input: string) => Promise<AutocompletePrediction[]>;
  getPlaceDetails: (placeId: string) => Promise<SelectedAddress | null>;
}

export const useGooglePlaces = (): UseGooglePlacesReturn => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autocompleteService, setAutocompleteService] = useState<google.maps.places.AutocompleteService | null>(null);
  const [placesService, setPlacesService] = useState<google.maps.places.PlacesService | null>(null);

  useEffect(() => {
    const initializeGooglePlaces = async () => {
      try {
        const apiKey = import.meta.env.VITE_GOOGLE_API;
        
        if (!apiKey) {
          throw new Error('Google API key not found. Please add VITE_GOOGLE_API to your .env file.');
        }

        const loader = new Loader({
          apiKey,
          version: 'weekly',
          libraries: ['places'],
        });

        await loader.load();
        
        // Initialize services
        const autocomplete = new google.maps.places.AutocompleteService();
        const places = new google.maps.places.PlacesService(
          document.createElement('div')
        );
        
        setAutocompleteService(autocomplete);
        setPlacesService(places);
        setIsLoaded(true);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load Google Places API');
        setIsLoaded(false);
      }
    };

    initializeGooglePlaces();
  }, []);

  const getPlacePredictions = useCallback(async (
    input: string
  ): Promise<AutocompletePrediction[]> => {
    if (!autocompleteService || !input.trim()) {
      return [];
    }

    return new Promise((resolve) => {
      const request: google.maps.places.AutocompleteRequest = {
        input: input.trim(),
      };

      autocompleteService.getPlacePredictions(request, (predictions: any, status: any) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && predictions) {
          const formattedPredictions: AutocompletePrediction[] = predictions.map((prediction: any) => ({
            place_id: prediction.place_id,
            description: prediction.description,
            structured_formatting: {
              main_text: prediction.structured_formatting.main_text,
              secondary_text: prediction.structured_formatting.secondary_text,
            },
          }));
          resolve(formattedPredictions);
        } else {
          resolve([]);
        }
      });
    });
  }, [autocompleteService]);

  const getPlaceDetails = useCallback(async (placeId: string): Promise<SelectedAddress | null> => {
    if (!placesService) {
      return null;
    }

    return new Promise((resolve) => {
      const request: google.maps.places.PlaceDetailsRequest = {
        placeId,
        fields: [
          'place_id',
          'formatted_address',
          'name',
          'geometry',
          'address_components',
        ],
      };

      placesService.getDetails(request, (place: any, status: any) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && place) {
          const selectedAddress: SelectedAddress = {
            placeId: place.place_id || '',
            formattedAddress: place.formatted_address || '',
            name: place.name,
            latitude: place.geometry?.location?.lat() || 0,
            longitude: place.geometry?.location?.lng() || 0,
            addressComponents: place.address_components?.map((component: any) => ({
              long_name: component.long_name,
              short_name: component.short_name,
              types: component.types,
            })) || [],
          };
          resolve(selectedAddress);
        } else {
          resolve(null);
        }
      });
    });
  }, [placesService]);

  return {
    isLoaded,
    error,
    getPlacePredictions,
    getPlaceDetails,
  };
};
