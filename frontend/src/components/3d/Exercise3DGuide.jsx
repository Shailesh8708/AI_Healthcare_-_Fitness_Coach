import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Exercise3DGuide({ exerciseName = 'Squats', targetMuscle = 'Quadriceps' }) {
  const mountRef = useRef(null)

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    const width = currentMount.clientWidth || 280
    const height = currentMount.clientHeight || 240

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(0, 0, 5.0)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    currentMount.appendChild(renderer.domElement)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9)
    scene.add(ambientLight)

    const dirLight = new THREE.DirectionalLight(0xf97316, 2)
    dirLight.position.set(2, 4, 3)
    scene.add(dirLight)

    const rootGroup = new THREE.Group()
    scene.add(rootGroup)

    // Stylized Exercise Figure
    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.8, 1.2, 0.4)
    const torsoMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
    const torso = new THREE.Mesh(torsoGeo, torsoMat)
    torso.position.y = 0.5
    rootGroup.add(torso)

    // Head
    const headGeo = new THREE.SphereGeometry(0.3, 24, 24)
    const headMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x7c3aed, emissiveIntensity: 0.3 })
    const head = new THREE.Mesh(headGeo, headMat)
    head.position.y = 1.35
    rootGroup.add(head)

    // Muscle highlight glow ring
    const ringGeo = new THREE.TorusGeometry(1.4, 0.04, 16, 60)
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xf97316 })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.rotation.x = Math.PI / 2
    rootGroup.add(ring)

    // Kinetic Trajectory Arc
    const curve = new THREE.EllipseCurve(0, 0, 1.6, 1.2, 0, 2 * Math.PI, false, 0)
    const points = curve.getPoints(50)
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points)
    const lineMat = new THREE.LineDashedMaterial({ color: 0x10b981, dashSize: 0.2, gapSize: 0.1 })
    const trajectory = new THREE.Line(lineGeo, lineMat)
    trajectory.computeLineDistances()
    trajectory.rotation.x = Math.PI / 3
    rootGroup.add(trajectory)

    let clock = new THREE.Clock()
    let reqId

    const animate = () => {
      reqId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      rootGroup.rotation.y = elapsed * 0.4
      torso.position.y = 0.5 + Math.sin(elapsed * 2.5) * 0.15
      head.position.y = 1.35 + Math.sin(elapsed * 2.5) * 0.15
      ring.scale.setScalar(1 + Math.sin(elapsed * 4) * 0.06)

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
  }, [exerciseName, targetMuscle])

  return (
    <div className="relative w-full h-[220px] flex items-center justify-center">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-orange-50 border border-orange-200 text-orange-700 px-2.5 py-1 rounded-full text-[11px] font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping" />
        {targetMuscle}
      </div>
    </div>
  )
}

