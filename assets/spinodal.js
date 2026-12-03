// Periodic finite-difference Cahn–Hilliard model, in dimensionless units.
const canvas = document.querySelector('#spinodal');
if (canvas) {
  const w = 128, h = 96, size = w*h;
  const tile = document.createElement('canvas');
  tile.width = w;
  tile.height = h;
  const output = canvas.getContext('2d');
  const c = Float32Array.from({length:size}, () => 0.24*(Math.random()-0.5));
  const mu = new Float32Array(size);
  const left = new Int32Array(size), right = new Int32Array(size);
  const up = new Int32Array(size), down = new Int32Array(size);
  for (let i=0; i<size; i++) {
    left[i] = i%w ? i-1 : i+w-1;
    right[i] = i%w === w-1 ? i-w+1 : i+1;
    up[i] = (i+size-w)%size;
    down[i] = (i+w)%size;
  }
  const lap = (a,i) => a[left[i]]+a[right[i]]+a[up[i]]+a[down[i]]-4*a[i];
  function step() {
    for(let i=0;i<size;i++) mu[i]=c[i]**3-c[i]-0.65*lap(c,i);
    for(let i=0;i<size;i++) c[i]+=0.035*lap(mu,i);
  }
  const ctx = tile.getContext('2d'), frame = ctx.createImageData(w,h);
  function draw() {
    for(let i=0;i<size;i++) {
      const f = (1+Math.tanh(3*c[i]))/2;
      frame.data.set([23+79*f,65+100*f,70+66*f,255],4*i);
    }
    ctx.putImageData(frame,0,0);
    // Render several small periodic domains behind the hero at display resolution.
    const width = Math.round(canvas.clientWidth), height = Math.round(canvas.clientHeight);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    output.setTransform(2,0,0,2,0,0);
    output.fillStyle = output.createPattern(tile,'repeat');
    output.fillRect(0,0,width/2,height/2);
  }
  let visible = true;
  new IntersectionObserver(entries => {visible = entries[0].isIntersecting}).observe(canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let ticks=0;
  function evolve() {
    if (!document.hidden && visible && (!reduced.matches || ticks<120)) {
      for(let j=0;j<6;j++) step();
      ticks+=6;
      draw();
    }
    if (!reduced.matches || ticks<120) setTimeout(evolve, reduced.matches ? 60 : 50);
  }
  // Start from an evolved field so the domains are legible on first paint.
  fetch('/assets/spinodal-seed.bin').then(response => {
    if (!response.ok) throw new Error('Seed unavailable');
    return response.arrayBuffer();
  }).then(buffer => {
    const seed = new Uint8Array(buffer);
    if (seed.length === size) c.set(Float32Array.from(seed, value => value / 127.5 - 1));
  }).catch(() => {}).finally(evolve);
}
