import { openAudioProject, readManagedSound, createSoundSaveBundle, checkPcmWav } from './audio-project.mjs';
import { saveIdeOrExport, showIdeGates } from './ide-service.mjs';
import { SoundMixer } from '@morvillestudios/maverick';

const $ = id => document.getElementById(id);
let project = null, cue = null, file = null, dirty = false, objectUrl = null;
const player = $('preview');
function status(message, error = false) { $('status').textContent = message; $('status').style.color = error ? '#ff9999' : ''; }
function handle(error) { if (error?.name !== 'AbortError') status(error.message ?? String(error), true); }
function changed() { dirty = true; document.title = '* Maverick Audio Studio'; }
function releasePreview() { player.pause(); player.removeAttribute('src'); player.load(); if (objectUrl) URL.revokeObjectURL(objectUrl); objectUrl = null; }
function setFile(next) { releasePreview(); file = next; if (file) { objectUrl = URL.createObjectURL(file); player.src = objectUrl; $('asset-path').textContent = file.name; } else $('asset-path').textContent = 'No audio selected.'; }
function updateMix() {
  const music = $('role').value === 'music', spatial = !music && $('spatial').checked;
  $('bus').disabled = music; $('crossfade').disabled = !music;
  for (const id of ['spatial', 'source-x', 'source-y', 'max-distance', 'pan-range']) $(id).disabled = music || id !== 'spatial' && !spatial;
  const mix = spatial ? SoundMixer.computeSpatialMix(
    { x: Number($('source-x').value), y: Number($('source-y').value) },
    { x: Number($('listener-x').value), y: Number($('listener-y').value) },
    Number($('max-distance').value), Number($('volume').value), Number($('pan-range').value))
    : { volume: Number($('volume').value), pan: 0 };
  $('mix-preview').textContent = `Runtime mix: volume ${Number.isFinite(mix.volume) ? mix.volume.toFixed(2) : 'invalid'}, pan ${Number.isFinite(mix.pan) ? mix.pan.toFixed(2) : 'invalid'} · ${music ? 'music bus' : $('bus').value || 'sfx'}${music && Number($('crossfade').value) > 0 ? ` · ${$('crossfade').value}s crossfade` : ''}.`;
  return mix;
}
function sync() {
  $('cue-id').value = cue?.id ?? ''; $('role').value = cue?.role ?? 'sfx'; $('volume').value = cue?.volume ?? 1; $('loop').checked = cue?.loop ?? false;
  $('bus').value = cue?.bus ?? 'sfx'; $('crossfade').value = cue?.crossfadeSeconds ?? 0;
  $('spatial').checked = Boolean(cue?.spatial); $('source-x').value = cue?.spatial?.source.x ?? 0; $('source-y').value = cue?.spatial?.source.y ?? 0;
  $('max-distance').value = cue?.spatial?.maxDistance ?? 600; $('pan-range').value = cue?.spatial?.panRange ?? 360; updateMix();
}
function readFields() {
  if (!cue) throw new Error('Create or select a sound first.');
  const role = $('role').value;
  return { schemaVersion: 1, id: $('cue-id').value.trim(), role, volume: Number($('volume').value), loop: $('loop').checked,
    ...(role === 'music' ? { crossfadeSeconds: Number($('crossfade').value) } : {
      bus: $('bus').value.trim(), ...($('spatial').checked ? { spatial: { source: { x: Number($('source-x').value), y: Number($('source-y').value) },
        maxDistance: Number($('max-distance').value), panRange: Number($('pan-range').value) } } : {}),
    }) };
}
function list() { const items = project.index.resources.filter(item => item.kind === 'sound' && item.format === 'maverick-sound-v1'); $('sounds').replaceChildren(...items.map(item => new Option(item.id, item.id))); }
function download(bundle, name) { const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' })); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
async function select(id) { if (dirty && !confirm('Discard unsaved sound edits?')) { $('sounds').value = cue?.id ?? ''; return; } const opened = await readManagedSound(project, id); cue = opened.cue; setFile(opened.audioFile); dirty = false; document.title = 'Maverick Audio Studio'; sync(); $('asset-path').textContent = opened.assetPath; status(`Opened ${id}; audio remains in memory until a bundle is applied.`); }
$('open').onclick = async () => { try { if (dirty && !confirm('Discard unsaved sound edits?')) return; if (!window.showDirectoryPicker) throw new Error('Folder access needs localhost or HTTPS in a supported browser.'); project = await openAudioProject(await window.showDirectoryPicker({ mode: 'read' })); await showIdeGates(project); cue = null; setFile(null); dirty = false; document.title = 'Maverick Audio Studio'; sync(); list(); status(`Opened ${project.index.projectId}. Select or create a sound.`); } catch (error) { handle(error); } };
$('sounds').onchange = async () => { try { await select($('sounds').value); } catch (error) { handle(error); } };
$('new').onclick = () => { if (!project) return status('Open a project first.', true); if (dirty && !confirm('Discard unsaved sound edits?')) return; cue = { schemaVersion: 1, id: '', role: 'sfx', volume: 1, loop: false }; setFile(null); sync(); changed(); status('Enter a new stable ID and choose a PCM WAV.'); };
$('wav').onchange = async () => { try { const next = $('wav').files?.[0]; if (!next) return; checkPcmWav(await next.arrayBuffer()); setFile(next); changed(); status(`Loaded ${next.name}. Preview by clicking Play.`); } catch (error) { handle(error); } };
for (const id of ['cue-id','role','volume','loop','bus','crossfade','spatial','source-x','source-y','max-distance','pan-range']) $(id).onchange = () => { updateMix(); if (cue) { cue = readFields(); changed(); } };
for (const id of ['listener-x','listener-y']) $(id).oninput = updateMix;
$('play').onclick = async () => { try { if (!file) throw new Error('Choose a PCM WAV first.'); player.currentTime = 0; player.volume = Math.min(1, Math.max(0, updateMix().volume)); player.loop = $('loop').checked; await player.play(); status('Preview playing. Pan is shown in the runtime mix readout; the browser audio element plays centered.'); } catch (error) { handle(error); } };
$('stop').onclick = () => { player.pause(); player.currentTime = 0; status('Preview stopped.'); };
$('save').onclick = async () => { try { if (!project) throw new Error('Open a project first.'); cue = readFields(); const id = cue.id; const bundle = await createSoundSaveBundle(project, cue, file); const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `${id}.sound-bundle.json`)); if (saved) { project = await openAudioProject(project.directory); dirty = false; list(); $('sounds').value = id; await select(id); status(`Saved ${id} to project.`); } else status('Sound bundle downloaded. Apply it from the game folder, then reopen the project.'); } catch (error) { handle(error); } };
window.addEventListener('beforeunload', event => { releasePreview(); if (dirty) { event.preventDefault(); event.returnValue = ''; } });
