import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Nutrition3DVisualizer({ protein = 120, carbs = 200, fats = 60, calories = 1800, targetCalories = 2400 }) {
  const mountRef = useRef(null)

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    const width = currentMount.clientWidth || 280
    const height = currentMount.clientHeight || 260

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(0, 0, 5.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    currentMount.appendChild(renderer.domElement)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9)
    scene.add(ambientLight)

    const dirLight1 = new THREE.DirectionalLight(0xf97316, 1.8)
    dirLight1.position.set(3, 4, 3)
    scene.add(dirLight1)

    const dirLight2 = new THREE.DirectionalLight(0x10b981, 1.5)
    dirLight2.position.set(-3, -2, 2)
    scene.add(dirLight2)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // Center Sphere: Caloric Core
    const calPct = Math.min(1.4, Math.max(0.6, calories / (targetCalories || 2000)))
    const coreGeo = new THREE.SphereGeometry(0.85 * calPct, 32, 32)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.2,
      metalness: 0.8,
      emissive: 0xea580c,
      emissiveIntensity: 0.35
    })
    const coreSphere = new THREE.Mesh(coreGeo, coreMat)
    rootGroup.add(coreSphere)

    // Ring 1: Protein (Cyan/Blue)
    const pRadius = 1.3
    const ringPGeo = new THREE.TorusGeometry(pRadius, 0.045, 16, 80)
    const ringPMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.5 })
    const ringP = new THREE.Mesh(ringPGeo, ringPMat)
    ringP.rotation.x = Math.PI / 2.8
    rootGroup.add(ringP)

    // Ring 2: Carbs (Amber/Gold)
    const cRadius = 1.6
    const ringCGeo = new THREE.TorusGeometry(cRadius, 0.04, 16, 80)
    const ringCMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5 })
    const ringC = new THREE.Mesh(ringCGeo, ringCMat)
    ringC.rotation.y = Math.PI / 3.2
    rootGroup.add(ringC)

    // Ring 3: Fats (Mint/Green)
    const fRadius = 1.9
    const ringFGeo = new THREE.TorusGeometry(fRadius, 0.035, 16, 80)
    const ringFMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.5 })
    const ringF = new THREE.Mesh(ringFGeo, ringFMat)
    ringF.rotation.x = -Math.PI / 3.5
    rootGroup.add(ringF)

    // Orbiting Nutrient Nodes
    const createNode = (color, radius, speed) => {
      const geo = new THREE.SphereGeometry(0.12, 16, 16)
      const mat = new THREE.MeshBasicMaterial({ color })
      const mesh = new THREE.Mesh(geo, mat)
      return { mesh, radius, speed, angle: Math.random() * Math.PI * 2 }
    }

    const node1 = createNode(0x38bdf8, pRadius, 0.02)
    const node2 = createNode(0xfbbf24, cRadius, 0.015)
    const node3 = createNode(0x34d399, fRadius, 0.018)
    const nodes = [node1, node2, node3]
    nodes.forEach(n => rootGroup.add(n.mesh))

    let clock = new THREE.Clock()
    let reqId

    const animate = () => {
      reqId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      rootGroup.rotation.y = elapsed * 0.25
      rootGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.15

      ringP.rotation.z += 0.012
      ringC.rotation.x += 0.01
      ringF.rotation.y += 0.014

      // Orbit nodes
      nodes.forEach(n => {
        n.angle += n.speed
        n.mesh.position.x = Math.cos(n.angle) * n.radius
        n.mesh.position.z = Math.sin(n.angle) * n.radius
      })

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(reqId)
      if (renderer.domElement && currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [calories, targetCalories, protein, carbs, fats])

  return (
    <div className="relative w-full h-[240px] flex items-center justify-center">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute bottom-1 flex items-center gap-4 text-[11px] font-bold bg-white/90 backdrop-blur-md px-3 py-1 rounded-full border border-slate-200 shadow-sm pointer-events-none">
        <span className="flex items-center gap-1 text-sky-600"><span className="w-2 h-2 rounded-full bg-sky-500" />Protein</span>
        <span className="flex items-center gap-1 text-amber-600"><span className="w-2 h-2 rounded-full bg-amber-500" />Carbs</span>
        <span className="flex items-center gap-1 text-emerald-600"><span className="w-2 h-2 rounded-full bg-emerald-500" />Fats</span>
      </div>
    </div>
  )
}

