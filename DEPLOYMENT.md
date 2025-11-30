# RP Assist - Deployment Guide

This guide covers deploying RP Assist to Cloudflare Pages.

## Prerequisites

- Node.js 18+ and pnpm installed
- Cloudflare account
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))
- Wrangler CLI installed globally: `npm install -g wrangler`

## Environment Variables

The application requires the following environment variables:

### Required
- `VITE_GEMINI_API_KEY` - Your Google Gemini API key

### Optional
- `VITE_GEMINI_MODEL` - Gemini model to use (default: `gemini-1.5-flash`)
- `VITE_API_TIMEOUT` - API request timeout in milliseconds (default: `30000`)

## Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd roleplay-assist
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env and add your VITE_GEMINI_API_KEY
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```
   
   The app will be available at `http://localhost:3000`

## Building for Production

1. **Run tests**
   ```bash
   pnpm test
   ```

2. **Build the application**
   ```bash
   pnpm build
   ```

3. **Preview production build locally**
   ```bash
   pnpm serve
   ```

## Deploying to Cloudflare Pages

### Option 1: Using Wrangler CLI (Recommended)

1. **Login to Cloudflare**
   ```bash
   wrangler login
   ```

2. **Configure environment variables**
   
   Set environment variables in Cloudflare dashboard:
   - Go to your Cloudflare dashboard
   - Navigate to Workers & Pages > Your Project > Settings > Environment Variables
   - Add `VITE_GEMINI_API_KEY` with your API key

3. **Deploy**
   ```bash
   pnpm deploy
   ```

### Option 2: Using Cloudflare Dashboard

1. **Connect your repository**
   - Go to Cloudflare Dashboard > Pages
   - Click "Create a project"
   - Connect your Git repository

2. **Configure build settings**
   - Build command: `pnpm build`
   - Build output directory: `dist`
   - Root directory: `/`

3. **Set environment variables**
   - Add `VITE_GEMINI_API_KEY` in the Environment Variables section

4. **Deploy**
   - Click "Save and Deploy"

## Post-Deployment

### Verify Deployment

1. Visit your deployed URL
2. Check that the application loads correctly
3. Test character profile creation
4. Test query submission (requires API key to be configured)

### Monitor Performance

- Check Cloudflare Analytics for traffic and performance metrics
- Monitor API usage in Google Cloud Console
- Review browser console for any errors

### Troubleshooting

**API Key Not Working**
- Verify the environment variable is set correctly in Cloudflare dashboard
- Ensure the API key has the correct permissions
- Check that the key hasn't expired

**Build Failures**
- Ensure all dependencies are installed: `pnpm install`
- Check that Node.js version is 18+
- Review build logs in Cloudflare dashboard

**Storage Issues**
- The app uses localStorage for data persistence
- Users may need to clear browser data if storage quota is exceeded
- Consider implementing a "Clear Data" button in the UI

## Updating the Deployment

1. **Make your changes**
2. **Test locally**
   ```bash
   pnpm test
   pnpm dev
   ```

3. **Commit and push**
   ```bash
   git add .
   git commit -m "Your changes"
   git push
   ```

4. **Deploy**
   - If using Git integration: Cloudflare will auto-deploy
   - If using Wrangler: Run `pnpm deploy`

## Security Considerations

- Never commit `.env` files to version control
- Rotate API keys regularly
- Monitor API usage for unusual activity
- Set up rate limiting if needed
- Review Cloudflare security settings

## Performance Optimization

The application includes several performance optimizations:

- Code splitting for vendor libraries
- Lazy loading of markdown rendering
- Message history limited to 50 messages
- Debounced character profile saves (500ms)
- Automatic cleanup of old messages

## Support

For issues or questions:
- Check the README.md for general information
- Review the .env.example for configuration options
- Check browser console for error messages
- Review Cloudflare logs for deployment issues

## License

See LICENSE file for details.
