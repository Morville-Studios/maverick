import { GameAssetDelivery } from '@morvillestudios/maverick'
import { projectId } from '../maverick.project.json'

// The deployment pointer only exists in exported builds.
const build = document.querySelector<HTMLMetaElement>('meta[name="game-build"]')?.content
if (build) {
  const panel = document.createElement('details')
  panel.style.cssText = 'position:fixed;bottom:0;right:0;z-index:10001;background:#112133;color:white;padding:.5rem;font:14px system-ui'
  const label = document.createElement('summary')
  const status = document.createElement('p')
  const repair = document.createElement('button')
  const update = document.createElement('button')
  status.setAttribute('role', 'status')
  status.textContent = 'Checking build ' + build.slice(0, 12)
  label.textContent = 'Game assets'
  update.textContent = 'Apply update'
  update.hidden = true
  repair.textContent = 'Repair / Refresh Game Assets'
  panel.append(label, status, update, repair)
  document.body.append(panel)
  const delivery = new GameAssetDelivery({
    gameId: projectId, currentVersion: build, pollIntervalMs: 60000, requireManifest: true,
    onCheck(result) {
      update.hidden = !result.updateAvailable
      label.textContent = result.updateAvailable ? 'Game update available' : 'Game assets'
      status.textContent = build.slice(0, 12) + ' · checked ' + new Date().toLocaleTimeString()
        + (result.info.forceReload && result.updateAvailable ? ' · Required for compatibility' : '')
        + (result.updateAvailable && typeof result.info.changelog === 'string' ? ' · ' + result.info.changelog : '')
    },
    onError() {
      status.textContent = build.slice(0, 12) + ' · Check failed. Reconnect and retry.'
    }
  })
  async function refresh(isRepair: boolean) {
    repair.disabled = update.disabled = true
    try {
      await delivery.apply({
        repair: isRepair,
        // Replace this confirmation with a successful checkpoint or session exit when needed.
        checkpoint: () => confirm('Restart this game? Unsaved play will be lost.')
      })
    } catch {
      status.textContent = build!.slice(0, 12) + ' · Could not verify the deployment. Retry when online.'
    } finally {
      repair.disabled = update.disabled = false
    }
  }
  repair.onclick = () => void refresh(true)
  update.onclick = () => void refresh(false)
  delivery.start()
  window.addEventListener('pagehide', event => { if (!event.persisted) delivery.dispose() })
}
