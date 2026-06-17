import { organizationContacts } from "@/lib/contact";

const sections = [
  {
    title: "About SabiWaka Natural\u00ae",
    body: [
      "SabiWaka Natural\u00ae is a global wellness and life-science brand operating as a subsidiary of SabiWaka Limited and SabiWaka USA. We provide information, products, and services related to dietary supplements, wellness education, clinical care coordination, research collaboration, and related offerings.",
    ],
  },
  {
    title: "Eligibility and Use",
    body: [
      "You must be at least 18 years old or the age of majority in your jurisdiction to use this Website. By using this Website, you represent that you meet this requirement and have the legal capacity to enter into these Terms.",
      "You agree to use the Website only for lawful purposes and in a manner consistent with applicable local, national, and international laws and regulations.",
    ],
  },
  {
    title: "Medical and Health Disclaimer",
    body: [
      "The information provided on this Website is for educational and informational purposes only and is not intended as medical advice, diagnosis, or treatment.",
    ],
    items: [
      "SabiWaka Natural\u00ae products are not intended to diagnose, treat, cure, or prevent any disease.",
      "Always consult a qualified healthcare professional before starting any supplement, treatment, or wellness program.",
      "Never disregard professional medical advice because of information obtained from this Website.",
    ],
    closing:
      "Your use of the Website and any reliance on its content is solely at your own risk.",
  },
  {
    title: "Products and Services",
    body: [
      "We make reasonable efforts to accurately describe our products and services. However, we do not guarantee that product descriptions, images, pricing, availability, or other content are complete, current, or error-free.",
      "We reserve the right to:",
    ],
    items: [
      "Modify or discontinue any product or service at any time",
      "Limit quantities available for purchase",
      "Refuse or cancel orders at our discretion",
    ],
    closing: "All purchases are subject to availability and confirmation.",
  },
  {
    title: "Orders, Payments, and Refunds",
    body: ["If the Website enables purchases:"],
    items: [
      "Prices are subject to change without notice",
      "Payment must be made in full at the time of purchase",
      "You are responsible for providing accurate billing and shipping information",
    ],
    closing:
      "Refunds, returns, or exchanges, if offered, are governed by our separate Refund and Return Policy, where applicable.",
  },
  {
    title: "Intellectual Property",
    body: [
      "All content on this Website, including but not limited to text, graphics, logos, trademarks, product names, images, videos, software, and designs, is the exclusive property of SabiWaka Natural\u00ae, its affiliates, or its licensors.",
      "You may not:",
    ],
    items: [
      "Copy, reproduce, distribute, modify, or exploit any content without prior written permission",
      "Use our trademarks or branding without authorization",
    ],
    closing: "Unauthorized use may result in legal action.",
  },
  {
    title: "User Content and Conduct",
    body: ["If you submit content such as reviews, comments, or inquiries:"],
    items: [
      "You grant SabiWaka Natural\u00ae a non-exclusive, royalty-free, worldwide license to use, display, and distribute such content",
      "You confirm that your content does not infringe on third-party rights or violate any law",
    ],
    closing: "We reserve the right to remove or restrict content at our discretion.",
  },
  {
    title: "Third-Party Links and Services",
    body: [
      "This Website may contain links to third-party websites or services. These are provided for convenience only.",
      "SabiWaka Natural\u00ae does not control or endorse third-party content and is not responsible for:",
    ],
    items: [
      "Third-party policies or practices",
      "Losses or damages arising from third-party interactions",
    ],
    closing: "Your use of third-party services is at your own risk.",
  },
  {
    title: "Privacy",
    body: [
      "Your use of the Website is also governed by our Privacy Policy, which explains how we collect, use, store, and protect personal information. By using the Website, you consent to our data practices as described in that policy.",
    ],
  },
  {
    title: "Limitation of Liability",
    body: [
      "To the fullest extent permitted by law, SabiWaka Natural\u00ae, its directors, officers, employees, partners, and affiliates shall not be liable for any direct, indirect, incidental, consequential, or punitive damages arising from:",
    ],
    items: [
      "Use or inability to use the Website",
      "Reliance on Website content",
      "Products or services purchased or accessed through the Website",
      "Unauthorized access to or alteration of your data",
    ],
    closing:
      "Some jurisdictions do not allow certain limitations, so parts of this section may not apply to you.",
  },
  {
    title: "Indemnification",
    body: [
      "You agree to indemnify and hold harmless SabiWaka Natural\u00ae, its affiliates, directors, officers, employees, and partners from any claims, damages, liabilities, costs, or expenses arising from:",
    ],
    items: [
      "Your use of the Website",
      "Your violation of these Terms",
      "Your infringement of any rights of a third party",
    ],
  },
  {
    title: "International Use",
    body: [
      "SabiWaka Natural\u00ae operates globally. You are responsible for ensuring that your use of the Website complies with laws and regulations applicable in your country or region.",
    ],
  },
  {
    title: "Termination",
    body: [
      "We reserve the right to suspend or terminate your access to the Website at any time, without notice, for any reason, including violation of these Terms.",
    ],
  },
  {
    title: "Changes to These Terms",
    body: [
      "We may update these Terms at any time. Changes will be effective upon posting on the Website. Continued use of the Website after changes constitutes acceptance of the revised Terms.",
    ],
  },
  {
    title: "Governing Law",
    body: [
      "These Terms shall be governed by and construed in accordance with the laws of the United States, without regard to conflict of law principles, unless otherwise required by applicable local law.",
    ],
  },
  {
    title: "Contact Information",
    body: ["For questions regarding these Terms, please contact us:"],
    contact: [
      {
        label: "SabiWaka Natural\u00ae",
        lines: [
          organizationContacts.offices.unitedStates.label,
          ...organizationContacts.offices.unitedStates.address,
          `Phone: ${organizationContacts.offices.unitedStates.phone}`,
        ],
      },
      {
        label: organizationContacts.offices.nigeria.label,
        lines: [
          ...organizationContacts.offices.nigeria.address,
          `Phone: ${organizationContacts.offices.nigeria.phone}`,
        ],
      },
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="flex flex-col gap-12 pb-24">
      <section className="py-20 border-b border-subtle bg-muted/10">
        <div className="container px-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Effective Date: December 2023
          </p>
          <h1 className="mt-3 text-4xl font-black uppercase tracking-tight">
            Terms and Conditions
          </h1>
          <p className="mt-4 max-w-3xl text-muted-foreground leading-relaxed">
            Welcome to SabiWaka Natural{"\u00ae"} (&quot;SabiWaka,&quot; &quot;we,&quot; &quot;us,&quot;
            or &quot;our&quot;). These Terms and Conditions (&quot;Terms&quot;) govern your
            access to and use of the SabiWaka Natural website, products,
            services, content, and related platforms (collectively, the
            &quot;Website&quot;).
          </p>
          <p className="mt-4 max-w-3xl text-muted-foreground leading-relaxed">
            By accessing or using this Website, you confirm that you have read,
            understood, and agreed to be bound by these Terms. If you do not
            agree, you must not use this Website.
          </p>
        </div>
      </section>

      <section className="container px-4">
        <div className="max-w-3xl space-y-12">
          {sections.map((section, index) => (
            <article key={section.title} className="space-y-4">
              <h2 className="flex items-start gap-3 text-xl font-bold uppercase tracking-tight">
                <span className="text-primary opacity-50">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{section.title}</span>
              </h2>

              {section.body?.map((paragraph) => (
                <p key={paragraph} className="text-muted-foreground leading-relaxed">
                  {paragraph}
                </p>
              ))}

              {section.items && (
                <ul className="list-disc space-y-2 pl-5 text-muted-foreground leading-relaxed">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              {section.contact && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.contact.map((office) => (
                    <div
                      key={office.label}
                      className="rounded-lg border border-subtle bg-muted/5 p-5"
                    >
                      <h3 className="font-semibold text-foreground">{office.label}</h3>
                      <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                        {office.lines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {section.closing && (
                <p className="text-muted-foreground leading-relaxed">
                  {section.closing}
                </p>
              )}
            </article>
          ))}

          <div className="rounded-lg border border-dashed border-subtle bg-muted/5 p-6">
            <p className="text-sm text-muted-foreground italic">
              By using this Website, you acknowledge that you have read,
              understood, and agreed to these Terms and Conditions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
