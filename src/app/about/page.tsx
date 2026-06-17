import Image from "next/image";
import {
  Beaker,
  Brain,
  FlaskConical,
  Globe2,
  HeartPulse,
  Leaf,
  Microscope,
  Network,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { organizationContacts } from "@/lib/contact";

const leadership = [
  {
    name: "Dr. Taghogho Von Apochi",
    role: "President, US & European Markets",
    note: "Also known as Dr. Von Apochi",
    bio: "A renowned geneticist, clinical trial expert, preventive medicine specialist, and clinical care strategist with global experience in formulation science, pharmacokinetics, safety evaluation, disease prevention, product development, and regulatory strategy.",
    accent: "Genetics & Clinical Strategy",
  },
  {
    name: "Noella Etoma Apochi",
    role: "Vice President, Nigeria - Sales & Operations",
    bio: "A seasoned botanist and public eHealth expert with over 20 years of experience in medical product sales and healthcare operations across Africa, clinical care consulting, public health strategy, and research support.",
    accent: "Botanical Science & Operations",
  },
  {
    name: "Dr. Tega Ohwo",
    role: "Director, Clinical Research",
    bio: "A distinguished physician and clinical research leader with decades of experience in patient care, research design, and clinical oversight, strengthening SabiWaka Natural's evidence-based innovation and clinical integrity.",
    accent: "Clinical Oversight",
  },
  {
    name: "Dr. Tom Bradley",
    role: "Director, US Clinical Trials",
    bio: "A respected clinical trial and research expert with extensive experience managing and overseeing trials in the United States, supporting compliance with FDA, GCP, and international regulatory standards.",
    accent: "US Trials & Compliance",
  },
  {
    name: "Rahfene Ekuma",
    role: "Director, Nigerian Operations",
    bio: "A marine biology scientist, operations leader, project manager, and administrative professional driving execution, operational excellence, and scalable growth across Nigerian and regional markets.",
    accent: "Regional Execution",
  },
];

const domains = [
  "Development and global sales of premium natural supplements",
  "Clinical care coordination and preventive health support",
  "Clinical trials and research collaboration",
  "Scientific formulation and safety-driven product innovation",
  "Global health education and research partnerships",
];

const values = [
  "Evidence-based formulation",
  "Clinical safety and quality standards",
  "Global research collaboration",
  "Ethical sourcing and innovation",
  "Long-term preventive health impact",
];

const products = [
  {
    name: "Cell-Treat Natural\u00ae\u2122",
    description:
      "A flagship trademarked formulation designed to support cellular health, immune balance, and overall vitality.",
  },
  {
    name: "Cell-Treat Natural\u00ae\u2122 Kids",
    description:
      "A child-focused extension developed with the same attention to safety, usability, and wellness support.",
  },
  {
    name: "SabiWaka Natural\u00ae MALE",
    description: "Targeted male vitality and wellness support.",
  },
  {
    name: "SabiWaka\u00ae Turmeric-Ginger",
    description: "An advanced anti-inflammatory botanical blend.",
  },
  {
    name: "SabiWaka\u00ae Vitamin C",
    description: "Immune and antioxidant support.",
  },
  {
    name: "SabiWaka\u00ae Olive Leaf",
    description: "Cardiovascular and immune health support.",
  },
  {
    name: "SabiWaka\u00ae Chlorophyll",
    description: "Detoxification and cellular oxygenation support.",
  },
];

export default function AboutPage() {
  const { email, offices } = organizationContacts;

  return (
    <div className="flex flex-col gap-24 pb-24">
      <section className="relative min-h-[82vh] overflow-hidden border-b border-subtle bg-[#f8faf8]">
        <Image
          src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?q=80&w=2600&auto=format&fit=crop"
          alt="Botanical and clinical research workspace"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/45" />
        <div className="container relative z-10 grid min-h-[82vh] items-center px-4 py-20 lg:grid-cols-[1.15fr_0.85fr] gap-12">
          <div className="max-w-4xl space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary">
              <Sparkles className="h-3 w-3" />
              <span>A Global Wellness, Science, and Innovation Brand</span>
            </div>
            <div className="space-y-6">
              <h1 className="text-5xl font-black uppercase leading-[0.95] tracking-tight text-foreground md:text-7xl">
                SabiWaka Natural{"\u00ae"}
              </h1>
              <p className="max-w-3xl text-xl font-medium leading-relaxed text-muted-foreground">
                A world-class health and wellness company delivering premium
                natural supplements, clinical care coordination, and advanced
                clinical research solutions across global markets.
              </p>
              <p className="max-w-3xl text-muted-foreground leading-relaxed">
                Rooted in science, guided by clinical expertise, and inspired by
                nature, SabiWaka Natural{"\u00ae"} bridges traditional botanical
                wisdom with modern genetic science, preventive medicine, and
                clinical research excellence.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-subtle bg-white/80 p-6 shadow-2xl shadow-primary/10 backdrop-blur">
            <div className="grid gap-4">
              {[
                ["United States", "US and European market leadership"],
                ["Africa", "Operations, sales, and clinical care support"],
                ["Global Partners", "Research, education, and innovation"],
              ].map(([label, text]) => (
                <div key={label} className="flex gap-4 border-b border-subtle pb-4 last:border-0 last:pb-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <Globe2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold uppercase tracking-tight">{label}</h3>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container px-4">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="space-y-5">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Leaf className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-4xl font-black uppercase tracking-tight">
              Science-Driven Wellness. Nature-Inspired Care.
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Our mission is simple yet bold: to improve human health globally
              through safe, effective, and evidence-driven natural solutions.
              We serve consumers, healthcare professionals, research
              institutions, and global partners across the United States,
              Europe, Africa, and emerging markets.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              At SabiWaka Natural{"\u00ae"}, genetics, preventive medicine,
              clinical research, and botanical science work together to create
              supplements and health solutions with real-world clinical purpose.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {values.map((value) => (
              <div key={value} className="rounded-lg border border-subtle bg-muted/10 p-5">
                <ShieldCheck className="mb-4 h-5 w-5 text-primary" />
                <p className="font-bold leading-snug">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/30 py-24">
        <div className="container px-4">
          <div className="mb-12 max-w-3xl space-y-4">
            <p className="text-sm font-bold uppercase tracking-widest text-primary">
              Global Leadership & Executive Team
            </p>
            <h2 className="text-4xl font-black uppercase tracking-tight">
              Clinical, Botanical, and Operational Leadership
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              SabiWaka Natural{"\u00ae"} is led by an international team with
              decades of combined experience across genetics, clinical trials,
              preventive medicine, public health, operations, and research
              management.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {leadership.map((leader) => (
              <article
                key={leader.name}
                className="rounded-lg border border-subtle bg-background p-6"
              >
                <p className="mb-5 text-[10px] font-bold uppercase tracking-widest text-primary">
                  {leader.accent}
                </p>
                <h3 className="text-xl font-black tracking-tight">{leader.name}</h3>
                <p className="mt-1 text-sm font-semibold text-foreground/70">
                  {leader.role}
                </p>
                {leader.note && (
                  <p className="mt-1 text-xs italic text-muted-foreground">
                    {leader.note}
                  </p>
                )}
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                  {leader.bio}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container px-4">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <Network className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-4xl font-black uppercase tracking-tight">
                What We Do
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                SabiWaka Natural{"\u00ae"} operates across multiple integrated
                domains, connecting natural-product innovation with clinical
                care, education, and research collaboration.
              </p>
            </div>
            <div className="space-y-3">
              {domains.map((domain) => (
                <div key={domain} className="flex gap-4 rounded-lg border border-subtle p-4">
                  <Beaker className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <p className="font-medium text-muted-foreground">{domain}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative min-h-[520px] overflow-hidden rounded-2xl border border-subtle bg-foreground p-8 text-background">
            <Image
              src="https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=2600&auto=format&fit=crop"
              alt="Clinical research laboratory"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/70 to-foreground/20" />
            <div className="relative z-10 flex h-full flex-col justify-end space-y-6">
              <FlaskConical className="h-10 w-10 text-primary" />
              <div className="space-y-3">
                <h3 className="text-3xl font-black uppercase tracking-tight">
                  Proud Partner of TCPR Institute International
                </h3>
                <p className="text-sm leading-relaxed text-background/70">
                  A subsidiary of Taghogho Cybernetics and PR LLC, a United
                  States-based global organization advancing science, education,
                  and innovation worldwide.
                </p>
                <a
                  href="https://www.tcprinstitute.com"
                  className="inline-flex text-sm font-bold uppercase tracking-widest text-primary hover:text-background"
                >
                  www.tcprinstitute.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-primary/5 py-24">
        <div className="container px-4">
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl space-y-4">
              <p className="text-sm font-bold uppercase tracking-widest text-primary">
                Our Flagship Brands & Products
              </p>
              <h2 className="text-4xl font-black uppercase tracking-tight">
                Formulations Built for Global Usability
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Each product is developed with a focus on scientific rationale,
                botanical quality, safety, and global usability.
              </p>
            </div>
            <div className="flex gap-3 text-primary">
              <HeartPulse className="h-6 w-6" />
              <Brain className="h-6 w-6" />
              <Microscope className="h-6 w-6" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <article key={product.name} className="rounded-lg border border-subtle bg-background p-6">
                <h3 className="font-black tracking-tight">{product.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {product.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container px-4">
        <div className="grid gap-10 rounded-2xl border border-subtle bg-muted/10 p-8 md:p-10 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-4">
            <Globe2 className="h-8 w-8 text-primary" />
            <h2 className="text-3xl font-black uppercase tracking-tight">
              A Truly Global Brand
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              SabiWaka Natural{"\u00ae"} operates with a global mindset,
              ensuring accessibility, cultural relevance, and regulatory
              awareness across continents. Our work supports individuals,
              families, clinicians, researchers, and institutions seeking
              natural solutions grounded in real science.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                label: offices.unitedStates.label,
                lines: [
                  ...offices.unitedStates.address,
                  `Phone: ${offices.unitedStates.phone}`,
                ],
              },
              {
                label: offices.nigeria.label,
                lines: [
                  ...offices.nigeria.address,
                  `Phone: ${offices.nigeria.phone}`,
                ],
              },
            ].map((office) => (
              <div key={office.label} className="rounded-lg bg-background p-5">
                <h3 className="font-bold uppercase tracking-tight">{office.label}</h3>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  {office.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            <div className="rounded-lg bg-background p-5 sm:col-span-2">
              <h3 className="font-bold uppercase tracking-tight">Contact</h3>
              <p className="mt-3 text-sm text-muted-foreground">{email}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container px-4 text-center">
        <p className="mx-auto max-w-4xl text-3xl font-black uppercase leading-tight tracking-tight md:text-5xl">
          SabiWaka Natural{"\u00ae"}
          <span className="block text-primary">
            Science-Driven. Nature-Inspired. Globally Trusted.
          </span>
        </p>
      </section>
    </div>
  );
}
