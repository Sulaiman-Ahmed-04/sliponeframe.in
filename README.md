# Slip One Frame

Sulaiman Ahmed’s video editing portfolio for sliponeframe.in. The portfolio opens with a twenty-second montage from four finished pieces. The project player also connects the BlueMinch and podcast edits to their source footage.

## Preview and edit

Use the folder containing index.html as the website root. In the Sites source repository this is dist/. In the downloadable ZIP it is the extracted folder itself. With Python 3 installed, run the following command from the website root.

    python3 -m http.server 8000

On Windows use `py -m http.server 8000`. Open http://localhost:8000/ to view the site or http://localhost:8000/spidey.html to edit it. The editing studio stores drafts in the current browser. Save a draft, choose **Preview portfolio**, then choose **Export website ZIP** when ready to publish. Visitors see the published version until a new export is deployed.

The editable portfolio content is in projects.js. Video and poster files live in assets/work/, film stills in assets/stills/, and the portrait, résumé and social share image in assets/. If adding files directly, add their paths to site-files.json so future studio exports include them. The original footage stays with you. The MP4 files here are full-length web copies.

## Publish on your domain

1. Place the extracted site at the root of https://github.com/Sulaiman-Ahmed-04/sliponeframe.in so index.html sits alongside assets/. Push the files to the production branch.
2. Import that repository into Vercel. Select the Other preset, point the root and output at the folder containing index.html, leave the build command empty and deploy.
3. Add sliponeframe.in in the Vercel project’s Domains settings. Apply the exact DNS records Vercel shows at your domain provider. After verification, test https://sliponeframe.in/ and play the showreel on your phone.

The site uses plain HTML, CSS and JavaScript and keeps its fonts and videos locally. No database, API token or subscription is needed to edit a desktop copy. The guide in the desktop download includes a prompt for continuing in a fresh ChatGPT conversation.
