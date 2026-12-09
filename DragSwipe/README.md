# DragSwipe PCF
Standalone Canvas Apps code component. Displays a JSON array of cards with mouse/touch drag, native scrolling, optional snap, and selected page output. It does not wrap existing Canvas controls.
## Build
Install Node.js, .NET SDK and Power Platform CLI (pac). In this directory run:
```sh
npm install
npm run build
mkdir Solution
cd Solution
pac solution init --publisher-name Components --publisher-prefix cmp
pac solution add-reference --path ..
dotnet build --configuration Release
```
Import the generated solution ZIP from Solution/bin/Release into your environment and enable code components for Canvas apps. Add DragSwipe from Get more components > Code.
## Properties
ItemsJson: JSON text, e.g. [{"title":"Dashboard","description":"24 tasks"},{"title":"Tasks","description":"8 today"}].
Vertical: true for vertical layout. SnapToPage: true for page snapping. EnableMouseDrag: enables mouse dragging. EnableTouch: enables touch dragging. CurrentIndex: zero-based selected page output; use in Power Fx for navigation. Arrow buttons and keyboard navigation are available.
## Verification
Source is provided as an initial implementation; run npm run build and test in your target Canvas app before production use.
