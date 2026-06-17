"use client";

import React, { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Fade from "embla-carousel-fade";
import { HeroSlide } from "@/generated/client";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Microscope } from "lucide-react";

interface HeroCarouselProps {
  slides: HeroSlide[];
}

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, duration: 40 },
    [Autoplay({ delay: 6000, stopOnInteraction: false }), Fade()]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    setScrollSnaps(emblaApi.scrollSnapList());
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  if (slides.length === 0) return null;

  return (
    <section className="relative h-[85vh] min-h-[750px] w-full overflow-hidden bg-[#F9FAFB]">
      <div className="h-full w-full" ref={emblaRef}>
        <div className="flex h-full">
          {slides.map((slide, index) => (
            <div 
              key={slide.id} 
              className="flex-[0_0_100%] min-w-0 h-full relative"
            >
              {/* Dynamic Mobile Background (Hidden on Desktop) */}
              <div className="absolute inset-0 lg:hidden">
                 <Image
                    src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,f_auto,q_auto,w_1000/${slide.cloudinaryId}`}
                    alt={slide.title || "SabiWaka Hero"}
                    fill
                    priority={index === 0}
                    className="object-cover"
                 />
                 <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
              </div>

              <div className="container h-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center px-8 lg:px-12 relative z-10">
                {/* Content Side */}
                <div className="space-y-8 z-20 animate-in fade-in slide-in-from-left-8 duration-1000 max-w-xl lg:pt-0 pt-20">
                  <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.25em]">
                    <Microscope className="w-4 h-4" />
                    <span>Clinical Batch Protocol</span>
                  </div>
                  
                  {slide.title && (
                      <h1 className="text-4xl md:text-6xl lg:text-8xl font-black tracking-tight text-foreground leading-[0.95] md:leading-[0.9] uppercase break-normal">
                        {slide.title.split(' ').map((word: string, i: number) => (
                           <span key={i} className={i % 2 === 1 ? "text-primary italic block" : "block"}>{word} </span>
                        ))}
                      </h1>
                  )}
                  
                  {slide.subtitle && (
                      <p className="text-lg md:text-xl text-muted-foreground max-w-lg leading-relaxed font-medium">
                        {slide.subtitle}
                      </p>
                  )}
                  
                  {slide.ctaText && slide.ctaLink && (
                      <div className="pt-4">
                        <Link href={slide.ctaLink}>
                          <Button size="xl" className="w-full sm:w-auto px-16 rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest h-16 hover:bg-foreground hover:text-background transition-all">
                            {slide.ctaText}
                          </Button>
                        </Link>
                      </div>
                  )}
                </div>

                {/* Imagery Side (Desktop Only) */}
                <div className="relative h-[90%] w-full hidden lg:flex items-center justify-end group pl-20 transition-all duration-1000 animate-in slide-in-from-right-20">
                  {/* Floating Laboratory Card */}
                  <div className="absolute left-0 top-1/4 z-30 p-6 rounded-[2rem] bg-white/80 backdrop-blur-xl border border-white/50 shadow-2xl animate-in fade-in slide-in-from-right-12 duration-1000 delay-300 max-w-[240px] group-hover:-translate-y-4 transition-transform duration-700">
                    <div className="flex items-center gap-3 mb-4">
                         <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Microscope className="w-5 h-5 text-primary" />
                         </div>
                         <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                                {(slide as any).floatingLabel || "Lab-Verified"}
                            </span>
                            <span className="text-[9px] text-muted-foreground font-bold">
                                {(slide as any).floatingMetadata || "Protocol #14-B"}
                            </span>
                         </div>
                    </div>
                    <p className="text-xs font-bold leading-relaxed text-foreground/80 mb-4 italic">
                        "{(slide as any).floatingText || "Tertiary-phase extraction methodology ensures maximum bioactive efficacy."}"
                    </p>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full w-4/5 bg-primary rounded-full animate-pulse" />
                    </div>
                  </div>

                  {/* Main Image Container */}
                  <div className="relative h-full w-[90%] rounded-[4rem] overflow-hidden border border-subtle bg-white shadow-2xl transition-all duration-700 group-hover:scale-[1.01] group-hover:rotate-1">
                    <Image
                      src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,f_auto,q_auto,w_1200/${slide.cloudinaryId}`}
                      alt={slide.title || "SabiWaka Hero"}
                      fill
                      priority={index === 0}
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                  </div>
                  
                  {/* Secondary background shape */}
                  <div className="absolute -right-12 -bottom-12 w-full h-full bg-primary/5 rounded-[4rem] -z-10 translate-x-4 translate-y-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modern Navigation Elements - Now on the Right */}
      {slides.length > 1 && (
        <div className="container relative h-0">
            <div className="absolute bottom-12 right-8 lg:right-12 z-30 flex items-center gap-12">
                {/* Visual Pager */}
                <div className="flex gap-2">
                    {scrollSnaps.map((_, index) => (
                        <button
                            key={index}
                            className={cn(
                                "h-1 rounded-full transition-all duration-500",
                                selectedIndex === index ? "w-12 bg-primary" : "w-6 bg-muted hover:bg-primary/40"
                            )}
                            onClick={() => scrollTo(index)}
                        />
                    ))}
                </div>
                
                {/* Controls */}
                <div className="flex gap-2">
                    <button
                        className="h-12 w-12 rounded-2xl border border-subtle bg-background/50 backdrop-blur-md flex items-center justify-center text-foreground hover:bg-primary hover:text-white transition-all shadow-sm group/btn"
                        onClick={scrollPrev}
                        aria-label="Previous slide"
                    >
                        <ChevronLeft className="h-5 w-5 group-hover/btn:-translate-x-0.5 transition-transform" />
                    </button>
                    <button
                        className="h-12 w-12 rounded-2xl border border-subtle bg-background/50 backdrop-blur-md flex items-center justify-center text-foreground hover:bg-primary hover:text-white transition-all shadow-sm group/btn"
                        onClick={scrollNext}
                        aria-label="Next slide"
                    >
                        <ChevronRight className="h-5 w-5 group-hover/btn:translate-x-0.5 transition-transform" />
                    </button>
                </div>
            </div>
        </div>
      )}
    </section>
  );
}
