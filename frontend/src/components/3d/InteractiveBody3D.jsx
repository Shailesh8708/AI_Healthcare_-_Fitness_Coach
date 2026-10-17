import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

const BODY_REGIONS = [
  { id: 'head', name: 'Head & Neck', y: 2.1, height: 0.9, radius: 0.45, color: 0x8b5cf6, symptoms: ['Headache', 'Dizziness', 'Sore throat', 'Sinus pressure', 'Neck stiffness'] },
  { id: 'chest', name: 'Chest & Heart', y: 1.1, height: 1.0, radius: 0.65, color: 0xf43f5e, symptoms: ['Chest tightness', 'Cough', 'Shortness of breath', 'Heart palpitations', 'Congestion'] },
  { id: 'abdomen', name: 'Abdomen & Digestive', y: 0.1, height: 0.9, radius: 0.58, color: 0xf97316, symptoms: ['Stomach cramp', 'Acid reflux', 'Nausea', 'Bloating', 'Indigestion'] },
  { id: 'arms', name: 'Shoulders & Arms', y: 0.9, height: 1.4, radius: 1.1, color: 0x06b6d4, symptoms: ['Joint stiffness', 'Muscle ache', 'Shoulder tension', 'Wrist strain', 'Weakness'] },
  { id: 'spine', name: 'Spine & Lower Back', y: 0.5, height: 1.2, radius: 0.52, color: 0xf59e0b, symptoms: ['Lower back ache', 'Lumbar stiffness', 'Sciatica tingling', 'Postural pain'] },
  { id: 'legs', name: 'Legs, Knees & Feet', y: -1.3, height: 1.8, radius: 0.55, color: 0x10b981, symptoms: ['Knee discomfort', 'Calf fatigue', 'Ankle swelling', 'Shin splints', 'Foot numbness'] }
]

export default function InteractiveBody3D({ selectedRegion, onSelectRegion }) {
  const mountRef = useRef(null)
  const [hoveredRegion, setHoveredRegion] = useState(null)
  const meshesMapRef = useRef({})

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    const width = currentMount.clientWidth || 340
    const height = currentMount.clientHeight || 420

    // Scene & Camera
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000)
    camera.position.set(0, 0.3, 6.8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    currentMount.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9)
    scene.add(ambientLight)

    const topLight = new THREE.DirectionalLight(0xffedd5, 1.5)
    topLight.position.set(2, 6, 4)
    scene.add(topLight)

    const backLight = new THREE.DirectionalLight(0xede9fe, 1.2)
    backLight.position.set(-2, -2, -4)
    scene.add(backLight)

    // Human Body Mesh Group
    const bodyGroup = new THREE.Group()
    scene.add(bodyGroup)

    const interactiveMeshes = []

    // Build anatomical 3D silhouette
    // 1. Head
    const headGeo = new THREE.SphereGeometry(0.48, 24, 24)
    const headMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.25,
      metalness: 0.7,
      transparent: true,
      opacity: 0.85
    })
    const headMesh = new THREE.Mesh(headGeo, headMat)
    headMesh.position.y = 2.05
    headMesh.userData = { id: 'head', name: 'Head & Neck' }
    bodyGroup.add(headMesh)
    interactiveMeshes.push(headMesh)
    meshesMapRef.current['head'] = headMesh

    // 2. Neck
    const neckGeo = new THREE.CylinderGeometry(0.2, 0.24, 0.35, 16)
    const neckMesh = new THREE.Mesh(neckGeo, headMat)
    neckMesh.position.y = 1.6
    neckMesh.userData = { id: 'head', name: 'Head & Neck' }
    bodyGroup.add(neckMesh)
    interactiveMeshes.push(neckMesh)

    // 3. Chest & Thorax
    const chestGeo = new THREE.CylinderGeometry(0.68, 0.58, 0.85, 20)
    const chestMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.82
    })
    const chestMesh = new THREE.Mesh(chestGeo, chestMat)
    chestMesh.position.y = 1.05
    chestMesh.userData = { id: 'chest', name: 'Chest & Heart' }
    bodyGroup.add(chestMesh)
    interactiveMeshes.push(chestMesh)
    meshesMapRef.current['chest'] = chestMesh

    // 4. Abdomen & Core
    const abdomenGeo = new THREE.CylinderGeometry(0.58, 0.54, 0.75, 20)
    const abdomenMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.82
    })
    const abdomenMesh = new THREE.Mesh(abdomenGeo, abdomenMat)
    abdomenMesh.position.y = 0.3
    abdomenMesh.userData = { id: 'abdomen', name: 'Abdomen & Digestive' }
    bodyGroup.add(abdomenMesh)
    interactiveMeshes.push(abdomenMesh)
    meshesMapRef.current['abdomen'] = abdomenMesh

    // 5. Spine & Lower Back (visualized at back)
    const spineGeo = new THREE.BoxGeometry(0.25, 1.1, 0.3)
    const spineMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.3,
      metalness: 0.5,
      transparent: true,
      opacity: 0.8
    })
    const spineMesh = new THREE.Mesh(spineGeo, spineMat)
    spineMesh.position.set(0, 0.7, -0.35)
    spineMesh.userData = { id: 'spine', name: 'Spine & Lower Back' }
    bodyGroup.add(spineMesh)
    interactiveMeshes.push(spineMesh)
    meshesMapRef.current['spine'] = spineMesh

    // 6. Arms & Shoulders
    const armMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.82
    })

    // Left Arm
    const leftArmGeo = new THREE.CylinderGeometry(0.16, 0.13, 1.4, 14)
    const leftArmMesh = new THREE.Mesh(leftArmGeo, armMat)
    leftArmMesh.position.set(-0.95, 0.8, 0)
    leftArmMesh.rotation.z = Math.PI / 16
    leftArmMesh.userData = { id: 'arms', name: 'Shoulders & Arms' }
    bodyGroup.add(leftArmMesh)
    interactiveMeshes.push(leftArmMesh)

    // Right Arm
    const rightArmMesh = new THREE.Mesh(leftArmGeo, armMat)
    rightArmMesh.position.set(0.95, 0.8, 0)
    rightArmMesh.rotation.z = -Math.PI / 16
    rightArmMesh.userData = { id: 'arms', name: 'Shoulders & Arms' }
    bodyGroup.add(rightArmMesh)
    interactiveMeshes.push(rightArmMesh)
    meshesMapRef.current['arms'] = leftArmMesh

    // 7. Pelvis
    const pelvisGeo = new THREE.CylinderGeometry(0.54, 0.48, 0.45, 18)
    const pelvisMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.8
    })
    const pelvisMesh = new THREE.Mesh(pelvisGeo, pelvisMat)
    pelvisMesh.position.y = -0.3
    pelvisMesh.userData = { id: 'abdomen', name: 'Abdomen & Digestive' }
    bodyGroup.add(pelvisMesh)
    interactiveMeshes.push(pelvisMesh)

    // 8. Legs
    const legGeo = new THREE.CylinderGeometry(0.2, 0.15, 1.7, 16)
    const legMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      metalness: 0.6,
      transparent: true,
      opacity: 0.82
    })

    const leftLegMesh = new THREE.Mesh(legGeo, legMat)
    leftLegMesh.position.set(-0.32, -1.35, 0)
    leftLegMesh.userData = { id: 'legs', name: 'Legs, Knees & Feet' }
    bodyGroup.add(leftLegMesh)
    interactiveMeshes.push(leftLegMesh)

    const rightLegMesh = new THREE.Mesh(legGeo, legMat)
    rightLegMesh.position.set(0.32, -1.35, 0)
    rightLegMesh.userData = { id: 'legs', name: 'Legs, Knees & Feet' }
    bodyGroup.add(rightLegMesh)
    interactiveMeshes.push(rightLegMesh)
    meshesMapRef.current['legs'] = leftLegMesh

    // Outer Aura Rings
    const ringGeo = new THREE.RingGeometry(1.6, 1.63, 64)
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf97316, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
    const ringMesh = new THREE.Mesh(ringGeo, ringMat)
    ringMesh.rotation.x = Math.PI / 2
    ringMesh.position.y = -2.2
    scene.add(ringMesh)

    // Raycasting & Interaction
    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()

    let isDragging = false
    let prevMouseX = 0
    let autoRotate = true

    const handlePointerDown = (e) => {
      isDragging = true
      prevMouseX = e.clientX
      autoRotate = false
    }

    const handlePointerUp = () => {
      isDragging = false
    }

    const handlePointerMove = (e) => {
      const rect = currentMount.getBoundingClientRect()
      mouse.x = ((e.clientX - rect.left) / width) * 2 - 1
      mouse.y = -(((e.clientY - rect.top) / height) * 2 - 1)

      if (isDragging) {
        const deltaX = e.clientX - prevMouseX
        bodyGroup.rotation.y += deltaX * 0.015
        prevMouseX = e.clientX
      }

      // Check hover
      raycaster.setFromCamera(mouse, camera)
      const intersects = raycaster.intersectObjects(interactiveMeshes, false)
      if (intersects.length > 0) {
        const hit = intersects[0].object
        setHoveredRegion(hit.userData)
        currentMount.style.cursor = 'pointer'
      } else {
        setHoveredRegion(null)
        currentMount.style.cursor = isDragging ? 'grabbing' : 'grab'
      }
    }

    const handleClick = (e) => {
      const rect = currentMount.getBoundingClientRect()
      mouse.x = ((e.clientX - rect.left) / width) * 2 - 1
      mouse.y = -(((e.clientY - rect.top) / height) * 2 - 1)

      raycaster.setFromCamera(mouse, camera)
      const intersects = raycaster.intersectObjects(interactiveMeshes, false)
      if (intersects.length > 0) {
        const hit = intersects[0].object
        if (hit.userData?.name && onSelectRegion) {
          onSelectRegion(hit.userData.name)
        }
      }
    }

    currentMount.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('pointerup', handlePointerUp)
    currentMount.addEventListener('pointermove', handlePointerMove)
    currentMount.addEventListener('click', handleClick)

    // Animation Loop
    let clock = new THREE.Clock()
    let reqId

    const animate = () => {
      reqId = requestAnimationFrame(animate)
      const elapsedTime = clock.getElapsedTime()

      if (autoRotate && !isDragging) {
        bodyGroup.rotation.y = Math.sin(elapsedTime * 0.6) * 0.4
      }

      // Subtle breathing motion
      bodyGroup.position.y = Math.sin(elapsedTime * 1.8) * 0.05

      // Pulsing selected region highlight
      interactiveMeshes.forEach(mesh => {
        const isSelected = selectedRegion && mesh.userData?.name === selectedRegion
        const isHover = hoveredRegion && mesh.userData?.id === hoveredRegion.id

        if (isSelected || isHover) {
          mesh.material.emissive = new THREE.Color(mesh.material.color)
          mesh.material.emissiveIntensity = 0.6 + Math.sin(elapsedTime * 5) * 0.3
          mesh.scale.set(1.04, 1.04, 1.04)
        } else {
          mesh.material.emissive = new THREE.Color(0x000000)
          mesh.material.emissiveIntensity = 0
          mesh.scale.set(1, 1, 1)
        }
      })

      renderer.render(scene, camera)
    }

    animate()

    // Clean up
    return () => {
      cancelAnimationFrame(reqId)
      currentMount.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('pointerup', handlePointerUp)
      currentMount.removeEventListener('pointermove', handlePointerMove)
      currentMount.removeEventListener('click', handleClick)
      if (renderer.domElement && currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [selectedRegion, onSelectRegion])

  return (
    <div className="relative w-full h-[400px] flex flex-col items-center justify-center bg-gradient-to-b from-white/80 to-slate-50/80 rounded-2xl border border-slate-200/90 shadow-glass overflow-hidden select-none">
      {/* 3D Canvas */}
      <div ref={mountRef} className="w-full h-full cursor-grab" />

      {/* Floating Info Pill for hovered / selected anatomical region */}
      <div className="absolute top-3 left-4 right-4 flex items-center justify-between pointer-events-none">
        <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
          <span className="text-xs font-semibold text-slate-700">
            {hoveredRegion ? `Focus: ${hoveredRegion.name}` : selectedRegion ? `Selected: ${selectedRegion}` : 'Click body region or drag to rotate 360°'}
          </span>
        </div>
        <span className="text-[11px] font-bold text-slate-400 bg-slate-100/90 px-2 py-1 rounded-md">
          3D Interactive Model
        </span>
      </div>

      {/* Quick Region Selector Pills */}
      <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1.5 justify-center p-1.5 bg-white/90 backdrop-blur-md rounded-xl border border-slate-200/80 shadow-sm">
        {BODY_REGIONS.map(r => {
          const isSelected = selectedRegion === r.name
          return (
            <button
              key={r.id}
              onClick={() => onSelectRegion && onSelectRegion(r.name)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm scale-105'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {r.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

