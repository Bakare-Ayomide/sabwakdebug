import { organizationContacts } from "@/lib/contact";

const sections = [
  {
    title: "Who We Are",
    body: [
      "SabiWaka Natural\u00ae is a global wellness and life-science brand operating as a subsidiary of SabiWaka Limited and SabiWaka USA, with operations in the United States, Europe, Africa, and other regions.",
    ],
    contact: [
      {
        label: "United States Office",
        lines: [
          organizationContacts.offices.unitedStates.singleLineAddress,
          `Phone: ${organizationContacts.offices.unitedStates.phone}`,
        ],
      },
      {
        label: "Nigeria Office",
        lines: [
          organizationContacts.offices.nigeria.singleLineAddress,
          `Phone: ${organizationContacts.offices.nigeria.phone}`,
        ],
      },
    ],
  },
  {
    title: "Information We Collect",
    body: ["We may collect the following categories of personal data:"],
    groups: [
      {
        label: "Information You Provide",
        items: [
          "Name, email address, phone number, mailing address",
          "Account or inquiry details",
          "Order, billing, and shipping information",
          "Messages, feedback, or support requests",
        ],
      },
      {
        label: "Automatically Collected Information",
        items: [
          "IP address",
          "Browser type and device information",
          "Pages visited, referring URLs, and interaction data",
          "Cookies and similar tracking technologies",
        ],
      },
      {
        label: "Health-Related Information",
        body: "We do not intentionally collect sensitive health data. Any health-related information voluntarily provided is used only to respond to your inquiry and is handled with heightened confidentiality.",
      },
    ],
  },
  {
    title: "Legal Bases for Processing (GDPR)",
    body: [
      "For users located in the European Economic Area (EEA), we process personal data based on one or more of the following legal grounds:",
    ],
    items: [
      "Your consent",
      "Performance of a contract",
      "Compliance with legal obligations",
      "Legitimate business interests that do not override your rights",
    ],
  },
  {
    title: "How We Use Your Information",
    body: ["We use personal data to:"],
    items: [
      "Provide and operate our Services",
      "Process orders and transactions",
      "Respond to inquiries and customer support requests",
      "Improve our Website, products, and user experience",
      "Send service-related communications",
      "Comply with legal, regulatory, or contractual obligations",
      "Protect against fraud, misuse, or security risks",
    ],
  },
  {
    title: "Cookies and Tracking Technologies",
    body: [
      "We use cookies and similar technologies to enhance user experience and analyze Website usage.",
      "You may manage or disable cookies through your browser settings. Some features of the Website may not function properly if cookies are disabled.",
    ],
  },
  {
    title: "Sharing and Disclosure of Information",
    body: ["We may share personal data with:"],
    items: [
      "Trusted service providers (payment processors, hosting providers, analytics services)",
      "Business partners and affiliates where necessary to deliver Services",
      "Legal authorities when required by law or legal process",
    ],
    closing: "We do not sell or rent personal data to third parties.",
  },
  {
    title: "International Data Transfers",
    body: [
      "Your information may be transferred to and processed in countries outside your country of residence, including the United States and Nigeria.",
      "When transferring data internationally, we implement appropriate safeguards, including contractual protections and recognized data-transfer mechanisms, to ensure compliance with GDPR and applicable laws.",
    ],
  },
  {
    title: "Data Retention",
    body: [
      "We retain personal data only for as long as necessary to fulfill the purposes described in this Policy, unless a longer retention period is required or permitted by law.",
    ],
  },
  {
    title: "Your Rights",
    groups: [
      {
        label: "GDPR Rights (EEA Users)",
        body: "You have the right to:",
        items: [
          "Access your personal data",
          "Correct inaccurate or incomplete data",
          "Request deletion of your data",
          "Restrict or object to processing",
          "Request data portability",
          "Withdraw consent at any time",
          "Lodge a complaint with a data protection authority",
        ],
      },
      {
        label: "US Privacy Rights",
        body: "Depending on your state of residence, you may have the right to:",
        items: [
          "Request access to personal data we hold",
          "Request correction or deletion of your data",
          "Opt out of certain data processing activities",
        ],
      },
    ],
    closing: "Requests can be made using the contact information below.",
  },
  {
    title: "Data Security",
    body: [
      "We implement appropriate technical and organizational measures to protect personal data against unauthorized access, disclosure, alteration, or destruction.",
      "However, no method of transmission over the internet or electronic storage is completely secure. We cannot guarantee absolute security.",
    ],
  },
  {
    title: "Children's Privacy",
    body: [
      "Our Services are not intended for children under the age of 13. We do not knowingly collect personal data from children. If you believe a child has provided us with personal data, please contact us immediately.",
    ],
  },
  {
    title: "Third-Party Links",
    body: [
      "Our Website may contain links to third-party websites. We are not responsible for the privacy practices or content of such third parties. We encourage you to review their privacy policies.",
    ],
  },
  {
    title: "Changes to This Privacy Policy",
    body: [
      "We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date. Continued use of the Services after changes indicates acceptance of the revised Policy.",
    ],
  },
  {
    title: "Contact Us",
    body: [
      "For questions, concerns, or requests related to this Privacy Policy or your personal data, please contact:",
    ],
    contact: [
      {
        label: "SabiWaka Natural\u00ae",
        lines: [
          "United States Office",
          ...organizationContacts.offices.unitedStates.address,
          `Phone: ${organizationContacts.offices.unitedStates.phone}`,
        ],
      },
      {
        label: "Nigeria Office",
        lines: [
          ...organizationContacts.offices.nigeria.address,
          `Phone: ${organizationContacts.offices.nigeria.phone}`,
        ],
      },
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex flex-col gap-12 pb-24">
      <section className="py-20 border-b border-subtle bg-muted/10">
        <div className="container px-4">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            Effective Date: December 2023
          </p>
          <h1 className="mt-3 text-4xl font-black uppercase tracking-tight">
            Privacy Policy
          </h1>
          <p className="mt-4 max-w-3xl text-muted-foreground leading-relaxed">
            SabiWaka Natural{"\u00ae"} (&quot;SabiWaka,&quot; &quot;we,&quot; &quot;us,&quot; or
            &quot;our&quot;) respects your privacy and is committed to protecting your
            personal data. This Privacy Policy explains how we collect, use,
            disclose, store, and safeguard your information when you visit or
            interact with our website, products, and services (collectively, the
            &quot;Services&quot;).
          </p>
          <p className="mt-4 max-w-3xl text-muted-foreground leading-relaxed">
            By accessing or using our Services, you agree to the practices
            described in this Privacy Policy.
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

              {section.groups?.map((group) => (
                <div key={group.label} className="space-y-3">
                  <h3 className="font-semibold text-foreground">{group.label}</h3>
                  {group.body && (
                    <p className="text-muted-foreground leading-relaxed">{group.body}</p>
                  )}
                  {group.items && (
                    <ul className="list-disc space-y-2 pl-5 text-muted-foreground leading-relaxed">
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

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
              By using this Website, you acknowledge that you have read and
              understood this Privacy Policy.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
