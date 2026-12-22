function parseKeyframes(value) {
  const frames = value.split(',').map(part => {
    const [time, number, extra] = part.trim().split(':');
    if (extra !== undefined || time === undefined || number === undefined || !time.trim() || !number.trim() || !Number.isFinite(Number(time)) || !Number.isFinite(Number(number))) throw new Error('Use time:value pairs separated by commas.');
    return { time: Number(time), value: Number(number) };
  });
  if (!frames.length) throw new Error('Add at least one keyframe.');
  return frames;
}

export function renderTimelines(project, program, { $, ID, element, button, field, newId, mutate }) {
  const host = $('timelines'); host.replaceChildren();
  for (const [index, timeline] of (program?.timelines ?? []).entries()) {
    const card = element('section', undefined, 'card');
    card.append(field('Timeline ID', timeline.id, value => mutate(() => {
      if (!ID.test(value) || program.timelines.some((item, i) => i !== index && item.id === value)) throw new Error('Timeline ID must be unique lowercase text.');
      const old = timeline.id; timeline.id = value;
      for (const rule of program.rules) for (const action of rule.actions) if ((action.kind === 'play-timeline' || action.kind === 'stop-timeline') && action.timeline === old) action.timeline = value;
    })));
    card.append(field('Duration (seconds)', timeline.duration, value => mutate(() => { timeline.duration = Number(value); })));
    card.append(field('Loop', String(timeline.loop), value => mutate(() => { timeline.loop = value === 'true'; }), ['false', 'true']));
    const ruler = element('div', undefined, 'timeline-ruler');
    for (const track of timeline.tracks) for (const frame of track.keyframes) {
      const marker = element('span', `${track.object}.${track.property} ${frame.value}`, 'timeline-marker');
      marker.style.left = `${Math.max(2, Math.min(98, frame.time / timeline.duration * 100))}%`; marker.title = `${frame.time}s`;
      ruler.append(marker);
    }
    for (const cue of timeline.cues) {
      const marker = element('span', cue.signal, 'timeline-marker cue');
      marker.style.left = `${Math.max(2, Math.min(98, cue.time / timeline.duration * 100))}%`; marker.title = `${cue.time}s cue`;
      ruler.append(marker);
    }
    card.append(ruler);
    for (const [trackIndex, track] of timeline.tracks.entries()) {
      const trackCard = element('div', undefined, 'timeline-track-card');
      trackCard.append(field('Object name or self', track.object, value => mutate(() => { track.object = value; })));
      trackCard.append(field('Property', track.property, value => mutate(() => { track.property = value; }), ['x', 'y', 'alpha', 'rotation', 'scale']));
      trackCard.append(field('Keyframes (time:value, ...)', track.keyframes.map(frame => `${frame.time}:${frame.value}`).join(', '), value => mutate(() => { track.keyframes = parseKeyframes(value); })));
      trackCard.append(button('Remove track', () => mutate(() => { timeline.tracks.splice(trackIndex, 1); })));
      card.append(trackCard);
    }
    card.append(button('Add track', () => mutate(() => {
      const object = $('objects').value || project.sceneData.get($('scenes').value)?.elements[0]?.name || 'hero';
      timeline.tracks.push({ object, property: 'x', keyframes: [{ time: 0, value: 0 }, { time: timeline.duration, value: 100 }] });
    })));
    for (const [cueIndex, cue] of timeline.cues.entries()) {
      const cueCard = element('div', undefined, 'timeline-track-card');
      cueCard.append(field('Cue time (seconds)', cue.time, value => mutate(() => { cue.time = Number(value); })));
      cueCard.append(field('Cue signal', cue.signal, value => mutate(() => { cue.signal = value; })));
      cueCard.append(button('Remove cue', () => mutate(() => { timeline.cues.splice(cueIndex, 1); })));
      card.append(cueCard);
    }
    card.append(button('Add cue', () => mutate(() => { timeline.cues.push({ time: timeline.duration / 2, signal: 'new-signal' }); })));
    card.append(button('Duplicate timeline', () => mutate(() => { const copy = structuredClone(timeline); copy.id = newId('timeline', new Set(program.timelines.map(item => item.id))); program.timelines.splice(index + 1, 0, copy); })));
    card.append(button('Remove timeline', () => mutate(() => {
      if (program.rules.some(rule => rule.actions.some(action => (action.kind === 'play-timeline' || action.kind === 'stop-timeline') && action.timeline === timeline.id))) throw new Error('Remove rule actions using this timeline first.');
      program.timelines.splice(index, 1);
    })));
    host.append(card);
  }
}
