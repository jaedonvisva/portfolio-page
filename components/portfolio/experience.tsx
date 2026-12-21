"use client"

import { ArrowUpRight } from "lucide-react"
import { useState } from "react"

interface Role {
  company: string
  title: string
  description: string
  href?: string
  period: string
}

const roles: Role[] = [
  {
    company: "shopify",
    title: "ml engineer intern",
    description: "real-time ad bidding",
    href: "https://shopify.com",
    period: "F26",
  },
  {
    company: "berkeley street",
    title: "quant research intern",
    description: "crypto microstructure",
    href: "https://berkeleystreet.ai",
    period: "W26",
  },
  {
    company: "blackstone energy",
    title: "ml engineer intern",
    description: "energy demand forecasting",
    href: "https://www.blackstoneenergy.com",
    period: "S25",
  },
]

export function Experience() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  return (
    <section>
      <h2 className="text-sm font-mono uppercase tracking-[0.12em] text-muted-foreground mb-6 md:mb-8">
        Experience
      </h2>
      <ol className="-my-1.5" onMouseLeave={() => setHoveredIndex(null)}>
        {roles.map((role, i) => {
          const isDimmed = hoveredIndex !== null && hoveredIndex !== i
          const row = (
            <>
              <span className="text-sm font-mono text-muted-foreground/60 tabular-nums">
                {role.period}
              </span>
              <span className="text-base md:text-lg font-medium text-foreground truncate">
                {role.company}
              </span>
              <span className="col-start-2 md:col-start-3 flex items-baseline justify-between gap-3 text-base text-muted-foreground">
                <span>
                  {role.title}
                  <span className="text-muted-foreground/40 select-none">{" · "}</span>
                  {role.description}
                </span>
                {role.href && (
                  <ArrowUpRight
                    className="w-4 h-4 shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-hidden="true"
                  />
                )}
              </span>
            </>
          )
          const rowClass =
            "group grid grid-cols-[3rem_1fr] md:grid-cols-[3rem_11rem_1fr] items-baseline gap-x-3 py-1.5"

          return (
            <li
              key={role.company}
              style={{ opacity: isDimmed ? 0.4 : 1, transition: "opacity 0.25s ease" }}
              onMouseEnter={() => setHoveredIndex(i)}
            >
              {role.href ? (
                <a href={role.href} target="_blank" rel="noopener noreferrer" data-no-cursor className={rowClass}>
                  {row}
                </a>
              ) : (
                <div className={rowClass}>{row}</div>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
