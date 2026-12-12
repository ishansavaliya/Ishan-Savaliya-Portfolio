import {
  Activity, Atom, AudioLines, Binary, Blocks, Box, Boxes, Braces, BriefcaseBusiness,
  CalendarDays, ChartCandlestick, ChartLine, ChartScatter, CircleDot, Cloud, CloudCog,
  CloudSun, CodeXml, Coffee, Columns3, Container, Cpu, CreditCard, Database, FileCode,
  FileJson, Flame, FolderGit2, GitBranch, GitFork, HeartPulse, Hexagon, KeyRound,
  Layers, Leaf, Network, Search, Server, ShieldCheck, ShoppingBag, Smartphone, Sprout,
  Terminal, Trees, TrendingUp, Triangle, Utensils, Waypoints, Webhook, Wind, Workflow,
  type LucideIcon,
} from "lucide-react";
import { GitHub } from "@/components/os/icons/brand";

const projects: Record<string, LucideIcon> = {
  "selfheal": Activity, "interviewready": AudioLines, "jobverse": BriefcaseBusiness,
  "farmzy": CalendarDays, "firefighter": ShoppingBag, "rasvaad": Utensils,
  "agripredict": Sprout, "heart-disease": HeartPulse, "stock-market": ChartCandlestick,
};

export function ProjectIcon({ id, size = 24 }: { id: string; size?: number }) {
  const Icon = Object.hasOwn(projects, id) ? projects[id] : FolderGit2;
  return <Icon data-project={id} size={size} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />;
}

const technologies: Record<string, LucideIcon> = {
  "React": Atom, "React.js": Atom, "React Native": Smartphone, "Next.js": Triangle,
  "Tailwind CSS": Wind, "HTML": CodeXml, "CSS": Braces, "Spring Boot": Leaf,
  "Node.js": Hexagon, "Express.js": Waypoints, "Hibernate": Boxes, "RESTful API": Webhook,
  "Firebase": Flame, "PostgreSQL": Database, "PostgreSQL (JSONB)": Database,
  "MongoDB": Leaf, "Redis": Layers, "Elasticsearch": Search, "Java": Coffee,
  "Java 21": Coffee, "Python": FileCode, "Git": GitBranch, "GitLab": GitFork,
  "Docker": Container, "Jenkins": Workflow, "AWS": CloudCog, "DigitalOcean": CircleDot,
  "Cloudflare": CloudSun, "Linux": Cpu, "Bash": Terminal, "Vercel": Triangle,
  "Scikit-learn": ChartScatter, "Pandas": Columns3, "NumPy": Box, "Streamlit": ChartLine,
  "Data Structures & Algorithms": Binary, "System Design Basics": Network,
  "API Design": Webhook, "CI/CD Pipelines": Workflow, "Gemini API": Blocks,
  "Redux": GitFork, "JWT": KeyRound, "Razorpay": CreditCard, "Sanity CMS": FileJson,
  "Android": Smartphone, "WebAuthn": ShieldCheck, "Random Forest": Trees,
  "Logistic Regression": ChartLine, "YFinance": TrendingUp, "Hostinger": Server, "Cloud": Cloud,
};

const initials = new Map([["JavaScript", "JS"], ["TypeScript", "TS"], ["SQL", "SQL"]]);

export function Technology({ name }: { name: string }) {
  const Icon = Object.hasOwn(technologies, name) ? technologies[name] : CodeXml;
  const text = initials.get(name);
  return (
    <span data-tech={name} className="inline-flex min-w-0 items-center gap-1.5 align-middle">
      <span aria-hidden="true" className="inline-flex shrink-0 text-[var(--sky,var(--ink,currentColor))]">
        {text ? (
          <svg width="17" height="17" viewBox="0 0 24 24">
            <rect width="24" height="24" rx="4" fill="currentColor" />
            <text x="12" y="16" textAnchor="middle" fill="var(--os-bg)" fontWeight="bold"
              fontSize={text.length === 3 ? 10 : 13}>{text}</text>
          </svg>
        ) : name === "GitHub" ? <GitHub size={16} /> : <Icon size={16} />}
      </span>
      <span>{name}</span>
    </span>
  );
}

export function TechList({ names }: { names: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {names.map(name => <li key={name}><Technology name={name} /></li>)}
    </ul>
  );
}
