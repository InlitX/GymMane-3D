const root = new URL('../', import.meta.url)

const get = async path => {
  const r = await fetch(new URL(path, root))
  if (!r.ok) throw new Error(`${path} (${r.status})`)
  return r
}

const json = async path => (await get(path)).json()

const read = async path => {
  const zip = await (await get(path)).blob()
  const raw = await new Response(zip.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  if (new TextDecoder().decode(new Uint8Array(raw, 0, 4)) !== 'GM3D') throw new Error(`${path} is not a GymMane 3D file`)
  const size = new DataView(raw).getUint32(4, true)
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, size)))
  for (const a of Object.values(head.arrays)) a.data = new Uint8Array(raw, 8 + size + a.offset, a.count * a.size * a.bits / 8)
  return head
}

export const look = () => json('viewer/look.json')

export const body = async () => {
  const b = await read('body/body.bin')
  return {...b.arrays, c_caja: b.bodyBox, r_caja: b.shortsBox, zonas: b.views}
}

export const exercises = async (store, lang) => {
  const list = await json('exercises/index.json')
  const tools = [...new Set(list.flatMap(e => e.equipment))]
  await Promise.all(tools.map(async t => {
    const b = await read(`equipment/${t}.bin`)
    for (const [k, a] of Object.entries(b.arrays)) store[`${t}_${k}`] = a
    store[`${t}_o_caja`] = b.box
  }))
  return Promise.all(list.map(async e => {
    const m = await read(`exercises/${e.id}/motion.bin`)
    for (const [k, a] of Object.entries(m.arrays)) store[`${e.id}_${k}`] = a
    store[`${e.id}_c_paso`] = m.bodyStep
    store[`${e.id}_r_paso`] = m.shortsStep
    return {
      id: e.id, nombre: e.name[lang] || e.name.en, ritmo: m.fps, alto: m.height, ancho: m.width, c: m.body, r: m.shorts, zonas: m.views,
      objeto: m.equipment && {key: `${e.equipment[0]}_o`, frames: m.equipment},
    }
  }))
}
