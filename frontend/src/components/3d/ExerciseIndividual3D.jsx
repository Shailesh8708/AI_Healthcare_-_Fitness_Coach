import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { FiPlay, FiPause, FiRotateCw, FiEye } from 'react-icons/fi'

export default function ExerciseIndividual3D({ 
  exerciseName = 'Barbell Back Squat',
  animationType = 'squat',
  muscleGroup = 'Quadriceps, Glutes',
  repsTarget = '10-12 reps'
}) {
  const mountRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [playSpeed, setPlaySpeed] = useState(1.0)
  const [repCount, setRepCount] = useState(1)
  const [phase, setPhase] = useState('Eccentric (Inhale)')
  const [viewAngle, setViewAngle] = useState('isometric')
  const [hasWebGLError, setHasWebGLError] = useState(false)

  const isPlayingRef = useRef(isPlaying)
  const playSpeedRef = useRef(playSpeed)
  const cameraRef = useRef(null)

  useEffect(() => {
    isPlayingRef.current = isPlaying
  }, [isPlaying])

  useEffect(() => {
    playSpeedRef.current = playSpeed
  }, [playSpeed])

  // Camera View Angle update without tearing down the WebGL scene
  useEffect(() => {
    if (!cameraRef.current) return
    if (viewAngle === 'front') {
      cameraRef.current.position.set(0, 0.5, 4.8)
    } else if (viewAngle === 'side') {
      cameraRef.current.position.set(4.5, 0.5, 0)
    } else {
      cameraRef.current.position.set(2.8, 1.4, 4.2)
    }
    cameraRef.current.lookAt(0, 0, 0)
  }, [viewAngle])

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    let renderer = null
    let reqId = null

    try {
      const width = currentMount.clientWidth || 360
      const height = currentMount.clientHeight || 340

      // Scene & Camera
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
      if (viewAngle === 'front') {
        camera.position.set(0, 0.5, 4.8)
      } else if (viewAngle === 'side') {
        camera.position.set(4.5, 0.5, 0)
      } else {
        camera.position.set(2.8, 1.4, 4.2)
      }
      camera.lookAt(0, 0, 0)
      cameraRef.current = camera

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' })
      renderer.setSize(width, height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      currentMount.appendChild(renderer.domElement)

    // Studio Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xff6b35, 2.2)
    keyLight.position.set(4, 5, 4)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x00f5d4, 1.8)
    rimLight.position.set(-4, -1, -3)
    scene.add(rimLight)

    const fillLight = new THREE.DirectionalLight(0x7209b7, 1.2)
    fillLight.position.set(0, 4, -4)
    scene.add(fillLight)

    // Floor Grid & Platform
    const grid = new THREE.GridHelper(6, 12, 0xff5722, 0xe2e8f0)
    grid.position.y = -1.6
    scene.add(grid)

    // Root Group
    const athleteGroup = new THREE.Group()
    scene.add(athleteGroup)

    // Materials
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.5
    })

    const muscleHighlightMat = new THREE.MeshStandardMaterial({
      color: 0xff5722,
      emissive: 0xff3d00,
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.7
    })

    const metalEquipmentMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.2,
      metalness: 0.9
    })

    const neonGlowMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4 })

    // Build Articulated 3D Humanoid Athlete
    // 1. Pelvis / Hips
    const pelvisGeo = new THREE.CylinderGeometry(0.3, 0.25, 0.3, 16)
    const pelvis = new THREE.Mesh(pelvisGeo, skinMat)
    pelvis.position.y = 0.0
    athleteGroup.add(pelvis)

    // 2. Spine & Torso
    const torsoGeo = new THREE.CylinderGeometry(0.42, 0.3, 0.85, 18)
    const torso = new THREE.Mesh(torsoGeo, muscleGroup.toLowerCase().includes('chest') || muscleGroup.toLowerCase().includes('core') ? muscleHighlightMat : skinMat)
    torso.position.y = 0.55
    pelvis.add(torso)

    // 3. Head & Neck
    const headGeo = new THREE.SphereGeometry(0.24, 20, 20)
    const head = new THREE.Mesh(headGeo, skinMat)
    head.position.y = 0.65
    torso.add(head)

    // Cyber visor on head
    const visorGeo = new THREE.BoxGeometry(0.28, 0.08, 0.18)
    const visor = new THREE.Mesh(visorGeo, neonGlowMat)
    visor.position.set(0, 0.02, 0.18)
    head.add(visor)

    // 4. Arms (Left & Right)
    // Left Upper Arm
    const armGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.5, 14)
    const leftUpperArm = new THREE.Mesh(armGeo, muscleGroup.toLowerCase().includes('bicep') || muscleGroup.toLowerCase().includes('shoulder') ? muscleHighlightMat : skinMat)
    leftUpperArm.position.set(-0.5, 0.35, 0)
    torso.add(leftUpperArm)

    // Left Forearm
    const forearmGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.5, 14)
    const leftForearm = new THREE.Mesh(forearmGeo, skinMat)
    leftForearm.position.y = -0.45
    leftUpperArm.add(leftForearm)

    // Right Upper Arm
    const rightUpperArm = new THREE.Mesh(armGeo, muscleGroup.toLowerCase().includes('bicep') || muscleGroup.toLowerCase().includes('shoulder') ? muscleHighlightMat : skinMat)
    rightUpperArm.position.set(0.5, 0.35, 0)
    torso.add(rightUpperArm)

    // Right Forearm
    const rightForearm = new THREE.Mesh(forearmGeo, skinMat)
    rightForearm.position.y = -0.45
    rightUpperArm.add(rightForearm)

    // 5. Legs (Left & Right)
    // Left Thigh
    const thighGeo = new THREE.CylinderGeometry(0.16, 0.12, 0.75, 16)
    const leftThigh = new THREE.Mesh(thighGeo, muscleGroup.toLowerCase().includes('quad') || muscleGroup.toLowerCase().includes('glute') ? muscleHighlightMat : skinMat)
    leftThigh.position.set(-0.25, -0.45, 0)
    pelvis.add(leftThigh)

    // Left Shin
    const shinGeo = new THREE.CylinderGeometry(0.12, 0.09, 0.75, 16)
    const leftShin = new THREE.Mesh(shinGeo, skinMat)
    leftShin.position.y = -0.7
    leftThigh.add(leftShin)

    // Right Thigh
    const rightThigh = new THREE.Mesh(thighGeo, muscleGroup.toLowerCase().includes('quad') || muscleGroup.toLowerCase().includes('glute') ? muscleHighlightMat : skinMat)
    rightThigh.position.set(0.25, -0.45, 0)
    pelvis.add(rightThigh)

    // Right Shin
    const rightShin = new THREE.Mesh(shinGeo, skinMat)
    rightShin.position.y = -0.7
    rightThigh.add(rightShin)

    // 6. Barbell & Equipment (Dynamic)
    const barbellGroup = new THREE.Group()
    const barGeo = new THREE.CylinderGeometry(0.035, 0.035, 2.4, 16)
    const barMesh = new THREE.Mesh(barGeo, metalEquipmentMat)
    barMesh.rotation.z = Math.PI / 2
    barbellGroup.add(barMesh)

    // Plates on bar
    const plateGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20)
    const plateL1 = new THREE.Mesh(plateGeo, muscleHighlightMat)
    plateL1.rotation.z = Math.PI / 2
    plateL1.position.x = -0.95
    barbellGroup.add(plateL1)

    const plateR1 = new THREE.Mesh(plateGeo, muscleHighlightMat)
    plateR1.rotation.z = Math.PI / 2
    plateR1.position.x = 0.95
    barbellGroup.add(plateR1)

    // High pull-up bar for hanging/pull-ups
    const pullupBarGroup = new THREE.Group()
    const pBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 16), metalEquipmentMat)
    pBar.rotation.z = Math.PI / 2
    pBar.position.y = 1.6
    pullupBarGroup.add(pBar)
    pullupBarGroup.visible = false
    scene.add(pullupBarGroup)

    // Workout Bench for bench press
    const benchGroup = new THREE.Group()
    const benchPad = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.15, 1.8), skinMat)
    benchPad.position.set(0, -0.6, 0)
    const benchLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), metalEquipmentMat)
    benchLeg1.position.set(0, -1.1, 0.6)
    const benchLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.1), metalEquipmentMat)
    benchLeg2.position.set(0, -1.1, -0.6)
    benchGroup.add(benchPad, benchLeg1, benchLeg2)
    benchGroup.visible = false
    scene.add(benchGroup)

    // Add Barbell to scene/athlete based on exercise
    scene.add(barbellGroup)

    // Mouse Drag Rotation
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
        athleteGroup.rotation.y += deltaX * 0.015
        prevMouseX = e.clientX
      }
    }

    currentMount.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    currentMount.addEventListener('pointermove', onPointerMove)

    // Procedural Animation Clock
    let clock = new THREE.Clock()
    let reqId
    let localRep = 1
    let lastRepProgress = 0

    const animate = () => {
      reqId = requestAnimationFrame(animate)
      const delta = clock.getDelta()

      if (isPlayingRef.current) {
        const speed = playSpeedRef.current
        const time = clock.getElapsedTime() * speed * 2.2
        const cycle = (Math.sin(time) + 1) / 2 // 0 to 1 smooth cycle

        // Repetition tracking
        if (cycle > 0.92 && lastRepProgress <= 0.92) {
          localRep = (localRep % 12) + 1
          setRepCount(localRep)
        }
        lastRepProgress = cycle
        setPhase(cycle < 0.5 ? 'Eccentric (Inhale)' : 'Concentric (Exhale)')

        // Reset positions
        pullupBarGroup.visible = false
        benchGroup.visible = false
        barbellGroup.visible = true
        athleteGroup.rotation.x = 0
        athleteGroup.position.set(0, 0, 0)
        pelvis.position.set(0, 0, 0)
        torso.rotation.set(0, 0, 0)

        const anim = (animationType || '').toLowerCase()

        // 1. SQUAT KINEMATICS
        if (anim.includes('squat')) {
          const depth = cycle * 0.75
          pelvis.position.y = -depth
          leftThigh.rotation.x = cycle * 1.5
          rightThigh.rotation.x = cycle * 1.5
          leftShin.rotation.x = -cycle * 1.6
          rightShin.rotation.x = -cycle * 1.6
          torso.rotation.x = -cycle * 0.45 // torso slight hinge

          // Barbell rests on upper traps
          barbellGroup.position.set(0, 0.85 - depth, -0.05)
          leftUpperArm.rotation.x = -0.8
          rightUpperArm.rotation.x = -0.8
          leftForearm.rotation.x = -1.2
          rightForearm.rotation.x = -1.2
        }

        // 2. BENCH PRESS KINEMATICS
        else if (anim.includes('bench')) {
          benchGroup.visible = true
          athleteGroup.rotation.x = -Math.PI / 2
          athleteGroup.position.set(0, -0.5, 0)

          const pressProgress = cycle * 0.6
          barbellGroup.position.set(0, -0.1 + pressProgress, 0.2)

          leftUpperArm.rotation.x = Math.PI / 2 - pressProgress * 0.8
          rightUpperArm.rotation.x = Math.PI / 2 - pressProgress * 0.8
          leftForearm.rotation.x = -0.2
          rightForearm.rotation.x = -0.2
          leftThigh.rotation.x = 0.5
          rightThigh.rotation.x = 0.5
        }

        // 3. BICEP CURL KINEMATICS
        else if (anim.includes('bicep') || anim.includes('curl')) {
          barbellGroup.position.set(0, -0.5 + cycle * 0.85, 0.35 - cycle * 0.1)

          leftUpperArm.rotation.x = 0
          rightUpperArm.rotation.x = 0
          leftForearm.rotation.x = -cycle * 2.1
          rightForearm.rotation.x = -cycle * 2.1
        }

        // 4. OVERHEAD PRESS KINEMATICS
        else if (anim.includes('overhead') || anim.includes('press')) {
          const pressY = cycle * 0.9
          barbellGroup.position.set(0, 0.8 + pressY, 0.05)

          leftUpperArm.rotation.x = -1.2 - cycle * 1.5
          rightUpperArm.rotation.x = -1.2 - cycle * 1.5
          leftForearm.rotation.x = -cycle * 0.4
          rightForearm.rotation.x = -cycle * 0.4
        }

        // 5. SPINAL HANGING DECOMPRESSION (Height Increase)
        else if (anim.includes('hanging') || anim.includes('decompress')) {
          pullupBarGroup.visible = true
          barbellGroup.visible = false

          // Humanoid hanging by hands
          pelvis.position.y = 0.2 + Math.sin(time * 0.8) * 0.04
          torso.position.y = 0.58
          leftUpperArm.rotation.x = -Math.PI
          rightUpperArm.rotation.x = -Math.PI
          leftUpperArm.rotation.z = -0.1
          rightUpperArm.rotation.z = 0.1
          leftThigh.rotation.x = 0.1
          rightThigh.rotation.x = 0.1
          leftShin.rotation.x = 0.1
          rightShin.rotation.x = 0.1
        }

        // 6. COBRA SPINE STRETCH (Height & Posture)
        else if (anim.includes('cobra')) {
          barbellGroup.visible = false
          athleteGroup.position.set(0, -1.2, 0)
          pelvis.position.y = 0
          torso.rotation.x = -0.3 - cycle * 0.55 // Arch spine upwards

          leftUpperArm.rotation.x = 0.6
          rightUpperArm.rotation.x = 0.6
          leftForearm.rotation.x = -0.9
          rightForearm.rotation.x = -0.9
          leftThigh.rotation.x = 0.1
          rightThigh.rotation.x = 0.1
        }

        // 7. PULL-UPS KINEMATICS
        else if (anim.includes('pullup')) {
          pullupBarGroup.visible = true
          barbellGroup.visible = false

          const pullY = cycle * 0.7
          athleteGroup.position.y = -0.4 + pullY
          leftUpperArm.rotation.x = -Math.PI + cycle * 1.2
          rightUpperArm.rotation.x = -Math.PI + cycle * 1.2
          leftForearm.rotation.x = -cycle * 1.4
          rightForearm.rotation.x = -cycle * 1.4
          leftThigh.rotation.x = 0.3
          rightThigh.rotation.x = 0.3
        }

        // 8. DEADLIFT KINEMATICS
        else if (anim.includes('deadlift')) {
          const hinge = (1 - cycle) * 0.85
          pelvis.position.y = -(1 - cycle) * 0.45
          torso.rotation.x = -hinge
          leftThigh.rotation.x = hinge * 0.8
          rightThigh.rotation.x = hinge * 0.8
          leftShin.rotation.x = -hinge * 0.5
          rightShin.rotation.x = -hinge * 0.5
          barbellGroup.position.set(0, -1.1 + cycle * 0.75, 0.4 - cycle * 0.1)
        }

        // 9. LUNGE KINEMATICS
        else if (anim.includes('lunge')) {
          barbellGroup.position.set(0, 0.85 - cycle * 0.6, 0)
          pelvis.position.y = -cycle * 0.6
          leftThigh.position.z = 0.4
          rightThigh.position.z = -0.4
          leftThigh.rotation.x = cycle * 1.4
          rightThigh.rotation.x = -cycle * 0.6
          leftShin.rotation.x = -cycle * 1.5
          rightShin.rotation.x = cycle * 1.4
        }

        // 10. PLANK KINEMATICS
        else {
          barbellGroup.visible = false
          athleteGroup.rotation.x = -Math.PI / 2
          athleteGroup.position.set(0, -1.0, 0)
          leftUpperArm.rotation.x = Math.PI / 2
          rightUpperArm.rotation.x = Math.PI / 2
          leftForearm.rotation.x = -0.9
          rightForearm.rotation.x = -0.9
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
    console.error('ExerciseIndividual3D WebGL initialization failed:', err)
    setHasWebGLError(true)
  }
  }, [animationType, exerciseName, muscleGroup])

  return (
    <div className="relative w-full h-[360px] bg-gradient-to-b from-slate-900/90 via-slate-850 to-slate-900 rounded-3xl overflow-hidden border border-orange-500/30 shadow-glass-elevated flex flex-col justify-between p-4 select-none">
      
      {/* Top HUD Overlay */}
      <div className="flex items-center justify-between z-10">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-orange-400 block">
            3D Individual Athlete Visual
          </span>
          <h4 className="font-display font-extrabold text-white text-sm md:text-base">
            {exerciseName}
          </h4>
        </div>

        {/* Rep & Breathing Telemetry Pill */}
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-orange-400/30 shadow-sm text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-white">Rep {repCount}</span>
          <span className="text-slate-400">•</span>
          <span className="text-orange-400">{phase}</span>
        </div>
      </div>

      {/* 3D WebGL Canvas or Fallback */}
      {hasWebGLError ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-slate-900/60 rounded-2xl border border-slate-700/50 my-auto">
          <div className="text-4xl mb-2 animate-bounce">🏃‍♂️</div>
          <h5 className="text-white font-bold text-sm mb-1">{exerciseName}</h5>
          <p className="text-xs text-slate-300 max-w-xs">
            Target: <span className="text-orange-400 font-semibold">{muscleGroup}</span> • {repsTarget}
          </p>
          <span className="text-[10px] text-slate-400 mt-2 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
            Interactive Biomechanical Guide Active
          </span>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Bottom Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-700/60 z-10 bg-slate-900/80 backdrop-blur-md p-2 rounded-2xl">
        {/* Play / Pause / Speed */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-8 h-8 rounded-xl bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center font-bold transition-transform active:scale-95 shadow-md"
            title={isPlaying ? 'Pause 3D Visual' : 'Play 3D Visual'}
          >
            {isPlaying ? <FiPause size={13} /> : <FiPlay size={13} />}
          </button>

          <button
            onClick={() => setPlaySpeed(s => s === 1.0 ? 1.5 : s === 1.5 ? 0.5 : 1.0)}
            className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold"
            title="Toggle Kinematics Speed"
          >
            {playSpeed}x Speed
          </button>
        </div>

        {/* View Angles (Front, Side, Isometric 45°) */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewAngle('front')}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-colors ${
              viewAngle === 'front' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Front
          </button>
          <button
            onClick={() => setViewAngle('side')}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-colors ${
              viewAngle === 'side' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Side
          </button>
          <button
            onClick={() => setViewAngle('isometric')}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-colors ${
              viewAngle === 'isometric' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            3D Iso
          </button>
        </div>

        {/* Target Muscle Agonist Indicator */}
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
          <span>{muscleGroup}</span>
        </div>
      </div>
    </div>
  )
}

