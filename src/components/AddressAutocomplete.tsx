import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGooglePlaces } from '../hooks/useGooglePlaces';
import type { AutocompletePrediction, SelectedAddress } from '../types/google-places';
import './AddressAutocomplete.css';

interface AddressAutocompleteProps {
  onAddressSelect: (address: SelectedAddress) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}

export const AddressAutocomplete: React.FC<AddressAutocompleteProps> = ({
  onAddressSelect,
  placeholder = 'Enter an address...',
  className = '',
  disabled = false,
  value = '',
  onChange,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [predictions, setPredictions] = useState<AutocompletePrediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);

  const { isLoaded, error, getPlacePredictions, getPlaceDetails } = useGooglePlaces();

  // Update input value when prop changes
  useEffect(() => {
    setInputValue(value);
  }, [value]);

  // Handle input change with debouncing
  const handleInputChange = useCallback(async (newValue: string) => {
    setInputValue(newValue);
    onChange?.(newValue);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!newValue.trim() || !isLoaded) {
      setPredictions([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    
    debounceRef.current = setTimeout(async () => {
      try {
        const newPredictions = await getPlacePredictions(newValue);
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
  }, [isLoaded, getPlacePredictions, onChange]);

  // Handle address selection
  const handleAddressSelect = useCallback(async (prediction: AutocompletePrediction) => {
    try {
      const addressDetails = await getPlaceDetails(prediction.place_id);
      if (addressDetails) {
        setInputValue(addressDetails.formattedAddress);
        onChange?.(addressDetails.formattedAddress);
        onAddressSelect(addressDetails);
        setIsOpen(false);
        setPredictions([]);
      }
    } catch (err) {
      console.error('Error fetching place details:', err);
    }
  }, [getPlaceDetails, onAddressSelect, onChange]);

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
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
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
      <div className={`address-autocomplete-error ${className}`}>
        <p>Error loading Google Places API: {error}</p>
        <p>Please check your API key in the .env file.</p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className={`address-autocomplete-loading ${className}`}>
        <input
          ref={inputRef}
          type="text"
          placeholder="Loading Google Places API..."
          disabled
          className="address-autocomplete-input"
        />
      </div>
    );
  }

  return (
    <div className={`address-autocomplete ${className}`}>
      <div className="address-autocomplete-input-container">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="address-autocomplete-input"
          autoComplete="off"
        />
        {isLoading && (
          <div className="address-autocomplete-spinner">
            <div className="spinner"></div>
          </div>
        )}
      </div>
      
      {isOpen && predictions.length > 0 && (
        <div ref={dropdownRef} className="address-autocomplete-dropdown">
          {predictions.map((prediction, index) => (
            <div
              key={prediction.place_id}
              className={`address-autocomplete-item ${
                index === selectedIndex ? 'selected' : ''
              }`}
              onClick={() => handleAddressSelect(prediction)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="address-autocomplete-item-main">
                {prediction.structured_formatting.main_text}
              </div>
              <div className="address-autocomplete-item-secondary">
                {prediction.structured_formatting.secondary_text}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
