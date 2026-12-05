# TIME TO PDF

A static, browser-based PDF tools website starter.

## Included
- Merge PDFs
- Extract/split selected pages
- Delete selected pages
- Rotate all or selected pages
- Reorder pages
- Images (JPG/PNG) to PDF
- PDF pages to JPG ZIP
- Raster-based PDF compression (lossy)
- Text watermark
- Page numbers
- Word/Excel print-to-PDF guidance
- Ad placement placeholders and policy-page drafts

## Run locally
Open `index.html` in a modern browser. Internet access is required for the PDF libraries loaded from CDNs.

For best results, use a local static server:
`python -m http.server 8000`
Then open `http://localhost:8000`.

## Deploy free with Cloudflare Pages
1. Create a GitHub account and a new repository named `time-to-pdf`.
2. Upload all files in this folder to the repository root.
3. Sign in to Cloudflare and open Workers & Pages.
4. Choose Create application → Pages → Connect to Git.
5. Select the repository. Framework preset: None. Build command: leave blank. Build output directory: `/` (or `.` if prompted).
6. Deploy. Cloudflare provides a `*.pages.dev` address.
7. Test the site on desktop and mobile.

You can also use Cloudflare Pages direct upload by uploading the project folder from the Pages dashboard.

## Google AdSense
The dashed ad boxes are placeholders, not live ads.
1. Buy/use a domain if desired and publish a complete, useful site.
2. Add genuine original help content, a real contact email, accurate privacy policy and terms.
3. Apply at https://www.google.com/adsense/start/
4. After approval, add the AdSense site script to the `<head>` of `index.html`, replacing `ca-pub-XXXXXXXXXXXXXXXX` with your publisher ID.
5. Replace the ad placeholder blocks with the exact responsive ad-unit code supplied by AdSense.
6. Follow AdSense policies. Never click your own ads, ask visitors to click ads, or place ads where they can be mistaken for tool buttons/download links. Approval and earnings are not guaranteed.

## Before launch
- Replace placeholder contact email.
- Update privacy policy to identify the exact advertising/analytics providers and consent practices you actually use.
- Add a consent solution if required for your visitors' regions and advertising setup.
- Test large PDFs and mobile memory limits.
- Add file-size/page limits if needed.
- Add a custom domain only when ready.

## Important technical notes
- Files for the implemented PDF tools are processed in the visitor's browser; they are not sent to a TIME TO PDF backend.
- PDF compression is lossy rasterization: it may reduce quality, remove selectable text and links, and change document accessibility. Keep the original.
- Direct DOC/DOCX/XLS/XLSX conversion, password encryption/decryption, OCR, signatures, and repair are not implemented in this starter. Office files can be exported/printed to PDF using their own apps.
- Third-party libraries are loaded from public CDNs. Check their current versions, licenses, availability and security before commercial launch.
