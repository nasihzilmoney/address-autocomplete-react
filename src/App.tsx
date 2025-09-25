import { useState } from 'react'
import { AddressAutocomplete } from './components/AddressAutocomplete'
import type { SelectedAddress } from './types/google-places'
import './App.css'

function App() {
  const [selectedAddress, setSelectedAddress] = useState<SelectedAddress | null>(null)

  const handleAddressSelect = (address: SelectedAddress) => {
    setSelectedAddress(address)
    console.log('Selected address:', address)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Address Autocomplete Demo</h1>
        <p>Start typing an address to see Google Places autocomplete suggestions</p>
      </header>

      <main className="app-main">
        <div className="autocomplete-container">
          <AddressAutocomplete
            onAddressSelect={handleAddressSelect}
            placeholder="Enter your address..."
          />
        </div>

        {selectedAddress && (
          <div className="address-details">
            <h2>Selected Address Details</h2>
            <div className="address-info">
              <div className="address-field">
                <strong>Formatted Address:</strong>
                <span>{selectedAddress.formattedAddress}</span>
              </div>
              
              {selectedAddress.name && (
                <div className="address-field">
                  <strong>Place Name:</strong>
                  <span>{selectedAddress.name}</span>
                </div>
              )}
              
              <div className="address-field">
                <strong>Place ID:</strong>
                <span>{selectedAddress.placeId}</span>
              </div>
              
              <div className="address-field">
                <strong>Coordinates:</strong>
                <span>
                  {selectedAddress.latitude.toFixed(6)}, {selectedAddress.longitude.toFixed(6)}
                </span>
              </div>
              
              <div className="address-field">
                <strong>Address Components:</strong>
                <div className="address-components">
                  {selectedAddress.addressComponents.map((component, index) => (
                    <div key={index} className="address-component">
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
      </main>
    </div>
  )
}

export default App
