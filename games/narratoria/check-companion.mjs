import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(root, 'index.html'), 'utf8');
assert.ok(html.startsWith('<!DOCTYPE html>') && !html.includes('\uFFFD'), 'Narratoria debe ser HTML UTF-8 válido.');

const atlasDirectory = join(root, 'assets', 'writelings');
const companionIds = ['writer_plumin','writer_garabato','writer_nube','writer_miga','writer_chispa','writer_tinta','writer_brote','writer_pompon'];
assert.ok(existsSync(atlasDirectory), 'Faltan las láminas pixel art de los compañeros.');
for (const id of companionIds) {
  const path = join(atlasDirectory, id + '.png');
  assert.ok(existsSync(path), 'Falta la lámina de ' + id + '.');
  const png = readFileSync(path);
  assert.equal(png.toString('ascii', 1, 4), 'PNG', id + ' debe ser una imagen PNG.');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1024, 512], id + ' debe contener 4×2 fotogramas cuadrados.');
  assert.ok(statSync(path).size > 10_000, id + ' está vacío o incompleto.');
}
for (const token of [
  'background-size: 400% 200%', 'image-rendering: pixelated',
  'idle: [0, 1, 0]', 'flap: [2, 3]', 'think: [4, 0, 4]',
  'talk: [5, 0, 5, 0, 5, 0]', 'cheer: [6, 0, 6, 0]', 'sleep: [7]',
  'sheet.style.backgroundPosition = (column * 100 / 3)', 'prefers-reduced-motion: reduce',
  'game.upgradeOwlHome()',
  'normalizeOwlState(source.owl)', 'normalizeOwlState(loaded.owl)'
]) assert.ok(html.includes(token), 'Falta el comportamiento esperado de Narratoria: ' + token);

const writingScreen = html.slice(html.indexOf('id="screen-writing"'), html.indexOf('id="screen-final"'));
assert.equal((writingScreen.match(/class="owl-sprite"/g) || []).length, 1, 'Debe aparecer un único compañero grande durante la escritura.');
assert.ok(writingScreen.indexOf('id="writer-companion"') < writingScreen.indexOf('id="writing-codex"'), 'El compañero debe aparecer fuera del desplegable.');
assert.ok(writingScreen.indexOf('id="ui-writing-mission"') > writingScreen.indexOf('id="writing-codex"'), 'La misión debe permanecer dentro del desplegable.');
assert.ok(writingScreen.indexOf('id="objective-list"') > writingScreen.indexOf('id="writing-codex"'), 'Los objetivos deben permanecer dentro del desplegable.');
for (const token of [
  'id="writing-owl-habitat"', 'id="owl-shop-container"', 'id="shop-owl-habitat"',
  'id="writing-feathers"', 'id="shop-feathers"', 'rewardLedgers', 'mergeOwlProgress', 'homeLevel',
  'id: "home_bookcase"', 'id: "home_lamp"', 'id: "home_plant"', 'id: "home_rug"',
  'id: "home_desk"', 'id: "home_window"', 'currency: "plumillas"'
]) assert.ok(html.includes(token), 'Falta la evolución del hogar: ' + token);

for (const item of ['cage_roble', 'cage_jardin', 'cage_gremio', 'cage_noche', 'home_bookcase', 'home_lamp', 'home_plant', 'home_rug', 'home_desk', 'home_window']) {
  assert.ok(html.includes('id: "' + item + '"'), 'Falta el elemento de estudio ' + item + '.');
}
for (const token of ['skin_grafito', 'head_gorro', 'head_corona', 'face_gafas', 'body_capa', 'body_delantal', 'OWL_ACCESSORY_ART', 'owlAccessoryMarkup', 'class="owl-wearable"']) {
  assert.ok(!html.includes(token), 'El sistema de accesorios personales sigue activo: ' + token);
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Hay identificadores HTML duplicados.');
assert.ok(html.includes('room.open()') && html.includes('room.renderHabitats()'), 'La habitación y sus elementos deben seguir disponibles.');
assert.ok(html.includes('id="owl-notebook"') && html.includes('id="owl-last-memory"'), 'El hogar debe mostrar el cuaderno persistente.');
assert.ok(html.includes('phaseRewardLedgers') && html.includes('registerOwlPhaseReward'), 'Las recompensas deben guardarse por historia y fase.');
assert.ok(html.includes('game.trackOwlWritingProgress(c)') && !html.includes('game.awardOwlWritingCoins(c)'), 'Escribir palabras no debe conceder plumillas.');
assert.ok(html.includes("companion.classList.toggle('is-thinking'") && html.includes("ui.setOwlMotion('think')"), 'Una pausa debe cambiar la postura del compañero.');
assert.ok(html.includes("companionSleepTimer = setTimeout") && html.includes("ui.setOwlMotion('sleep')") && html.includes("is-sleeping"), 'Tras una pausa larga, el compañero debe dormirse.');
assert.equal((html.match(/category:"Compañero"/g) || []).length, 8, 'Debe haber ocho compañeros de escritura originales.');
for (const id of companionIds) assert.ok(html.includes('id:"' + id + '"'), 'Falta el compañero ' + id + '.');
for (const token of ['function writerCompanionMarkup(id)', 'class="pixel-companion-sheet"', '@keyframes pixel-write', '@keyframes pixel-think', '@keyframes pixel-sleep', 'slot:"companion"']) {
  assert.ok(html.includes(token), 'Falta el sistema pixel art: ' + token);
}
const rewardHelper = html.match(/function registerOwlPhaseReward\([\s\S]*?\n        }/)?.[0];
assert.ok(rewardHelper, 'Falta la concesión idempotente de recompensas.');
const registerOwlPhaseReward = vm.runInNewContext(`${rewardHelper}; registerOwlPhaseReward`);
const owl = { phaseRewardLedgers: {}, memories: [], coins: 0 };
const memory = { id: 'story-a:0', phaseName: 'Inicio', excerpt: 'Una escena' };
assert.equal(registerOwlPhaseReward(owl, 'story-a', 0, memory), true);
assert.equal(registerOwlPhaseReward(owl, 'story-a', 0, memory), false);
assert.equal(owl.coins, 5);
assert.equal(owl.memories.length, 1);
console.log('Narratoria OK · ocho atlas pixel art 4×2 verificados · poses animadas · habitación y elementos conservados · sin vestuario equipable.');
