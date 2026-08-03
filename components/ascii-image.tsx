"use client"

import { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"

// long ramp = finer tonal gradation than a short 10-char ramp
const RAMP =
  " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"

// width:height ratio of a monospace glyph cell, used both to keep the
// sampled grid proportional to the source image and to size canvas cells.
const CHAR_ASPECT = 0.6

interface Cell {
  ch: string
  color: string
}

function rgbToHsl(r: number, g: number, b: number) {
  const rr = r / 255
  const gg = g / 255
  const bb = b / 255
  const max = Math.max(rr, gg, bb)
  const min = Math.min(rr, gg, bb)
  let h = 0
  let s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rr:
        h = (gg - bb) / d + (gg < bb ? 6 : 0)
        break
      case gg:
        h = (bb - rr) / d + 2
        break
      default:
        h = (rr - gg) / d + 4
    }
    h /= 6
  }
  return [h, s, l] as const
}

function hueToRgb(p: number, q: number, t: number) {
  let tt = t
  if (tt < 0) tt += 1
  if (tt > 1) tt -= 1
  if (tt < 1 / 6) return p + (q - p) * 6 * tt
  if (tt < 1 / 2) return q
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
  return p
}

function hslToRgb(h: number, s: number, l: number) {
  if (s === 0) {
    const v = Math.round(l * 255)
    return [v, v, v] as const
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return [
    Math.round(hueToRgb(p, q, h + 1 / 3) * 255),
    Math.round(hueToRgb(p, q, h) * 255),
    Math.round(hueToRgb(p, q, h - 1 / 3) * 255),
  ] as const
}

/**
 * Push saturation for colorfulness, and lift shadows via gamma so backlit/dark
 * areas (like a face against a bright sky) stay visible instead of crushing to
 * near-black silhouettes.
 */
function vividize(r: number, g: number, b: number, satBoost = 1.5, gamma = 0.62) {
  const [h, s, l] = rgbToHsl(r, g, b)
  const boostedS = Math.min(1, s * satBoost)
  const boostedL = Math.min(1, Math.max(0, Math.pow(l, gamma)))
  return hslToRgb(h, boostedS, boostedL)
}

interface Crop {
  x: number
  y: number
  width: number
  height: number
}

function sampleToGrid(img: HTMLImageElement, cols: number, isDark: boolean, crop: Crop): Cell[][] {
  const sx = crop.x * img.width
  const sy = crop.y * img.height
  const sWidth = crop.width * img.width
  const sHeight = crop.height * img.height
  const rows = Math.max(1, Math.round(cols * (sHeight / sWidth) * CHAR_ASPECT))

  const canvas = document.createElement("canvas")
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext("2d")
  if (!ctx) return []

  ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, cols, rows)
  const { data } = ctx.getImageData(0, 0, cols, rows)

  const grid: Cell[][] = []
  for (let y = 0; y < rows; y++) {
    const row: Cell[] = []
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4
      const [r, g, b] = vividize(data[i], data[i + 1], data[i + 2])
      const brightness = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      // on a dark background, brighter pixels should map to denser (more
      // "lit up") glyphs; on a light background it's the reverse.
      const level = isDark ? brightness : 1 - brightness
      const charIndex = Math.min(RAMP.length - 1, Math.floor(level * RAMP.length))
      row.push({ ch: RAMP[charIndex], color: `rgb(${r},${g},${b})` })
    }
    grid.push(row)
  }
  return grid
}

interface AsciiImageProps {
  src: string
  alt: string
  cols?: number
  /** Crop rectangle as fractions (0-1) of the source image. Defaults to the full image. */
  crop?: Crop
  /** Sets the box's rendered width/aspect ratio (e.g. Tailwind width classes). The canvas fills it. */
  className?: string
}

const FULL_CROP: Crop = { x: 0, y: 0, width: 1, height: 1 }

export function AsciiImage({ src, alt, cols = 140, crop = FULL_CROP, className }: AsciiImageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gridRef = useRef<Cell[][] | null>(null)
  const [ready, setReady] = useState(false)
  const [width, setWidth] = useState(0)
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme !== "light"

  // Sample the image into a character/color grid whenever the source or theme changes.
  useEffect(() => {
    let cancelled = false
    setReady(false)
    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.src = src
    img.onload = () => {
      if (cancelled) return
      gridRef.current = sampleToGrid(img, cols, isDark, crop)
      setReady(true)
    }
    return () => {
      cancelled = true
    }
  }, [src, cols, isDark, crop])

  // Track the actual rendered width of the wrapper (driven by `className`) so the
  // canvas can size its buffer to match it exactly, instead of fighting it with CSS.
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (w) setWidth(w)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Paint the grid onto canvas, revealing a batch of rows per frame (cheap: canvas
  // painting, no per-cell DOM nodes) for a quick top-to-bottom decode effect.
  useEffect(() => {
    const grid = gridRef.current
    const canvas = canvasRef.current
    if (!ready || !grid || !canvas || grid.length === 0 || width <= 0) return

    const rows = grid.length
    const colsCount = grid[0].length
    const cellW = width / colsCount
    const cellH = cellW / CHAR_ASPECT
    const fontSize = cellH

    const dpr = window.devicePixelRatio || 1
    const displayHeight = rows * cellH
    canvas.width = width * dpr
    canvas.height = displayHeight * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${displayHeight}px`

    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, displayHeight)
    ctx.font = `${fontSize}px ui-monospace, "JetBrains Mono", monospace`
    ctx.textBaseline = "top"
    ctx.textAlign = "left"

    let cancelled = false
    const rowsPerFrame = Math.max(1, Math.ceil(rows / 36))
    let currentRow = 0

    const drawRows = (from: number, to: number) => {
      for (let y = from; y < to; y++) {
        const row = grid[y]
        for (let x = 0; x < row.length; x++) {
          ctx.fillStyle = row[x].color
          ctx.fillText(row[x].ch, x * cellW, y * cellH)
        }
      }
    }

    const step = () => {
      if (cancelled) return
      const next = Math.min(rows, currentRow + rowsPerFrame)
      drawRows(currentRow, next)
      currentRow = next
      if (currentRow < rows) {
        requestAnimationFrame(step)
      }
    }
    requestAnimationFrame(step)

    return () => {
      cancelled = true
    }
  }, [ready, width])

  return (
    <div ref={containerRef} className={className}>
      <canvas ref={canvasRef} role="img" aria-label={alt} className="select-none block w-full h-auto" />
    </div>
  )
}
