import type { Game } from './Game'
import type { LoadingAdapter } from './Loading'

/** @internal Game registrations live for exactly as long as their last scene lease. */
export function gameAssets(game:Game): LoadingAdapter {
  return {
    async load(kind,id,url,signal,pulse) {
      if (kind === 'image') {
        if (game.Sprites.hasSource(id)) throw Error('Duplicate sprite source')
        const source = game.Sprites.addSource(id,url)
        const abandon = () => {
          if (game.Sprites.hasSource(id)) game.Sprites.unload(id)
        }
        signal.addEventListener('abort',abandon)
        try {
          await game.Sprites.preload(id)
          pulse()
          await source.image?.decode?.()
          return source.image
        } catch (error) { if (!signal.aborted) abandon(); throw error }
        finally { signal.removeEventListener('abort',abandon) }
      }
      if (kind === 'audio') {
        if (game.Sounds.getSourceRegistration(id)) throw Error('Duplicate sound source')
        game.Sounds.addSource(id,url)
        const registration = game.Sounds.getSourceRegistration(id)
        const abandon = () => { if (registration === game.Sounds.getSourceRegistration(id)) game.Sounds.unload(id) }
        signal.addEventListener('abort',abandon)
        try {
          await game.Sounds.preload(id,signal)
          return registration
        } catch (error) { abandon(); throw error }
        finally { signal.removeEventListener('abort',abandon) }
      }
      if (kind === 'font') {
        if (game.Fonts.has(id)) throw Error('Duplicate font')
        const face = await new FontFace(id,'url('+JSON.stringify(url)+')').load()
        if (!signal.aborted) {
          ;(document.fonts as FontFaceSet & Set<FontFace>).add(face)
          game.Fonts.add(id,{family:id})
        }
        return face
      }
      const response = await fetch(url,{signal})
      if (!response.ok) throw Error('HTTP '+response.status)
      pulse()
      return response.json()
    },
    alias(kind,from,id,value) {
      if (kind === 'audio') return game.Sounds.aliasLoaded(from,id)
      if (kind === 'image') game.Sprites.aliasLoaded(from,id)
      return value
    },
    release(kind,id,value) {
      if (kind === 'image' && game.Sprites.hasSource(id) && game.Sprites.getSource(id) === value) game.Sprites.unload(id)
      if (kind === 'audio' && game.Sounds.getSourceRegistration(id) === value) game.Sounds.unload(id)
      if (kind === 'font' && (document.fonts as FontFaceSet & Set<FontFace>).delete(value as FontFace)) game.Fonts.remove(id)
    }
  }
}
