import Link from "next/link";
import Image from "next/image";
import styles from "./Portfolio.module.css";
import {
  ArrowUpRight,
  MapPin,
  Mail,
  ExternalLink,
  GraduationCap,
  ArrowDown,
  Download,
  Megaphone,
} from "lucide-react";
import { getContent } from "@/lib/content";
import { GitHub, Linkedin2 } from "@/components/os/icons/brand";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ExperienceItem } from "./ExperienceItem";
import { Navbar } from "./Navbar";
import { ProjectPreview } from "./ProjectPreview";
import { TechList } from "@/components/shared/PortfolioIcons";
import { ContactForm } from "./ContactForm";
import { LandingChat } from "./LandingChat";
import { BlogList } from "@/components/blog/BlogList";
import type { BlogSummary } from "@/types/blog";

const c = getContent();

const WRAP = styles.wrap;
const SECTION = `${WRAP} ${styles.section}`;

export function Landing({
  announcement,
  posts = [],
}: {
  announcement?: string | null;
  posts?: BlogSummary[];
}) {
  const personal = c.projects.filter((p) => p.category === "personal" && p.featured);
  const freelance = c.projects.filter((p) => p.category === "freelance");

  return (
    <ThemeProvider>
      <div className={`landing-scroll os-scroll text-os-fg ${styles.portfolio}`}>
        <Navbar />
        <main id="top">
          <section className={`${WRAP} ${styles.hero}`} aria-labelledby="intro">
            <div>
              {announcement && (
                <p className="mb-5 flex items-center gap-2 text-sm">
                  <Megaphone size={16} /> {announcement}
                </p>
              )}
              <p className={styles.role}>{c.profile.title}</p>
              <h1 id="intro">Ishan <span>Savaliya</span></h1>
              <p className={styles.intro}>
                I build hiring tools, passkey sign-in and mobile attendance features at EMGAGE. My day-to-day stack is Java, Spring Boot, React and TypeScript.
              </p>
              <div className={styles.actions}>
                <a href="#projects">View projects <ArrowDown size={18} /></a>
                <a href={c.profile.resumeUrl} download>
                  <Download size={17} /> Download CV
                </a>
              </div>
            </div>
            <figure className={styles.portrait}>
              <div className={styles.photo}>
                <span className={styles.photoCrop}>
                  <Image
                    src="/brand/Ishan.jpeg"
                    alt="Ishan Savaliya in the hills"
                    width={3123}
                    height={3902}
                    sizes="(min-width: 1100px) 510px, (min-width: 761px) 40vw, (max-width: 640px) 89vw, 576px"
                    fetchPriority="high"
                    preload
                  />
                </span>
              </div>
              <figcaption>
                <MapPin size={15} /> {c.profile.location}
                <a href="#contact">Contact me <ArrowUpRight size={15} /></a>
              </figcaption>
            </figure>
          </section>

          <Work id="projects" title="Selected projects" projects={personal} />
          <Work id="freelance" title="Freelance work" projects={freelance} />

          {/* ===================== EXPERIENCE ===================== */}
          <section id="experience" className={`${SECTION} ${styles.timeline}`}>
            <div>
              <h2 className="font-display text-4xl font-bold tracking-tight md:text-5xl">Experience</h2>
              <Link href="/experience" prefetch={false} className={styles.inlineLink}>Full experience <ArrowUpRight size={16} /></Link>
            </div>
            <div className={styles.jobs}>
              {c.experience.map((e) => (
                <ExperienceItem key={e.id} initialOpen={e.current} heading={
                  <>
                    <span className={styles.dates}>{e.start === e.end ? e.start : `${e.start} – ${e.end}`}</span>
                    <strong>{e.company}</strong>
                    <span>{e.role}</span>
                  </>
                }>
                  <ul>
                    {e.highlights.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  <TechList names={e.stack} />
                  {e.companyUrl && (
                    <a className={styles.inlineLink} href={e.companyUrl} target="_blank" rel="noreferrer">
                      Visit {e.company} <ExternalLink size={14} />
                    </a>
                  )}
                </ExperienceItem>
              ))}
              <span className={styles.track} aria-hidden="true" />
            </div>
          </section>

          {/* ===================== ABOUT ===================== */}
          <section id="about" className={SECTION}>
            <div>
              <h2 className="font-display text-4xl font-bold tracking-tight md:text-5xl">About</h2>
            </div>
            <div className={styles.about}>
              <div>
                <div className="h-full">
                  <div className="space-y-4 text-lg leading-relaxed text-os-fg/80">
                    {c.profile.about.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <a href={c.profile.resumeUrl} download className={styles.inlineLink}>
                    <Download size={16} /> Download CV
                  </a>
                </div>
              </div>

              <div>
                <div className="h-full">
                  <div className="mb-5 flex items-center gap-2 font-medium text-os-fg">
                    <GraduationCap size={16} className="text-accent" /> Education
                  </div>
                  <div className={styles.education}>
                    {c.education.map((e) => (
                      <div key={e.id}>
                        <div className="font-medium">{e.degree}</div>
                        <div className="text-sm text-os-muted">{e.institution}</div>
                        <div className="mt-0.5 font-mono text-xs text-accent-pink">{e.grade}</div>
                        <div className="font-mono text-xs text-os-muted">{e.location} · {e.end}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ===================== SKILLS ===================== */}
          <section id="skills" className={SECTION}>
            <div className={styles.workHeading}>
              <h2 className="font-display text-4xl font-bold tracking-tight md:text-5xl">Tech stack</h2>
              <Link href="/skills" className={styles.inlineLink}>All skills <ArrowUpRight size={16} /></Link>
            </div>
            <dl className={styles.skills}>
              {c.skills.map((cat) => (
                <div key={cat.id}>
                  <dt>{cat.label}</dt>
                  <dd><TechList names={cat.skills.map(skill => skill.name)} /></dd>
                </div>
              ))}
            </dl>
          </section>

          {/* ===================== BLOG ===================== */}
          <section id="blog" className={SECTION}>
            <div className={styles.workHeading}>
              <h2>AI &amp; Technology News</h2>
              <Link className="inline-flex items-center gap-2 text-accent" href="/blog">All posts <ArrowUpRight size={17} /></Link>
            </div>
            {/* Writing controls belong in the admin portal. */}
            <BlogList posts={posts} compact />
          </section>

          {/* ===================== CONTACT ===================== */}
          <section id="contact" className={SECTION}>
            <div>
              <div className={styles.contact}>
                <div>
                  <h2 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
                    Get in touch
                  </h2>
                  <div className="mt-8 flex min-w-0 flex-col gap-3 text-sm">
                    <a href={`mailto:${c.profile.email}`} className="flex items-center gap-2 break-all text-os-fg/80 hover:text-os-fg">
                      <Mail size={16} className="shrink-0 text-accent" /> {c.profile.email}
                    </a>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-os-muted">
                      {c.profile.socials.map((s) => {
                        const Icon = s.label === "GitHub" ? GitHub : s.label === "LinkedIn" ? Linkedin2 : null;
                        return (
                          <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 transition hover:text-os-fg">
                            {Icon ? <Icon size={15} /> : null} {s.label}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <ContactForm />
              </div>
            </div>
          </section>
        </main>

        {/* ===================== FOOTER ===================== */}
        <footer className="relative mt-10 border-t border-glass-border">
          {/* columns */}
          <div className={`${WRAP} grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]`}>
            <div>
              <div className="flex items-center gap-2.5 font-display text-xl font-bold">
                <Image src="/brand/is-logo-mark.png" width={40} height={40} alt="" className={styles.mark} />
                Ishan Savaliya
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-os-muted">
                {c.profile.title} at EMGAGE. {c.profile.availabilityNote}.
              </p>
              <div className="mt-5 flex gap-3">
                {c.profile.socials.map((s) => {
                  const Icon = s.label === "GitHub" ? GitHub : s.label === "LinkedIn" ? Linkedin2 : null;
                  return Icon ? (
                    <a key={s.label} href={s.url} target="_blank" rel="noreferrer" aria-label={s.label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-glass-border text-os-muted transition hover:border-accent hover:text-os-fg">
                      <Icon size={16} />
                    </a>
                  ) : null;
                })}
              </div>
            </div>
            <div>
              <div className="mb-4 font-mono text-xs uppercase tracking-wide text-os-muted">Explore</div>
              <ul className="space-y-2.5 text-sm text-os-fg/75">
                <li><Link href="/about" className="hover:text-accent">Full profile</Link></li>
                <li><Link href="/experience" prefetch={false} className="hover:text-accent">Work history</Link></li>
                <li><Link href="/projects" prefetch={false} className="hover:text-accent">Project archive</Link></li>
                <li><a href="#freelance" className="hover:text-accent">Freelance</a></li>
              </ul>
            </div>
            <div>
              <div className="mb-4 font-mono text-xs uppercase tracking-wide text-os-muted">More</div>
              <ul className="space-y-2.5 text-sm text-os-fg/75">
                <li><Link href="/blog" className="hover:text-accent">Article archive</Link></li>
                <li><Link href="/os" prefetch={false} className="hover:text-accent">Ishan OS →</Link></li>
                <li><a href={`mailto:${c.profile.email}`} className="hover:text-accent">Email me</a></li>
              </ul>
            </div>
          </div>
          <div aria-hidden="true" className="overflow-hidden px-6">
            <div className="select-none whitespace-nowrap text-center font-display text-[24vw] font-bold leading-[0.8] tracking-tighter text-os-fg/[0.08]">
              &lt;ISHAN&gt;
            </div>
          </div>
          <div className="border-t border-glass-border">
            <div className={`${WRAP} flex flex-wrap items-center justify-between gap-2 py-5 font-mono text-xs text-os-muted`}>
              <span>© 2026 {c.profile.fullName}</span>
              <a href="#top">Back to top ↑</a>
            </div>
          </div>
        </footer>

        {/* floating Ishan AI chatbot */}
        <LandingChat />
      </div>
    </ThemeProvider>
  );
}

type Project = (typeof c.projects)[number];

const stories: Record<string, string> = {
  selfheal: "The same crash can move to a different line after a release. I built Selfheal to compare stack frames, group those reports and open a proposed fix in GitLab for review.",
  interviewready: "A full interview is hard to review in one sitting. I paired each recorded answer with its question and Gemini feedback so you can replay just the part you want to practise.",
  farmzy: "A venue and a DJ can have different availability. I split each order into vendor bookings while keeping one checkout.",
  firefighter: "I connected inventory and payments so vendors can manage stock and buyers can track orders from their own dashboards.",
  rasvaad: "I connected the catering site to Sanity so the owner can change menus directly, without asking me to deploy an update.",
};

function Work({
  id,
  title,
  projects,
}: {
  id: string;
  title: string;
  projects: Project[];
}) {
  const personal = id === "projects";
  return (
    <section id={id} className={SECTION} aria-label={title}>
      <div className={styles.workHeading}>
        <h2>{title}</h2>
        {personal && (
          <Link href="/projects" prefetch={false} className={styles.inlineLink}>All projects <ArrowUpRight size={17} /></Link>
        )}
      </div>
      <div className={personal ? styles.work : styles.clients}>
        {projects.map((project) => (
          <article key={project.id}>
            <ProjectPreview id={project.id} />
            <div className={styles.details}>
              <h3>
                <Link href={`/projects/${project.id}`} prefetch={false}>
                  {project.name} <ArrowUpRight size={21} aria-hidden="true" />
                </Link>
              </h3>
              <p>{stories[project.id] ?? project.description}</p>
              <div className={styles.tools}>
                <TechList names={project.stack} />
                {!project.github && !project.live && (
                  <Link href={`/projects/${project.id}`} prefetch={false} aria-label={project.name + " project details"}>
                    Project details <ArrowUpRight size={15} />
                  </Link>
                )}
                {project.github && (
                  <a href={project.github} target="_blank" rel="noreferrer" aria-label={`${project.name} on GitHub`}>
                    <GitHub size={16} /> GitHub
                  </a>
                )}
                {project.live && (
                  <a href={project.live} target="_blank" rel="noreferrer" aria-label={`Visit ${project.name}`}>
                    Visit site <ExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
