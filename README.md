<div align="center">

# VisionForge

**AI image studio by [Achraf Chibane](https://github.com/achrafdev89)**

[Open live app](https://ai-image-generator.achibane-dev.workers.dev/) · [Watch the demo](#demo) · [Run locally](#run-locally) · [View screenshots](#screenshots)

[![VisionForge preview of a sailboat in a sunlit Italian cove framed by pink bougainvillea](https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/home.png)](https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/home.png)

</div>

Start with a scene, choose how it should look, and generate a PNG. VisionForge keeps the prompt and preview side by side on desktop and stacks them on mobile. The opening illustration is an original SVG with a prompt you can edit.

## Try the studio

1. Select **Use this prompt** beneath *Beyond the dunes*, or describe your own scene.
2. Choose an art style, aspect ratio and quality. Try changing just the style to see how it affects the same scene.
3. Select **Generate Image**, then **Save Image** to download the PNG.
4. Open a thumbnail in **Recent creations** to recover both the image and its prompt.

| Control | Options |
| --- | --- |
| Art style | Cinematic, 3D Render, Anime, Photo, Digital Art, Fantasy |
| Aspect ratio | Square 1:1 · Landscape 3:2 · Portrait 2:3 |
| Quality | Draft · Standard · Ultra |

The gallery stores up to 16 creations in the current browser, subject to available storage. Download anything you want to keep. Clearing browser data also removes the gallery.

## Demo

The walkthrough pairs four AI-generated samples with their prompts, from a sunlit Italian cove to a whale swimming through sunset clouds. It uses a simulated API response. You can reproduce it without an OpenAI key.

[![Watch the prompt, style selection, image preview and gallery workflow](https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/demo.gif)](https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/demo.gif)

## Screenshots

### Prompt studio

<a href="https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/studio.png"><img width="100%" src="https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/studio.png" alt="A fluffy red panda nestled among pink cherry blossoms in the 3D Render studio"/></a>

### Gallery

<a href="https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/gallery.png"><img width="100%" src="https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/gallery.png" alt="A white whale among sunset clouds, Mount Fuji, a red panda and the Italian coast"/></a>

<table>
<tr><th width="80%">Generated result</th><th width="20%">Mobile layout</th></tr>
<tr>
<td valign="top"><a href="https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/result.png"><img width="100%" src="https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/result.png" alt="White sailboat on turquoise water below an Italian cliffside village"/></a></td>
<td valign="top"><a href="https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/mobile.png"><img width="100%" src="https://raw.githubusercontent.com/achrafdev89/VisionForge/bfbbb8aa4f8f9489e3f4019f432f52ce6dca741f/screenshots/mobile.png" alt="Mobile prompt controls and a preview of the sunlit Italian coast"/></a></td>
</tr>
</table>

## How it works

| Component | Responsibility |
| --- | --- |
| [Frontend](frontend) | HTML, CSS, JavaScript and SVG handle the controls, illustration, preview, downloads and local gallery. |
| [API](backend/server.js) | Node.js and Express receive `POST /api/generate-image`, add style instructions and call OpenAI’s `gpt-image-2`. |
| [Demo tools](scripts/capture-screenshots.js) | Playwright drives the studio with sample images. FFmpeg converts the walkthrough into a GIF. |

## Run locally

Use Node.js 20 or newer and npm. Real generation requires an OpenAI API key and may incur charges.

### 1. Start the API

```bash
git clone https://github.com/achrafdev89/VisionForge.git
cd VisionForge/backend
npm ci
cp .env.example .env
```

Set `OPENAI_API_KEY` in `backend/.env`, then run `npm run dev`. Keep the key on the server. The API listens on port 5000 by default.

### 2. Start the frontend

For local testing, replace the deployed Render URL in [frontend/script.js](frontend/script.js) with your local endpoint.

```js
const API_URL = "http://localhost:5000/api/generate-image";
```

In a second terminal, run `npx serve frontend` from the repository root and open the address it prints. Restore the Render endpoint before deploying the frontend to Cloudflare Workers.

## Deployment

Cloudflare Workers builds from the `main` branch of this repository. The [Wrangler configuration](wrangler.jsonc) publishes only `frontend/` to [the live studio](https://ai-image-generator.achibane-dev.workers.dev/). The static files need no compilation. The Express API runs separately on Render.

## Refresh the demo

Run the [Update Screenshots workflow](https://github.com/achrafdev89/VisionForge/actions/workflows/screenshots.yml) on `main` to refresh the README media. The workflow commits the screenshots and GIF to the repository. To publish a new set here, update the screenshot links in this README to the new media commit. It uses sample images and makes no paid image requests.

To reproduce the capture locally, install FFmpeg and run these commands from the repository root.

```bash
npm ci
npx playwright install chromium
npm run screenshots
npm run demo:gif
```

## Roadmap

- [x] Six art styles, three ratios, three quality tiers
- [x] Local gallery with persistence
- [x] Automated offline screenshot + demo pipeline
- [ ] User accounts and cloud-synced gallery
- [ ] Image upscaling and variations
- [ ] Shareable prompt links
- [ ] Community showcase

---

Built by **[Achraf Chibane](https://github.com/achrafdev89)** · [LinkedIn](https://linkedin.com/in/achraf-chibane) · [MIT License](LICENSE)
