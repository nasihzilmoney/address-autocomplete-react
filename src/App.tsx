import { useState } from 'react'
import { AddressForm } from './components/AddressForm'
import type { AddressFormData } from './components/AddressForm'
import './App.css'

function App() {
  const [formData, setFormData] = useState<AddressFormData | null>(null)

  const handleAddressChange = (address: AddressFormData) => {
    setFormData(address)
    console.log('Address form data:', address)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Address Form with Autocomplete</h1>
        <p>Search for an address to automatically populate all form fields</p>
      </header>

      <main className="app-main">
        <AddressForm onAddressChange={handleAddressChange} />
        
        {formData && (
          <div className="form-data-display">
            <h2>Form Data</h2>
            <pre>{JSON.stringify(formData, null, 2)}</pre>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
