import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { FiZap, FiHeart, FiActivity } from 'react-icons/fi'

export default function HeroCyberCore3D() {
  const mountRef = useRef(null)
  const [activeMode, setActiveMode] = useState('energy') // 'energy', 'height', 'recovery'
  const activeModeRef = useRef('energy')

  useEffect(() => {
    activeModeRef.current = activeMode
  }, [activeMode])

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    const width = currentMount.clientWidth || 380
    const height = currentMount.clientHeight || 420

    // Scene & Camera
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(0, 0.4, 7.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    currentMount.appendChild(renderer.domElement)

    // Vibrant Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2)
    scene.add(ambientLight)

    const lightOrange = new THREE.PointLight(0xff5722, 3.5, 50)
    lightOrange.position.set(4, 5, 4)
    scene.add(lightOrange)

    const lightCyan = new THREE.PointLight(0x00f5d4, 3.0, 50)
    lightCyan.position.set(-4, -2, 3)
    scene.add(lightCyan)

    const lightPurple = new THREE.PointLight(0x7209b7, 2.5, 50)
    lightPurple.position.set(0, 4, -4)
    scene.add(lightPurple)

    // Root Group
    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // 1. Central Bio-Crystal Reactor (Heart / Energy Nucleus)
    const crystalGeo = new THREE.OctahedronGeometry(0.85, 2)
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xff5722,
      emissive: 0xff3d00,
      emissiveIntensity: 0.6,
      roughness: 0.15,
      metalness: 0.85,
      wireframe: false
    })
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat)
    rootGroup.add(crystalMesh)

    // Crystal Wireframe Cage
    const wireGeo = new THREE.OctahedronGeometry(1.05, 1)
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4, wireframe: true, transparent: true, opacity: 0.7 })
    const wireMesh = new THREE.Mesh(wireGeo, wireMat)
    rootGroup.add(wireMesh)

    // 2. Cyber Humanoid Head & Spine Pillar
    const headGeo = new THREE.SphereGeometry(0.55, 32, 32)
    const headMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      roughness: 0.2,
      metalness: 0.9,
      emissive: 0x312e81,
      emissiveIntensity: 0.4
    })
    const headMesh = new THREE.Mesh(headGeo, headMat)
    headMesh.position.y = 1.7
    rootGroup.add(headMesh)

    // Glowing Cybernetic Visor
    const visorGeo = new THREE.TorusGeometry(0.5, 0.05, 16, 50, Math.PI)
    const visorMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4 })
    const visorMesh = new THREE.Mesh(visorGeo, visorMat)
    visorMesh.rotation.x = Math.PI / 2
    visorMesh.position.set(0, 1.7, 0.25)
    rootGroup.add(visorMesh)

    // Segmented Spine Column (5 vertebrae for posture/height)
    const spineGroup = new THREE.Group()
    for (let i = 0; i < 5; i++) {
      const vertGeo = new THREE.CylinderGeometry(0.2 - i * 0.015, 0.22 - i * 0.015, 0.12, 16)
      const vertMat = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xffb703, emissiveIntensity: 0.4 })
      const vert = new THREE.Mesh(vertGeo, vertMat)
      vert.position.y = -0.5 - i * 0.24
      spineGroup.add(vert)
    }
    rootGroup.add(spineGroup)

    // 3. DNA Double-Helix Particle Stream
    const helixParticleCount = 240
    const helixGeo = new THREE.BufferGeometry()
    const helixPositions = new Float32Array(helixParticleCount * 3)
    const helixColors = new Float32Array(helixParticleCount * 3)

    const c1 = new THREE.Color(0xff5722)
    const c2 = new THREE.Color(0x00f5d4)
    const c3 = new THREE.Color(0xfee440)

    for (let i = 0; i < helixParticleCount; i++) {
      const t = (i / helixParticleCount) * Math.PI * 8
      const radius = 1.6 + Math.sin(t * 0.5) * 0.3
      const strand = i % 2 === 0 ? 0 : Math.PI

      helixPositions[i * 3] = Math.cos(t + strand) * radius
      helixPositions[i * 3 + 1] = (i / helixParticleCount) * 4.6 - 2.3
      helixPositions[i * 3 + 2] = Math.sin(t + strand) * radius

      const pickedCol = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3
      helixColors[i * 3] = pickedCol.r
      helixColors[i * 3 + 1] = pickedCol.g
      helixColors[i * 3 + 2] = pickedCol.b
    }

    helixGeo.setAttribute('position', new THREE.BufferAttribute(helixPositions, 3))
    helixGeo.setAttribute('color', new THREE.BufferAttribute(helixColors, 3))

    const helixMat = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    })

    const helixMesh = new THREE.Points(helixGeo, helixMat)
    rootGroup.add(helixMesh)

    // 4. Quantum Concentric Gyroscope Rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.035, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0xff2a6d, emissive: 0xff2a6d, emissiveIntensity: 0.7 })
    )
    rootGroup.add(ring1)

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.03, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00f5d4, emissiveIntensity: 0.6 })
    )
    ring2.rotation.x = Math.PI / 3
    rootGroup.add(ring2)

    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(2.95, 0.025, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0xfee440, emissive: 0xfee440, emissiveIntensity: 0.5 })
    )
    ring3.rotation.y = Math.PI / 3.5
    rootGroup.add(ring3)

    // Mouse Tracking & Drag Orbit
    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0
    let isDragging = false
    let prevMouseX = 0

    const onPointerDown = (e) => {
      isDragging = true
      prevMouseX = e.clientX
    }
    const onPointerUp = () => { isDragging = false }
    const onPointerMove = (e) => {
      const rect = currentMount.getBoundingClientRect()
      mouseX = ((e.clientX - rect.left) / width) * 2 - 1
      mouseY = -(((e.clientY - rect.top) / height) * 2 - 1)

      if (isDragging) {
        const deltaX = e.clientX - prevMouseX
        rootGroup.rotation.y += deltaX * 0.015
        prevMouseX = e.clientX
      }
    }

    currentMount.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    currentMount.addEventListener('pointermove', onPointerMove)

    // Animation Loop
    let clock = new THREE.Clock()
    let reqId

    const animate = () => {
      reqId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      const mode = activeModeRef.current

      // Mode-specific color and speed modulation
      let speedMult = 1.0
      if (mode === 'energy') {
        speedMult = 1.4
        crystalMat.color.setHex(0xff5722)
        crystalMat.emissive.setHex(0xff3d00)
      } else if (mode === 'height') {
        speedMult = 1.0
        crystalMat.color.setHex(0x00f5d4)
        crystalMat.emissive.setHex(0x00bbf9)
      } else {
        speedMult = 0.6
        crystalMat.color.setHex(0x9d4edd)
        crystalMat.emissive.setHex(0x7209b7)
      }

      // Smooth mouse follow
      if (!isDragging) {
        targetX += (mouseX - targetX) * 0.05
        targetY += (mouseY - targetY) * 0.05
        rootGroup.rotation.y = THREE.MathUtils.lerp(rootGroup.rotation.y, targetX * 0.7, 0.08) + 0.005
        rootGroup.rotation.x = THREE.MathUtils.lerp(rootGroup.rotation.x, -targetY * 0.4, 0.08)
      }

      // Breathing motion
      rootGroup.position.y = Math.sin(elapsed * 1.5 * speedMult) * 0.12

      // Crystal pulsations
      const pulse = 1 + Math.sin(elapsed * 4 * speedMult) * 0.08
      crystalMesh.scale.set(pulse, pulse, pulse)
      wireMesh.rotation.y += 0.01 * speedMult
      wireMesh.rotation.x += 0.008 * speedMult

      // DNA Helix orbit
      helixMesh.rotation.y = elapsed * 0.45 * speedMult

      // Spine disc elongation in height mode
      if (mode === 'height') {
        spineGroup.position.y = Math.sin(elapsed * 2) * 0.08
      } else {
        spineGroup.position.y = 0
      }

      // Concentric rings rotation
      ring1.rotation.z += 0.015 * speedMult
      ring2.rotation.x += 0.012 * speedMult
      ring2.rotation.y += 0.01 * speedMult
      ring3.rotation.y -= 0.009 * speedMult
      ring3.rotation.z += 0.012 * speedMult

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(reqId)
      currentMount.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      currentMount.removeEventListener('pointermove', onPointerMove)
      if (renderer.domElement && currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  return (
    <div className="relative w-full h-[380px] md:h-[420px] rounded-3xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-2 border-orange-500/30 shadow-glass-elevated overflow-hidden flex flex-col justify-between p-4 select-none">
      
      {/* 3D Canvas */}
      <div ref={mountRef} className="absolute inset-0 cursor-grab active:cursor-grabbing" />

      {/* Top Holographic HUD Bar */}
      <div className="flex items-center justify-between z-10 pointer-events-none">
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-orange-500/30 text-xs font-bold text-white shadow-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-teal-300 bg-clip-text text-transparent font-extrabold">
            Bio-Digital Cyber Companion • 3D Live
          </span>
        </div>

        <span className="text-[10px] font-mono font-bold text-orange-400 bg-orange-950/60 border border-orange-500/30 px-2.5 py-1 rounded-lg">
          60 FPS KINEMATICS
        </span>
      </div>

      {/* Interactive Mode Controls at Bottom */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 bg-slate-900/80 backdrop-blur-md p-2 rounded-2xl border border-slate-700/60 mt-auto">
        <span className="text-[11px] font-bold text-slate-300 pl-2 hidden sm:inline">
          3D Core Mode:
        </span>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setActiveMode('energy')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
              activeMode === 'energy'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-glow-orange scale-105'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <FiZap size={12} /> Strength / Energy
          </button>

          <button
            onClick={() => setActiveMode('height')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
              activeMode === 'height'
                ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-glow-mint scale-105'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <FiActivity size={12} /> Height & Spine
          </button>

          <button
            onClick={() => setActiveMode('recovery')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
              activeMode === 'recovery'
                ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-glow-purple scale-105'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <FiHeart size={12} /> Zen Recovery
          </button>
        </div>
      </div>
    </div>
  )
}

