# Address Autocomplete with Google Places API

A modern React application that implements Google Places API address autocomplete functionality with TypeScript and Vite.

## Features

- 🔍 **Real-time Address Autocomplete** - Get instant address suggestions as you type
- 🎯 **Google Places API Integration** - Powered by Google's comprehensive address database
- ⌨️ **Keyboard Navigation** - Full keyboard support with arrow keys and Enter
- 📱 **Responsive Design** - Works seamlessly on desktop and mobile devices
- 🌙 **Dark Mode Support** - Automatic dark mode detection
- 🎨 **Modern UI** - Beautiful, accessible interface with smooth animations
- 🔧 **TypeScript** - Full type safety and IntelliSense support
- ⚡ **Fast Performance** - Debounced API calls and optimized rendering

## Prerequisites

Before you begin, ensure you have:

1. **Node.js** (version 16 or higher)
2. **npm** or **yarn**
3. **Google Cloud Platform account** with Places API enabled
4. **Google Places API key**

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd address-autocomplete
npm install
```

### 2. Get Google Places API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Places API**:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Places API"
   - Click "Enable"
4. Create an API key:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy your API key

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# .env
VITE_GOOGLE_API=your_google_places_api_key_here
```

**Important:** Replace `your_google_places_api_key_here` with your actual Google Places API key.

### 4. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Usage

1. **Start typing an address** in the input field
2. **Select from suggestions** using mouse click or keyboard navigation
3. **View detailed information** about the selected address including:
   - Formatted address
   - Place ID
   - Coordinates (latitude/longitude)
   - Address components breakdown

## API Restrictions

The current implementation restricts results to US addresses. To modify this:

```tsx
// In src/App.tsx, change the componentRestrictions:
options={{
  types: ['address'],
  componentRestrictions: { country: 'us' } // Change 'us' to your desired country code
}}
```

## Project Structure

```
src/
├── components/
│   ├── AddressAutocomplete.tsx    # Main autocomplete component
│   └── AddressAutocomplete.css    # Component styles
├── hooks/
│   └── useGooglePlaces.ts         # Google Places API hook
├── types/
│   └── google-places.ts           # TypeScript type definitions
├── App.tsx                        # Main application component
├── App.css                        # Application styles
└── main.tsx                       # Application entry point
```

## Key Components

### AddressAutocomplete Component

The main component that provides the autocomplete functionality:

```tsx
<AddressAutocomplete
  onAddressSelect={handleAddressSelect}
  placeholder="Enter your address..."
  options={{
    types: ['address'],
    componentRestrictions: { country: 'us' }
  }}
/>
```

### Props

- `onAddressSelect`: Callback function when an address is selected
- `placeholder`: Input placeholder text
- `options`: Google Places API options
- `className`: Additional CSS classes
- `disabled`: Disable the input
- `value`: Controlled input value
- `onChange`: Input change handler

### useGooglePlaces Hook

Custom hook that manages Google Places API integration:

- `isLoaded`: Boolean indicating if the API is loaded
- `error`: Error message if API loading fails
- `getPlacePredictions`: Function to get autocomplete predictions
- `getPlaceDetails`: Function to get detailed place information

## Customization

### Styling

The component uses CSS modules and supports:
- Custom CSS classes via `className` prop
- Dark mode (automatic detection)
- Responsive design
- Custom color schemes

### API Options

You can customize the Google Places API behavior:

```tsx
const options = {
  types: ['address', 'establishment'], // Types of places to search
  componentRestrictions: { 
    country: ['us', 'ca'] // Multiple countries
  },
  fields: ['place_id', 'formatted_address', 'geometry'] // Specific fields
}
```

## Error Handling

The application includes comprehensive error handling:

- **API Key Missing**: Clear error message if API key is not configured
- **API Loading Failed**: Graceful fallback if Google Places API fails to load
- **Network Errors**: Proper error handling for network issues
- **Invalid Responses**: Safe handling of malformed API responses

## Performance Optimizations

- **Debounced API Calls**: 300ms delay to prevent excessive API requests
- **Memoized Functions**: React.useCallback for performance optimization
- **Lazy Loading**: Google Places API loaded only when needed
- **Efficient Re-renders**: Optimized component updates

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Troubleshooting

### Common Issues

1. **"Google API key not found" error**
   - Ensure your `.env` file exists and contains `VITE_GOOGLE_API=your_key`
   - Restart the development server after adding the API key

2. **"Places API not enabled" error**
   - Verify that Places API is enabled in Google Cloud Console
   - Check that your API key has the correct permissions

3. **No autocomplete suggestions**
   - Check browser console for errors
   - Verify your API key is valid and has billing enabled
   - Ensure you're not hitting API quotas

4. **Styling issues**
   - Check that CSS files are properly imported
   - Verify no conflicting styles in your application

### Getting Help

If you encounter issues:
1. Check the browser console for error messages
2. Verify your Google Places API setup
3. Ensure all dependencies are installed correctly
4. Check the [Google Places API documentation](https://developers.google.com/maps/documentation/places/web-service)