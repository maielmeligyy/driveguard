# DriveGuard

Explore eye opening and relative head movement in single-person recordings. Research and retrospective review only. Never operate while driving or rely on this for safety, medical, attention or fitness decisions.

## Run locally

Use Node 22.15 or newer from this repository root. No npm install or build is needed.

```sh
npm test
npm start
```

Open http://127.0.0.1:8042/ in a modern browser with WebAssembly, WebGL and video decoding. Set PORT to override. Opening the HTML directly from disk can block modules. The tests use synthetic data and a minimal DOM double. For a separate browser smoke test, set CHROME to a Chromium executable and run `node test/browser.js`. It starts a loopback server with a nested URL and an isolated temporary profile, then checks demo controls without selecting media.

For GitHub Pages serve the root as static files. For a portfolio copy index.html, style.css, app.js, core.js, scene.js, model.js and sw.js together to `/apps/driveguard/`. Keep the trailing slash, JavaScript MIME types and relative paths. There are no shared files or bundled weights. Bump the shell version in sw.js when updating cached files.

## Analyze

1. Start with **Run**, **Step** or the timeline. The synthetic portrait supplies generated points to the feature pipeline. It does not run a neural network or measure accuracy.
2. Choose **Load local ML**, then **Open video**. Pause on a neutral, forward-facing frame and use **Set neutral pose**. This resets the analysis segment. Set the eye cutoff from open and closed examples separately.
3. Use a finite, seekable MP4 or WebM supported by the browser. The muted decoder seeks to 100 ms intervals, fitting the source inside 960 × 540 without stretching. Processing is sequential and may run slower than real time. Samples can duplicate or miss source frames. Seeking or restarting clears temporal history and starts a new export segment. Labels retain their original predictions across seeks.
4. Export JSON before switching input, loading a different model, changing thresholds or recalibrating. These actions reset labels. Sample time in seconds equals index divided by 10. Exports contain measurements, settings, predictions and labels without video, audio or filename. Treat measurements as sensitive.

## Evaluate

Pause and independently label eyes and head, then **Score frame**. Re-scoring replaces a timestamp. Include neutral frames, turns, blinks and occlusions. The two confusion matrices treat closed and turned as positives. Missing observations reduce labeled coverage and are excluded from both matrices.

[MediaPipe Face Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js) runs on one face. EAR averages two vertical lid distances divided by eye width for each eye, then averages both eyes. The threshold applies to this mean. Turn and nod are nose projections along and perpendicular to the outer eye line in units of eye span, minus the neutral reading. Roll is the eye-line angle difference in degrees. Only absolute turn offset triggers the turn label. These proxies do not establish gaze or true 3D pose.

Closed share is the fraction of valid samples below cutoff in the latest 300 samples, not clinical PERCLOS. Blink candidates require 1–5 closed samples bounded by open samples. Missing faces break runs. Small faces, eyewear, multiple people, low light and extreme poses can yield invalid or misleading results.

Precision is TP / (TP + FP) and recall is TP / (TP + FN). A dash indicates no denominator. Choose thresholds on separate clips and score held-out frames sampled at fixed intervals. Visible overlays can bias labels. Demo scores do not establish real-world performance.

## Network and storage

The app requests no camera or microphone. Local files use browser object URLs. **Load local ML** explicitly downloads executable MediaPipe Tasks Vision 0.10.14 and WASM from cdn.jsdelivr.net and model revision 1 from storage.googleapis.com. These providers receive normal network metadata. Only use trusted hosting and dependencies. No frames are sent by the app. Per-frame IMAGE mode permits arbitrary seeks.

HTTPS or localhost allows the service worker to cache the static page. After successful loading, disconnect and revisit the same URL, then press **Load local ML** to reuse cached bytes. A cache miss attempts a download on that click. Storage eviction, private browsing, restrictive blob or WASM policies, unavailable hosts or unsupported graphics can prevent offline inference. **Clear cache** removes this app's model cache and unloads the active model and clip. Browser site settings can remove the shell. The synthetic demo remains available without model downloads.
