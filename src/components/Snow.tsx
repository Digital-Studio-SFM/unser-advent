const FLAKES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + (i % 4) * 11) % 100}%`,
  delay: `${(i % 8) * 0.65}s`,
  duration: `${10 + (i % 7) * 1.5}s`,
  size: 2 + (i % 4),
  opacity: 0.32 + (i % 5) * 0.1,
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
