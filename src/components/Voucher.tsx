import type { DoorContent } from '../data/doors'

interface VoucherProps {
  door: DoorContent
  redeemed: boolean
  onToggleRedeem: () => void
  finale?: boolean
}

export function Voucher({ door, redeemed, onToggleRedeem, finale }: VoucherProps) {
  if (finale) {
    return (
      <div className="finale">
        <div className="finale__confetti" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <span
              key={i}
              className="confetti-piece"
              style={{
                left: `${(i * 17) % 100}%`,
                background: i % 3 === 0 ? '#e8b84a' : i % 3 === 1 ? '#c4456a' : '#7ec8e3',
                animationDuration: `${2.5 + (i % 5) * 0.4}s`,
                animationDelay: `${(i % 8) * 0.15}s`,
              }}
            />
          ))}
        </div>
        <span className="finale__burst" aria-hidden="true">
          {door.voucherEmoji ?? '🎁'}
        </span>
        <h3 className="finale__title">{door.title}</h3>
        <p className="voucher__hint">{door.subtitle}</p>
        <div className="voucher__card" style={{ marginTop: '1rem' }}>
          <p className="voucher__hint" style={{ margin: 0 }}>
            {door.voucherHint}
          </p>
        </div>
        <div className="voucher__actions">
          <button
            type="button"
            className={`btn ${redeemed ? 'btn--redeemed' : 'btn--primary'}`}
            onClick={onToggleRedeem}
          >
            {redeemed ? '✓ Eingelöst' : 'Als eingelöst markieren'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="voucher">
      <div className="voucher__emoji" aria-hidden="true">
        {door.voucherEmoji}
      </div>
      <div className="voucher__card">
        <p className="voucher__hint">{door.voucherHint}</p>
      </div>
      <div className="voucher__actions">
        <button
          type="button"
          className={`btn ${redeemed ? 'btn--redeemed' : 'btn--primary'}`}
          onClick={onToggleRedeem}
        >
          {redeemed ? '✓ Eingelöst' : 'Als eingelöst markieren'}
        </button>
      </div>
    </div>
  )
}
