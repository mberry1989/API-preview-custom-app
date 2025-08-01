# Kontent.ai API Preview Custom App

A React-based custom app for Kontent.ai that allows you to preview content items using both the Preview Delivery API and Management API directly within the Kontent.ai interface.

## Features

- 🔍 **Content Item Lookup**: Search for content items by codename
- 🌍 **Multi-language Support**: Specify language variants to preview
- 📡 **Dual API Integration**: View data from both Preview Delivery API and Management API
- 💻 **Live JSON Display**: Real-time formatted JSON responses
- 🎨 **Clean UI**: Professional interface designed for content editors

## Setup

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Kontent.ai environment with:
  - Preview API key
  - Management API key (optional)

### Installation

1. Clone this repository:
```bash
git clone <repository-url>
cd kontent-custom-app
```

2. Install dependencies:
```bash
npm install
```

3. Build the application:
```bash
npm run build
```

4. Deploy the built files to a web server (the files will be in the `dist` folder)

## Kontent.ai Configuration

### Step 1: Deploy Your Custom App

Deploy the built application to a publicly accessible HTTPS URL. You can use services like:
- Netlify
- Vercel
- GitHub Pages
- Your own hosting provider

### Step 2: Configure in Kontent.ai

1. Go to **Environment Settings** > **Custom Apps**
2. Click **Add custom app**
3. Fill in the details:
   - **Name**: API Preview Custom App
   - **URL**: Your deployed app URL
   - **Location**: Choose where you want the app to appear (e.g., App bar)

### Step 3: Add Configuration (JSON Parameters)

In the **Parameters {JSON}** field, add your API keys:

```json
{
  "PREVIEW_API_KEY": "your_preview_api_key_here",
  "MANAGEMENT_API_KEY": "your_management_api_key_here"
}
```

**Note**: The Management API key is optional. If not provided, only the Preview Delivery API will be used.

### Step 4: Save and Test

1. Click **Save**
2. The custom app should now appear in your specified location
3. Test it by entering a content item codename and language variant

## Usage

1. **Enter Content Item Codename**: Type the codename of the content item you want to preview
2. **Specify Language**: Enter the language codename (e.g., "default", "en-US", "de-DE")
3. **Fetch Data**: Click the "Fetch API Data" button to retrieve information from both APIs
4. **View Results**: The JSON responses will be displayed in formatted, scrollable sections

## API Information

### Preview Delivery API
- Shows published and draft content
- Includes rich text with resolved links
- Returns content as it would appear on your website

### Management API
- Shows content item metadata
- Includes workflow status and system information
- Provides detailed element configurations

## Security Considerations

⚠️ **Important**: API keys are stored in the custom app configuration and are accessible to anyone who can access the app configuration in Kontent.ai.

**Best Practices**:
- Use dedicated API keys for this custom app
- Ensure API keys have minimal required permissions
- Only grant app configuration access to trusted team members
- Consider rotating API keys periodically

## Development

### Local Development

1. Start the development server:
```bash
npm run dev
```

2. Use a tool like ngrok to create a secure tunnel for testing with Kontent.ai:
```bash
npx ngrok http 5173
```

3. Use the ngrok URL in your Kontent.ai custom app configuration

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` folder, ready for deployment.

## Troubleshooting

### Common Issues

1. **"Failed to initialize custom app context"**
   - Ensure the app is running within the Kontent.ai interface
   - Check that the URL is accessible via HTTPS

2. **"No versions available for @kontent-ai/custom-app-sdk-js"**
   - Use `@kontent-ai/custom-app-sdk` instead (without the `-js` suffix)

3. **API Errors**
   - Verify your API keys are correct
   - Check that the content item codename exists
   - Ensure the language variant exists for the specified language

4. **CORS Errors**
   - Ensure your deployed app is served over HTTPS
   - The app must be accessed through the Kontent.ai interface

## License

MIT License - see LICENSE file for details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

For issues related to:
- **Kontent.ai APIs**: Check the [Kontent.ai documentation](https://kontent.ai/learn/docs/)
- **Custom Apps**: See the [Custom Apps documentation](https://kontent.ai/learn/docs/apis/custom-apps/)
- **This implementation**: Open an issue in this repository