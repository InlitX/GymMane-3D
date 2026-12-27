import * as T from 'three'

const mapa = (r, v) => {
  const s = new T.Scene(), [c, f] = v.ambiente
  s.background = new T.Color(c).multiplyScalar(f)
  for (const t of v.tiras) {
    const m = new T.Mesh(new T.PlaneGeometry(...t.tam), new T.MeshBasicMaterial({color: new T.Color(t.color).multiplyScalar(t.luz), side: T.DoubleSide}))
    m.position.set(t.pos[0], t.pos[1] - 1, t.pos[2])
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  const p = new T.PMREMGenerator(r), e = p.fromScene(s, .012, .1, 20)
  p.dispose()
  for (const m of s.children) { m.geometry.dispose(); m.material.dispose() }
  return e
}

const grano = r => {
  const N = 512, h = new Float32Array(N * N)
  let k = 20241224
  const azar = () => { k = Math.imul(k ^ k >>> 15, k | 1); k ^= k + Math.imul(k ^ k >>> 7, k | 61); return ((k ^ k >>> 14) >>> 0) / 4294967296 }
  for (const [c, f] of [[128, .6], [89, 1], [53, .55]]) {
    const g = new Float32Array(c * c * 2)
    for (let i = 0; i < c * c; i++) { const a = azar() * 6.2831853; g[i * 2] = Math.cos(a); g[i * 2 + 1] = Math.sin(a) }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x * c / N, v = y * c / N, a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b
      const e = (m, n) => { const i = ((b + n) % c * c + (a + m) % c) * 2; return g[i] * (p - m) + g[i + 1] * (q - n) }
      const s = p * p * p * (p * (p * 6 - 15) + 10), t = q * q * q * (q * (q * 6 - 15) + 10)
      const l = e(0, 0) + (e(1, 0) - e(0, 0)) * s, o = e(0, 1) + (e(1, 1) - e(0, 1)) * s
      h[y * N + x] += (l + (o - l) * t) * f / c
    }
  }
  const d = new Uint8Array(N * N * 4), en = (x, y) => h[(y + N) % N * N + (x + N) % N]
  let m = 0, w = 0
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { m += (en(x + 1, y) - en(x - 1, y)) ** 2; w += en(x, y) ** 2 }
  m = Math.sqrt(m / N / N)
  w = Math.sqrt(w / N / N)
  const pon = v => Math.max(0, Math.min(255, Math.round(127.5 + v * 127.5)))
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
    d[i] = pon((en(x + 1, y) - en(x - 1, y)) / m / 4)
    d[i + 1] = pon((en(x, y + 1) - en(x, y - 1)) / m / 4)
    d[i + 2] = pon(en(x, y) / w / 4)
    d[i + 3] = 255
  }
  const t = new T.DataTexture(d, N, N)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy())
  t.needsUpdate = true
  return t
}

export const DETALLE = {nada: 0, suave: .5, media: 1, elegida: 1.45, fuerte: 1.8}

const trozo = T.ShaderChunk.shadowmap_pars_fragment, corta = trozo.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), sigue = trozo.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )')
T.ShaderChunk.shadowmap_pars_fragment = trozo.slice(0, corta).replace('float getShadow(', 'uniform highp sampler2DShadow uSom;\nfloat getShadow(') + `#if defined( SHADOWMAP_TYPE_PCF )
shadow=0.;
for(int i=0;i<24;i++){
float ra=sqrt((float(i)+.5)/24.)*shadowRadius/shadowMapSize.x,an=float(i)*2.3999632;
shadow+=texture(uSom,vec3(shadowCoord.xy+ra*vec2(cos(an),sin(an)),shadowCoord.z));
}
shadow/=24.;
` + trozo.slice(sigue)

export const estudio = (r, s) => {
  r.toneMapping = T.AgXToneMapping
  r.shadowMap.enabled = true
  r.shadowMap.type = T.PCFShadowMap
  const u = {uZona: {value: new T.Color()}, uWeb: {value: new T.Vector3()}, uTela: {value: 0}, uSom: {value: null}, uPisa: {value: null}, uRad: {value: 1}, uGrano: {value: null}, uDet: {value: 0}, uZonaFuerza: {value: 1}, uZonaLuz: {value: 0}, uRel: {value: 0}}
  u.uGrano.value = grano(r)
  u.uDet.value = DETALLE.elegida
  const luces = new T.Group(), l = new T.DirectionalLight()
  l.target.position.set(0, .9, 0)
  l.castShadow = true
  const M = 1024, A = 1.25, hondo = new T.DepthTexture(M, M, T.UnsignedIntType)
  hondo.compareFunction = T.LessEqualCompare
  hondo.minFilter = hondo.magFilter = T.LinearFilter
  l.shadow.mapSize.set(M, M)
  l.shadow.map = new T.WebGLRenderTarget(M, M, {depthTexture: hondo})
  Object.assign(l.shadow.camera, {left: -A, right: A, top: A, bottom: -A, near: .5, far: 7})
  l.shadow.camera.updateProjectionMatrix()
  l.shadow.radius = .0234 / (2 * A) * M
  u.uSom.value = hondo
  l.shadow.normalBias = .014
  l.shadow.bias = -.0005
  luces.add(l, l.target)
  s.add(luces)
  const geo = new T.CircleGeometry(1, 64)
  geo.rotateX(-Math.PI / 2)
  const luzSuelo = new T.MeshStandardMaterial({roughness: .95, transparent: true, depthWrite: false})
  luzSuelo.onBeforeCompile = h => {
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=position.xz;')
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;uniform sampler2D uPisa;uniform float uRad;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat q=max(0.,1.-dot(vS,vS));diffuseColor.a*=q*q;diffuseColor.rgb*=1.-.88*texture2D(uPisa,vS*uRad/1.2+.5).r;')
    h.uniforms.uPisa = u.uPisa
    h.uniforms.uRad = u.uRad
    
  }
  const sombra = new T.ShadowMaterial({transparent: true, depthWrite: false})
  sombra.onBeforeCompile = h => {
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=position.xz;')
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <tonemapping_fragment>', 'float q=max(0.,1.-dot(vS,vS));gl_FragColor.a*=q;')
  }
  const suelo = new T.Mesh(geo, luzSuelo)
  suelo.position.y = -.004
  suelo.receiveShadow = true
  suelo.renderOrder = -1
  s.add(suelo)
  const tapa = new T.Mesh(geo, new T.MeshBasicMaterial({colorWrite: false}))
  tapa.position.y = -.0042
  tapa.renderOrder = -2
  tapa.scale.setScalar(3)
  s.add(tapa)
  const P = 160, huella = new T.DataTexture(new Uint8Array(P * P), P, P, T.RedFormat)
  huella.minFilter = huella.magFilter = T.LinearFilter
  u.uPisa.value = huella
  const pisa = l => {
    let a = new Float32Array(P * P)
    for (let k = 0; k < l.length; k += 3) {
      const x = l[k], y = l[k + 1], z = l[k + 2]
      const i = Math.floor((x / 1.2 + .5) * P), j = Math.floor((z / 1.2 + .5) * P)
      if (i < 3 || j < 3 || i > P - 4 || j > P - 4) continue
      const f = Math.exp(-Math.max(0, y + .002) / .009)
      for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) a[(j + m) * P + i + n] = Math.max(a[(j + m) * P + i + n], f)
    }
    for (const s of [1, P]) {
      const b = a.slice()
      for (let i = 2 * P; i < P * (P - 2); i++) b[i] = (a[i - 2 * s] + 2 * a[i - s] + 3 * a[i] + 2 * a[i + s] + a[i + 2 * s]) / 9
      a = b
    }
    for (let i = 0; i < a.length; i++) huella.image.data[i] = Math.min(255, a[i] * 255)
    huella.needsUpdate = true
  }
  const guardados = new Map()
  const sombrea = (m, k) => {
    const f = m.onBeforeCompile
    m.onBeforeCompile = h => {
      h.uniforms.uSom = u.uSom
      f.call(m, h)
    }
    m.customProgramCacheKey = () => k
  }
  sombrea(luzSuelo, 'luzSuelo')
  sombrea(sombra, 'sombra')
  const est = {luces, u, sombrea, pisa, pon(v, piel, tela) {
    if (!guardados.has(v)) guardados.set(v, mapa(r, v))
    s.environment = guardados.get(v).texture
    s.background = new T.Color(v.fondo)
    r.toneMappingExposure = v.exposicion
    l.position.set(...v.clave.pos).add(l.target.position)
    l.color.set(v.clave.color)
    l.intensity = v.clave.fuerza
    suelo.material = v.suelo.radio ? luzSuelo : sombra
    suelo.material.color.set(v.suelo.color)
    suelo.material.opacity = v.suelo.alfa
    suelo.scale.setScalar(v.suelo.radio || 1.3)
    u.uRad.value = v.suelo.radio || 1.3
    piel.color.set(v.piel.color)
    piel.roughness = v.piel.rugosidad
    piel.metalness = v.piel.metal
    tela.color.set(v.tela.color)
    tela.roughness = v.tela.rugosidad
    u.uZona.value.set(v.zona.color)
    u.uZonaFuerza.value = v.zona.fuerza
    u.uZonaLuz.value = v.zona.luz
    u.uWeb.value.set(v.zona.web.tono, v.zona.web.ganancia, v.zona.web.mezcla)
    u.uTela.value = v.zona.tela
    u.uRel.value = v.piel.relieve
  }, gira(a) {
    luces.rotation.y = a
    s.environmentRotation.y = a
  }}
  return est
}

export const pielEstudio = est => {
  const m = new T.MeshStandardMaterial()
  m.onBeforeCompile = h => {
    Object.assign(h.uniforms, est.u)
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute float act;attribute float rel;varying float vA;varying float vR;varying vec3 vQ;varying vec3 vK;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=act;vR=rel;vQ=position;vK=normal;')
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;varying float vR;uniform vec3 uZona;uniform float uZonaLuz;uniform float uZonaFuerza;uniform float uRel;uniform vec3 uWeb;varying vec3 vQ;varying vec3 vK;uniform sampler2D uGrano;uniform float uDet;\nvec3 lee(vec2 p,vec2 px,vec2 py){vec3 a=textureGrad(uGrano,p*27.,px*27.,py*27.).xyz*2.-1.;mat2 g=mat2(.7986,.6018,-.6018,.7986);vec3 b=textureGrad(uGrano,g*p*17.3+.37,g*px*17.3,g*py*17.3).xyz*2.-1.;return vec3(a.xy*.6+vec2(.7986*b.x+.6018*b.y,-.6018*b.x+.7986*b.y)*.8,a.z*.5+b.z*.5);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
float zo=vA*uZonaFuerza;float hu=clamp((vR-.5)*2.,-1.,1.);float oc=1.-uRel*smoothstep(-.1,1.,hu);
vec3 tinte=pow(uZona/dot(uZona,vec3(.2126,.7152,.0722)),vec3(uWeb.x))*uWeb.y;
diffuseColor.rgb*=mix(1.,oc,.6)*(1.+.25*uRel*max(0.,-hu));`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
float cer=uDet*(1.-smoothstep(.35,1.05,length(vViewPosition)));vec3 gra=vec3(0.);
vec3 qx=dFdx(vQ),qy=dFdy(vQ),sx=dFdx(vViewPosition),sy=dFdy(vViewPosition);
if(cer>.002){
vec3 pe=pow(abs(normalize(vK)),vec3(4.));pe/=pe.x+pe.y+pe.z;
vec3 ga=lee(vQ.zy,qx.zy,qy.zy),gb=lee(vQ.xz+.31,qx.xz,qy.xz),gc=lee(vQ.xy+.67,qx.xy,qy.xy);
gra=vec3(0.,ga.y,ga.x)*pe.x+vec3(gb.x,0.,gb.y)*pe.y+vec3(gc.xy,0.)*pe.z;
float al=ga.z*pe.x+gb.z*pe.y+gc.z*pe.z;
roughnessFactor=clamp(roughnessFactor*(1.+.35*cer*al),.05,1.);
diffuseColor.rgb*=1.+.05*cer*al;
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(cer>.002){
vec3 ra=cross(sy,normal),rb=cross(normal,sx);
float de=dot(sx,ra)*faceDirection;
vec3 su=sign(de)*(dot(gra,qx)*ra+dot(gra,qy)*rb);
float am=max(abs(de),1e-12);
vec3 pa=su/am;
normal=normalize(normal-pa*.085*cer);
}`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=oc;reflectedLight.indirectSpecular*=oc*oc;')
      .replace('#include <opaque_fragment>', `
float lu=dot(outgoingLight,vec3(.2126,.7152,.0722));float bo=smoothstep(.03,.5,zo);float br=smoothstep(.12,.75,lu);vec3 co=outgoingLight*pow(clamp(lu/.2,.3,2.),.22);outgoingLight=mix(outgoingLight,co*mix(mix(tinte*1.15,vec3(1.75,.86,.62),.22),vec3(1.08,.97,.92),br*.9),bo*.95);
#include <opaque_fragment>`)
  }
  return m
}

export const telaEstudio = est => {
  const m = new T.MeshStandardMaterial({side: T.DoubleSide})
  m.onBeforeCompile = h => {
    Object.assign(h.uniforms, est.u)
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute float act;varying float vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=act;')
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;uniform vec3 uZona;uniform float uTela;')
      .replace('#include <opaque_fragment>', 'float cara=saturate(dot(normal,geometryViewDir));outgoingLight+=uZona*uTela*vA*vA*cara*cara;\n#include <opaque_fragment>')
  }
  return m
}
