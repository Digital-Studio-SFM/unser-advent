const FLAKES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  delay: `${(i % 6) * 1.1}s`,
  duration: `${11 + (i % 5) * 2}s`,
  size: 3 + (i % 3),
  opacity: 0.35 + (i % 4) * 0.12,
}))

export function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
          }}
        />
      ))}
    </div>
  )
}
