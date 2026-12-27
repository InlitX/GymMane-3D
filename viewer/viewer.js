import * as THREE from 'three'
import {OrbitControls} from './three/OrbitControls.js'
import * as ESTUDIO from './studio.js'
import {body, exercises, look} from './library.js'

const T = {...THREE, OrbitControls}
const lang = new URLSearchParams(location.search).get('l') || (navigator.language.startsWith('es') ? 'es' : 'en')
const IDIOMA = lang === 'es' ? {} : {'De pie': 'Standing', 'Cuerpo': 'Body', 'Cuello': 'Neck', 'Espalda': 'Back', 'Hombro': 'Shoulder', 'Abdomen': 'Abs', 'Piernas': 'Legs', 'Pies': 'Feet', 'Ninguno': 'None', 'Pecho': 'Chest', 'Cuádriceps': 'Quads', 'No se ha podido cargar: ': "Couldn't load: ", 'Cuerpo en 3D. Arrastra para girar y pellizca para acercarte.': '3D body. Drag to turn it and pinch to get closer.'}
const di = t => IDIOMA[t] || t

const start = async () => {
  const $ = i => document.getElementById(i)
  if (lang === 'es') {
    document.documentElement.lang = 'es'
    $('e').textContent = 'Cargando el cuerpo…'
    for (const [q, t] of [['postura', 'Mover'], ['zona', 'Zona'], ['mus', 'Músculo']]) $(q).querySelector('.r').textContent = t
  }
  try {
    const V = await look(), C = await body()
    C.movs = await exercises(C, lang)
    const saca = (k, signo) => {
      const {data: D, count: n, size: c, bits: b} = C[k], m = n * c, y = b / 8
      const r = b === 8 ? new Uint8Array(m) : b === 16 ? signo ? new Int16Array(m) : new Uint16Array(m) : new Uint32Array(m)
      for (let j = 0, i = 0; j < c; j++) {
        let a = 0
        for (let v = 0; v < n; v++, i++) {
          let x = 0
          for (let p = 0; p < y; p++) x |= D[p * m + i] << (8 * p)
          a = a + x | 0
          r[v * c + j] = a
        }
      }
      return r
    }
    const partes = []
    for (let i = 0; C['c_e' + i]; i++) partes.push(saca('c_e' + i))
    const mas = (a, c, q) => {
      if (!partes.length) return a
      let n = a.length / c
      const x = new a.constructor(a.length + partes.reduce((s, e) => s + e.length / 2, 0) * c)
      x.set(a)
      partes.forEach((e, k) => {
        const s = q && saca(q + '_' + k, true)
        for (let i = 0; i < e.length; i += 2) for (let j = 0; j < c; j++) {
          const m = x[e[i] * c + j] + x[e[i + 1] * c + j]
          x[(n + i / 2) * c + j] = s ? (m >> 1) + s[i / 2 * c + j] : m / 2
        }
        n += e.length / 2
      })
      return x
    }
    const caras = t => {
      let n = C.c_p.count
      for (const e of partes) {
        const N = n, m = new Map()
        for (let i = 0; i < e.length; i += 2) m.set(e[i] * N + e[i + 1], n++)
        const s = [], f = (a, b) => (a < b ? m.get(a * N + b) : m.get(b * N + a)) ?? -1
        for (let i = 0; i < t.length; i += 3) {
          const v = [t[i], t[i + 1], t[i + 2]], q = [f(v[0], v[1]), f(v[1], v[2]), f(v[2], v[0])], k = (q[0] >= 0) + (q[1] >= 0) * 2 + (q[2] >= 0) * 4
          if (!k) s.push(...v)
          else if (k === 7) s.push(v[0], q[0], q[2], q[0], v[1], q[1], q[2], q[1], v[2], q[0], q[1], q[2])
          else for (let x = 0; x < 3; x++) {
            const y = (x + 1) % 3, z = (x + 2) % 3, a = v[x], b = v[y], d = v[z], o = q[x], u = q[y]
            if (k === 1 << x) s.push(a, o, d, o, b, d)
            else if (k === 7 - (1 << z)) s.push(a, o, u, o, b, u, a, u, d)
          }
        }
        t = Uint32Array.from(s)
      }
      return t
    }
    const r = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'})
    r.domElement.setAttribute('aria-label', di('Cuerpo en 3D. Arrastra para girar y pellizca para acercarte.'))
    $('v').append(r.domElement)
    const s = new T.Scene(), est = ESTUDIO.estudio(r, s)
    const geo = q => {
      const g = new T.BufferGeometry(), [mi, es] = C[q + '_caja'], fino = q === 'c', p = fino ? mas(saca('c_p'), 3, 'c_q') : saca(q + '_p'), x = new Float32Array(p.length)
      for (let i = 0; i < x.length; i++) x[i] = p[i] * es + mi[i % 3]
      g.setAttribute('position', new T.BufferAttribute(x, 3))
      g.setAttribute('normal', new T.BufferAttribute(fino ? mas(saca('c_n', true), 3) : saca(q + '_n', true), 3, true))
      g.setIndex(new T.BufferAttribute(fino ? caras(saca('c_i')) : saca(q + '_i'), 1))
      g.morphTargetsRelative = true
      return g
    }
    const tope = {}
    for (const x of ['c', 'r']) tope[x] = Math.max(0, ...C.movs.map(m => m[x][0].length))
    const formas = (o, q) => {
      const g = o.geometry
      g.dispose()
      g.morphAttributes = {}
      if (q) {
        const [ep, en] = C[q + '_paso']
        const capa = (l, e) => {
          const s = []
          for (let i = 0; C[q + l + i]; i++) {
            const c = saca(q + l + i, true), a = o !== cuerpo ? c : l === '_p' ? mas(c, 3, q + '_q' + i) : mas(Float32Array.from(c), 3), z = new Float32Array(a.length)
            for (let j = 0; j < z.length; j++) z[j] = a[j] * e
            s.push(new T.BufferAttribute(z, 3))
          }
          const nada = new T.BufferAttribute(new Float32Array(g.getAttribute('position').count * 3), 3)
          while (s.length < tope[q.slice(-1)]) s.push(nada)
          return s
        }
        g.morphAttributes = {position: capa('_p', ep), normal: capa('_n', en)}
      }
      o.morphTargetInfluences = undefined
      o.updateMorphTargets()
    }
    const pon = (g, m) => {
      const o = new T.Mesh(g, m)
      o.castShadow = o.receiveShadow = true
      o.frustumCulled = false
      s.add(o)
      return o
    }
    const gc = geo('c'), nv = gc.getAttribute('position').count
    const act = new T.BufferAttribute(new Uint8Array(nv), 1, true)
    gc.setAttribute('act', act)
    gc.setAttribute('rel', new T.BufferAttribute(mas(saca('c_rel'), 1), 1, true))
    const piel = ESTUDIO.pielEstudio(est), cuerpo = pon(gc, piel)
    const ligera = new T.BufferAttribute(saca('c_i'), 1), fina = gc.index, basta = C.c_s ? new T.BufferAttribute(saca('c_s'), 1) : ligera
    cuerpo.onBeforeShadow = () => { gc.index = basta }
    cuerpo.onAfterShadow = () => { gc.index = lejos ? ligera : fina }
    let lejos = false
    const gr = geo('r'), uv = saca('r_uv', true), fu = new Float32Array(uv.length)
    for (let i = 0; i < fu.length; i++) fu[i] = uv[i] / 8191
    gr.setAttribute('uv', new T.BufferAttribute(fu, 2))
    const tex = async (k, color) => {
      const t = await new T.TextureLoader().loadAsync(new URL(`../body/textures/${k}.webp`, import.meta.url).href)
      if (color) t.colorSpace = T.SRGBColorSpace
      t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy())
      return t
    }
    const [tc, tn, tr] = await Promise.all([tex('color', true), tex('normal'), tex('roughness')])
    const tela = new T.MeshStandardMaterial({map: tc, normalMap: tn, roughnessMap: tr, side: T.DoubleSide})
    const ropa = pon(gr, tela)
    est.sombrea(tela, 'tela')
    est.pon(V, piel, tela)
    tela.color.set('#ffffff')
    tela.roughness = 1

    const metal = new T.MeshStandardMaterial({color: new T.Color(.17, .175, .185), metalness: 1, roughness: .5})
    est.sombrea(metal, 'metal')
    const cosas = {}
    for (const m of C.movs) if (m.objeto) {
      const g = geo(m.objeto.key)
      g.morphTargetsRelative = false
      cosas[m.id] = Array.from({length: m.objeto.frames[0].length / 12}, () => {
        const x = pon(g, metal)
        x.matrixAutoUpdate = false
        x.visible = false
        return x
      })
    }

    const cam = new T.PerspectiveCamera(28, 1, .02, 30), o = new T.OrbitControls(cam, r.domElement)
    Object.assign(o, {enableDamping: true, dampingFactor: .12, minDistance: .22, maxDistance: 7, maxPolarAngle: 1.6, zoomToCursor: false})
    let zona = 'Cuerpo', mov = null, anda = false, fase = 0, sucio = 3, vuelo = null, ancla = null
    let ns = 1
    const curva = L => {
      const i = Math.floor(fase) % ns, t = fase % 1, [a, b, c, d] = [-1, 0, 1, 2].map(k => L[(i + k + ns) % ns])
      return b.map((x, k) => x + .5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * x + 4 * c[k] - d[k] + t * (3 * (x - c[k]) + d[k] - a[k]))))
    }
    const sitio = () => mov ? curva(mov.zonas[zona]) : C.zonas[zona].c
    const posa = () => {
      if (mov) {
        const w = curva(mov.c)
        w.forEach((w, k) => { cuerpo.morphTargetInfluences[k] = w })
        huella(w)
        if (mov.objeto) {
          const t = curva(mov.objeto.frames)
          cosas[mov.id].forEach((x, k) => {
            x.matrix.set(...t.slice(k * 12, k * 12 + 12), 0, 0, 0, 1)
            x.matrixWorldNeedsUpdate = true
          })
        }
        curva(mov.r).forEach((w, k) => { ropa.morphTargetInfluences[k] = w })
      }
      const c = sitio()
      if (ancla && !vuelo) {
        const d = new T.Vector3(c[0] - ancla[0], c[1] - ancla[1], c[2] - ancla[2])
        o.target.add(d)
        cam.position.add(d)
      }
      ancla = c
      sucio = 3
    }
    const meta = () => {
      const z = C.zonas[zona], tg = Math.tan(cam.fov * Math.PI / 360)
      const {alto, ancho} = zona === 'Cuerpo' && mov ? mov : z
      const q = Math.max(alto / 2 / tg, ancho / 2 / tg / cam.aspect) + (zona === 'Cuerpo' ? .2 : .08)
      const g = z.giro * Math.PI / 180, e = z.alza
      return [new T.Vector3(...sitio()), new T.Vector3(Math.sin(g) * Math.cos(e), Math.sin(e), Math.cos(g) * Math.cos(e)).multiplyScalar(q)]
    }
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
    const va = (k, ya) => {
      zona = k
      for (const b of $('zona').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.k === k)
      const [t, d] = meta()
      ancla = sitio()
      if (ya || quieto) {
        vuelo = null
        o.target.copy(t)
        cam.position.copy(t).add(d)
        o.update()
      } else {
        const a = new T.Spherical().setFromVector3(cam.position.clone().sub(o.target)), b = new T.Spherical().setFromVector3(d)
        b.theta = a.theta + Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta))
        vuelo = {t0: performance.now(), a, b, o: o.target.clone()}
      }
      sucio = 3
    }
    const nitidez = [3, 2, 1.5].map(x => Math.min(devicePixelRatio, x)).filter((x, i, l) => l.indexOf(x) === i)
    const mide = () => {
      const w = $('v').clientWidth, h = $('v').clientHeight
      if (!w || !h) return
      r.setPixelRatio(nitidez[0])
      r.setSize(w, h)
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      sucio = 3
    }
    const boton = (c, t, f, on) => {
      const b = document.createElement('button')
      b.dataset.k = t
      b.textContent = di(t)
      b.setAttribute('aria-pressed', !!on)
      b.onclick = () => f(b)
      $(c).append(b)
      return b
    }
    const uno = (c, b) => { for (const x of $(c).querySelectorAll('button')) x.setAttribute('aria-pressed', x === b) }
    const para = i => { anda = false; fase = (i + ns) % ns; posa() }
    let suela = null
    const pisa = () => {
      const p = gc.getAttribute('position').array, M = mov ? gc.morphAttributes.position.map(a => a.array).slice(0, mov.c[0].length) : [], n = C.c_p.count * 3, l = []
      const h = mov ? [0, .125, .25, .375, .5].map(f => mov.c[Math.floor(f * mov.c.length)]) : [[]]
      for (let i = 0; i < n; i += 9) if (h.some(w => w.reduce((y, f, k) => y + f * M[k][i + 1], p[i + 1]) < .045)) l.push(i)
      const D = new Float32Array(l.length * 3 * (M.length + 1))
      l.forEach((i, a) => { for (let j = 0; j < 3; j++) [p, ...M].forEach((m, k) => { D[(a * 3 + j) * (M.length + 1) + k] = m[i + j] }) })
      suela = {D, k: M.length + 1, q: new Float32Array(l.length * 3)}
    }
    const huella = w => {
      const {D, k, q} = suela
      for (let i = 0, o = 0; i < q.length; i++, o += k) {
        let x = D[o]
        for (let j = 1; j < k; j++) x += w[j - 1] * D[o + j]
        q[i] = x
      }
      est.pisa(q)
    }
    const postura = (x, b) => {
      uno('postura', b)
      if (mov !== x) {
        mov = x
        formas(cuerpo, x && x.id + '_c')
        formas(ropa, x && x.id + '_r')
      }
      for (const k in cosas) for (const c of cosas[k]) c.visible = !!x && k === x.id
      pisa()
      if (!x) huella([])
      ns = x ? x.c.length : 1
      anda = !!x
      fase = 0
      ancla = null
      posa()
      va(zona, true)
    }
    const bp = {pie: boton('postura', 'De pie', b => postura(null, b), true)}
    for (const m of C.movs) bp[m.id] = boton('postura', m.nombre, b => postura(m, b))
    for (const k in C.zonas) boton('zona', k, () => va(k))
    const N = {Pecho: 'chest', Cuádriceps: 'quads', Espalda: 'back'}, capas = {}
    const marca = (k, b) => {
      uno('mus', b)
      if (k) act.array.set(capas[k] ||= mas(saca('c_' + N[k]), 1))
      else act.array.fill(0)
      act.needsUpdate = true
      sucio = 3
    }
    const bm = {Ninguno: boton('mus', 'Ninguno', b => marca('', b), true)}
    for (const k in N) bm[k] = boton('mus', k, b => marca(k, b))
    o.addEventListener('change', () => { sucio = 3 })
    o.addEventListener('start', () => { vuelo = null })
    new ResizeObserver(mide).observe($('v'))
    mide()
    va('Cuerpo', true)
    const solido = [[cuerpo, basta.array], [ropa, gr.index.array]].map(([m, ix]) => {
      const n = m.geometry.getAttribute('position').count, de = new Int32Array(n).fill(-1), l = [], t = new Uint32Array(ix.length)
      for (let i = 0; i < ix.length; i++) {
        if (de[ix[i]] < 0) { de[ix[i]] = l.length; l.push(ix[i]) }
        t[i] = de[ix[i]]
      }
      return {m, l: Uint32Array.from(l), t, q: new Float32Array(l.length * 3)}
    })
    const MARGEN = .06, RADIO = .03, rayos = [[0, 0], [RADIO, 0], [-RADIO, 0], [0, RADIO], [0, -RADIO]]
    const eje = new T.Vector3(), lado = new T.Vector3(), alza = new T.Vector3(), sitioCam = new T.Vector3()
    const fuera = () => {
      eje.copy(cam.position).sub(o.target)
      const R = eje.length()
      if (R > 1.6) return 0
      eje.divideScalar(R)
      lado.set(0, 1, 0).cross(eje).normalize()
      alza.copy(eje).cross(lado)
      const choca = rayos.map(() => [])
      for (const {m, l, t, q} of solido) {
        const p = m.geometry.attributes.position.array, M = [], W = []
        ;(m.geometry.morphAttributes.position || []).forEach((a, k) => {
          const w = m.morphTargetInfluences[k]
          if (w) { M.push(a.array); W.push(w) }
        })
        for (let i = 0, e = 0; i < l.length; i++, e += 3) {
          const v = l[i] * 3
          let x = p[v], y = p[v + 1], z = p[v + 2]
          for (let k = 0; k < M.length; k++) { const a = M[k], w = W[k]; x += w * a[v]; y += w * a[v + 1]; z += w * a[v + 2] }
          x -= o.target.x; y -= o.target.y; z -= o.target.z
          q[e] = x * lado.x + y * lado.y + z * lado.z
          q[e + 1] = x * alza.x + y * alza.y + z * alza.z
          q[e + 2] = x * eje.x + y * eje.y + z * eje.z
        }
        for (let i = 0; i < t.length; i += 3) {
          const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3, ax = q[a], ay = q[a + 1], bx = q[b], by = q[b + 1], cx = q[c], cy = q[c + 1]
          if (Math.max(ax, bx, cx) < -RADIO || Math.min(ax, bx, cx) > RADIO || Math.max(ay, by, cy) < -RADIO || Math.min(ay, by, cy) > RADIO) continue
          const g = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
          if (!g) continue
          for (let k = 0; k < rayos.length; k++) {
            const [x, y] = rayos[k], u = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / g, v = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / g
            if (u >= 0 && v >= 0 && u + v <= 1) choca[k].push([q[a + 2] + u * (q[b + 2] - q[a + 2]) + v * (q[c + 2] - q[a + 2]), g > 0])
          }
        }
      }
      for (const l of choca) l.sort((a, b) => a[0] - b[0])
      let lejos = R
      for (let n = 0; n < 6; n++) {
        const era = lejos
        for (const l of choca) {
          const x = l.find(x => x[0] > lejos - MARGEN + 1e-4)
          if (x && x[1]) lejos = x[0] + MARGEN
        }
        if (lejos === era) break
      }
      return lejos - R
    }
    let aparta = 0
    const pinta = () => {
      const hace = fuera()
      aparta = hace > aparta ? hace : aparta + (hace - aparta) * .15
      if (Math.abs(aparta - hace) > .0005) sucio = Math.max(sucio, 1)
      else aparta = hace
      sitioCam.copy(cam.position)
      cam.position.addScaledVector(eje, aparta)
      lejos = cam.position.distanceTo(o.target) > 1.7
      gc.index = lejos ? ligera : fina
      est.gira(o.getAzimuthalAngle())
      r.render(s, cam)
      cam.position.copy(sitioCam)
    }
    const limita = (x, a, b) => Math.min(b, Math.max(a, x))
    const encuadra = () => {
      const c = C.zonas.Cuerpo.c, t = o.target, alto = mov ? Math.max(1.7, mov.alto || 0) : 1.7
      const x = limita(t.x, c[0] - .5, c[0] + .5) - t.x, y = limita(t.y, .06, alto) - t.y, z = limita(t.z, c[2] - .5, c[2] + .5) - t.z
      const fuera = x !== 0 || y !== 0 || z !== 0
      if (fuera) {
        t.set(t.x + x, t.y + y, t.z + z)
        cam.position.set(cam.position.x + x, cam.position.y + y, cam.position.z + z)
        sucio = 3
      }
      o.maxPolarAngle = Math.min(1.6, Math.acos(limita((.05 - t.y) / cam.position.distanceTo(t), -1, 1)))
      return fuera
    }
    let antes = 0, lento = 0, vistos = 0
    const paso = t => {
      const dt = Math.min(.1, (t - antes) / 1000)
      antes = t
      if (mov && anda) {
        fase = (fase + dt * mov.ritmo) % ns
        posa()
        lento = lento * .96 + dt * .04
        if (++vistos > 60 && nitidez.length > 1 && lento > (nitidez[0] > 2 ? .024 : .04)) {
          nitidez.shift()
          mide()
          vistos = 0
          lento = 0
        }
      } else vistos = 0
      if (vuelo) {
        const x = Math.min(1, (t - vuelo.t0) / 650), k = x * x * (3 - 2 * x), {a, b} = vuelo
        o.target.lerpVectors(vuelo.o, new T.Vector3(...sitio()), k)
        cam.position.setFromSphericalCoords(a.radius * (b.radius / a.radius) ** k, a.phi + (b.phi - a.phi) * k, a.theta + (b.theta - a.theta) * k).add(o.target)
        if (x === 1) vuelo = null
        sucio = 3
      }
      encuadra()
      o.update()
      if (encuadra()) o.update()
      if (sucio > 0) { sucio--; pinta() }
    }
    if (C.movs.length) postura(C.movs[0], bp[C.movs[0].id])
    pinta()
    postura(null, bp.pie)
    pinta()
    $('e').remove()
    const detalle = x => { est.u.uDet.value = ESTUDIO.DETALLE[x] ?? x; sucio = 3 }
    window.viewer = {fuera, ve: () => ({fase, ns, anda}), fina, cosas, est, cuerpo, ropa, C, detalle, va, para, postura, marca, bp, bm, pinta, mide, cam, o, r, act}
    r.setAnimationLoop(paso)
  } catch (x) {
    $('e').textContent = di('No se ha podido cargar: ') + x.message
    console.error(x)
  }
}

start()
