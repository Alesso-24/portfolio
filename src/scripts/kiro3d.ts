// Motor 3D de Kiro: placa y armado de la carcasa.
// Ejes (mm, los de los STL): +Y = frente, -Z = arriba. La carcasa usa los STL reales;
// placa = Gerbers + Pick & Place; batería, botones y pantalla = modelos aproximados.
import * as THREE from 'three'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const BASE = '/portfolio/'
const CX = 37.2
const CZ = 44.31
const wx = (px: number) => CX + (px - 60) // coordenadas de Altium -> mundo
const wz = (py: number) => CZ - (py - 60)
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => x * x * (3 - 2 * x)

type Mode = 'armado' | 'placa' | 'piezas'
type Label = { el: HTMLElement; at: THREE.Vector3; on: THREE.Object3D; loose: () => boolean }

const mat = (color: number, rough = 0.6, metal = 0.05) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal })

function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: THREE.Vector3) {
  const mesh = new THREE.Mesh(geo, m)
  mesh.position.copy(pos)
  parent.add(mesh)
  return mesh
}
const box = (p: THREE.Object3D, at: THREE.Vector3, w: number, d: number, h: number, m: THREE.Material) => add(p, new THREE.BoxGeometry(w, d, h), m, at)
function cyl(p: THREE.Object3D, at: THREE.Vector3, r: number, len: number, m: THREE.Material, dir = V(0, 1, 0)) {
  const mesh = add(p, new THREE.CylinderGeometry(r, r, len, 48), m, at)
  mesh.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize())
  return mesh
}
function wire(p: THREE.Object3D, pts: THREE.Vector3[], color: number) {
  return add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.55, 8), mat(color, 0.5), V(0, 0, 0))
}
function textTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  draw(g)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/* ───────── receptáculo USB-C (8.94 × 3.26 mm), boca hacia abajo del aparato ───────── */
function stadium(w: number, h: number, shape: THREE.Shape | THREE.Path = new THREE.Shape()) {
  const r = h / 2
  const x = w / 2 - r
  shape.moveTo(-x, -r)
  shape.lineTo(x, -r)
  shape.absarc(x, 0, r, -Math.PI / 2, Math.PI / 2, false)
  shape.lineTo(-x, r)
  shape.absarc(-x, 0, r, Math.PI / 2, (3 * Math.PI) / 2, false)
  return shape
}
function shapeUsb(mesh: THREE.Mesh) {
  const shell = stadium(8.94, 3.26) as THREE.Shape
  shell.holes.push(stadium(8.2, 2.5, new THREE.Path()) as THREE.Path)
  const geo = new THREE.ExtrudeGeometry(shell, { depth: 7.3, bevelEnabled: false, curveSegments: 16 })
  geo.translate(0, 0, -3.65)
  mesh.geometry.dispose()
  mesh.geometry = geo
  box(mesh, V(0, 0, -3.2), 8.2, 2.5, 0.8, mat(0x15161a, 0.6))
  box(mesh, V(0, 0, 0.2), 6.6, 0.7, 6, mat(0x101114, 0.4))
}

/* ───────── conector JST PH y su cable ───────── */
function plug(root: THREE.Object3D, at: THREE.Vector3) {
  box(root, at, 5.6, 3.2, 4.6, mat(0xf2efe6, 0.45))
}

/* ───────── placa ───────── */
type Part = { px: number; py: number; w: number; h: number; from: number; t: number; color: number; rough?: number; metal?: number; lift: number; name?: string }
function buildBoard(root: THREE.Object3D) {
  const outline: [number, number][] = [[48.5, 87.85], [71.5, 87.85]]
  const arc = (a: number, b: number) => {
    for (let i = 0; i <= 32; i++) {
      const t = ((a + ((b - a) * i) / 32) * Math.PI) / 180
      outline.push([60 + 20 * Math.cos(t), 60 + 20 * Math.sin(t)])
    }
  }
  arc(54.9, -61.5)
  arc(-118.5, -234.9)

  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(wx(x), wz(y))))
  const body = new THREE.ExtrudeGeometry(shape, { depth: 0.96, bevelEnabled: false })
  body.rotateX(Math.PI / 2)
  add(root, body, mat(0x8b8758, 0.8), V(0, 13.58, 0))

  const loader = new THREE.TextureLoader()
  const tris = THREE.ShapeUtils.triangulateShape(outline.map(([x, y]) => new THREE.Vector2(x, y)), [])
  for (const [url, y, mirror] of [['pcb-top.webp', 13.62, false], ['pcb-bottom.webp', 12.58, true]] as const) {
    const pos: number[] = []
    const uv: number[] = []
    for (const tri of tris)
      for (const i of tri) {
        const [px, py] = outline[i]
        pos.push(wx(px), y, wz(py))
        const u = (px - 40) / 40
        uv.push(mirror ? 1 - u : u, (py - 42.4) / 45.45)
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    const map = loader.load(BASE + 'images/kiro/3d/' + url)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    add(root, g, new THREE.MeshStandardMaterial({ map, roughness: 0.55, side: THREE.DoubleSide }), V(0, 0, 0))
  }

  const parts: Part[] = [
    { px: 52.4, py: 53.06, w: 2.5, h: 17.5, from: 13.6, t: 1.37, color: 0x17181b, lift: 4 },
    { px: 67.6, py: 53.06, w: 2.5, h: 17.5, from: 13.6, t: 1.37, color: 0x17181b, lift: 4 },
    { px: 60, py: 53.06, w: 17.8, h: 21, from: 14.97, t: 1, color: 0x1b1d22, lift: 11 },
    { px: 60, py: 55.6, w: 11, h: 11.6, from: 15.97, t: 1.75, color: 0xcfd3d8, rough: 0.28, metal: 0.85, lift: 18, name: 'XIAO RP2350' },
    { px: 60, py: 44.76, w: 8.94, h: 7.3, from: 15.97, t: 3.26, color: 0xc3c8cf, rough: 0.22, metal: 0.95, lift: 15, name: 'USB-C' },
    { px: 45.47, py: 54.95, w: 6, h: 7.4, from: 13.6, t: 4.8, color: 0xf2efe6, lift: 9, name: 'J2 · batería' },
    { px: 67.92, py: 65.63, w: 6, h: 7.4, from: 13.6, t: 4.8, color: 0xf2efe6, lift: 11, name: 'J4 · botón' },
    { px: 61.76, py: 77.98, w: 7.4, h: 6, from: 13.6, t: 4.8, color: 0xf2efe6, lift: 13, name: 'J3 · botón' },
    { px: 71.88, py: 54.61, w: 3, h: 3, from: 13.6, t: 1.1, color: 0x15161a, lift: 15, name: 'Acelerómetro' },
    { px: 57.91, py: 70.23, w: 2.9, h: 1.4, from: 13.6, t: 1.1, color: 0x15161a, lift: 10, name: 'Q1' },
    ...[[75.95, 56.57], [75.95, 53.02]].map(([px, py]) => ({ px, py, w: 0.6, h: 1.1, from: 13.6, t: 0.7, color: 0xc29660, lift: 7 })),
    { px: 49.28, py: 46.92, w: 0.6, h: 1.1, from: 13.6, t: 0.6, color: 0x22242a, lift: 7 },
    // cara de abajo
    ...[[75.18, 61.53], [75.18, 64.64], [47.24, 50.87], [54.99, 64.96]].map(([px, py]) => ({ px, py, w: 0.6, h: 1.1, from: 11.98, t: 0.6, color: 0x22242a, lift: -7 })),
    ...[[59.06, 64.96], [62.99, 64.96], [62.99, 69.54]].map(([px, py]) => ({ px, py, w: 0.6, h: 1.1, from: 11.88, t: 0.7, color: 0xc29660, lift: -7 })),
  ]
  return parts.map((p) => {
    const mesh = box(root, V(wx(p.px), p.from + p.t / 2, wz(p.py)), p.w, p.t, p.h, mat(p.color, p.rough ?? 0.55, p.metal ?? 0.05))
    if (p.name === 'USB-C') shapeUsb(mesh)
    return { mesh, y: mesh.position.y, lift: p.lift, name: p.name }
  })
}

/* ───────── batería LiPo con su cable y conector (una sola pieza) ───────── */
function buildBattery(root: THREE.Object3D) {
  box(root, V(CX, 3.7, 40.2), 20, 6, 32.6, mat(0xcfd2d6, 0.32, 0.75))
  box(root, V(CX, 3.7, 22.6), 20.2, 5.4, 3.4, mat(0xd9a52b, 0.4, 0.2))
  const label = textTexture(256, 420, (g) => {
    g.fillStyle = '#d6d9dd'
    g.fillRect(0, 0, 256, 420)
    g.fillStyle = '#22252a'
    g.textAlign = 'center'
    g.font = 'bold 40px monospace'
    g.fillText('LiPo', 128, 170)
    g.font = '32px monospace'
    g.fillText('3.7 V', 128, 220)
    g.fillText('400 mAh', 128, 262)
    g.fillText('+   −', 128, 320)
  })
  const sticker = add(root, new THREE.PlaneGeometry(19, 31), new THREE.MeshStandardMaterial({ map: label, roughness: 0.35, metalness: 0.4 }), V(CX, 6.75, 40.2))
  sticker.rotation.x = -Math.PI / 2
  const end = V(wx(45.47), 20, wz(54.95)) // enchufa en J2
  wire(root, [V(CX - 3, 3.7, 21), V(CX - 9, 5, 17), V(CX - 21, 9, 30), end.clone().add(V(-4, 1, 3)), end], 0xd2342c)
  wire(root, [V(CX + 1, 3.7, 21), V(CX - 8, 4, 15.5), V(CX - 22.5, 8, 31), end.clone().add(V(-4.5, -1, 5)), end.clone().add(V(0.6, 0, 1))], 0x17181b)
  plug(root, end)
}

/* ───────── botón 12×12 con tapa, sus cables y conector (una sola pieza) ───────── */
function buildButton(root: THREE.Object3D, at: THREE.Vector3, dir: THREE.Vector3, color: number, end: THREE.Vector3) {
  const d = dir.clone().normalize()
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)
  const p = (along: number) => at.clone().addScaledVector(d, along)
  const body = box(root, p(-4.2), 12, 4.2, 12, mat(0x15161a, 0.5))
  body.quaternion.copy(q)
  const plate = box(root, p(-2), 11, 0.5, 11, mat(0xc4c8ce, 0.3, 0.85))
  plate.quaternion.copy(q)
  cyl(root, p(0.2), 3.1, 4.4, mat(0x15161a, 0.5), d)
  cyl(root, p(3.4), 5.9, 5.2, mat(color, 0.32), d)
  cyl(root, p(6.2), 5.3, 0.7, mat(color, 0.25), d)
  for (const [off, c] of [[-3, 0xd2342c], [3, 0x17181b]] as const) {
    const start = p(-6.4).add(V(0, off, 0))
    const mid = start.clone().lerp(end, 0.5).add(V(0, off * 0.5 + 4, -3))
    wire(root, [p(-4.4).add(V(0, off, 0)), start, mid, end.clone().add(V(off * 0.25, 0.5, 0))], c)
  }
  plug(root, end)
}

/* ───────── pantalla redonda con ojos vivos (una sola pieza) ───────── */
function buildDisplay(root: THREE.Object3D) {
  const blue = mat(0x1f55a8, 0.45)
  cyl(root, V(37.4, 26.3, 42), 19.4, 1.6, blue)
  box(root, V(37.4, 26.3, 20.4), 22, 1.6, 12, blue)
  // pines del módulo: bajan hasta los huecos de J1
  for (let i = 0; i < 7; i++) cyl(root, V(37.4 + (i - 3) * 2.54, 19.2, 17.74), 0.42, 12.8, mat(0xd9b45c, 0.3, 0.9))
  box(root, V(37.4, 24.4, 17.74), 17.8, 2.2, 2.5, mat(0x15161a, 0.6))
  box(root, V(37.4, 27.5, 24), 14, 0.8, 3, mat(0x9a6a2c, 0.5))
  // el cristal atraviesa la ventana y queda al ras de la cara de la tapa (y = 30.15)
  cyl(root, V(37.4, 28.6, 42), 17.9, 3, mat(0x07080b, 0.16))
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')!
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const screen = add(root, new THREE.CircleGeometry(17.5, 64), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }), V(37.4, 30.17, 42))
  screen.rotation.x = -Math.PI / 2
  // awake: 0 = apagada, 1 = ojos abiertos
  return (time: number, awake: number) => {
    g.fillStyle = '#040507'
    g.fillRect(0, 0, 512, 512)
    if (awake > 0.01) {
      const blink = time % 3.4 > 3.22 ? 0.08 : 1
      const look = Math.sin(time * 0.9) * 26
      const color = ['#4de3ff', '#9b7bff', '#ffd23f'][Math.floor(time / 6.8) % 3]
      const h = 96 * ease(awake) * blink
      for (const x of [168, 344]) {
        g.fillStyle = color
        g.beginPath()
        g.ellipse(x + look * 0.4, 266, 66, Math.max(h, 6), 0, 0, Math.PI * 2)
        g.fill()
        if (h > 30) {
          g.fillStyle = '#081418'
          g.beginPath()
          g.ellipse(x + look, 280, 28, h * 0.45, 0, 0, Math.PI * 2)
          g.fill()
        }
      }
    }
    texture.needsUpdate = true
  }
}

/** el STL viene en triángulos planos: se promedian las normales y solo quedan duros los cantos */
const smooth = (geo: THREE.BufferGeometry) => {
  geo.deleteAttribute('normal')
  return toCreasedNormals(mergeVertices(geo, 0.01), Math.PI / 4)
}
const SHELL = 0x7fa6f2
const shellMat = () => new THREE.MeshStandardMaterial({ color: SHELL, roughness: 0.82, metalness: 0, envMapIntensity: 0.7 })

const EN: Record<string, string> = {
  'Base': 'Base', 'Tapa': 'Cover', 'XIAO RP2350': 'XIAO RP2350', 'Batería LiPo': 'LiPo battery', 'Placa Kiro v1': 'Kiro v1 board',
  'Botón azul': 'Blue button', 'Botón verde': 'Green button', 'Pantalla GC9A01': 'GC9A01 display', 'USB-C': 'USB-C', 'Q1': 'Q1',
  'J2 · batería': 'J2 · battery', 'J3 · botón': 'J3 · button', 'J4 · botón': 'J4 · button', 'Acelerómetro': 'Accelerometer',
}
const bi = (el: HTMLElement, es: string, en: string) => {
  el.innerHTML = '<span class="lang-es"></span><span class="lang-en"></span>'
  el.children[0].textContent = es
  el.children[1].textContent = en
}

export async function mountKiro(root: HTMLElement, mode: Mode) {
  const canvas = root.querySelector('canvas')!
  const stage = canvas.parentElement!
  const note = root.querySelector<HTMLElement>('.k3-load')!
  const caption = root.querySelector<HTMLElement>('.k3-caption')
  const slider = root.querySelector<HTMLInputElement>('input[type=range]') ?? document.createElement('input')
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    const scene = new THREE.Scene()
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
    scene.environmentIntensity = 0.55
    const key = new THREE.DirectionalLight(0xffffff, 1.6)
    key.position.set(-80, 140, -120)
    const rim = new THREE.DirectionalLight(0xffffff, 0.6)
    rim.position.set(120, -60, -20)
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5)
    fill.position.set(-130, -50, 60)
    scene.add(key, rim, fill)

    const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000)
    camera.up.set(0, 0, -1)
    const controls = new OrbitControls(camera, canvas)
    controls.enableZoom = false
    controls.enablePan = false
    controls.enableDamping = true
    controls.autoRotateSpeed = 0.9
    canvas.style.touchAction = 'pan-y' // OrbitControls lo pone en 'none'
    controls.minDistance = 22
    controls.maxDistance = 700
    controls.zoomSpeed = 0.9
    // la rueda solo hace zoom con el visor activo, para no atrapar el desplazamiento de la página
    canvas.addEventListener('pointerdown', () => (controls.enableZoom = true))
    canvas.addEventListener('pointerleave', () => { controls.enableZoom = false; canvas.removeAttribute('data-lenis-prevent') })
    canvas.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) { controls.enableZoom = true; e.preventDefault() }
      canvas.toggleAttribute('data-lenis-prevent', controls.enableZoom)
    }, { capture: true, passive: false })
    canvas.addEventListener('touchstart', (e) => { if (e.touches.length > 1) controls.enableZoom = true }, { passive: true })

    const labels: Label[] = []
    const label = (text: string, at: THREE.Vector3, on: THREE.Object3D, loose: () => boolean = () => on.position.lengthSq() > 12) => {
      const el = document.createElement('span')
      el.className = 'k3-label'
      bi(el, text, EN[text] ?? text)
      stage.appendChild(el)
      labels.push({ el, at, on, loose })
    }
    const group = () => {
      const g = new THREE.Group()
      scene.add(g)
      return g
    }

    // sombra suave en el piso
    const shadow = textTexture(256, 256, (g) => {
      const r = g.createRadialGradient(128, 128, 8, 128, 128, 128)
      r.addColorStop(0, 'rgba(0,0,0,.55)')
      r.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = r
      g.fillRect(0, 0, 256, 256)
    })
    const floor = add(scene, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, side: THREE.DoubleSide }), V(CX, 16, mode === 'armado' ? 86 : 72))

    const turntables: THREE.Group[] = []
    let xiao: THREE.Group | null = null
    let only = ''
    const pcb = group()
    const parts = mode === 'piezas' ? [] : buildBoard(pcb)

    type Piece = { g: THREE.Group; off: THREE.Vector3; from: number; to: number }
    const pieces: Piece[] = []
    let eyes: ((t: number, a: number) => void) | null = null

    if (mode === 'armado') {
      const loader = new STLLoader()
      const [tapaGeo, baseGeo] = await Promise.all([
        loader.loadAsync(BASE + 'downloads/kiro/kiro-carcasa-tapa.stl'),
        loader.loadAsync(BASE + 'downloads/kiro/kiro-carcasa-base.stl'),
      ])
      const base = group()
      base.userData.is = 'base'
      add(base, smooth(baseGeo), shellMat(), V(0, 0, 0))
      const bat = group()
      buildBattery(bat)
      const btns = [group(), group()]
      const dirL = V(-0.74, 0, -0.67)
      const dirR = V(0.72, 0, -0.7)
      buildButton(btns[0], V(20.6, 18.3, 22), dirL, 0x2f6fe0, V(wx(61.76), 20, wz(77.98))) // azul → J3
      buildButton(btns[1], V(55.4, 18, 21), dirR, 0x27a853, V(wx(67.92), 20, wz(65.63))) // verde → J4
      const lcd = group()
      eyes = buildDisplay(lcd)
      const tapa = group()
      add(tapa, smooth(tapaGeo), shellMat(), V(0, 21.1, 0)) // postes de 4.5 mm dentro de la base
      // la XIAO es un módulo aparte que primero se monta en la placa
      xiao = group()
      for (const part of parts.slice(0, 5)) xiao.add(part.mesh)
      pieces.push(
        { g: bat, off: V(0, 46, 0), from: 0.14, to: 0.3 },
        { g: pcb, off: V(0, 78, 0), from: 0.3, to: 0.46 },
        { g: btns[0], off: dirL.clone().multiplyScalar(34).add(V(0, 62, 0)), from: 0.46, to: 0.64 },
        { g: btns[1], off: dirR.clone().multiplyScalar(34).add(V(0, 62, 0)), from: 0.46, to: 0.64 },
        { g: lcd, off: V(0, 126, 0), from: 0.64, to: 0.82 },
        { g: tapa, off: V(0, 170, 0), from: 0.82, to: 1 },
      )
      label('Base', V(CX + 26, 10, 66), base, () => progress < 0.16)
      label('XIAO RP2350', V(CX, 20, 40), xiao, () => progress < 0.12)
      label('Batería LiPo', V(CX + 10, 6, 46), bat)
      label('Placa Kiro v1', V(wx(79), 14, wz(56)), pcb)
      label('Botón azul', V(14, 18, 16), btns[0])
      label('Botón verde', V(62, 18, 15), btns[1])
      label('Pantalla GC9A01', V(52, 26, 32), lcd)
      label('Tapa', V(66, 29, 34), tapa)
    } else if (mode === 'placa') {
      for (const p of parts) if (p.name) label(p.name, p.mesh.position.clone(), p.mesh)
    } else {
      // solo las dos piezas impresas, cada una girando sobre su eje
      const loader = new STLLoader()
      const files = [['tapa', 'Tapa', -47], ['base', 'Base', 47]] as const
      for (const [file, name, x] of files) {
        const geo = await loader.loadAsync(BASE + `downloads/kiro/kiro-carcasa-${file}.stl`)
        geo.center()
        const soft = smooth(geo)
        const g = group()
        g.userData = { file, x }
        add(g, soft, shellMat(), V(0, 0, 0))
        g.position.set(CX + x, 16, 41)
        turntables.push(g)
        label(name, V(0, 0, 46), g, () => true)
      }
    }

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let auto = !reduce
    let spinning = !reduce
    /* ── ver un componente de cerca ── */
    const items: Record<string, THREE.Object3D[]> = {}
    if (mode === 'armado') {
      const [bat, , btnL, btnR, lcd, tapa] = pieces.map((x) => x.g)
      const base = scene.children.find((o) => o.userData.is === 'base')!
      Object.assign(items, { tapa: [tapa], pantalla: [lcd], azul: [btnL], verde: [btnR], placa: [pcb, xiao!], xiao: [xiao!], bateria: [bat], base: [base] })
    } else if (mode === 'placa') {
      const named = (re: RegExp) => parts.filter((x) => x.name && re.test(x.name)).map((x) => x.mesh)
      Object.assign(items, { xiao: parts.slice(0, 5).map((x) => x.mesh), usb: named(/USB/), acel: named(/Acel/), q1: named(/Q1/), j2: named(/J2/), j3: named(/J3/), j4: named(/J4/) })
    }
    let focus = ''
    let frame = 0 // cuadros que faltan para encuadrar
    const chips = root.querySelectorAll<HTMLButtonElement>('[data-focus]')
    const setFocus = (name: string) => {
      focus = items[name] ? name : ''
      chips.forEach((c) => c.classList.toggle('is-on', c.dataset.focus === (focus || 'todo')))
      // en el armado se muestra solo lo elegido; en la placa se acerca sin ocultar nada
      if (mode === 'armado') {
        const keep = focus ? items[focus] : null
        for (const o of scene.children) if (o instanceof THREE.Group) o.visible = !keep || keep.includes(o)
      }
      if (focus) {
        auto = false
        spinning = mode === 'armado'
        goal = progress = mode === 'armado' ? 1 : 0
        frame = 2
      } else {
        controls.target.copy(target)
        zoom = 1
        look('iso')
        auto = !reduce
        spinning = !reduce
        t0 = performance.now()
      }
    }
    chips.forEach((c) => c.addEventListener('click', () => setFocus(c.dataset.focus!)))
    const dropFocus = () => {
      if (!focus) return
      focus = ''
      chips.forEach((c) => c.classList.toggle('is-on', c.dataset.focus === 'todo'))
      for (const o of scene.children) if (o instanceof THREE.Group) o.visible = true
      controls.target.copy(target)
      zoom = 1
      look('iso')
      spinning = false
    }
    const zoomBy = (k: number) => {
      spinning = false
      camera.position.sub(controls.target).multiplyScalar(k).add(controls.target)
    }

    const steps: [string, string][] = [
      ['1 · La XIAO se monta en la placa', '1 · The XIAO goes on the board'],
      ['2 · La batería entra al fondo', '2 · The battery goes in at the back'],
      ['3 · La placa asienta en su hueco', '3 · The board sits in its pocket'],
      ['4 · Los botones por los lados', '4 · Buttons through the sides'],
      ['5 · La pantalla al frente', '5 · Display in front'],
      ['6 · La tapa cierra con sus postes', '6 · The cover closes with its pegs'],
    ]
    let said = '' // el texto solo se reescribe cuando cambia (aria-live)
    let progress = mode === 'armado' ? (reduce ? 1 : 0) : 0 // armado: 1 = cerrado · placa: 1 = despiece
    let goal = progress
    let t0 = performance.now()
    let showLabels = true
    controls.addEventListener('start', () => (spinning = false))

    let zoom = 1
    const target = V(CX, mode === 'armado' ? 16 : 14, mode === 'armado' ? 41 : 38)
    const dirs: Record<string, THREE.Vector3> =
      mode === 'piezas'
        ? { iso: V(-0.35, 0.9, -0.25), front: V(0, 1, 0), back: V(0, -1, 0), side: V(-1, 0.05, -0.05) }
        : mode === 'armado'
        ? { iso: V(-0.66, 0.72, -0.26), front: V(0, 1, -0.02), side: V(-1, 0.05, -0.05), back: V(0.2, -1, -0.15) }
        : { iso: V(-0.5, 0.72, 0.48), front: V(0, 1, 0), back: V(0, -1, 0), side: V(-1, 0.28, 0) }
    const baseDist = mode === 'armado' ? 218 : mode === 'piezas' ? 340 : 148
    const look = (name: string) => {
      const len = focus ? camera.position.distanceTo(controls.target) : baseDist * zoom
      const d = dirs[name].clone().normalize().multiplyScalar(len)
      camera.position.copy(controls.target).add(d)
    }
    controls.target.copy(target)
    look('iso')

    root.querySelectorAll<HTMLButtonElement>('[data-act]').forEach((b) =>
      b.addEventListener('click', () => {
        const a = b.dataset.act!
        if (a === 'in') return zoomBy(0.78)
        if (a === 'out') return zoomBy(1.28)
        if (a === 'auto' && focus) return setFocus('todo')
        if (a === 'auto') { auto = true; spinning = true; t0 = performance.now(); return }
        if (a === 'labels') { showLabels = !showLabels; return }
        if (a === 'both' || a === 'tapa' || a === 'base') {
          only = a === 'both' ? '' : a
          const d = camera.position.clone().sub(controls.target).normalize()
          camera.position.copy(controls.target).addScaledVector(d, only ? 210 : baseDist)
          return
        }
        if (a in dirs) { spinning = false; look(a); return }
        dropFocus()
        auto = false
        goal = a === 'one' ? 1 : 0
      }),
    )
    slider.addEventListener('input', () => { dropFocus(); auto = false; goal = progress = Number(slider.value) / 100 })
    // ?k3=NN fija el avance (sirve para revisar capturas)
    const fixed = new URLSearchParams(location.search).get('k3')
    if (fixed !== null) { auto = false; spinning = false; goal = progress = Number(fixed) / 100 }

    let w = 1, h = 1
    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.fov = w < 600 ? 46 : 30
      camera.zoom = mode === 'piezas' ? Math.min(1, camera.aspect / 0.68) : 1 // en celular caben las dos piezas
      camera.updateProjectionMatrix()
    }
    new ResizeObserver(resize).observe(canvas)
    resize()
    let visible = true
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas)
    note.remove()

    const p = V(0, 0, 0)
    renderer.setAnimationLoop((now: number) => {
      if (!visible) return
      const secs = now / 1000
      if (auto) {
        const t = ((now - t0) / 1000) % (mode === 'armado' ? 21 : 9)
        if (mode === 'armado') progress = t < 1.8 ? 0 : t < 13.8 ? (t - 1.8) / 12 : t < 19 ? 1 : 1 - ease((t - 19) / 2)
        else progress = t < 2.5 ? 0 : t < 4 ? ease((t - 2.5) / 1.5) : t < 7 ? 1 : t < 8.5 ? 1 - ease((t - 7) / 1.5) : 0
      } else progress += (goal - progress) * 0.1
      slider.value = String(Math.round(progress * 100))

      let open = 0
      if (mode === 'armado') {
        for (const piece of pieces) {
          const s = 1 - ease(clamp((progress - piece.from) / (piece.to - piece.from)))
          piece.g.position.copy(piece.off).multiplyScalar(s)
          open = Math.max(open, (piece.off.y / 170) * s)
        }
        // la XIAO va con la placa y baja sobre ella al principio
        xiao?.position.copy(pcb.position).add(V(0, 26 * (1 - ease(clamp(progress / 0.14))), 0))
        eyes?.(secs, clamp((progress - 0.95) / 0.05))
        if (caption) {
          const t: [string, string] = focus ? ['', ''] : progress >= 0.995 ? ['¡Armado! Kiro abre los ojos', 'Assembled! Kiro opens its eyes'] : steps[progress < 0.14 ? 0 : progress < 0.3 ? 1 : progress < 0.46 ? 2 : progress < 0.64 ? 3 : progress < 0.82 ? 4 : 5]
          if (t[0] !== said) { said = t[0]; bi(caption, t[0], t[1]) }
        }
        // la cámara se aleja mientras todo está separado (salvo al ver una sola pieza)
        const next = focus ? zoom : 1 + open * 0.84
        camera.position.sub(controls.target).multiplyScalar(next / zoom).add(controls.target)
        zoom = next
        const shift = focus ? V(0, 0, 0) : V(CX, 16 + open * 82, 41).sub(controls.target)
        controls.target.add(shift)
        camera.position.add(shift)
        // en la animación la cámara va de lado (despiece) a casi de frente (armado)
        if (auto && spinning && !focus) {
          const f = ease(clamp((progress - 0.72) / 0.28))
          const dir = V(-0.84, 0.46, -0.3).lerp(V(-0.26, 0.94, -0.18), f)
          dir.x += Math.sin(secs * 0.7) * 0.12
          dir.normalize().multiplyScalar(baseDist * zoom)
          camera.position.lerp(dir.add(controls.target), 0.08)
        }
      } else if (mode === 'placa') {
        for (const part of parts) part.mesh.position.y = part.y + part.lift * progress
      } else {
        for (const g of turntables) {
          g.visible = !only || g.userData.file === only
          g.position.x = CX + (only ? 0 : g.userData.x)
          if (spinning) g.rotation.z += 0.006
        }
      }
      floor.scale.set(110 + open * 40, 110 + open * 200, 1)
      floor.position.y = 16 + open * 82

      controls.autoRotate = spinning && (mode === 'placa' || !!focus)
      floor.visible = mode !== 'piezas' && !focus
      if (frame && --frame === 0 && focus) {
        const box3 = new THREE.Box3()
        for (const o of items[focus]) box3.expandByObject(o)
        const c = box3.getCenter(V(0, 0, 0))
        const r = box3.getSize(V(0, 0, 0)).length() / 2
        const dir = camera.position.clone().sub(controls.target).normalize()
        if (mode === 'placa') dir.set(-0.35, 0.86, -0.3).normalize()
        controls.target.copy(c)
        camera.position.copy(c).addScaledVector(dir, Math.max(26, (r / Math.sin((camera.fov * Math.PI) / 360)) * (mode === 'placa' ? 1.5 : 1.15)))
      }
      controls.update()
      renderer.render(scene, camera)

      const showing = showLabels && !focus && (mode === 'placa' ? progress > 0.35 : mode === 'piezas' ? !only : progress < 0.92)
      const placed: { x: number; y: number; w: number }[] = []
      for (const l of labels) {
        l.on.updateWorldMatrix(true, false)
        if (mode === 'placa') p.setFromMatrixPosition(l.on.matrixWorld)
        else p.copy(l.at).applyMatrix4(l.on.matrixWorld)
        p.project(camera)
        const on = showing && (mode === 'placa' || l.loose()) && p.z < 1
        l.el.style.opacity = on ? '1' : '0'
        if (!on) continue
        const x = ((p.x + 1) / 2) * w
        let y = ((1 - p.y) / 2) * h - 8
        const wide = l.el.offsetWidth
        for (let n = 0; n < 12 && placed.some((q) => Math.abs(q.x - x) < (q.w + wide) / 2 + 4 && Math.abs(q.y - y) < 25); n++) y -= 25
        placed.push({ x, y, w: wide })
        l.el.style.transform = `translate(-50%,-100%) translate(${x}px, ${y}px)`
      }
    })
  } catch (err) {
    console.error(err)
    bi(note, 'No se pudo cargar el 3D en este navegador. Los archivos están en Descargas.', '3D could not load in this browser. The files are in Downloads.')
  }
}

// descarga el motor solo cuando la sección está por verse
export function lazyKiro() {
  document.querySelectorAll<HTMLElement>('[data-k3]').forEach((root) => {
    if (root.dataset.k3Ready) return
    root.dataset.k3Ready = '1'
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        mountKiro(root, root.dataset.k3 as Mode)
      },
      { rootMargin: '500px' },
    )
    io.observe(root)
  })
}
