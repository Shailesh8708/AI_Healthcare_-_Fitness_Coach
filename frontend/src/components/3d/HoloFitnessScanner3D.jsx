import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { FiActivity, FiHeart, FiZap, FiTarget, FiRotateCw, FiPause, FiPlay } from 'react-icons/fi'

export default function HoloFitnessScanner3D() {
  const mountRef = useRef(null)
  const cameraRef = useRef(null)

  const [scanMode, setScanMode] = useState('full') // 'full', 'cardio', 'posture', 'metabolic'
  const [activeZone, setActiveZone] = useState('Full Body Diagnostic')
  const [zoneMetric, setZoneMetric] = useState('72 BPM • VO2 Max 49.5')
  const [scanProgress, setScanProgress] = useState(74)
  const [isScanning, setIsScanning] = useState(true)
  const [viewAngle, setViewAngle] = useState('iso')
  const [hasWebGLError, setHasWebGLError] = useState(false)

  const scanModeRef = useRef('full')
  const isScanningRef = useRef(true)

  useEffect(() => {
    scanModeRef.current = scanMode
  }, [scanMode])

  useEffect(() => {
    isScanningRef.current = isScanning
  }, [isScanning])

  // Camera preset handler
  useEffect(() => {
    if (!cameraRef.current) return
    if (viewAngle === 'front') {
      cameraRef.current.position.set(0, 0.4, 6.2)
    } else if (viewAngle === 'side') {
      cameraRef.current.position.set(5.8, 0.4, 0.2)
    } else {
      cameraRef.current.position.set(3.4, 1.2, 5.2)
    }
    cameraRef.current.lookAt(0, 0.1, 0)
  }, [viewAngle])

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    let renderer = null
    let reqId = null

    try {
      const width = currentMount.clientWidth || 380
      const height = currentMount.clientHeight || 440

      // 1. Scene & Camera Setup
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
      camera.position.set(3.4, 1.2, 5.2)
      camera.lookAt(0, 0.1, 0)
      cameraRef.current = camera

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
      renderer.setSize(width, height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      currentMount.appendChild(renderer.domElement)

      // 2. Cinematic Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
      scene.add(ambientLight)

      const cyanLaserLight = new THREE.PointLight(0x00f5d4, 3.5, 30)
      cyanLaserLight.position.set(0, 2.5, 3.5)
      scene.add(cyanLaserLight)

      const blueRimLight = new THREE.DirectionalLight(0x0077b6, 2.5)
      blueRimLight.position.set(-4, -1, -3)
      scene.add(blueRimLight)

      const purpleFillLight = new THREE.DirectionalLight(0x7209b7, 1.8)
      purpleFillLight.position.set(4, 3, -3)
      scene.add(purpleFillLight)

      // 3. Scanner Machine Architecture
      const machineGroup = new THREE.Group()
      scene.add(machineGroup)

      // A. Lower Biometric Scanner Pod Platform
      const basePlatformGeo = new THREE.CylinderGeometry(2.3, 2.5, 0.2, 32)
      const basePlatformMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.25,
        metalness: 0.85
      })
      const basePlatform = new THREE.Mesh(basePlatformGeo, basePlatformMat)
      basePlatform.position.y = -1.9
      machineGroup.add(basePlatform)

      // Platform Outer Glowing Ring
      const platformRingGeo = new THREE.RingGeometry(2.1, 2.28, 48)
      const platformRingMat = new THREE.MeshBasicMaterial({
        color: 0x00f5d4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      })
      const platformRing = new THREE.Mesh(platformRingGeo, platformRingMat)
      platformRing.rotation.x = Math.PI / 2
      platformRing.position.y = -1.79
      machineGroup.add(platformRing)

      // Platform Inner Compass Grid Lines
      const compassGrid = new THREE.GridHelper(3.8, 12, 0x00f5d4, 0x1e293b)
      compassGrid.position.y = -1.78
      machineGroup.add(compassGrid)

      // 4 Glowing Floor Emitter Nodes
      const emitterGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.1, 16)
      const emitterMat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00f5d4, emissiveIntensity: 1.0 })
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2
        const emitter = new THREE.Mesh(emitterGeo, emitterMat)
        emitter.position.set(Math.cos(angle) * 1.8, -1.75, Math.sin(angle) * 1.8)
        machineGroup.add(emitter)
      }

      // B. Vertical Scanner Guide Pylons
      const pylonGeo = new THREE.CylinderGeometry(0.06, 0.08, 4.2, 16)
      const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.9, roughness: 0.2 })
      
      const leftPylon = new THREE.Mesh(pylonGeo, pylonMat)
      leftPylon.position.set(-2.0, 0.2, 0)
      machineGroup.add(leftPylon)

      const rightPylon = new THREE.Mesh(pylonGeo, pylonMat)
      rightPylon.position.set(2.0, 0.2, 0)
      machineGroup.add(rightPylon)

      // Pylon Top Sensor Heads
      const pylonCapGeo = new THREE.SphereGeometry(0.12, 16, 16)
      const pylonCapMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4 })
      const leftCap = new THREE.Mesh(pylonCapGeo, pylonCapMat)
      leftCap.position.set(-2.0, 2.3, 0)
      const rightCap = new THREE.Mesh(pylonCapGeo, pylonCapMat)
      rightCap.position.set(2.0, 2.3, 0)
      machineGroup.add(leftCap, rightCap)

      // C. Upper Scanner Arch Dome
      const archGeo = new THREE.TorusGeometry(2.0, 0.05, 12, 32, Math.PI)
      const archMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9 })
      const arch = new THREE.Mesh(archGeo, archMat)
      arch.position.set(0, 2.3, 0)
      machineGroup.add(arch)

      // D. Active Moving Scanner Ring & Planar Laser Beam
      const scannerRingGroup = new THREE.Group()
      scene.add(scannerRingGroup)

      const laserRingGeo = new THREE.TorusGeometry(1.65, 0.035, 16, 64)
      const laserRingMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4 })
      const laserRing = new THREE.Mesh(laserRingGeo, laserRingMat)
      laserRing.rotation.x = Math.PI / 2
      scannerRingGroup.add(laserRing)

      // Semi-transparent laser plane disc
      const laserPlaneGeo = new THREE.RingGeometry(0.1, 1.63, 32)
      const laserPlaneMat = new THREE.MeshBasicMaterial({
        color: 0x00f5d4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending
      })
      const laserPlane = new THREE.Mesh(laserPlaneGeo, laserPlaneMat)
      laserPlane.rotation.x = Math.PI / 2
      scannerRingGroup.add(laserPlane)

      // E. Rotating Volumetric Scanning Rays
      const raysGeo = new THREE.ConeGeometry(1.6, 0.5, 32, 1, true)
      const raysMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.12,
        wireframe: true,
        side: THREE.DoubleSide
      })
      const scanCone = new THREE.Mesh(raysGeo, raysMat)
      scanCone.position.y = -0.25
      scannerRingGroup.add(scanCone)

      // 4. Holographic Human Body
      const holoBodyGroup = new THREE.Group()
      scene.add(holoBodyGroup)

      // Hologram Materials
      const holoSolidMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x00e5ff,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.7,
        transparent: true,
        opacity: 0.65
      })

      const holoWireMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.4
      })

      const holoAccentMat = new THREE.MeshStandardMaterial({
        color: 0xff5722,
        emissive: 0xff3d00,
        emissiveIntensity: 0.8,
        roughness: 0.2
      })

      // Helper function to create holographic body parts with wireframe cage
      const addHoloPart = (geo, mat = holoSolidMat, wireMat = holoWireMat) => {
        const partGroup = new THREE.Group()
        const solidMesh = new THREE.Mesh(geo, mat)
        const wireMesh = new THREE.Mesh(geo, wireMat)
        partGroup.add(solidMesh, wireMesh)
        return partGroup
      }

      // 1. Head & Neural Cranium
      const headGroup = addHoloPart(new THREE.SphereGeometry(0.38, 24, 24))
      headGroup.position.set(0, 1.48, 0)
      holoBodyGroup.add(headGroup)

      // Cybernetic Head Sensor Visor
      const visorGeo = new THREE.TorusGeometry(0.36, 0.04, 16, 32, Math.PI)
      const visorMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4 })
      const visor = new THREE.Mesh(visorGeo, visorMat)
      visor.rotation.x = Math.PI / 2
      visor.position.set(0, 1.48, 0.15)
      holoBodyGroup.add(visor)

      // 2. Cervical Spine & Neck
      const neckGroup = addHoloPart(new THREE.CylinderGeometry(0.14, 0.16, 0.2, 16))
      neckGroup.position.set(0, 1.15, 0)
      holoBodyGroup.add(neckGroup)

      // 3. Torso / Ribcage
      const chestGroup = addHoloPart(new THREE.CylinderGeometry(0.48, 0.42, 0.6, 20))
      chestGroup.position.set(0, 0.75, 0)
      holoBodyGroup.add(chestGroup)

      // Internal Glowing Cardiac Organ (Heart)
      const heartGeo = new THREE.SphereGeometry(0.14, 16, 16)
      const heartMat = new THREE.MeshStandardMaterial({
        color: 0xff0055,
        emissive: 0xff0055,
        emissiveIntensity: 1.2,
        roughness: 0.1
      })
      const heartMesh = new THREE.Mesh(heartGeo, heartMat)
      heartMesh.position.set(0.1, 0.82, 0.15)
      holoBodyGroup.add(heartMesh)

      // Pulmonary Lungs Wireframe Silhouettes
      const lungGeo = new THREE.CapsuleGeometry(0.12, 0.28, 8, 16)
      const lungMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4, wireframe: true, transparent: true, opacity: 0.5 })
      const leftLung = new THREE.Mesh(lungGeo, lungMat)
      leftLung.position.set(-0.18, 0.78, 0.05)
      const rightLung = new THREE.Mesh(lungGeo, lungMat)
      rightLung.position.set(0.18, 0.78, 0.05)
      holoBodyGroup.add(leftLung, rightLung)

      // 4. Abdomen / Core & Waist
      const coreGroup = addHoloPart(new THREE.CylinderGeometry(0.39, 0.38, 0.4, 18))
      coreGroup.position.set(0, 0.26, 0)
      holoBodyGroup.add(coreGroup)

      // 5. Spinal Vertebrae Alignment Trace (Back)
      const spineTraceGroup = new THREE.Group()
      for (let s = 0; s < 7; s++) {
        const vertGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12)
        const vertMat = new THREE.MeshBasicMaterial({ color: 0xffb703 })
        const vert = new THREE.Mesh(vertGeo, vertMat)
        vert.position.set(0, 1.05 - s * 0.16, -0.22)
        spineTraceGroup.add(vert)
      }
      holoBodyGroup.add(spineTraceGroup)

      // 6. Pelvis
      const pelvisGroup = addHoloPart(new THREE.CylinderGeometry(0.42, 0.36, 0.3, 18))
      pelvisGroup.position.set(0, -0.08, 0)
      holoBodyGroup.add(pelvisGroup)

      // 7. Left & Right Thighs
      const thighGeo = new THREE.CylinderGeometry(0.18, 0.14, 0.65, 16)
      const leftThigh = addHoloPart(thighGeo)
      leftThigh.position.set(-0.25, -0.55, 0)
      const rightThigh = addHoloPart(thighGeo)
      rightThigh.position.set(0.25, -0.55, 0)
      holoBodyGroup.add(leftThigh, rightThigh)

      // Knee Joint Nodes
      const kneeGeo = new THREE.SphereGeometry(0.1, 16, 16)
      const kneeMat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00f5d4, emissiveIntensity: 0.8 })
      const leftKnee = new THREE.Mesh(kneeGeo, kneeMat)
      leftKnee.position.set(-0.25, -0.92, 0)
      const rightKnee = new THREE.Mesh(kneeGeo, kneeMat)
      rightKnee.position.set(0.25, -0.92, 0)
      holoBodyGroup.add(leftKnee, rightKnee)

      // 8. Left & Right Calves / Shins
      const calfGeo = new THREE.CylinderGeometry(0.13, 0.09, 0.65, 16)
      const leftCalf = addHoloPart(calfGeo)
      leftCalf.position.set(-0.25, -1.3, 0)
      const rightCalf = addHoloPart(calfGeo)
      rightCalf.position.set(0.25, -1.3, 0)
      holoBodyGroup.add(leftCalf, rightCalf)

      // 9. Left & Right Feet
      const footGeo = new THREE.BoxGeometry(0.15, 0.1, 0.32)
      const leftFoot = addHoloPart(footGeo)
      leftFoot.position.set(-0.25, -1.68, 0.08)
      const rightFoot = addHoloPart(footGeo)
      rightFoot.position.set(0.25, -1.68, 0.08)
      holoBodyGroup.add(leftFoot, rightFoot)

      // 10. Left & Right Arms in Biometric Scan Stance
      const upperArmGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.5, 16)
      const forearmGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.48, 16)

      // Left Arm
      const leftUpperArm = addHoloPart(upperArmGeo)
      leftUpperArm.position.set(-0.62, 0.65, 0)
      leftUpperArm.rotation.z = 0.3
      const leftForearm = addHoloPart(forearmGeo)
      leftForearm.position.set(-0.84, 0.22, 0.05)
      leftForearm.rotation.z = 0.15
      holoBodyGroup.add(leftUpperArm, leftForearm)

      // Right Arm
      const rightUpperArm = addHoloPart(upperArmGeo)
      rightUpperArm.position.set(0.62, 0.65, 0)
      rightUpperArm.rotation.z = -0.3
      const rightForearm = addHoloPart(forearmGeo)
      rightForearm.position.set(0.84, 0.22, 0.05)
      rightForearm.rotation.z = -0.15
      holoBodyGroup.add(rightUpperArm, rightForearm)

      // 11. Holographic Particle Cloud (Bio-Digital Matrix)
      const particleCount = 280
      const particleGeo = new THREE.BufferGeometry()
      const posArray = new Float32Array(particleCount * 3)

      for (let p = 0; p < particleCount * 3; p += 3) {
        posArray[p] = (Math.random() - 0.5) * 1.8
        posArray[p + 1] = (Math.random() - 0.5) * 3.4
        posArray[p + 2] = (Math.random() - 0.5) * 1.8
      }

      particleGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3))
      const particleMat = new THREE.PointsMaterial({
        size: 0.035,
        color: 0x00f5d4,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending
      })
      const particles = new THREE.Points(particleGeo, particleMat)
      holoBodyGroup.add(particles)

      // 5. Mouse Drag Orbit Controls
      let isDragging = false
      let prevMouseX = 0

      const onPointerDown = (e) => {
        isDragging = true
        prevMouseX = e.clientX
      }

      const onPointerUp = () => {
        isDragging = false
      }

      const onPointerMove = (e) => {
        if (isDragging) {
          const deltaX = e.clientX - prevMouseX
          holoBodyGroup.rotation.y += deltaX * 0.015
          machineGroup.rotation.y += deltaX * 0.005
          prevMouseX = e.clientX
        }
      }

      currentMount.addEventListener('pointerdown', onPointerDown)
      window.addEventListener('pointerup', onPointerUp)
      currentMount.addEventListener('pointermove', onPointerMove)

      // 6. Real-time Scanner Animation Loop
      const clock = new THREE.Clock()
      let lastMetricUpdate = 0

      const animate = () => {
        reqId = requestAnimationFrame(animate)
        const elapsedTime = clock.getElapsedTime()

        // Slow cinematic rotation when not dragged
        if (!isDragging) {
          holoBodyGroup.rotation.y += 0.006
          machineGroup.rotation.y += 0.002
        }

        // Live Heartbeat Pulsation (72 BPM)
        const heartbeat = 1.0 + Math.sin(elapsedTime * 7.5) * 0.25
        heartMesh.scale.set(heartbeat, heartbeat, heartbeat)
        heartMat.emissiveIntensity = 0.8 + Math.sin(elapsedTime * 7.5) * 0.8

        // Pulmonary Breathing Lungs
        const breath = 1.0 + Math.sin(elapsedTime * 1.8) * 0.08
        leftLung.scale.set(breath, breath, breath)
        rightLung.scale.set(breath, breath, breath)

        // Floating particles oscillation
        particles.rotation.y = elapsedTime * 0.08

        // Live Scanner Ring Vertical Sweep
        if (isScanningRef.current) {
          const mode = scanModeRef.current
          let scanY = 0

          if (mode === 'cardio') {
            // Lock onto chest with rapid micro-scan
            scanY = 0.75 + Math.sin(elapsedTime * 3.5) * 0.25
          } else if (mode === 'posture') {
            // Sweep up and down spine
            scanY = 0.4 + Math.sin(elapsedTime * 2.2) * 0.85
          } else if (mode === 'metabolic') {
            // Lock on core & visceral area
            scanY = 0.15 + Math.sin(elapsedTime * 3.0) * 0.35
          } else {
            // Full Body Head-to-Toe Scan Sweep
            // Cycle between y = -1.6 and y = 1.8
            const cycle = (Math.sin(elapsedTime * 1.6) + 1) / 2 // 0 to 1
            scanY = -1.6 + cycle * 3.4
          }

          scannerRingGroup.position.y = scanY
          laserRing.rotation.z += 0.04
          scanCone.rotation.y += 0.03

          // Update active biometric zone diagnosis based on scan height
          if (elapsedTime - lastMetricUpdate > 0.35) {
            lastMetricUpdate = elapsedTime

            if (scanY > 1.2) {
              setActiveZone('Neurological & Cranial Symmetry')
              setZoneMetric('Alpha Wave: Balanced • Reflex Index: 98.6%')
            } else if (scanY > 0.45) {
              setActiveZone('Cardiopulmonary & Heart Rate')
              setZoneMetric('Heart Rate: 72 BPM • VO2 Max: 49.5 ml/kg')
            } else if (scanY > -0.2) {
              setActiveZone('Metabolic & Visceral Composition')
              setZoneMetric('Body Fat: 14.8% • Skeletal Muscle: 68.4 kg')
            } else if (scanY > -0.9) {
              setActiveZone('Spinal Alignment & Posture Trace')
              setZoneMetric('Spine Deviation: 0.1° • Disc Decompression: Optimal')
            } else {
              setActiveZone('Kinetic Power & Bilateral Balance')
              setZoneMetric('Force Symmetry: 50.1% L / 49.9% R • Mobility: High')
            }

            const pct = Math.round(((scanY + 1.6) / 3.4) * 100)
            setScanProgress(Math.max(10, Math.min(100, pct)))
          }
        }

        renderer.render(scene, camera)
      }

      animate()

      return () => {
        if (reqId) cancelAnimationFrame(reqId)
        currentMount.removeEventListener('pointerdown', onPointerDown)
        window.removeEventListener('pointerup', onPointerUp)
        currentMount.removeEventListener('pointermove', onPointerMove)
        if (renderer) {
          if (renderer.domElement && currentMount.contains(renderer.domElement)) {
            currentMount.removeChild(renderer.domElement)
          }
          renderer.dispose()
        }
      }
    } catch (err) {
      console.error('HoloFitnessScanner3D WebGL failed:', err)
      setHasWebGLError(true)
    }
  }, [scanMode])

  return (
    <div className="relative w-full h-[440px] md:h-[480px] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 rounded-3xl overflow-hidden border border-cyan-500/40 shadow-glow-cyan flex flex-col justify-between p-4 select-none">
      
      {/* Top Holographic Telemetry HUD Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-400">
              Live Biometric Holo-Scan
            </span>
          </div>
          <h4 className="font-display font-extrabold text-white text-sm md:text-base tracking-tight">
            Comprehensive Fitness Checkup
          </h4>
        </div>

        {/* Live Diagnostics Badge */}
        <div className="bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-2xl border border-cyan-400/40 text-xs font-bold text-white shadow-sm flex items-center gap-2">
          <span className="text-cyan-400 font-extrabold">LIVE SCAN:</span>
          <span className="text-slate-200">{scanProgress}%</span>
          <span className="text-cyan-400 animate-pulse">⚡ Active</span>
        </div>
      </div>

      {/* 3D WebGL Hologram Scanner Viewport */}
      {hasWebGLError ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-900/60 rounded-2xl border border-slate-700/50 my-auto">
          <div className="text-4xl mb-2 animate-pulse">🩺</div>
          <h5 className="text-white font-bold text-sm mb-1">Live Holo-Scan Active</h5>
          <p className="text-xs text-slate-300 max-w-xs">
            {activeZone} • <span className="text-cyan-400 font-semibold">{zoneMetric}</span>
          </p>
        </div>
      ) : (
        <div 
          ref={mountRef} 
          className="w-full h-full cursor-grab active:cursor-grabbing relative"
        />
      )}

      {/* Floating Active Scanner Zone Readout Badge */}
      <div className="absolute top-16 left-4 right-4 z-10 pointer-events-none">
        <div className="bg-slate-900/85 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-cyan-500/30 shadow-glass flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold text-white">{activeZone}</span>
          </div>
          <span className="text-xs font-extrabold text-cyan-300 font-mono">
            {zoneMetric}
          </span>
        </div>
      </div>

      {/* Bottom Machine Mode Controller & Camera Selector */}
      <div className="z-10 bg-slate-900/90 backdrop-blur-md p-2.5 rounded-2xl border border-cyan-500/30 space-y-2">
        {/* Scan Mode Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          <button
            onClick={() => setScanMode('full')}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              scanMode === 'full'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <FiActivity size={12} /> Full Checkup
          </button>

          <button
            onClick={() => setScanMode('cardio')}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              scanMode === 'cardio'
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <FiHeart size={12} /> Cardio & Vitals
          </button>

          <button
            onClick={() => setScanMode('posture')}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              scanMode === 'posture'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <FiTarget size={12} /> Spine Posture
          </button>

          <button
            onClick={() => setScanMode('metabolic')}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all ${
              scanMode === 'metabolic'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <FiZap size={12} /> Metabolic Core
          </button>
        </div>

        {/* View Angle & Pause Controls */}
        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsScanning(!isScanning)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              title={isScanning ? 'Pause Scanner' : 'Resume Scanner'}
            >
              {isScanning ? <FiPause size={12} /> : <FiPlay size={12} />}
            </button>
            <span className="text-[10px] text-slate-400 font-semibold">
              Drag to Orbit 360°
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setViewAngle('front')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                viewAngle === 'front' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Front
            </button>
            <button
              onClick={() => setViewAngle('side')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                viewAngle === 'side' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Side
            </button>
            <button
              onClick={() => setViewAngle('iso')}
              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                viewAngle === 'iso' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              3D Iso
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

