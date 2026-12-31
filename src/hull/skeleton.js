// SPDX-License-Identifier: GPL-3.0-or-later
// tools/bk --session hull script src/hull/skeleton.js --root "$PWD"   Loads all hull zones and saves parts/hull/hull.blend, or hull-light.blend with --params '{"lod":"light"}'
import bpy from 'bpy'; const D = bpy.data, C = bpy.context, K = (params || {}).lod || 'full', R = (params?.root ?? '');
await ba.session.reset({ width: 1600, height: 500, fps: 24 }); for (const o of [...D.objects]) D.objects.remove(o);
const m = JSON.parse(fs.read('export/hull/hull-manifest.json')); let n = 0;
for (const z of m.zones) { const col = D.collections.new(z.id); C.scene.collection.children.link(col); const before = new Set(D.objects.map(o => o.name)); bpy.ops.import_scene.gltf({ filepath: R + 'export/' + z[K] }); for (const o of [...D.objects]) if (!before.has(o.name)) { for (const c of [...o.users_collection]) c.objects.unlink(o); col.objects.link(o); n++; } }
// one material per name
const seen = {}; for (const o of D.objects) if (o.type === 'MESH') for (const s of o.material_slots) { const k = s.material.name.replace(/\.\d+$/, ''); if (seen[k]) s.material = seen[k]; else { seen[k] = s.material; s.material.name = k; } }
for (const x of [...D.materials]) if (!x.users) D.materials.remove(x);
for (const i of [...D.images]) if (!i.users) D.images.remove(i); // never merge images by size: house.png and planks.jpg are both 1024 x 512
await ba.session.save({ path: R + (K === 'full' ? 'parts/hull/hull.blend' : `parts/hull/hull-${K}.blend`) }); return { n, mats: D.materials.length, extras: [...D.objects].slice(0, 2).map(o => [o.name, o.conf ?? o['conf'], o.dimensions[0]]) };
