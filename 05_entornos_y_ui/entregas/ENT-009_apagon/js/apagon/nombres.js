// Cómo se llama cada cosa en las etapas de código y binario: [nombre en el código, tipo, qué es].
// El código va en inglés, como se programa; la explicación, en español. Lo que no esté aquí truena en la prueba 'etapas'.
export const NOMBRES = {
  piso: ['floor', 'Plane', 'piso de duela'], techo: ['ceiling', 'Plane', 'techo'],
  muro_norte: ['northWall', 'Wall', 'pared de la ventana'], muro_sur: ['southWall', 'Wall', 'pared de la puerta'], muro_este: ['eastWall', 'Wall', 'pared del librero, de ladrillo'], muro_oeste: ['westWall', 'Wall', 'pared del mural'],
  mural_ojo: ['mural', 'Image', 'el ojo con alas'],
  ciudad_cielo: ['sky', 'City', 'el cielo de la ciudad'], ciudad_lejanos: ['farTowers', 'City', 'torres a lo lejos'], ciudad_medios: ['towers', 'City', 'edificios'], ciudad_cercanos: ['street', 'City', 'la cuadra de enfrente'], ciudad_tras: ['backBlock', 'City', 'la cuadra de atrás'], lluvia: ['rain', 'City', 'lluvia'],
  escritorio: ['desk', 'Furniture', 'escritorio'], estanteria: ['bookshelf', 'Furniture', 'librero'], cama: ['bed', 'Furniture', 'cama sin tender'], buro: ['nightstand', 'Furniture', 'buró'], silla_root: ['chair', 'Furniture', 'silla; ahora mira a la puerta'], banquito: ['stool', 'Furniture', 'banquito'],
  crt_verde: ['crtGreen', 'Screen', 'vigila la red del cuarto'], crt_ambar: ['crtAmber', 'Screen', 'reintentos de una llave que no abre'], laptop: ['laptop', 'Screen', 'la sesión que se cortó'], monitor_vertical: ['logMonitor', 'Screen', 'bitácora de accesos'], monitor_ip: ['netMonitor', 'Screen', 'mapa de la red; hay un equipo que no conoce'], pantallita: ['doorCam', 'Screen', 'lo que ve la mirilla, en vivo'],
  book: ['book', 'Book', 'libro'], comic: ['comic', 'Book', 'cómic'], libro_cama: ['bedBook', 'Book', 'lo está leyendo'], libros_escritorio: ['deskBook', 'Book', 'libro de redes'], libro_cerraduras: ['lockBook', 'Book', 'libro de cerraduras'], libreta: ['notebook', 'Book', 'contraseñas a mano'],
  backupDrive: ['backupDrive', 'Device', 'respaldos'], netSwitch: ['netSwitch', 'Device', 'reparte la red'], radioScanner: ['radioScanner', 'Device', 'escucha radio; con pila'], devBoard: ['devBoard', 'Device', 'computadora de placa'],
  box: ['box', 'Object', 'caja con cosas'], papers: ['papers', 'Object', 'pila de papeles'], tapes: ['tapes', 'Object', 'casetes'], caja_zapatos: ['shoebox', 'Object', 'caja de zapatos'],
  rack: ['rack', 'Device', 'servidores'], nas: ['nas', 'Device', 'respaldos; le falta un disco'], servidor: ['server', 'Device', 'servidor'], servidor_caido: ['deadServer', 'Device', 'el servidor que tumbaron'], tarjetas: ['piStack', 'Device', 'Raspberry Pi apiladas'], bateria: ['battery', 'Device', 'sostiene el rack sin luz'], pantalla_bateria: ['batteryScreen', 'Screen', 'le quedan dos minutos'], router: ['router', 'Device', 'router'], antenas: ['antennas', 'Device', 'antenas del router'], cuatro_antenas: ['longAntennas', 'Device', 'cuatro antenas; con pila'], torre_pc: ['tower', 'Device', 'computadora'],
  radio_lora: ['loraNode', 'Device', 'mensajes por radio, sin internet'], de_bolsillo: ['pocketRadio', 'Device', 'radio de bolsillo, bajo la almohada'], detector_wifi: ['wifiDetector', 'Device', 'avisa si alguien ataca el wifi'], placa_mirilla: ['doorBoard', 'Device', 'mueve la cámara de la puerta'], telefono: ['phone', 'Device', 'teléfono boca abajo'], teclado_suelo: ['oldKeyboard', 'Device', 'teclado viejo'],
  pcb: ['circuitBoard', 'Part', 'placa suelta'], pcb_escritorio: ['circuitBoard', 'Part', 'placa suelta'], usb: ['usbStick', 'Part', 'memoria USB'], cds: ['discs', 'Object', 'torre de discos'], cd_suelo: ['disc', 'Object', 'disco suelto'], cables: ['cables', 'Wire', 'cables regados'], cable_mirilla: ['doorCable', 'Wire', 'de la puerta al banquito'], rollo_cable: ['cableCoil', 'Wire', 'rollo de cable'],
  taladro: ['drill', 'Tool', 'taladro'], disco_perforado: ['drilledDisk', 'Part', 'disco perforado: ya no se lee'], memoria_quemada: ['burntStick', 'Part', 'memoria quemada'], chip_quemado: ['burntChip', 'Part', 'chip derretido'],
  lampara_buro: ['nightLamp', 'Light', 'lámpara del buró'], lampara_escritorio: ['deskLamp', 'Light', 'lámpara del escritorio'], lampara_techo: ['ceilingLamp', 'Light', 'lámpara del techo, apagada'], luz_bajo_puerta: ['doorLight', 'Light', 'luz del pasillo'],
  puerta: ['door', 'Door', 'da al pasillo; el pasillo da aquí'], cerrojos: ['locks', 'Door', 'tres cerrojos'], mirilla: ['peephole', 'Device', 'cámara casera en la mirilla'], persiana: ['blinds', 'Object', 'persiana'],
  sudadera: ['hoodie', 'Cloth', 'sudadera'], tenis_lona: ['sneakers', 'Cloth', 'tenis de lona'], mochila: ['backpack', 'Cloth', 'mochila lista para irse'], correa_detector: ['strap', 'Cloth', 'correa'], cesto_ropa: ['laundry', 'Cloth', 'ropa sucia'], tapete: ['rug', 'Cloth', 'tapete'],
  vaso_ramen: ['noodles', 'Object', 'sopa instantánea'], taza: ['mug', 'Object', 'café frío'], taza_buro: ['mug', 'Object', 'otra taza'], lata: ['can', 'Object', 'lata vacía'], frasco_rosa: ['jar', 'Object', 'frasco'], patito: ['duck', 'Object', 'patito para explicarle el código'], planta: ['plant', 'Object', 'planta'], vaso_lapices: ['pens', 'Object', 'plumas y una USB'], bote_basura: ['wasteBin', 'Object', 'bote de basura'],
  radiador: ['radiator', 'Fixture', 'radiador'], viga: ['beam', 'Fixture', 'viga'], ducto: ['duct', 'Fixture', 'ducto'], ventilador: ['ceilingFan', 'Fixture', 'ventilador'],
  conmutador: ['mainSwitch', 'Switch', 'conmutador'], palanca: ['lever', 'Switch', 'palanca'],
};
// muro_norte_2 -> muro_norte; usb_3 -> usb; viga_sur -> viga
export const nombrar = (n) => { const c = n.replace(/_\d+$/, ''), r = NOMBRES[n] ?? NOMBRES[c] ?? NOMBRES[c.replace(/_(norte|sur)$/, '')]; if (!r) throw new Error(`Sin nombre para «${n}» en nombres.js`); return r; };

const f = (v) => v.toFixed(2), K = 'import from export const let function async await for of while if else return new class this true false null'.split(' '), CLAVE = new Set(K);
const PROPIO = {
  floor: ["const floor = plane({ size: [4.8, 4.8], wood: 'oak' });", 'for (const board of floor.boards) {', '  board.tint = pick(OAK, hash(board.id));', '  board.gap = 0.004;', '}'],
  northWall: ['const northWall = wall({ from: [-2.4, 2.4], to: [2.4, 2.4] });', 'northWall.cut(window, { x: -0.92, z: 1.2, w: 1.8, h: 0.92 });', 'northWall.paint(PLASTER).age(0.35);'],
  sky: ['sky.glow(city.lights).cover(clouds);', 'thunder.last = null;'], farTowers: ['for (const tower of city.far) tower.haze(0.7);'],
  towers: ['for (const tower of city.near(player)) {', '  if (tower.window(i).awake) light(tower.window(i), AMBER);', '}'], street: ['for (const lamp of street.lamps) lamp.on();', 'await street.nobody();'],
  rain: ['drop.z -= speed * dt; if (drop.z < street.z) drop = rain.next();'],
  bookshelf: ['const shelf = shelves({ rows: 4, bays: 2, wood: PINE });', 'for (const book of library) shelf.place(book);'],
  bed: ['const bed = cloth({ over: mattress, folds: 9 });', 'bed.settle(gravity);'], rack: ['for (const bay of rack.bays) {', '  bay.led = await ping(bay.ip) ? GREEN : AMBER;', '}'],
  battery: ["battery.on('power:lost', () => {", '  battery.minutes = 3;', '  battery.beep({ every: 14, soft: true });', '});'], batteryScreen: ['while (battery.minutes > 0) {', '  batteryScreen.print(`${battery.minutes} min`);', '  await minute();', '}'],
  deadServer: ["const up = await ping('10.0.0.21');", 'if (!up) deadServer.led = RED;'], server: ["if (battery.minutes < 3) server.shutdown();"], piStack: ['for (const pi of piStack) pi.power(netSwitch.port(pi));'],
  nas: ['nas.bays[2] = null;', "// ver drilledDisk"],
  laptop: ["const relay = await ssh('ops@relay-07');", "relay.onClose = () => log('broken pipe');"], crtGreen: ["for await (const p of sniff('eth0')) {", "  if (p.src === '10.0.0.99') crtGreen.warn(p);", '}'],
  netMonitor: ["const hosts = await scan('10.0.0.0/24');", 'hosts.filter((h) => !h.known).forEach(netMonitor.mark);'], logMonitor: ["for await (const line of tail('auth.log')) logMonitor.print(line);"], crtAmber: ["while ((await get('/key')).status === 403) await wait(60);"],
  doorCam: ['doorCam.show(peephole.frame());', "if (!peephole.sees(person)) doorCam.label('nobody');"], door: ['const door = hinge({ side: LEFT, locks: 3 });', 'door.open = () => hallway;', 'hallway.exit = () => door;'], chair: ['chair.face(door);'],
  drilledDisk: ['disk.drill({ holes: 5 });', "assert(disk.read() === null);"], duck: ['duck.listen(me);', 'return duck.silence;'], phone: ['phone.faceDown = true;'], backpack: ['backpack.pack(EVERYTHING);'],
};
// El programa que se lee en la superficie de cada cosa. c = centro, d = medidas, n = caras; t = título si es un libro
export function programa(id, { c, d, n, t }) {
  const T = id[0].toUpperCase() + id.slice(1);
  return ["import { mesh, light, hash } from './engine.js';", ...(PROPIO[id] ?? []), ...(t ? [`const book = library.take('${t.replace(/'/g, '’')}');`, 'book.spine.label(book.title);'] : []),
    `export const ${id} = mesh({`, `  id: '${id}', fixed: ${d[2] > 0.5},`, `  pos: [${c.map(f).join(', ')}],`, `  size: [${d.map(f).join(', ')}],`, `  faces: ${n}, bytes: 0x${(n * 36).toString(16)},`, '});',
    `function draw${T}(camera) {`, `  const seen = ${id}.faces.filter((f) => f.faces(camera));`, '  for (const face of seen) {', '    const lit = lamps.reduce((s, l) => s + l.at(face), 0);', `    raster(face, ${id}.color.mul(lit));`, '  }', '  return seen.length;', '}', `if (${id}.touched) await ${id}.wake();`];
}
// Clase de cada letra: 0 texto, 1 palabra clave, 2 cadena, 3 número, 4 función, 5 signo
export function clases(l) {
  const o = new Uint8Array(l.length), re = /('[^']*')|(0x[0-9a-f]+|\b\d[\d.]*)|([A-Za-z_]\w*)(\s*\()?|([^\s\w])/g; let m;
  while ((m = re.exec(l))) { const k = m[1] ? 2 : m[2] ? 3 : m[3] ? (CLAVE.has(m[3]) ? 1 : m[4] ? 4 : 0) : 5; o.fill(k, m.index, m.index + (m[1] ?? m[2] ?? m[3] ?? m[5]).length); }
  return o;
}
