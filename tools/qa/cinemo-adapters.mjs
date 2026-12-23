// Run with a disposable copy as cwd. Emit proposed source for review without editing the host.
import {readFileSync} from 'node:fs'
const src = process.argv[2]
if(!['stage.ts','viewport.ts','cinema.ts'].includes(src))throw Error('Choose viewport.ts, stage.ts or cinema.ts')
const source = readFileSync('src/'+src, 'utf8').replaceAll('\r\n','\n')
function marker(text,from=0){
  const index=source.indexOf(text,from)
  if(index<0||source.indexOf(text,index+text.length)>=0)throw Error('Unexpected Cinemo revision in '+src+': '+text.trim())
  return index
}
function replace(begin, end, body, header) {
  const a=marker(begin), b=source.indexOf(end,a+begin.length)
  if(b<0||source.includes(header))throw Error('Unexpected Cinemo revision in '+src)
  process.stdout.write(header+'\n'+source.slice(0,a)+body+source.slice(b))
}
switch(src) {
case 'viewport.ts': {
  const start=marker('      const expected =',marker('      const res = await fetch(modelUrl(id)'))
  const clips=source.slice(start,marker('      for (const clip of expected)',start))
  replace('      const res = await fetch(modelUrl(id)', '    }\n  } catch (error)', clips+`      let preparing = false;
      await prepareGLB(view, id, modelUrl(id), {
        signal, clips: expected,
        progress() {
          if (!preparing) progress?.("Preparing " + detail);
          preparing = true;
        }
      });
`, 'import {prepareGLB} from "@morvillestudios/maverick/render3d";')
  break
}
case 'stage.ts':
  replace('        const u = Math.max(\n          0,\n          Math.min(1, (t - path.start)', '      } else if (m.style', `        const mark = timedTravel3D(
          [m.x, 0, m.z], [path.to, 0, path.depth], {
            duration: path.end - path.start, ramp: 0,
            stride: m.scale * (clip === "run" ? 3.1 : 1.31),
            yaw: Math.atan2(path.to - m.x, path.depth - m.z)
          }
        )(t - path.start);
        pos[0] = mark.position[0];
        pos[2] = mark.position[2];
        yaw = mark.yaw;
        seconds = mark.cycles * m.pace;
`, 'import {timedTravel3D} from "@morvillestudios/maverick/cinematic";')
  break
case 'cinema.ts':
  replace('  if (key)\n    panel.lights!', '  if (practical)', `  const preset = studioLights({key, window:windowLight, fill});
  for (const kind of ["spot","area","sky"]) {
    const lamp = preset.find(l => l.kind === kind);
    if (!lamp?.intensity) continue;
    // Preserve the explicit target in saved shot data as well as the rendered light.
    if (kind === "spot") panel.lights!.push({...lamp, target: [0, 1, 0]});
    else panel.lights!.push(lamp);
  }
`, 'import {studioLights} from "@morvillestudios/maverick/cinematic";')
  break
}
