import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useGooglePlaces } from '../hooks/useGooglePlaces';
import type { SelectedAddress, AutocompletePrediction } from '../types/google-places';
import './AddressForm.css';

export interface AddressFormData {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  zip: string;
}

interface AddressFormProps {
  onAddressChange?: (address: AddressFormData) => void;
  initialValues?: Partial<AddressFormData>;
}

export const AddressForm: React.FC<AddressFormProps> = ({
  onAddressChange,
  initialValues = {}
}) => {
  const [formData, setFormData] = useState<AddressFormData>({
    addressLine1: initialValues.addressLine1 || '',
    addressLine2: initialValues.addressLine2 || '',
    city: initialValues.city || '',
    state: initialValues.state || '',
    zip: initialValues.zip || '',
  });

  const [selectedAddress, setSelectedAddress] = useState<SelectedAddress | null>(null);
  const [predictions, setPredictions] = useState<AutocompletePrediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const addressLine1Ref = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);

  const { isLoaded, error, getPlacePredictions, getPlaceDetails } = useGooglePlaces();

  // Parse address components to populate form fields
  const parseAddressComponents = useCallback((address: SelectedAddress): AddressFormData => {
    const components = address.addressComponents;
    let addressLine1 = '';
    let addressLine2 = '';
    let city = '';
    let state = '';
    let zip = '';

    // Debug: Log all components to see what we're getting
    console.log('Address components:', components);
    console.log('Formatted address:', address.formattedAddress);

    // Extract street number and route for address line 1
    const streetNumber = components.find(c => c.types.includes('street_number'))?.long_name || '';
    const route = components.find(c => c.types.includes('route'))?.long_name || '';
    addressLine1 = [streetNumber, route].filter(Boolean).join(' ');

    // Extract subpremise for address line 2 (apartment, suite, etc.)
    const subpremise = components.find(c => c.types.includes('subpremise'))?.long_name || '';
    if (subpremise) {
      addressLine2 = subpremise;
    }

    // Extract city - try multiple types
    city = components.find(c => c.types.includes('locality'))?.long_name || 
           components.find(c => c.types.includes('administrative_area_level_2'))?.long_name ||
           components.find(c => c.types.includes('sublocality'))?.long_name || '';

    // Extract state - try both short and long names
    state = components.find(c => c.types.includes('administrative_area_level_1'))?.short_name || 
            components.find(c => c.types.includes('administrative_area_level_1'))?.long_name || '';

    // Extract postal code - try both long_name and short_name, prefer long_name for ZIP+4 format
    const postalCodeComponent = components.find(c => c.types.includes('postal_code'));
    if (postalCodeComponent) {
      // Prefer long_name as it usually contains the full ZIP+4 format (e.g., "10038-3804")
      zip = postalCodeComponent.long_name || postalCodeComponent.short_name || '';
      
      // If we only got a 5-digit ZIP, try to find ZIP+4 in other components
      if (zip && zip.length === 5) {
        // Look for postal_code_suffix in components
        const zipSuffix = components.find(c => c.types.includes('postal_code_suffix'));
        if (zipSuffix) {
          zip = `${zip}-${zipSuffix.long_name || zipSuffix.short_name}`;
        }
      }
    } else {
      // Fallback: try to extract ZIP from formatted address
      const zipMatch = address.formattedAddress.match(/\b(\d{5}(?:-\d{4})?)\b/);
      if (zipMatch) {
        zip = zipMatch[1];
      }
    }

    // Debug: Log the extracted values
    console.log('Parsed values:', { addressLine1, addressLine2, city, state, zip });
    console.log('Postal code component:', postalCodeComponent);

    return {
      addressLine1,
      addressLine2,
      city,
      state,
      zip,
    };
  }, []);

  // Handle autocomplete for Address Line 1
  const handleAddressLine1Change = useCallback(async (value: string) => {
    const newFormData = { ...formData, addressLine1: value };
    setFormData(newFormData);
    onAddressChange?.(newFormData);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!value.trim() || !isLoaded) {
      setPredictions([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    
    debounceRef.current = setTimeout(async () => {
      try {
        const newPredictions = await getPlacePredictions(value);
        setPredictions(newPredictions);
        setIsOpen(newPredictions.length > 0);
        setSelectedIndex(-1);
      } catch (err) {
        console.error('Error fetching predictions:', err);
        setPredictions([]);
        setIsOpen(false);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  }, [formData, isLoaded, getPlacePredictions, onAddressChange]);

  const handleAddressSelect = useCallback(async (prediction: AutocompletePrediction) => {
    try {
      const addressDetails = await getPlaceDetails(prediction.place_id);
      if (addressDetails) {
        setSelectedAddress(addressDetails);
        const parsedData = parseAddressComponents(addressDetails);
        setFormData(parsedData);
        onAddressChange?.(parsedData);
        setIsOpen(false);
        setPredictions([]);
      }
    } catch (err) {
      console.error('Error fetching place details:', err);
    }
  }, [getPlaceDetails, parseAddressComponents, onAddressChange]);

  const handleInputChange = useCallback((field: keyof AddressFormData, value: string) => {
    if (field === 'addressLine1') {
      handleAddressLine1Change(value);
    } else {
      const newFormData = { ...formData, [field]: value };
      setFormData(newFormData);
      onAddressChange?.(newFormData);
    }
  }, [formData, handleAddressLine1Change, onAddressChange]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen || predictions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < predictions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : predictions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < predictions.length) {
          handleAddressSelect(predictions[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  }, [isOpen, predictions, selectedIndex, handleAddressSelect]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        addressLine1Ref.current &&
        !addressLine1Ref.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Cleanup debounce timeout
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  if (error) {
    return (
      <div className="address-form-error">
        <p>Error loading Google Places API: {error}</p>
        <p>Please check your API key in the .env file.</p>
      </div>
    );
  }

  return (
    <div className="address-form">
      <div className="address-form-header">
        <h3>Address Information</h3>
        <p>Start typing an address in Address Line 1 to see suggestions and auto-populate all fields</p>
        <div className="test-buttons">
          <button 
            type="button" 
            onClick={() => handleInputChange('addressLine1', '123 William Street, New York, NY')}
            className="test-button"
          >
            Test: 123 William Street
          </button>
        </div>
      </div>

      <div className="address-form-fields">
        <div className="form-row">
          <div className="form-field address-line1-field">
            <label htmlFor="addressLine1">
              Address Line 1<span className="required">*</span>
            </label>
            <div className="address-input-container">
              <input
                ref={addressLine1Ref}
                id="addressLine1"
                type="text"
                value={formData.addressLine1}
                onChange={(e) => handleInputChange('addressLine1', e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Start typing an address..."
                required
                autoComplete="off"
                disabled={!isLoaded}
              />
              {isLoading && (
                <div className="address-input-spinner">
                  <div className="spinner"></div>
                </div>
              )}
            </div>
            
            {isOpen && predictions.length > 0 && (
              <div ref={dropdownRef} className="address-dropdown">
                {predictions.map((prediction, index) => (
                  <div
                    key={prediction.place_id}
                    className={`address-dropdown-item ${
                      index === selectedIndex ? 'selected' : ''
                    }`}
                    onClick={() => handleAddressSelect(prediction)}
                    onMouseEnter={() => setSelectedIndex(index)}
                  >
                    <div className="address-dropdown-item-main">
                      {prediction.structured_formatting.main_text}
                    </div>
                    <div className="address-dropdown-item-secondary">
                      {prediction.structured_formatting.secondary_text}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="addressLine2">Address Line 2</label>
            <input
              id="addressLine2"
              type="text"
              value={formData.addressLine2}
              onChange={(e) => handleInputChange('addressLine2', e.target.value)}
              placeholder="Apartment, suite, etc."
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-field">
            <label htmlFor="city">
              City<span className="required">*</span>
            </label>
            <input
              id="city"
              type="text"
              value={formData.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              placeholder="City"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="state">
              State<span className="required">*</span>
            </label>
            <input
              id="state"
              type="text"
              value={formData.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              placeholder="State"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="zip">
              Zip<span className="required">*</span>
            </label>
            <input
              id="zip"
              type="text"
              value={formData.zip}
              onChange={(e) => handleInputChange('zip', e.target.value)}
              placeholder="ZIP code"
              required
            />
          </div>
        </div>
      </div>

      {selectedAddress && (
        <div className="address-form-details">
          <h4>Selected Address Details</h4>
          <div className="address-details-grid">
            <div className="detail-item">
              <span className="detail-label">Formatted Address:</span>
              <span className="detail-value">{selectedAddress.formattedAddress}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Place ID:</span>
              <span className="detail-value">{selectedAddress.placeId}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Coordinates:</span>
              <span className="detail-value">
                {selectedAddress.latitude.toFixed(6)}, {selectedAddress.longitude.toFixed(6)}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Address Components:</span>
              <div className="address-components-debug">
                {selectedAddress.addressComponents.map((component, index) => (
                  <div key={index} className="component-debug">
                    <span className="component-types">
                      {component.types.join(', ')}:
                    </span>
                    <span className="component-name">
                      {component.long_name} ({component.short_name})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
