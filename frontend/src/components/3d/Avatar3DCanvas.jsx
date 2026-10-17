import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export default function Avatar3DCanvas({ status = 'active', interactive = true }) {
  const mountRef = useRef(null)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    const width = currentMount.clientWidth || 320
    const height = currentMount.clientHeight || 340

    // Scene setup
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.set(0, 0, 7.5)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    currentMount.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
    scene.add(ambientLight)

    const pointLightOrange = new THREE.PointLight(0xf97316, 2.5, 50)
    pointLightOrange.position.set(5, 5, 5)
    scene.add(pointLightOrange)

    const pointLightPurple = new THREE.PointLight(0x8b5cf6, 2, 50)
    pointLightPurple.position.set(-5, -3, 3)
    scene.add(pointLightPurple)

    const pointLightMint = new THREE.PointLight(0x10b981, 1.5, 50)
    pointLightMint.position.set(0, -4, 4)
    scene.add(pointLightMint)

    // Avatar Root Group
    const avatarGroup = new THREE.Group()
    scene.add(avatarGroup)

    // 1. Core Sphere (Heart / Core Energy)
    const coreGeo = new THREE.IcosahedronGeometry(1.0, 3)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.2,
      metalness: 0.8,
      wireframe: false,
      emissive: 0xea580c,
      emissiveIntensity: 0.4
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    avatarGroup.add(coreMesh)

    // 2. Head / Holographic Visor
    const headGeo = new THREE.SphereGeometry(0.7, 32, 32)
    const headMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.1,
      metalness: 0.9,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.85
    })
    const headMesh = new THREE.Mesh(headGeo, headMat)
    headMesh.position.y = 1.6
    avatarGroup.add(headMesh)

    // Visor bar
    const visorGeo = new THREE.CylinderGeometry(0.6, 0.6, 0.15, 32, 1, false, 0, Math.PI)
    const visorMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    const visorMesh = new THREE.Mesh(visorGeo, visorMat)
    visorMesh.rotation.y = -Math.PI / 2
    visorMesh.position.set(0, 1.6, 0.35)
    avatarGroup.add(visorMesh)

    // 3. Floating Orbit Rings (Health & Fitness Gyroscope)
    const ring1Geo = new THREE.TorusGeometry(1.6, 0.03, 16, 100)
    const ring1Mat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.6 })
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat)
    avatarGroup.add(ring1)

    const ring2Geo = new THREE.TorusGeometry(2.0, 0.025, 16, 100)
    const ring2Mat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.5 })
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat)
    ring2.rotation.x = Math.PI / 3
    avatarGroup.add(ring2)

    const ring3Geo = new THREE.TorusGeometry(2.3, 0.02, 16, 100)
    const ring3Mat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.4 })
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat)
    ring3.rotation.y = Math.PI / 4
    avatarGroup.add(ring3)

    // 4. Particle Cloud (Vitality Biomarkers)
    const particleCount = 180
    const particleGeo = new THREE.BufferGeometry()
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)

    const colorPalette = [
      new THREE.Color(0xf97316),
      new THREE.Color(0x10b981),
      new THREE.Color(0x8b5cf6),
      new THREE.Color(0xf59e0b)
    ]

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.4 + Math.random() * 1.5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos((Math.random() * 2) - 1)

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = radius * Math.cos(phi)

      const col = colorPalette[Math.floor(Math.random() * colorPalette.length)]
      colors[i * 3] = col.r
      colors[i * 3 + 1] = col.g
      colors[i * 3 + 2] = col.b
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particleMat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    })

    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // Mouse Tracking interaction
    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0

    const handleMouseMove = (event) => {
      const rect = currentMount.getBoundingClientRect()
      mouseX = ((event.clientX - rect.left) / width) * 2 - 1
      mouseY = -(((event.clientY - rect.top) / height) * 2 - 1)
    }

    if (interactive) {
      currentMount.addEventListener('mousemove', handleMouseMove)
    }

    // Animation loop
    let clock = new THREE.Clock()
    let reqId

    const animate = () => {
      reqId = requestAnimationFrame(animate)
      const elapsedTime = clock.getElapsedTime()

      // Smooth mouse follow
      targetX += (mouseX - targetX) * 0.05
      targetY += (mouseY - targetY) * 0.05

      // Breathing & hovering
      avatarGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.15
      avatarGroup.rotation.y = THREE.MathUtils.lerp(avatarGroup.rotation.y, targetX * 0.6, 0.08) + 0.005
      avatarGroup.rotation.x = THREE.MathUtils.lerp(avatarGroup.rotation.x, -targetY * 0.4, 0.08)

      // Ring rotations
      ring1.rotation.z += 0.015
      ring2.rotation.x += 0.01
      ring2.rotation.y += 0.012
      ring3.rotation.y -= 0.008
      ring3.rotation.z += 0.01

      // Core pulsation
      const pulseScale = 1 + Math.sin(elapsedTime * 3) * 0.05
      coreMesh.scale.set(pulseScale, pulseScale, pulseScale)

      // Particle orbit
      particles.rotation.y = elapsedTime * 0.08
      particles.rotation.x = Math.sin(elapsedTime * 0.05) * 0.1

      renderer.render(scene, camera)
    }

    animate()

    // Handle Resize
    const handleResize = () => {
      if (!currentMount) return
      const newWidth = currentMount.clientWidth
      const newHeight = currentMount.clientHeight
      camera.aspect = newWidth / newHeight
      camera.updateProjectionMatrix()
      renderer.setSize(newWidth, newHeight)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(reqId)
      window.removeEventListener('resize', handleResize)
      if (interactive && currentMount) {
        currentMount.removeEventListener('mousemove', handleMouseMove)
      }
      if (renderer.domElement && currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [interactive])

  return (
    <div 
      className="relative w-full h-[320px] md:h-[360px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div ref={mountRef} className="w-full h-full" />
      
      {/* Futuristic Holographic Overlay Badge */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-orange-200/80 shadow-md text-xs font-semibold text-slate-700 pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
        <span className="bg-gradient-to-r from-orange-600 to-purple-600 bg-clip-text text-transparent font-bold">
          FitAI Holographic Core • Online
        </span>
      </div>
    </div>
  )
}

