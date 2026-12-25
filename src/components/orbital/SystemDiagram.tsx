import { useId, type ReactElement } from "react";

export type SystemDiagramVariant = "compact" | "detailed";

export interface SystemDiagramProps {
  readonly slug: string;
  readonly title?: string;
  readonly techStack?: readonly string[];
  readonly variant?: SystemDiagramVariant;
  readonly decorative?: boolean;
  readonly className?: string;
}

export interface SystemDiagramDescriptor {
  readonly kind: "polyglot" | "elms" | "portfolio-core" | "generic";
  readonly ariaLabel: string;
  readonly flowSummary: string;
}

export function getSystemDiagramDescriptor(
  slug: string,
  title?: string
): SystemDiagramDescriptor {
  const normalized = slug.trim().toLowerCase();

  if (normalized === "polyglot") {
    return {
      kind: "polyglot",
      ariaLabel:
        "Polyglot system architecture: React 19 client to API Gateway to 5 Fastify services across 4 isolated databases",
      flowSummary: "React 19 -> Gateway -> 5 Fastify Services -> 4 DBs",
    };
  }

  if (normalized === "elms") {
    return {
      kind: "elms",
      ariaLabel:
        "ELMS system architecture: Next.js 16 frontend to Spring Boot 4 microservices to Outbox and VietQR eventing to PostgreSQL 16",
      flowSummary: "Next 16 -> Spring Boot 4 -> Outbox / VietQR -> PG16",
    };
  }

  if (normalized === "portfolio-core") {
    return {
      kind: "portfolio-core",
      ariaLabel:
        "Portfolio-Core architecture: typed JSON SSOT driving Orbital 3D showcase, /llms.txt SEO endpoints, and Proxy 404 routing",
      flowSummary: "JSON SSOT -> Orbital 3D + /llms.txt + Proxy 404",
    };
  }

  const safeTitle = title?.trim() || slug.trim() || "System";
  return {
    kind: "generic",
    ariaLabel: `${safeTitle} system architecture: client interface to core service layer to verified data and delivery`,
    flowSummary: `${safeTitle} -> Core Services -> Data & Delivery`,
  };
}

function truncateLabel(value: string, maxLength: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) {
    return trimmed;
  }
  return `${trimmed.slice(0, Math.max(1, maxLength - 1))}…`;
}

function renderPolyglotDiagram(markerId: string): ReactElement {
  const fastifyServices = ["Identity", "Learning", "Community", "Tutor", "Gateway"];
  const databases = ["DB 01 · ID", "DB 02 · LRN", "DB 03 · COM", "DB 04 · TUT"];

  return (
    <g>
      {/* Tier 1: React 19 */}
      <rect
        x="14"
        y="40"
        width="74"
        height="60"
        rx="8"
        fill="#111520"
        stroke="rgba(214,199,169,0.52)"
        strokeWidth="1.2"
      />
      <rect x="14" y="40" width="74" height="3" rx="1.5" fill="#d6c7a9" />
      <text
        x="51"
        y="65"
        textAnchor="middle"
        fill="#faf8f3"
        fontSize="10"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        React 19
      </text>
      <text
        x="51"
        y="80"
        textAnchor="middle"
        fill="#a3abbc"
        fontSize="7.5"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Vite 8 · PWA
      </text>

      {/* Connector 1 -> 2 */}
      <line
        x1="88"
        y1="70"
        x2="112"
        y2="70"
        stroke="#d6c7a9"
        strokeWidth="1.25"
        markerEnd={`url(#${markerId})`}
      />

      {/* Tier 2: Gateway */}
      <rect
        x="116"
        y="40"
        width="74"
        height="60"
        rx="8"
        fill="#141824"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.1"
      />
      <text
        x="153"
        y="65"
        textAnchor="middle"
        fill="#f3ead8"
        fontSize="10"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Gateway
      </text>
      <text
        x="153"
        y="80"
        textAnchor="middle"
        fill="#9aa3b5"
        fontSize="7.5"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        HMAC · 60s
      </text>

      {/* Connector 2 -> 3 */}
      <line
        x1="190"
        y1="70"
        x2="212"
        y2="70"
        stroke="#d6c7a9"
        strokeWidth="1.25"
        markerEnd={`url(#${markerId})`}
      />

      {/* Tier 3: 5 Fastify Services */}
      <rect
        x="216"
        y="14"
        width="104"
        height="112"
        rx="8"
        fill="#0f131d"
        stroke="rgba(214,199,169,0.34)"
        strokeWidth="1"
      />
      <text
        x="268"
        y="27"
        textAnchor="middle"
        fill="#d6c7a9"
        fontSize="7.5"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        5 FASTIFY SERVICES
      </text>
      {fastifyServices.map((service, index) => {
        const y = 34 + index * 17.5;
        return (
          <g key={service}>
            <rect
              x="224"
              y={y}
              width="88"
              height="14"
              rx="3.5"
              fill="#171c29"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.8"
            />
            <circle cx="231" cy={y + 7} r="2" fill="#d6c7a9" />
            <text
              x="238"
              y={y + 9.5}
              fill="#eef0f4"
              fontSize="7.5"
              fontFamily="var(--font-geist-mono), ui-monospace, monospace"
            >
              {service}
            </text>
          </g>
        );
      })}

      {/* Connector 3 -> 4 */}
      <line
        x1="320"
        y1="70"
        x2="338"
        y2="70"
        stroke="#d6c7a9"
        strokeWidth="1.25"
        markerEnd={`url(#${markerId})`}
      />

      {/* Tier 4: 4 Isolated DBs */}
      <rect
        x="342"
        y="14"
        width="64"
        height="112"
        rx="8"
        fill="#0f131d"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
      />
      <text
        x="374"
        y="27"
        textAnchor="middle"
        fill="#d6c7a9"
        fontSize="7.5"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        4 DBS
      </text>
      {databases.map((db, index) => {
        const y = 35 + index * 21.5;
        return (
          <g key={db}>
            <rect
              x="348"
              y={y}
              width="52"
              height="17"
              rx="3.5"
              fill="#151926"
              stroke="rgba(214,199,169,0.28)"
              strokeWidth="0.8"
            />
            <text
              x="374"
              y={y + 11}
              textAnchor="middle"
              fill="#e4e7ee"
              fontSize="6.6"
              fontFamily="var(--font-geist-mono), ui-monospace, monospace"
            >
              {db}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function renderElmsDiagram(markerId: string): ReactElement {
  return (
    <g>
      {/* SSE live return path */}
      <path
        d="M 271 38 C 271 14, 52 14, 52 38"
        fill="none"
        stroke="rgba(214,199,169,0.45)"
        strokeWidth="1"
        strokeDasharray="3.5 3"
        markerEnd={`url(#${markerId})`}
      />
      <text
        x="162"
        y="17"
        textAnchor="middle"
        fill="#d6c7a9"
        fontSize="7.2"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        SSE Live Payment Stream
      </text>

      {/* Tier 1: Next 16 */}
      <rect
        x="14"
        y="44"
        width="76"
        height="58"
        rx="8"
        fill="#111520"
        stroke="rgba(214,199,169,0.52)"
        strokeWidth="1.2"
      />
      <rect x="14" y="44" width="76" height="3" rx="1.5" fill="#d6c7a9" />
      <text
        x="52"
        y="68"
        textAnchor="middle"
        fill="#faf8f3"
        fontSize="10"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Next 16
      </text>
      <text
        x="52"
        y="83"
        textAnchor="middle"
        fill="#a3abbc"
        fontSize="7.4"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Clean Arch
      </text>

      <line
        x1="90"
        y1="73"
        x2="111"
        y2="73"
        stroke="#d6c7a9"
        strokeWidth="1.25"
        markerEnd={`url(#${markerId})`}
      />

      {/* Tier 2: Spring Boot 4 */}
      <rect
        x="115"
        y="40"
        width="92"
        height="66"
        rx="8"
        fill="#141824"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.1"
      />
      <text
        x="161"
        y="64"
        textAnchor="middle"
        fill="#f3ead8"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Spring Boot 4
      </text>
      <text
        x="161"
        y="79"
        textAnchor="middle"
        fill="#a3abbc"
        fontSize="7.4"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Java 25 · 7 Mods
      </text>
      <text
        x="161"
        y="93"
        textAnchor="middle"
        fill="#7f899e"
        fontSize="6.8"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Gateway · Domain
      </text>

      <line
        x1="207"
        y1="73"
        x2="226"
        y2="73"
        stroke="#d6c7a9"
        strokeWidth="1.25"
        markerEnd={`url(#${markerId})`}
      />

      {/* Tier 3: Outbox / VietQR */}
      <rect
        x="230"
        y="40"
        width="86"
        height="66"
        rx="8"
        fill="#131722"
        stroke="rgba(214,199,169,0.44)"
        strokeWidth="1.1"
      />
      <text
        x="273"
        y="64"
        textAnchor="middle"
        fill="#f3ead8"
        fontSize="9"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Outbox/VietQR
      </text>
      <text
        x="273"
        y="79"
        textAnchor="middle"
        fill="#d6c7a9"
        fontSize="7.2"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        SKIP LOCKED
      </text>
      <text
        x="273"
        y="93"
        textAnchor="middle"
        fill="#9aa3b5"
        fontSize="6.8"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        OrderPaidEvent
      </text>

      <line
        x1="316"
        y1="73"
        x2="335"
        y2="73"
        stroke="#d6c7a9"
        strokeWidth="1.25"
        markerEnd={`url(#${markerId})`}
      />

      {/* Tier 4: PG16 */}
      <rect
        x="339"
        y="44"
        width="67"
        height="58"
        rx="8"
        fill="#111520"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.1"
      />
      <ellipse
        cx="372.5"
        cy="54"
        rx="18"
        ry="4.2"
        fill="none"
        stroke="rgba(214,199,169,0.55)"
        strokeWidth="1"
      />
      <text
        x="372.5"
        y="74"
        textAnchor="middle"
        fill="#faf8f3"
        fontSize="10"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        PG16
      </text>
      <text
        x="372.5"
        y="89"
        textAnchor="middle"
        fill="#9aa3b5"
        fontSize="7"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        DDL / Seed
      </text>
    </g>
  );
}

function renderPortfolioCoreDiagram(markerId: string): ReactElement {
  const outputs = [
    { label: "Orbital 3D", detail: "R3F 9 · CSS 3D Cards", y: 16 },
    { label: "/llms.txt", detail: "JSON-LD · Sitemap", y: 54 },
    { label: "Proxy 404", detail: "Next 16 Hard 404", y: 92 },
  ];

  return (
    <g>
      {/* Left Anchor: JSON SSOT */}
      <rect
        x="18"
        y="34"
        width="124"
        height="72"
        rx="10"
        fill="#121622"
        stroke="rgba(214,199,169,0.58)"
        strokeWidth="1.25"
      />
      <rect x="18" y="34" width="124" height="3.5" rx="1.75" fill="#d6c7a9" />
      <text
        x="80"
        y="62"
        textAnchor="middle"
        fill="#faf8f3"
        fontSize="11"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        JSON SSOT
      </text>
      <text
        x="80"
        y="78"
        textAnchor="middle"
        fill="#d6c7a9"
        fontSize="7.6"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Validated Registry
      </text>
      <text
        x="80"
        y="92"
        textAnchor="middle"
        fill="#96a0b4"
        fontSize="7"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Auto-Orbit Layout
      </text>

      {/* Distribution Bus */}
      <line
        x1="142"
        y1="70"
        x2="188"
        y2="70"
        stroke="#d6c7a9"
        strokeWidth="1.3"
      />
      <line
        x1="188"
        y1="32"
        x2="188"
        y2="108"
        stroke="rgba(214,199,169,0.65)"
        strokeWidth="1.2"
      />
      <circle cx="188" cy="70" r="3" fill="#f3ead8" />

      {/* Fan-out branches */}
      {outputs.map((item) => {
        const centerY = item.y + 16;
        return (
          <g key={item.label}>
            <line
              x1="188"
              y1={centerY}
              x2="226"
              y2={centerY}
              stroke="#d6c7a9"
              strokeWidth="1.2"
              markerEnd={`url(#${markerId})`}
            />
            <rect
              x="230"
              y={item.y}
              width="172"
              height="32"
              rx="7"
              fill="#131722"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1"
            />
            <circle cx="243" cy={centerY} r="2.5" fill="#d6c7a9" />
            <text
              x="253"
              y={item.y + 14.5}
              fill="#faf8f3"
              fontSize="9.2"
              fontWeight="600"
              fontFamily="var(--font-geist-mono), ui-monospace, monospace"
            >
              {item.label}
            </text>
            <text
              x="253"
              y={item.y + 25.5}
              fill="#9aa3b5"
              fontSize="7.2"
              fontFamily="var(--font-geist-mono), ui-monospace, monospace"
            >
              {item.detail}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function renderGenericDiagram(
  markerId: string,
  title?: string,
  techStack?: readonly string[]
): ReactElement {
  const stack = techStack ?? [];
  const tier1 = truncateLabel(stack[0] ?? "Interface", 14);
  const tier2 = truncateLabel(title ?? stack[1] ?? "Core System", 16);
  const tier3 = truncateLabel(stack[2] ?? "Data & Ops", 14);
  const sub2 = truncateLabel(stack[1] ?? "Service Layer", 16);

  return (
    <g>
      <rect
        x="18"
        y="38"
        width="102"
        height="64"
        rx="8"
        fill="#111520"
        stroke="rgba(214,199,169,0.5)"
        strokeWidth="1.2"
      />
      <rect x="18" y="38" width="102" height="3" rx="1.5" fill="#d6c7a9" />
      <text
        x="69"
        y="66"
        textAnchor="middle"
        fill="#faf8f3"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        {tier1}
      </text>
      <text
        x="69"
        y="82"
        textAnchor="middle"
        fill="#9aa3b5"
        fontSize="7.2"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Client Edge
      </text>

      <line
        x1="120"
        y1="70"
        x2="152"
        y2="70"
        stroke="#d6c7a9"
        strokeWidth="1.25"
        markerEnd={`url(#${markerId})`}
      />

      <rect
        x="156"
        y="34"
        width="112"
        height="72"
        rx="8"
        fill="#141824"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.1"
      />
      <text
        x="212"
        y="65"
        textAnchor="middle"
        fill="#f3ead8"
        fontSize="9.8"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        {tier2}
      </text>
      <text
        x="212"
        y="82"
        textAnchor="middle"
        fill="#9aa3b5"
        fontSize="7.2"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        {sub2}
      </text>

      <line
        x1="268"
        y1="70"
        x2="296"
        y2="70"
        stroke="#d6c7a9"
        strokeWidth="1.25"
        markerEnd={`url(#${markerId})`}
      />

      <rect
        x="300"
        y="38"
        width="102"
        height="64"
        rx="8"
        fill="#111520"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.1"
      />
      <text
        x="351"
        y="66"
        textAnchor="middle"
        fill="#faf8f3"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        {tier3}
      </text>
      <text
        x="351"
        y="82"
        textAnchor="middle"
        fill="#9aa3b5"
        fontSize="7.2"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        Storage / Ops
      </text>
    </g>
  );
}

export function SystemDiagram({
  slug,
  title,
  techStack,
  variant = "compact",
  decorative = false,
  className,
}: SystemDiagramProps): ReactElement {
  const reactId = useId();
  const safeId = reactId.replace(/[^a-zA-Z0-9_-]/g, "");
  const gridId = `sys-grid-${safeId}`;
  const markerId = `sys-arrow-${safeId}`;
  const descriptor = getSystemDiagramDescriptor(slug, title);

  const heightClass =
    variant === "detailed" ? "h-auto w-full max-h-[250px]" : "h-[96px] w-full sm:h-[118px]";

  return (
    <div
      data-testid={`system-diagram-${descriptor.kind}`}
      className={`overflow-hidden rounded-xl border border-white/10 bg-[#090b11]/95 ${className ?? ""}`}
    >
      <svg
        viewBox="0 0 420 140"
        preserveAspectRatio="xMidYMid meet"
        className={`block ${heightClass}`}
        role={decorative ? undefined : "img"}
        aria-hidden={decorative ? "true" : undefined}
        aria-label={decorative ? undefined : descriptor.ariaLabel}
      >
        {!decorative ? <title>{descriptor.ariaLabel}</title> : null}
        <defs>
          <pattern
            id={gridId}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="rgba(255,255,255,0.035)"
              strokeWidth="0.7"
            />
          </pattern>
          <marker
            id={markerId}
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 6.5 4 L 1 6.5 z" fill="#d6c7a9" />
          </marker>
        </defs>

        <rect width="420" height="140" fill="#090b11" />
        <rect width="420" height="140" fill={`url(#${gridId})`} />

        {descriptor.kind === "polyglot"
          ? renderPolyglotDiagram(markerId)
          : descriptor.kind === "elms"
            ? renderElmsDiagram(markerId)
            : descriptor.kind === "portfolio-core"
              ? renderPortfolioCoreDiagram(markerId)
              : renderGenericDiagram(markerId, title, techStack)}
      </svg>
    </div>
  );
}
