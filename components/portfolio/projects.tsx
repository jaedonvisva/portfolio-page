"use client"

import { ArrowUpRight } from "lucide-react"
import { useState } from "react"

interface Project {
  name: string
  description: string
  href?: string
}

const projects: Project[] = [
  {
    name: "Blotter",
    description: "Catches an AI trading agent's false reports and unsent orders by checking it against the real exchange account",
    href: "https://github.com/jaedonvisva/blotter",
  },
  {
    name: "CUDA Snake RL",
    description: "Custom CUDA environment and GPU-resident PPO pipeline, about 1,000x faster than the Python reference",
  },
  {
    name: "autgrad",
    description: "Autodiff engine and a tiny transformer built from scratch in NumPy, gradients matched to PyTorch",
    href: "https://github.com/jaedonvisva/autgrad",
  },
  {
    name: "plnr",
    description: "Read-only LLM agent and Discord assistant for Waterloo's LEARN, with deadline reminders",
    href: "https://github.com/jaedonvisva/plnr",
  },
  {
    name: "WatMarket",
    description: "Prediction market for the University of Waterloo",
    href: "https://watmarket.ca",
  },
]

export function Projects() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  return (
    <section>
      <h2 className="text-sm font-mono uppercase tracking-[0.12em] text-muted-foreground mb-6 md:mb-8">
        Projects
      </h2>
      <div className="-my-2.5" onMouseLeave={() => setHoveredIndex(null)}>
        {projects.map((project, i) => {
          const isDimmed = hoveredIndex !== null && hoveredIndex !== i

          return (
            <div
              key={project.name}
              style={{
                opacity: isDimmed ? 0.4 : 1,
                transition: "opacity 0.25s ease",
              }}
              onMouseEnter={() => setHoveredIndex(i)}
            >
              {project.href ? (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-no-cursor
                  className="group flex gap-3.5 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-base md:text-lg font-medium text-foreground">
                        {project.name}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity mt-[3px]" aria-hidden="true" />
                    </div>
                    <p className="text-base text-muted-foreground leading-relaxed mt-0.5">
                      {project.description}
                    </p>
                  </div>
                </a>
              ) : (
                <div className="flex gap-3.5 py-2.5">
                  <div className="min-w-0">
                    <span className="text-base md:text-lg font-medium text-foreground">
                      {project.name}
                    </span>
                    <p className="text-base text-muted-foreground leading-relaxed mt-0.5">
                      {project.description}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
