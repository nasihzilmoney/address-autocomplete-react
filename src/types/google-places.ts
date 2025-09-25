// Google Places API types
export interface PlaceResult {
  place_id: string;
  formatted_address: string;
  name?: string;
  geometry: {
    location: {
      lat(): number;
      lng(): number;
    };
  };
  address_components: any[];
}

export interface AutocompletePrediction {
  place_id: string;
  description: string;
  structured_formatting: {
    main_text: string;
    secondary_text: string;
  };
}

export interface AddressComponent {
  long_name: string;
  short_name: string;
  types: string[];
}

export interface SelectedAddress {
  placeId: string;
  formattedAddress: string;
  name?: string;
  latitude: number;
  longitude: number;
  addressComponents: AddressComponent[];
}

export interface AutocompleteOptions {
  types?: string[];
  componentRestrictions?: {
    country?: string | string[];
  };
  fields?: string[];
}
