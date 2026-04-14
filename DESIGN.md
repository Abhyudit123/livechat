# Design Brief

**Tone:** Clean, utilitarian, presence-aware. Inspired by modern chat platforms but stripped of decoration. Focus on immediacy and clarity.

**Theme:** Light mode (primary), optional dark mode for evening focus work.

**Primary Palette:**
| Role | OKLCH | Usage |
|------|-------|-------|
| Primary | `0.32 0.095 265` | Buttons, focused states, navigation highlight |
| Accent | `0.62 0.15 185` | Online status indicator, presence dot |
| Destructive | `0.52 0.22 25` | Leave/logout button |
| Muted | `0.92 0 0` | Message timestamps, secondary text |

**Typography:**
- Display: Space Grotesk (geometric, confident headlines)
- Body: DM Sans (humanist, readable at all sizes)
- Mono: Geist Mono (timestamps, metadata)

**Elevation & Depth:**
- Header: `bg-card` with `border-b border-border` (grounded container)
- Messages: White/transparent, sender name in primary, timestamp in mono-muted
- Sidebar: `bg-sidebar` with soft accent highlight for current user
- Input bar: `bg-secondary` with primary border on focus

**Structural Zones:**
| Zone | Treatment |
|------|-----------|
| Header | Elevated card with bottom border; displays app title + current username |
| Message Area | Open background, chronological messages with left padding; auto-scroll to latest |
| Sidebar | Right-aligned user list on desktop (collapsible mobile); shows presence dot + username; "You" badge for current user |
| Input Bar | Bottom fixed bar with message input + send button; primary focus state |

**Spacing & Rhythm:**
- Density: Tight (12px gaps between messages, 8px icon padding)
- Card radius: `rounded-md` (8px) for messages, `rounded-sm` (4px) for badges

**Component Patterns:**
- Online user: Presence dot (teal accent) + username + "You" badge (current user)
- Message: Sender name (primary/bold) + message text (body) + timestamp (mono-muted, right-aligned)
- Input: Full-width text field + send button (primary background)
- Button: Primary (background-primary), secondary (border only), destructive (red)

**Motion:**
- Smooth: `all 0.3s cubic-bezier(0.4, 0, 0.2, 1)` on hover states
- New messages: Fade-in at bottom; auto-scroll is instant

**Constraints:**
- No gradients or decorative elements (clarity over aesthetics)
- Online status must be immediately visible (teal accent is always prominent)
- Mobile-first responsive; sidebar collapses below `md` breakpoint
- Timestamps in mono font for technical clarity

**Signature Detail:**
Presence dot next to each online user in sidebar acts as the visual heartbeat—teal accent immediately signals who's actively chatting.
