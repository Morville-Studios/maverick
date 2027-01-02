// Copy this file and the approved release.json to the consuming project root.
// Requires only Node. Run after installing the exact release from npm.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

// The tarball and the registry install must expose the same runtime features.
export function requiredAPIs(name) {
  const expected = {
    [name+'/strict-build']: 'strictThreePlugin',
    [name+'/physics']: 'resolvePhysicsProfile validatePhysics openPhysics PhysicsError',
    [name+'/tween']: 'TweenManager TimerManager Signal',
    [name+'/color']: 'parseCubeData kelvinSRGB scopes safeAreas temperatureFromWarmth',
    [name+'/cast']: 'CastLibrary3D assetHash castEntry swapVariant performanceTrack inspectGLB',
    [name+'/screen']: 'createScreenViewport worldToIso isoToWorld',
    [name+'/pose']: 'bindPose3D bindPoseBlend3D bindLocomotion3D',
    [name+'/runtime-physics']: 'PhysicsWorld3D castShape3D overlapShape3D raycast3D CharacterPhysics3D ContactSurface3D SecondaryMesh3D cameraSegment3D',
    [name+'/compatibility']: 'checkGameDevice validateGamePresets chooseGamePreset PresetSession deviceConfidence sustainedDeviceRun calibrationErrors',
    [name+'/analysis']: 'validateGameReport compareGameReports checkGameLimits auditGame draftGameRequirements compareGameRequirements inspectScenery3D inspectFrame benchmarkGame previewBudgets',
    [name+'/crowd']: 'CrowdDirector3D CrowdPlanner3D bakeCrowdPoses3D',
    [name]: 'LocalGamepads castShape2D ComponentRegistry RuntimeDiagnostics RuntimeTrace ReplicationServer ReplicationClient validateFixedInput FixedReplay captureInputFrame SubtitleTrack controlProfile saveControlProfile loadControlProfile Game GamepadCheck gamepadStick GameLog LoadingScreen pickRaisedSurface occupiedFootprintCells rotateFootprintOffset mountGameShell Scene SceneManager SceneSerializer Camera2D GameViewport Lighting2D drawNineSlice InputManager isVisualPhysicsConfig BoxCollider2D boundsOverlap2D withinRadius2D CollisionSystem PhysicsContacts2D sampleFramePhysics2D KinematicBody SpriteManager AnimationPlayer SoundMixer TileMap ManagedTileMap GridPathfinder worldToIso isoToWorld SaveManager SaveSlots GameAssetDelivery AssetManifestLoader LoadingSession LoadingBatch LoadingError UIManager mountManagedUI mountManagedUIAccessibility createManagedLighting VisualBehaviorRunner createVisualSceneHost',
    [name+'/render3d']: 'screenTextRuns snapshotScreenImage layoutScreenText ContactTimeline contactFrame AssetError createViewport mountViewport createNative2D validateScreen validateFrame CharacterAnimator3D CharacterController3D canSeeCharacter3D headingTo3D NavigationAgent3D NavigationGrid3D prepareGLB prepareFrame prepareFrameAsync',
    [name+'/cinematic']: 'cameraTrack3D timedTravel3D mediaClock temperatureFromWarmth createCameraBank frameSeconds validateViews captureRange captureSequence captureTake playback shutterSamples accumulate parseCube scopes safeAreas kelvin',
    [name+'/production']: 'closestSurfacePair3D limitJointRotation3D validateDeviceRequirements gradeDevice compareDevice deriveDeviceRatings describeDevice testDevice3D resolvePortrait3D validatePortrait3D CharacterQuality3D CharacterPreparation3D deviceCharacter3D chooseCharacter3D poseTime3D StaticDetailCache3D batchScenery3D sweepAnimatedSurfaces3D solveBodyEffectors3D gripTrack3D transformSpace3D GameVideo screenProjection3D diagnoseShader3D MeshClusters3D WorldCells3D worldPoint3D localPoint3D GameCamera3D GroundController3D generateTerrain3D NavigationMesh3D BehaviorTree3D PatrolPursuit3D steerCrowd3D WorldStream3D TerrainSurface3D SurfaceMarks3D Weather3D sampleSun3D validateMaterial3D decodeMeshoptGLB3D loadKTX2Texture3D plantFoot3D bindLocomotion3D bindLoadedMotion3D StaticChunks3D selectTexture3D PreviewQuality3D projectedDetail3D bindPoseBlend3D cameraSegment3D ThrowableSphere3D GarmentLayer3D GarmentCage3D ContactSurface3D PhysicsContacts3D queryRigHits3D contactFrame rigPlayback3D compareGLBVariants3D packAtlas3D FrameProfiler3D CharacterStream3D alignInteraction3D facialTrack3D CharacterPhysics3D SecondaryMesh3D TerrainGrid3D TerrainWalker3D CrowdPlanner3D CrowdDirector3D CastLibrary3D createRoomSimulation starterRoom roomDisplay prepareRoom bindPose3D performanceTrack ParticleEmitter3D particleSettings3D mountParticleEditor3D WaterSurface3D Breakable3D Wearable3D swapWardrobe3D landscapeNodes duplicateRoomObject',
    [name+'/xr']: 'testHeadset3D createHeadset attachXRInput pickScene3D startXRSession3D supportsVR3D'
  }
  expected[name]+=' AudioTransport renderAudioMix mixMonoPCM transformVoice BrowserJobPool FixedCadence openSaveSession createSessionSaveMenu readGamePreferences'
  expected[name+'/production']+=' createRoomCharacters3D inspectJointPath3D measureSupport3D'
  expected[name+'/cinematic']+=' captureStereo3D stereoViews3D captureInkFrame illustrate composeInk inkTiles resolveInk strokePressure readInkAsset inkGuides inkCreases'
  expected[name+'/dist']=expected[name]
  return expected
}

async function verifyInstall() {
  assert.ok(!('MAVERICK_ROOT' in process.env),'Unset MAVERICK_ROOT')
  const root = fs.realpathSync(process.cwd())
  assert.equal(fs.realpathSync(path.dirname(fileURLToPath(import.meta.url))),root)
  const read = file => JSON.parse(fs.readFileSync(file,'utf8'))
  const release = read('release.json')
  const lock = read('package-lock.json').packages
  const manifest = read('package.json')
  const retired = '@morvillestudios/maverick-render3d'
  const sections=['dependencies','devDependencies','optionalDependencies','peerDependencies']
  const legacyPin=sections.some(section=>Object.entries(manifest[section] ?? {}).some(
    ([name,pin])=>name===retired || pin==='npm:'+retired || pin.startsWith('npm:'+retired+'@')))
  const legacyInstall=Object.entries(lock).some(([key,pkg])=>
    key.endsWith('node_modules/'+retired) || pkg.name===retired)
  assert.ok(!legacyPin && !legacyInstall,'Remove '+retired+' and regenerate the lockfile before verifying Maverick')
  const names = ['@morvillestudios/maverick']
  assert.deepEqual(release.packages.map(pkg=>pkg.name),names)
  for (const {name,version,integrity} of release.packages) {
    assert.equal(manifest.dependencies?.[name] ?? manifest.devDependencies?.[name],version)
    const key = 'node_modules/'+name
    const installed = lock[key]
    assert.equal(installed.version,version)
    assert.equal(installed.integrity,integrity)
    assert.equal(new URL(installed.resolved).origin,'https://registry.npmjs.org')
    assert.ok(!installed.link)
    const entry = fs.realpathSync(fileURLToPath(import.meta.resolve(name)))
    assert.ok(entry.startsWith(path.join(root,key)+path.sep))
    assert.equal(read(path.join(key,'package.json')).version,version)
    console.log('Verified',name,version,integrity,entry)
  }
  const [name]=names
  for(const [entry,apis] of Object.entries(requiredAPIs(name))){
    const module=await import(entry)
    for(const api of apis.split(' '))assert.equal(typeof module[api],'function',entry+' '+api)
  }
  const physics=await import(name+'/physics')
  assert.equal(await physics.openPhysics({}, {}, ()=>assert.fail()),null)
  const cinema=await import(name+'/cinematic')
  assert.equal(cinema.rendererVersion3D,release.packages[0].version,'Renderer version mismatch')
  assert.equal(cinema.frameSeconds(12,{numerator:24,denominator:1}),.5)
  for(const entry of [name,name+'/dist']){
    const {Game}=await import(entry)
    assert.equal(typeof Game.prototype.launch,'function')
  }
}

if(process.argv[1]&&fs.realpathSync(process.argv[1])===fileURLToPath(import.meta.url))await verifyInstall()
