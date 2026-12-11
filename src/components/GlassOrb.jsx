export default function GlassOrb() {
  return (
    <div className="relative size-[clamp(220px,27vw,400px)] sunrise">
      <div className="relative size-full float">
        {/* Glow behind the photo */}
        <div
          className="absolute inset-0 rounded-full"
          style={{ boxShadow: '0 0 80px 8px #38bdf840, 0 30px 70px -10px #0369a180' }}
        />

        {/* Profile photo, fills the whole circle */}
        <img
          src="/brand/neel.jpg"
          alt="Neel Moradiya"
          width="1000"
          height="1000"
          className="absolute inset-0 size-full rounded-full object-cover object-center"
        />

        {/* Glass ring + soft highlight on top of the photo */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            boxShadow:
              'inset 0 0 0 2px #ffffff66, inset 0 0 0 6px #38bdf838, inset 0 -24px 50px #0b1b3333',
            background: 'radial-gradient(circle at 26% 20%, #ffffff30 0, transparent 22%)',
          }}
        />
      </div>
    </div>
  )
}
