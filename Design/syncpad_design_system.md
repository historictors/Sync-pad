---
name: "SYNCPAD Neo-Brutalism"
description: "Bold, tactile neo-brutalist design system for SYNCPAD, a realtime collaborative document editor with 3px black borders, hard offset shadows, and flat saturated accents on warm cream."
---

## Overview

SYNCPAD is a realtime collaborative document editor built with a **Neo-Brutalism** aesthetic: friendly, bold, and a bit playful. Every interactive surface feels physical and tactile—anchored by crisp 3px solid black borders, zero-blur hard offset shadows, and flat saturated color blocks over a warm cream canvas. Readability comes first: the document sheet itself is a clean white surface with generous whitespace and zero clutter around the writing area.

## Colors

The palette pairs a warm cream background (`#FFFBEA`) and pure black ink (`#000000`) with flat, saturated Neo-Brutalist color roles. No gradients are permitted anywhere. Every saturated surface uses `#000000` foreground ink to guarantee high-contrast readability.

- **Primary (`#FFDE59`):** Electric yellow for primary actions, the SYNCPAD wordmark block, active tabs, and active formatting controls.
- **Secondary / Info (`#4D96FF`):** Bright blue for collaborative actions like Share and Editor role badges.
- **Accent (`#FF90E8`):** Playful pink for highlights, read-only viewer banners, and decorative accents.
- **Success (`#6BCB77`):** Fresh green for saved states, online presence indicators, and success toasts.
- **Danger (`#FF6B6B`):** Punchy coral-red for destructive actions (Logout, Delete, Remove) and inline validation errors.
- **Warning (`#FFA94D`):** Warm orange for saving/reconnecting states and Owner role badges.
- **Viewer (`#C9B6FF`):** Soft lavender for Viewer role badges.

```yaml
colors:
  primary: "#FFDE59"
  on-primary: "#000000"
  secondary: "#4D96FF"
  on-secondary: "#000000"
  accent: "#FF90E8"
  on-accent: "#000000"
  success: "#6BCB77"
  on-success: "#000000"
  danger: "#FF6B6B"
  on-danger: "#000000"
  warning: "#FFA94D"
  on-warning: "#000000"
  viewer: "#C9B6FF"
  on-viewer: "#000000"
  border: "#000000"
  muted: "#EAE4CE"
  on-muted: "#333027"
  light:
    background: "#FFFBEA"
    on-background: "#000000"
    surface: "#FFFFFF"
    on-surface: "#000000"
    surface-alt: "#F7F0E1"
    on-surface-alt: "#1E1B13"
    outline: "#000000"
    on-outline: "#FFFFFF"
```

## Typography

SYNCPAD pairs **Space Grotesk** (bold, uppercase geometric sans-serif) for headings, labels, badges, and buttons with **Instrument Sans** (16px minimum) for clean UI and document body copy, plus **Space Mono** for code blocks, timestamps, and technical metadata.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 60px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: 0px
  title-md:
    fontFamily: "Space Grotesk"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0.25px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.75px
  label-sm:
    fontFamily: "Space Grotesk"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.75px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
```

## Layout & Spacing

A responsive container grid (`max-w-7xl` on desktop) built on a strict 4px/8px spacing scale. Cards and dashboard grids collapse cleanly from 3 columns on desktop (`lg:grid-cols-3`) to 2 columns on tablet (`md:grid-cols-2`) and 1 column on mobile (`grid-cols-1`). The editor keeps a centered `max-w-4xl` writing sheet with generous breathing room around it.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Neo-Brutalist elevation relies on **3px solid `#000000` borders** and **hard offset shadows with zero blur**:
- **Cards, Modals, and Editor Sheet:** `3px solid #000` border + `shadow-[6px_6px_0_#000]`.
- **Buttons, Inputs, Dropdowns, and Toasts:** `3px solid #000` border + `shadow-[4px_4px_0_#000]`.
- **Badges, Avatars, and Chips:** `3px solid #000` border (no shadow or subtle `2px 2px 0 #000`).
- **Interactive Hover / Press:** Buttons translate `2px` down and `2px` right (`hover:translate-x-[2px] hover:translate-y-[2px]`) while shrinking their shadow to `2px 2px 0 #000`.

## Shapes

Sharp, mechanical corners with a **4px maximum radius** (`rounded-sm` / `rounded`). Avatars may use `rounded-full` (or `rounded-sm` square blocks) with a 3px black border.

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 4px
  md: 4px
  lg: 4px
  full: 9999px
```

## Motion & Micro-interaction

Snappy, mechanical state transitions that mimic pressing physical blocks. Only `transform`, `box-shadow`, and background colors animate.

```yaml
motion:
  press:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  modal-enter:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

- **Tone:** Friendly, bold, and a bit playful ("WRITE TOGETHER. LIVE.").
- **Capitalisation:** Bold uppercase for headings, navigation links, role badges, status chips, and primary buttons; sentence case for document content, helper text, and error messages.
- **Clarity:** Direct, action-oriented labels (`+ NEW DOCUMENT`, `CREATE ACCOUNT`, `ALL CHANGES SAVED`, `SHARE`). Error messages explain what happened clearly in plain language.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
