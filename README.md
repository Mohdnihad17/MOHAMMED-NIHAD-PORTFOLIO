
# Mohammed Nihad

Static HTML, CSS and vanilla ES modules. No build or package installation. From this folder run `python -m http.server 8000` and open [localhost](http://localhost:8000). The separate Nihad-Classic.html is a standalone snapshot. Deploy the source folder for smaller initial downloads.

## Files

- index.html — content, icons, SEO and marked photo, screenshot and résumé slots
- css/style.css — themes, responsive layout and animation styles
- js/config.js — profile data and effect switches
- js/main.js — controls, counters, forms, profile terminal
- js/desktop.js — optional Three.js, GSAP/ScrollTrigger, Lenis and pointer effects
- assets/ — resume.pdf, inter.woff2, OFL.txt, logo.svg, noise.png, stars.svg, field.bin, orb.webp, share.jpg, shield.svg, flow.svg and pulse.svg

## Personalise

In js/config.js, add the public Formspree ID from your verified form endpoint. Test delivery to your inbox. Without it the visitor must send a draft from their email app. Update the email in both config and HTML if it changes. The included PDF contains a phone number. Replace it before publishing if needed.


Add public HTTPS project and client links. Replace the project SVG illustrations with compressed screenshots and add descriptive alt text. Enter completed counts in labs in the documented order. Individual counts appear immediately. The total replaces the platform count when all three are supplied. Review availability and SOAR project status.

## Free static deployment

- GitHub Pages — put the extracted files at the root of a public repository. In Settings → Pages select Deploy from a branch, main and / (root).
- Netlify — drag the extracted folder containing index.html into Netlify Drop.
- Vercel — import the repository, select Other, leave the build command empty and use the repository root for output.

Set og:image to the absolute deployed URL of assets/share.jpg. Add og:url and a canonical link with the public page URL. Check the download, contact delivery and mobile Lighthouse scores on the deployed site.

## Effects

Set individual effects to false in js/config.js and reload.

| Switch | Feature |
|---|---|
| entrance | Staggered hero and globe entrance |
| orbit | Comet trails, floating sphere, stars and tap ripple |
| shimmer | Moving name gradient, status pulse and button sheen |
| showcase | Project zoom, light sweep and progress rail |
| boot | Terminal intro |
| decode | Name scramble |
| typing | Role typing |
| globe | WebGL particle globe, falls back to WebP |
| cursor | Dot, trailing ring and glow |
| magnetic | Button movement |
| tilt | Card rotation |
| spotlight | Pointer lighting |
| smooth | Lenis inertia |
| reveal | Native staggered reveals and timeline drawing |
| parallax | Moving star layer |
| marquee | Scrolling tools |
| counters | Count-up statistics |
| aurora | Background drift |
| progress | Scroll indicator |

The footer motion control saves a preference and reloads. OS reduced motion overrides it. Desktop libraries load only for fine-pointer desktops with sufficient reported resources and data saver off. Native scrolling, the project carousel and terminal remain available without those libraries.

For instant anchor jumps remove the scroll-behavior rule and disable smooth. For static chips and links remove their hover transforms and background-size transitions. To disable glass blur remove backdrop-filter declarations. To remove grain hide body::after. The horizontal showcase uses native scroll snap. Remove scroll-snap-type to disable snapping. The terminal opens with the >_ button. Commands include help, whoami, education, skills, experience, projects, contact, clear and exit.
The homepage Download CV button saves assets/resume.pdf separately from the terminal.



