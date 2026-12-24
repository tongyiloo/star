// Hand tracking on its own thread. Frames come from the page, are looked at here, and go nowhere else.
let eyes;
onmessage = async ({data:q}) => {
  if (q.model) {
    try {
      const mp = await import(q.mp);
      eyes = await mp.HandLandmarker.createFromOptions({wasmLoaderPath:q.js,wasmBinaryPath:q.wasm},
        {baseOptions:{modelAssetBuffer:q.model,delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.6,minHandPresenceConfidence:.6,minTrackingConfidence:.5});
      const k = new OffscreenCanvas(320,240); k.getContext('2d').fillRect(0,0,320,240); // one blank look first, to be sure it can see at all
      const f = await createImageBitmap(k); eyes.detectForVideo(f,1); f.close(); postMessage({ready:1});
    } catch (e) { postMessage({fail:String(e&&e.message||e)}); }
    return;
  }
  let l, w; const asp = q.f.width/q.f.height;
  try { const r = eyes.detectForVideo(q.f,q.n); l = r.landmarks[0]; w = r.worldLandmarks[0]; } catch {}
  q.f.close(); postMessage({l,w,asp});
};
