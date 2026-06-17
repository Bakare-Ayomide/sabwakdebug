import { HeroCarousel } from "@/components/home/hero-carousel";
import { getHeroSlides } from "@/app/actions/hero";
import { FeaturedProducts } from "@/components/home/featured-products";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Beaker, ShieldCheck, Truck, ArrowRight, Stethoscope, Video, Calendar } from "lucide-react";

export default async function Home() {
  const slides = await getHeroSlides();

  return (
    <div className="flex flex-col gap-10 pb-20">
      {/* Hero Section */}
      {slides.length > 0 ? (
        <HeroCarousel slides={slides} />
      ) : (
        <section className="relative min-h-[85vh] flex items-center bg-[#F9FAFB] overflow-hidden">
          {/* Mobile Background Imagery (Fallback) */}
          <div className="absolute inset-0 lg:hidden">
            <Image
              src="/premium_supplement_hero.png"
              alt="SabiWaka Hero Fallback"
              fill
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
          </div>

          <div className="container px-4 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
            <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000 lg:pt-0 pt-20">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-[0.2em]">
                <ShieldCheck className="w-4 h-4" />
                <span>Synchronized Health Protocol</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl lg:text-8xl font-black tracking-tight text-foreground leading-[0.95] md:leading-[0.9] uppercase break-normal">
                Molecular <br />
                <span className="text-primary italic">Purity.</span> <br />
                Clinical Edge.
              </h1>
              
              <p className="text-lg text-muted-foreground max-w-xl leading-relaxed font-medium">
                SabiWaka bridges the gap between biotechnology and daily wellness. 
                Pharmaceutical-grade supplements formulated for optimized human performance.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-5 pt-2">
                <Link href="/products">
                  <Button size="xl" className="w-full sm:w-auto px-14 rounded-2xl shadow-2xl shadow-primary/20 font-black uppercase tracking-widest h-16 hover:bg-foreground hover:text-background transition-all">
                    Shop The Series
                  </Button>
                </Link>
                <Link href="/about">
                  <Button size="xl" variant="outline" className="w-full sm:w-auto px-14 rounded-2xl border-subtle font-black uppercase tracking-widest h-16 hover:bg-muted transition-all">
                    The Science
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-10 pt-4 w-fit animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500">
                 <div className="flex flex-col">
                    <span className="text-3xl font-black tracking-tighter text-foreground">99.9%</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary mt-1">Batch Purity</span>
                 </div>
                 <div className="w-px h-10 bg-primary/20" />
                 <div className="flex flex-col">
                    <span className="text-3xl font-black tracking-tighter text-foreground">2026</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary mt-1">Research Sync</span>
                 </div>
              </div>
            </div>

            <div className="relative h-[580px] w-full hidden lg:block animate-in fade-in zoom-in duration-1000 delay-300">
               <div className="absolute inset-0 bg-primary/5 rounded-[4rem] -rotate-3 scale-95" />
               <div className="relative h-full w-full rounded-[3rem] overflow-hidden border border-subtle bg-white shadow-2xl">
                 <Image
                   src="/premium_supplement_hero.png"
                   alt="Premium Clinical Supplement"
                   fill
                   sizes="(max-width: 1024px) 100vw, 50vw"
                   className="object-cover"
                   priority
                 />
               </div>
               
               {/* Floating Engagement Element */}
               <div className="absolute -bottom-6 -left-6 bg-background border border-subtle p-5 rounded-3xl shadow-2xl max-w-[220px] animate-bounce-subtle">
                  <div className="flex items-center gap-3 mb-2">
                     <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                     <span className="text-[10px] font-black uppercase tracking-widest">In Stock</span>
                  </div>
                  <p className="text-[10px] font-bold leading-relaxed">
                     Series-01 Bio-Extraction is now available for direct clinic sync.
                  </p>
               </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Products Section */}
      <FeaturedProducts />

      {/* Features Section */}
      <section className="container px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Beaker,
              title: "Clinical Formulation",
              desc: "Every product is based on peer-reviewed clinical research and patented biotechnology."
            },
            {
              icon: ShieldCheck,
              title: "Verified Purity",
              desc: "Third-party tested for purity, potency, and safety. Certificate of Analysis available for every batch."
            },
            {
              icon: Truck,
              title: "Express Delivery",
              desc: "Fast, temperature-controlled shipping to ensure product integrity from our warehouse to your door."
            }
          ].map((feature, i) => (
            <div key={i} className="p-8 rounded-2xl bg-muted/50 border border-border group hover:border-primary/50 transition-all duration-300">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
      {/* Consultation Section */}
      <section className="container px-4">
        <div className="relative rounded-[3rem] overflow-hidden bg-foreground text-background p-8 md:p-16 border border-subtle">
          <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/10 blur-[120px] -z-10" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-primary/20 border border-primary/30 text-primary text-[10px] font-black uppercase tracking-[0.2em]">
                <Stethoscope className="w-4 h-4" />
                <span>Clinical Consultations</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-[0.95] uppercase">
                Expert <br />
                <span className="text-primary">Clinical</span> <br />
                Guidance.
              </h2>
              <p className="text-lg text-background/60 leading-relaxed font-medium max-w-md">
                Connect with our network of certified oncologists, nutritionists, and biotechnology specialists for personalized health protocols.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <Video className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm uppercase tracking-tight">Tele-Health</h4>
                    <p className="text-xs text-background/40 mt-1">High-definition video consultations from anywhere.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm uppercase tracking-tight">Rapid Booking</h4>
                    <p className="text-xs text-background/40 mt-1">Instant scheduling with our global specialist network.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <Link href="/consultations">
                  <Button size="xl" className="rounded-2xl px-10 font-black uppercase tracking-widest h-14 bg-primary text-primary-foreground hover:bg-white hover:text-foreground transition-all">
                    Book a Specialist
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative h-[400px] rounded-3xl overflow-hidden border border-white/10 group">
              <Image
                src="/biotech_lab_hero.png"
                alt="Expert Consultation"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-transparent" />
              <div className="absolute bottom-8 left-8 right-8">
                 <div className="p-6 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10">
                    <div className="flex items-center gap-4 mb-4">
                       <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border border-primary/40">
                          <ShieldCheck className="w-6 h-6 text-primary" />
                       </div>
                       <div>
                          <p className="text-xs font-black uppercase tracking-widest text-primary">Verified Specialists</p>
                          <p className="text-sm font-bold">Clinical Protocol Sync</p>
                       </div>
                    </div>
                    <p className="text-xs text-background/60 leading-relaxed italic">
                      "Our consultants ensure that your supplementation protocol is molecularly aligned with your specific health profile."
                    </p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Quote */}
      <section className="bg-primary/5 py-24">
        <div className="container px-4 text-center">
          <blockquote className="max-w-3xl mx-auto space-y-8">
            <p className="text-2xl md:text-3xl font-medium italic text-foreground leading-tight">
              &ldquo;At SabiWaka Natural, we combine the wisdom of nature with the discipline of science. Every formulation is guided by evidence, quality, and a commitment to improving lives through innovative wellness solutions.&rdquo;
            </p>
            <cite className="flex flex-col items-center not-italic">
              <span className="font-bold text-lg">Dr. Von Apochi</span>
              <span className="text-sm text-muted-foreground uppercase tracking-widest mt-1">Chief Executive Officer</span>
            </cite>
          </blockquote>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container px-4">
        <div className="relative rounded-3xl overflow-hidden bg-primary px-8 py-16 md:px-16 md:py-24 text-primary-foreground text-center">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
          <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to optimize your health?</h2>
          <p className="text-primary-foreground/80 text-lg mb-10 max-w-xl mx-auto">
            Join thousands of health-conscious individuals who trust SabiWaka for their daily nutritional needs.
          </p>
          <Link href="/products">
            <Button size="xl" variant="secondary" className="font-bold">
              Explore Our Catalog
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
