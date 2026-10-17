import { useState } from 'react'

export default function BioEnergyHoloScan() {
  const [hasVideoError, setHasVideoError] = useState(false)

  return (
    <div className="relative w-full h-[460px] md:h-[500px] bg-slate-950 rounded-3xl overflow-hidden border-2 border-cyan-400/40 shadow-glow-cyan flex items-center justify-center select-none">
      {!hasVideoError ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="/assets/energy-body-poster.jpg"
          onError={() => setHasVideoError(true)}
          className="w-full h-full object-cover object-center filter contrast-105 brightness-105 transition-all duration-700"
        >
          <source src="/assets/energy-body-hologram.mp4" type="video/mp4" />
          <source src="https://v1.pinimg.com/videos/iht/expMp4/5e/0b/3e/5e0b3ec34673e74901c63e01f454979a_540w.mp4" type="video/mp4" />
        </video>
      ) : (
        <img
          src="/assets/energy-body-poster.jpg"
          alt="Energetic Body System"
          className="w-full h-full object-cover object-center filter contrast-105 brightness-105"
        />
      )}
    </div>
  )
}
