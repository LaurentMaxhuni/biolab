import {
  Camera,
  Scene,
  Mesh,
  Matrix4,
  Matrix3,
  Vector3,
  Color,
  SRGBColorSpace,
  WebGLRenderer,
  type MeshStandardMaterial,
} from "three";

// Use the exact same scene and controls on devices without hardware acceleration.
export function organRenderer({ canvas }: { canvas: unknown }) {
  const el = canvas as HTMLCanvasElement;
  const context = el.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (context)
    return new WebGLRenderer({
      canvas: el,
      context,
      alpha: true,
      antialias: true,
    });
  const ctx = el.getContext("2d")!;
  let frame: ImageData,
    depth: Float32Array,
    solid: Float32Array,
    last = 0;
  const mvp = new Matrix4(),
    normal = new Matrix3(),
    v = new Vector3(),
    color = new Color(),
    emission = new Color();
  const light = new Vector3(-0.45, 0.68, 0.64).normalize();
  let verts = new Float32Array(0);
  function draw(mesh: Mesh, camera: Camera, glass: boolean) {
    const mat = mesh.material as MeshStandardMaterial;
    if (mat.transparent !== glass || !mat.color || !mat.visible) return;
    const geo = mesh.geometry,
      p = geo.attributes.position,
      n = geo.attributes.normal,
      tint = geo.attributes.color;
    if (!p || !n) return;
    const { width: w, height: h, data } = frame;
    const ids = geo.index?.array;
    mvp
      .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      .multiply(mesh.matrixWorld);
    normal.getNormalMatrix(mesh.matrixWorld);
    if (verts.length < p.count * 6) verts = new Float32Array(p.count * 6);
    const a = verts;
    if (mat.emissive)
      emission.copy(mat.emissive).multiplyScalar(mat.emissiveIntensity);
    for (let i = 0; i < p.count; i++) {
      const k = i * 6;
      v.fromBufferAttribute(p, i).applyMatrix4(mvp);
      a[k] = (1 + v.x) * w * 0.5;
      a[k + 1] = (1 - v.y) * h * 0.5;
      a[k + 2] = v.z;
      v.fromBufferAttribute(n, i).applyNormalMatrix(normal);
      const diff =
        0.34 + 0.95 * Math.max(0, v.dot(light)) + 0.24 * Math.max(0, v.y);
      const gloss =
        0.23 *
        Math.pow(Math.max(0, -0.25 * v.x + 0.375 * v.y + 0.893 * v.z), 32);
      color.copy(mat.color);
      if (mat.vertexColors && tint) {
        color.r *= tint.getX(i);
        color.g *= tint.getY(i);
        color.b *= tint.getZ(i);
      }
      color.multiplyScalar(diff).addScalar(gloss);
      if (mat.emissive) color.add(emission);
      color.convertLinearToSRGB();
      a[k + 3] = color.r * 255;
      a[k + 4] = color.g * 255;
      a[k + 5] = color.b * 255;
    }
    for (let i = 0; i < (ids?.length ?? p.count); i += 3) {
      const u = (ids ? ids[i] : i) * 6,
        b = (ids ? ids[i + 1] : i + 1) * 6,
        c = (ids ? ids[i + 2] : i + 2) * 6;
      const x = a[u],
        y = a[u + 1],
        bx = a[b] - x,
        by = a[b + 1] - y,
        cx = a[c] - x,
        cy = a[c + 1] - y;
      const det = bx * cy - by * cx;
      if (Math.abs(det) < 0.00001) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(x, a[b], a[c]))),
        x1 = Math.min(w - 1, Math.floor(Math.max(x, a[b], a[c])));
      const y0 = Math.max(0, Math.ceil(Math.min(y, a[b + 1], a[c + 1]))),
        y1 = Math.min(h - 1, Math.floor(Math.max(y, a[b + 1], a[c + 1])));
      for (let j = y0; j <= y1; j++)
        for (let l = x0; l <= x1; l++) {
          const f = ((l - x) * cy - (j - y) * cx) / det,
            g = ((j - y) * bx - (l - x) * by) / det,
            e = 1 - f - g;
          if (f < 0 || g < 0 || e < 0) continue;
          const z = a[u + 2] * e + a[b + 2] * f + a[c + 2] * g,
            idx = j * w + l;
          if (z >= depth[idx] || z < -1 || z > 1) continue;
          depth[idx] = z;
          const k = 4 * idx,
            alpha = glass ? mat.opacity : 1,
            base = glass ? (solid[k + 3] / 255) * (1 - alpha) : 0;
          for (let q = 0; q < 3; q++)
            data[k + q] =
              ((a[u + 3 + q] * e + a[b + 3 + q] * f + a[c + 3 + q] * g) *
                alpha +
                base * solid[k + q]) /
              (alpha + base);
          data[k + 3] = 255 * (alpha + base);
        }
    }
  }
  return {
    domElement: el,
    outputColorSpace: SRGBColorSpace,
    setPixelRatio() {},
    setSize(w: number, h: number) {
      const ratio = Math.min(1.5, 550 / Math.max(1, Math.min(w, h)));
      el.width = Math.max(1, Math.round(w * ratio));
      el.height = Math.max(1, Math.round(h * ratio));
      el.style.width = "100%";
      el.style.height = "100%";
      frame = ctx.createImageData(el.width, el.height);
      depth = new Float32Array(el.width * el.height);
      solid = new Float32Array(depth.length * 4);
    },
    render(scene: Scene, camera: Camera) {
      const now = performance.now();
      if (!frame || now - last < 40) return;
      last = now;
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      frame.data.fill(0);
      depth.fill(Infinity);
      scene.traverseVisible((o) => {
        if (o instanceof Mesh) draw(o, camera, false);
      });
      solid.set(frame.data);
      scene.traverseVisible((o) => {
        if (o instanceof Mesh && o.renderOrder !== 2) draw(o, camera, true);
      });
      solid.set(frame.data);
      scene.traverseVisible((o) => {
        if (o instanceof Mesh && o.renderOrder === 2) draw(o, camera, true);
      });
      ctx.putImageData(frame, 0, 0);
    },
  };
}
