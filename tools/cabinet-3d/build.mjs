// Rebuilds the cabinet: new front label, brand logo in the header (replacing
// the misspelled 3D letters), and a stylised defibrillator inside, grouped
// under "Defibrillator / aed-1" so that later variants can sit beside it.
import fs from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'

const [, , inPath, outPath, labelPng, logoPng, aedFrontPng] = process.argv
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const doc = await io.read(inPath)
const root = doc.getRoot()
const buffer = root.listBuffers()[0]
const scene = root.listScenes()[0]

// ---- 1. Remove misspelled header letters --------------------------------
for (const node of root.listNodes()) {
  if (node.getName().includes('DefribrillateurTN letter')) {
    const mesh = node.getMesh()
    node.dispose()
    mesh?.listPrimitives().forEach((p) => {
      p.listAttributes().forEach((a) => a.dispose())
      p.getIndices()?.dispose()
    })
    mesh?.dispose()
  }
}
root.listMaterials().filter((m) => m.getName().includes('lettering')).forEach((m) => m.dispose())

// ---- 2. New front label ---------------------------------------------------
const labelMat = root.listMaterials().find((m) => m.getName().includes('Printed front label'))
labelMat.getBaseColorTexture().setImage(fs.readFileSync(labelPng)).setMimeType('image/png')
labelMat.setAlphaMode('MASK').setAlphaCutoff(0.5)

// ---- helpers ---------------------------------------------------------------
const srgb = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return [...c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)), 1]
}

function primitive(positions, normals, indices, uvs) {
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(positions)).setBuffer(buffer))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(normals)).setBuffer(buffer))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(indices)).setBuffer(buffer))
  if (uvs) prim.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(new Float32Array(uvs)).setBuffer(buffer))
  return prim
}

/**
 * Box with every edge rounded to radius r, centred on c, of full size s.
 * `taper` narrows the top: 0.07 makes it 7 % narrower than the bottom.
 */
function roundedBox(c, s, r, n = 10, taper = 0) {
  const h = s.map((v) => v / 2)
  const inner = h.map((v) => Math.max(v - r, 0))
  const P = [], N = [], I = []
  const faces = [
    [0, 1, 2, 1], [0, 2, 1, -1], [1, 2, 0, 1], [1, 0, 2, -1], [2, 0, 1, 1], [2, 1, 0, -1],
  ]
  for (const [ax, au, av, sign] of faces) {
    const base = P.length / 3
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const p = [0, 0, 0]
      p[ax] = sign * h[ax]
      p[au] = (i / n * 2 - 1) * h[au] * (sign > 0 ? 1 : 1)
      p[av] = (j / n * 2 - 1) * h[av]
      const q = p.map((v, k) => Math.min(Math.max(v, -inner[k]), inner[k]))
      let d = p.map((v, k) => v - q[k])
      const len = Math.hypot(...d)
      if (len < 1e-9) { d = [0, 0, 0]; d[ax] = sign } else d = d.map((v) => v / len)
      const out = q.map((v, k) => v + d[k] * r)
      out[0] *= 1 - taper * ((out[1] + h[1]) / (2 * h[1]))
      P.push(out[0] + c[0], out[1] + c[1], out[2] + c[2])
      N.push(...d)
    }
    // Winding: u x v must point along +normal for CCW.
    const uxv = (au + 1) % 3 === av ? 1 : -1
    const flip = uxv * sign < 0
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = base + j * (n + 1) + i, b = a + 1, d2 = a + n + 1, e = d2 + 1
      if (flip) I.push(a, d2, b, b, d2, e)
      else I.push(a, b, d2, b, e, d2)
    }
  }
  return primitive(P, N, I)
}

function material(name, hex, roughness, extra = {}) {
  const m = doc.createMaterial(name).setBaseColorFactor(srgb(hex)).setRoughnessFactor(roughness).setMetallicFactor(extra.metal ?? 0)
  if (extra.emissive) m.setEmissiveFactor(srgb(extra.emissive).slice(0, 3))
  return m
}

// ---- 3. Logo on the header, wrapped onto the dome --------------------------
const domeNode = root.listNodes().find((n) => n.getName() === 'Cover / transparent domed front')
const dome = domeNode.getMesh().listPrimitives()[0]
const dPos = dome.getAttribute('POSITION').getArray()
const dIdx = dome.getIndices().getArray()

/** Frontmost z of the dome at (x, y), by casting a ray along -z. */
function domeZ(x, y) {
  let best = -Infinity
  for (let t = 0; t < dIdx.length; t += 3) {
    const [a, b, c] = [dIdx[t], dIdx[t + 1], dIdx[t + 2]].map((i) => [dPos[i * 3], dPos[i * 3 + 1], dPos[i * 3 + 2]])
    // 2D barycentric test in the xy plane.
    const det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
    if (Math.abs(det) < 1e-14) continue
    const l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / det
    const l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / det
    const l3 = 1 - l1 - l2
    if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue
    best = Math.max(best, l1 * a[2] + l2 * b[2] + l3 * c[2])
  }
  return best
}

{
  const W = 0.13, H = W / 4, X0 = -W / 2, Y0 = 0.3625
  const nx = 40, ny = 12, P = [], N = [], U = [], I = []
  const zs = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = X0 + (i / nx) * W, y = Y0 + (j / ny) * H
    zs.push(domeZ(x, y))
  }
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = X0 + (i / nx) * W, y = Y0 + (j / ny) * H
    const z = zs[j * (nx + 1) + i]
    if (!Number.isFinite(z)) throw new Error(`logo outside dome at ${x},${y}`)
    // Normal from neighbouring heights.
    const zx = zs[j * (nx + 1) + Math.min(i + 1, nx)] - zs[j * (nx + 1) + Math.max(i - 1, 0)]
    const zy = zs[Math.min(j + 1, ny) * (nx + 1) + i] - zs[Math.max(j - 1, 0) * (nx + 1) + i]
    const dx = (Math.min(i + 1, nx) - Math.max(i - 1, 0)) * W / nx
    const dy = (Math.min(j + 1, ny) - Math.max(j - 1, 0)) * H / ny
    const n = [-zx / dx, -zy / dy, 1], l = Math.hypot(...n)
    const nn = n.map((v) => v / l)
    P.push(x + nn[0] * 0.0012, y + nn[1] * 0.0012, z + nn[2] * 0.0012)
    N.push(...nn)
    U.push(i / nx, 1 - j / ny)
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1
    I.push(a, b, c, b, d, c)
  }
  console.log('logo z range', Math.min(...zs).toFixed(4), Math.max(...zs).toFixed(4))
  const tex = doc.createTexture('Header logo').setImage(fs.readFileSync(logoPng)).setMimeType('image/png')
  const mat = doc.createMaterial('12 | Header logo').setBaseColorTexture(tex).setRoughnessFactor(0.4).setMetallicFactor(0).setAlphaMode('BLEND')
  const mesh = doc.createMesh('Header / brand logo').addPrimitive(primitive(P, N, I, U).setMaterial(mat))
  const node = doc.createNode('Header / brand logo').setMesh(mesh)
  domeNode.getParentNode().addChild(node)
}

// ---- 4. Defibrillator, BeneHeart C shape (21 x 28.6 x 7.8 cm) -------------
// Orange body narrowing towards the top, handle opening at the top, front lid
// carrying the arrow, the expiry window and the heart. No manufacturer mark.
{
  const BASE = 0.058, H = 0.286, W = 0.21, D = 0.078, ZC = -0.022
  const TOP = BASE + H, FRONT = ZC + D / 2

  const orange = material('20 | AED orange body', '#f08a1c', 0.45)
  const lidOrange = material('21 | AED front lid', '#f59a2e', 0.4)
  const seam = material('22 | AED lid seam', '#b8601a', 0.55)
  const dark = material('23 | AED dark grey', '#3a3e42', 0.6)

  const parts = [
    ['body', orange, [0, BASE + H / 2, ZC], [W, H, D], 0.018, 0.07],
    // The handle opening: dark insets on both faces read as a hole.
    ['handle opening front', dark, [0, TOP - 0.036, FRONT + 0.0004], [0.125, 0.034, 0.002], 0.009, 0],
    ['handle opening back', dark, [0, TOP - 0.036, ZC - D / 2 - 0.0004], [0.125, 0.034, 0.002], 0.009, 0],
    ['front lid', lidOrange, [0, 0.176, FRONT + 0.003], [0.19, 0.212, 0.008], 0.006, 0.05],
    ['lid seam', seam, [0, BASE + 0.008, FRONT + 0.001], [0.17, 0.004, 0.004], 0.0015, 0],
    ['grey base', dark, [0, BASE + 0.012, ZC - D / 4], [W + 0.002, 0.024, D / 2 + 0.002], 0.008, 0],
  ]
  const group = doc.createNode('Defibrillator / beneheart-c')
  for (const [name, mat, c, s, r, taper] of parts) {
    const mesh = doc.createMesh(`AED / ${name}`).addPrimitive(roundedBox(c, s, r, 12, taper).setMaterial(mat))
    group.addChild(doc.createNode(`AED / ${name}`).setMesh(mesh))
  }

  // Printed front: a flat quad just in front of the lid.
  const z = FRONT + 0.0074, x0 = -0.09, x1 = 0.09, y0 = 0.072, y1 = 0.28
  const tex = doc.createTexture('AED front print').setImage(fs.readFileSync(aedFrontPng)).setMimeType('image/png')
  const mat = doc.createMaterial('24 | AED front print').setBaseColorTexture(tex).setRoughnessFactor(0.4).setMetallicFactor(0).setAlphaMode('BLEND')
  const quad = primitive(
    [x0, y0, z, x1, y0, z, x0, y1, z, x1, y1, z],
    [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1],
    [0, 1, 2, 1, 3, 2],
    [0, 1, 1, 1, 0, 0, 1, 0],
  ).setMaterial(mat)
  group.addChild(doc.createNode('AED / front print').setMesh(doc.createMesh('AED / front print').addPrimitive(quad)))

  scene.addChild(group)
}

doc.getRoot().getAsset().generator = 'Defibrillateur.TN / curved transparent cabinet / revision 6 (label, logo, BeneHeart-style AED)'
await io.write(outPath, doc)
console.log('written', fs.statSync(outPath).size)
