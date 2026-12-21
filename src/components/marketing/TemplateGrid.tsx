"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Template } from "@/lib/templates";

interface Props {
  templates: Template[];
  categories: string[];
  limit?: number;
}

export default function TemplateGrid({ templates, categories, limit }: Props) {
  const [active, setActive] = useState("All Templates");

  const filtered =
    active === "All Templates" ? templates : templates.filter((t) => t.category === active);
  const shown = limit ? filtered.slice(0, limit) : filtered;

  return (
    <div>
      <div className="min-h-[58px] text-center">
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`rounded-full px-4 py-2 font-jost text-[12.5px] transition-colors ${
                active === cat
                  ? "bg-maroon text-white"
                  : "border border-ink/10 text-ink/60 hover:border-maroon/30 hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((template) => (
          <article
            key={template.id}
            className="group relative flex flex-col overflow-hidden rounded-[14px] bg-white shadow-[0_1px_2px_rgba(58,46,56,.05)] transition-all duration-500 ease-[cubic-bezier(.22,.61,.36,1)] hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-34px_rgba(58,46,56,.5)]"
          >
            <div className="relative">
              <div className="relative grid h-[343px] justify-items-center overflow-hidden bg-gradient-to-b from-[#FBF0F3] to-[#F3DDE4] px-6 pt-7">
                <span className="absolute left-3.5 top-3.5 z-[4] rounded-full bg-gradient-to-r from-[#E2BC6C] to-[#C99C36] px-2.5 py-[5px] font-jost text-[9px] font-medium uppercase tracking-[0.16em] text-ink">
                  {template.category}
                </span>
                {template.isNew && (
                  <span className="absolute right-3.5 top-3.5 z-[4] rounded-full bg-gradient-to-r from-[#E87B9B] to-[#D4567A] px-2.5 py-[5px] font-jost text-[9px] font-medium uppercase tracking-[0.16em] text-white">
                    New
                  </span>
                )}
                <div
                  className="relative w-[180px] self-start drop-shadow-[0_14px_18px_rgba(58,46,56,.28)]"
                  style={{ aspectRatio: "711 / 1440" }}
                >
                  <div
                    className="absolute overflow-hidden bg-white"
                    style={{
                      left: "5.34%",
                      top: "2.15%",
                      width: "89.17%",
                      height: "95.56%",
                      borderRadius: "11.36% / 5.23%",
                    }}
                  >
                    <Image
                      src={template.previewImage}
                      alt={`${template.name} invitation preview`}
                      width={360}
                      height={720}
                      className="min-h-full w-full origin-top object-cover object-top transition-transform duration-[2600ms] ease-out group-hover:-translate-y-[26%]"
                    />
                  </div>
                  <Image
                    src="/image/mobile.webp"
                    alt=""
                    width={711}
                    height={1440}
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full select-none"
                  />
                </div>
              </div>
              <Link
                href={`/templates/${template.id}`}
                className="absolute bottom-3.5 right-3 z-[5] inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 font-jost text-[11px] text-ink shadow-[0_6px_16px_-6px_rgba(58,46,56,.4)] transition-transform duration-[400ms] hover:-translate-y-0.5"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-3 w-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                Preview
              </Link>
            </div>

            <div className="flex flex-1 flex-col justify-between px-[18px] pb-5 pt-[18px]">
              <div>
                <h3 className="flex items-center justify-between gap-3 font-marcellus text-[18px] text-ink">
                  {template.name}
                  <span className="flex shrink-0 gap-1">
                    {template.colors.map((color, i) => (
                      <i
                        key={i}
                        className="block h-2 w-2 rounded-full"
                        style={{ background: color }}
                      />
                    ))}
                  </span>
                </h3>
                <p className="mt-[7px] line-clamp-2 font-jost text-[12.5px] leading-[1.55] text-ink/60">
                  {template.description}
                </p>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {template.features.map((feature) => (
                    <span
                      key={feature}
                      className="rounded-[5px] border border-ink/5 bg-[#FAF4EE] px-2.5 py-[5px] font-jost text-[10.5px] text-ink/60"
                    >
                      <span className="text-sage">✓</span> {feature}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex gap-2.5">
                <Link
                  href={`/templates/${template.id}`}
                  className="iv-btn iv-btn-ghost flex-1 justify-center px-3.5 py-[11px] text-[12.5px]"
                >
                  <span>Live demo</span>
                </Link>
                <Link
                  href={`/register?template=${template.id}`}
                  className="iv-btn iv-btn-fill flex-1 justify-center px-3.5 py-[11px] text-[12.5px]"
                >
                  <span>Use theme</span>
                  <span className="iv-arw relative z-[2]">→</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="py-12 text-center font-jost text-ink/50">
          No templates found in this category yet.
        </div>
      )}
    </div>
  );
}
