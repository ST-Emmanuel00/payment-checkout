# Interface Design System — Vault & Receipt

## Direction & Feel
Banking-grade checkout. Deep midnight surfaces, warm ivory text. Feels like a premium bank's digital interface — trustworthy, precise, warm on completion. NOT a generic SaaS tool.

## Depth Strategy
**Borders-only.** No drop shadows on content cards — only `box-shadow` with 0-blur 0.5-1px ring.
- Default border: `rgba(250,250,247,0.06)`
- Strong border: `rgba(250,250,247,0.10)`
- Stronger border: `rgba(250,250,247,0.18)`
- Overlay card shadow: `0 0 0 1px rgba(250,250,247,0.08), 0 16px 48px rgba(0,0,0,0.5)`

## Spacing
Base unit: 4px. Scale: 4, 8, 12, 16, 20, 24, 32, 40, 48.

## Color Tokens (Tailwind classes)
| Role | Class |
|------|-------|
| App canvas | `bg-midnight` (#0f1623) |
| Cards / panels | `bg-midnight-100` (#1a2332) |
| Inputs / controls | `bg-midnight-200` (#243042) |
| Hover state | `bg-midnight-300` (#2e3e54) |
| Primary text | `text-ivory` (#fafaf7) |
| Secondary text | `text-ivory-secondary` (#c8c5b8) |
| Muted text | `text-ivory-muted` (#8b8679) |
| Faint / placeholder | `text-ivory-faint` (#3d3c38) |
| Success | `text-vault-green` (#16a34a) |
| Error | `text-vault-crimson` (#dc2626) |
| Accent / brand | `text-vault-gold` (#d97706) |

## Typography
- UI: `font-sans` → Inter
- Numbers, IDs, card data: `font-mono tabular-nums` → JetBrains Mono
- Labels: `text-xs uppercase tracking-wider text-ivory-muted`
- Page title: `text-xl font-semibold text-ivory`

## Border Radius Scale
- Inputs, buttons: `rounded-xl` (12px)
- Cards, modals: `rounded-2xl` (16px)
- Badges: `rounded-full`
- Small chips: `rounded-md` (8px)

## Key Components
- **CreditCardInput**: Live flip-card preview. Card flips on CVV focus via CSS 3D transform. Brand logo (VISA/MC) emerges as user types.
- **Modal**: slides up from bottom (mobile), centered (sm:). Max height 92dvh with scroll.
- **Backdrop**: `rgba(10,13,20,0.85)` overlay, child max-w-md centered.
- **StockBadge**: dot indicator + text. Green surface / crimson surface variants.
- **LoadingSpinner**: SVG spinner, text-ivory-muted.

## Signature Element
The **living card preview** in Step 2 — responds in real time as the user types, flips to reveal CVV back face. Makes abstract form input tangible and reassuring.
