import PropTypes from "prop-types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Layers3,
  Lightbulb,
  Maximize2,
  Wrench,
  X,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { axiosInstance } from "../utils/axiosInstance";

// Helpers
const parseList = (value, separator = ",") =>
  value
    ?.split(separator)
    .map((item) => item.trim())
    .filter(Boolean) || [];

// Turns "1. **Heading:** details" lines into { heading, details } objects.
// Tolerates "**Heading**: details", "Heading: details" and plain lines.
const parseNumbered = (text) =>
  (text || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^\d+\.\s/.test(line))
    .map((line) => {
      const body = line.replace(/^\d+\.\s*/, "");
      const bold = body.match(/^\*\*(.+?)\*\*:?\s*(.*)$/);

      let heading;
      let details;

      if (bold) {
        heading = bold[1];
        details = bold[2];
      } else if (body.includes(":")) {
        const index = body.indexOf(":");
        heading = body.slice(0, index);
        details = body.slice(index + 1);
      } else {
        heading = body;
        details = "";
      }

      return {
        heading: heading.replace(/\*\*/g, "").replace(/:$/, "").trim(),
        details: details.replace(/\*\*/g, "").trim(),
      };
    });

// Small building blocks
const SectionTitle = ({ icon: Icon, children, action }) => (
  <div className="mb-5 flex items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/10 text-lime-600 ring-1 ring-lime-500/20 dark:text-lime-400">
        <Icon size={19} />
      </div>

      <h2 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white sm:text-xl">
        {children}
      </h2>
    </div>

    {action}
  </div>
);

SectionTitle.propTypes = {
  icon: PropTypes.elementType.isRequired,
  children: PropTypes.node,
  action: PropTypes.node,
};

// Card with a soft glow that follows the cursor
const SpotlightCard = ({ children, className = "", glow = "132,204,22" }) => {
  const ref = useRef(null);

  const handleMove = (event) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={`group relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(${glow},0.14), transparent 70%)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
};

SpotlightCard.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  glow: PropTypes.string,
};

// Renders plain text with **bold** and numbered list support
const FormattedContent = ({ content, fallback }) => {
  if (!content?.trim()) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">{fallback}</p>
    );
  }

  const renderInline = (text) =>
    text.split(/(\*\*.*?\*\*)/g).map((part, index) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong
          key={index}
          className="font-semibold text-gray-900 dark:text-white"
        >
          {part.slice(2, -2)}
        </strong>
      ) : (
        part
      ),
    );

  const blocks = content
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n\s*\n/);

  return (
    <div className="max-w-prose space-y-4 text-[15px] leading-7 text-gray-600 dark:text-gray-300 sm:text-base sm:leading-8">
      {blocks.map((block, index) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);

        const isOrderedList = lines.every((line) => /^\d+\.\s/.test(line));

        if (isOrderedList) {
          return (
            <ol
              key={index}
              className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-lime-600 dark:marker:text-lime-400"
            >
              {lines.map((line, itemIndex) => (
                <li key={itemIndex} className="pl-1">
                  {renderInline(line.replace(/^\d+\.\s*/, ""))}
                </li>
              ))}
            </ol>
          );
        }

        return <p key={index}>{renderInline(lines.join(" "))}</p>;
      })}
    </div>
  );
};

FormattedContent.propTypes = {
  content: PropTypes.string,
  fallback: PropTypes.string,
};

// Accordion row for challenges
const ChallengeItem = ({ index, heading, details, open, onToggle }) => (
  <div
    className={`rounded-2xl border transition-colors duration-300 ${
      open
        ? "border-lime-500/40 bg-lime-500/[0.04]"
        : "border-gray-200 bg-white hover:border-gray-300 dark:border-white/10 dark:bg-white/[0.02] dark:hover:border-white/20"
    }`}
  >
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full items-center gap-4 rounded-2xl p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 sm:p-5"
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors duration-300 ${
          open
            ? "bg-lime-500 text-black"
            : "bg-lime-500/10 text-lime-700 dark:text-lime-400"
        }`}
      >
        {index + 1}
      </span>

      <span className="min-w-0 flex-1 text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
        {heading}
      </span>

      <ChevronDown
        size={18}
        className={`shrink-0 text-gray-400 transition-transform duration-300 ${
          open ? "rotate-180 text-lime-600 dark:text-lime-400" : ""
        }`}
      />
    </button>

    <div
      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      }`}
    >
      <div className="overflow-hidden">
        <p className="px-4 pb-5 pl-[4.25rem] text-sm leading-7 text-gray-600 dark:text-gray-400 sm:pl-[4.75rem] sm:pr-5">
          {details || "No additional details provided."}
        </p>
      </div>
    </div>
  </div>
);

ChallengeItem.propTypes = {
  index: PropTypes.number.isRequired,
  heading: PropTypes.string.isRequired,
  details: PropTypes.string,
  open: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
};

const LoadingSkeleton = () => (
  <main
    className="min-h-screen px-4 pb-20 pt-28 sm:px-6 sm:pt-32"
    aria-busy="true"
    aria-label="Loading project"
  >
    <div className="mx-auto max-w-6xl animate-pulse space-y-6">
      <div className="h-5 w-40 rounded-lg bg-gray-200 dark:bg-white/10" />
      <div className="aspect-[16/9] w-full rounded-3xl bg-gray-200 dark:bg-white/10 sm:aspect-[21/9]" />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="h-6 w-1/3 rounded-lg bg-gray-200 dark:bg-white/10" />
          <div className="h-4 w-full rounded bg-gray-200 dark:bg-white/10" />
          <div className="h-4 w-11/12 rounded bg-gray-200 dark:bg-white/10" />
          <div className="h-4 w-4/5 rounded bg-gray-200 dark:bg-white/10" />
        </div>
        <div className="h-64 rounded-2xl bg-gray-200 dark:bg-white/10" />
      </div>
    </div>
  </main>
);

// Project View
const ProjectView = () => {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const [activeSection, setActiveSection] = useState("about");
  const [openChallenges, setOpenChallenges] = useState(new Set([0]));
  const [lightbox, setLightbox] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();

  // Data
  useEffect(() => {
    const getProject = async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstance.get(`/project/get/${id}`);
        setProject(data.project);
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to load project");
        setProject(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      getProject();
    } else {
      setLoading(false);
    }
  }, [id]);

  // Derived data
  const technologiesList = useMemo(
    () => parseList(project?.technologies),
    [project],
  );
  const stackList = useMemo(() => parseList(project?.stack), [project]);
  const challenges = useMemo(
    () => parseNumbered(project?.challenges),
    [project],
  );
  const futurePlans = useMemo(
    () => parseNumbered(project?.futurePlans),
    [project],
  );

  const sections = useMemo(
    () =>
      [
        { id: "about", label: "About", show: true },
        {
          id: "technologies",
          label: "Technologies",
          show: technologiesList.length > 0,
        },
        { id: "challenges", label: "Challenges", show: challenges.length > 0 },
        { id: "future", label: "What's next", show: futurePlans.length > 0 },
        { id: "stack", label: "Stack", show: stackList.length > 0 },
      ].filter((section) => section.show),
    [technologiesList, challenges, futurePlans, stackList],
  );

  // Scroll progress & back to top
  useEffect(() => {
    let frame = 0;

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max =
          document.documentElement.scrollHeight - window.innerHeight || 1;
        setProgress(Math.min(100, (window.scrollY / max) * 100));
        setShowTop(window.scrollY > 700);
      });
    };

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Scrollspy
  useEffect(() => {
    if (!project) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },

      { rootMargin: "-25% 0px -65% 0px" },
    );

    sections.forEach(({ id: sectionId }) => {
      const el = document.getElementById(sectionId);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [project, sections]);

  // Lightbox: Esc to close & lock scroll
  useEffect(() => {
    if (!lightbox) return undefined;

    const onKey = (event) => event.key === "Escape" && setLightbox(false);
    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox]);

  // Actions
  const scrollToSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 150;
    window.scrollTo({ top, behavior: "smooth" });
  }, []);

  const toggleChallenge = (index) =>
    setOpenChallenges((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const allOpen =
    challenges.length > 0 && openChallenges.size === challenges.length;

  const toggleAllChallenges = () =>
    setOpenChallenges(
      allOpen ? new Set() : new Set(challenges.map((_, index) => index)),
    );

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  // Loading
  if (loading) return <LoadingSkeleton />;

  // Not found
  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="rounded-2xl bg-gray-100 p-5 dark:bg-white/5">
          <Code2 className="h-10 w-10 text-gray-400" />
        </div>

        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Project not found
        </h2>

        <p className="max-w-sm text-sm text-gray-500 dark:text-gray-400">
          This project may have been removed, or the link is invalid.
        </p>

        <Button onClick={() => navigate("/#portfolio")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to portfolio
        </Button>
      </div>
    );
  }

  const deployed = Boolean(project.deployed);
  const bannerUrl = project.projectBanner?.url || "/avatarHolder.jpg";

  // UI
  return (
    <>
      <style>{`
        @keyframes pv-rise {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .pv-rise { animation: pv-rise .7s cubic-bezier(.2,.7,.2,1) both; }
        .pv-rise-2 { animation-delay: .12s; }
        .pv-rise-3 { animation-delay: .24s; }
        @media (prefers-reduced-motion: reduce) {
          .pv-rise { animation: none; }
        }
      `}</style>

      {/* Reading progress */}
      <div
        className="fixed left-0 top-0 z-50 h-[3px] bg-lime-500 transition-[width] duration-150"
        style={{ width: `${progress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
      />

      <main className="min-h-screen px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => navigate("/#portfolio")}
              className="group inline-flex items-center gap-2 rounded-lg text-sm font-medium text-gray-500 transition hover:text-lime-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:text-gray-400 dark:hover:text-lime-400"
            >
              <ArrowLeft
                size={17}
                className="transition-transform group-hover:-translate-x-1"
              />
              Back to portfolio
            </button>

            <button
              onClick={copyLink}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white/70 px-4 py-1.5 text-xs font-medium text-gray-600 backdrop-blur transition hover:border-lime-500/50 hover:text-lime-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:text-lime-400"
            >
              <Copy size={13} />
              Copy link
            </button>
          </div>

          {/* Hero */}
          <section className="pv-rise group/hero relative overflow-hidden rounded-3xl border border-gray-200/80 bg-gray-100 shadow-xl shadow-black/5 dark:border-white/10 dark:bg-white/5 dark:shadow-black/40">
            <div className="relative aspect-[16/10] w-full sm:aspect-[21/9]">
              <img
                src={bannerUrl}
                alt={`${project.title} project preview`}
                className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover/hero:scale-[1.04]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

              <button
                onClick={() => setLightbox(true)}
                aria-label="View banner full size"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:scale-105 hover:bg-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
              >
                <Maximize2 size={17} />
              </button>

              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-5 p-5 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="min-w-0">
                  <span
                    className={`pv-rise pv-rise-2 mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${
                      deployed
                        ? "bg-lime-400/20 text-lime-300"
                        : "bg-red-400/20 text-red-300"
                    }`}
                  >
                    {deployed ? (
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-70 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-400" />
                      </span>
                    ) : (
                      <XCircle size={14} />
                    )}
                    {deployed ? "Live and deployed" : "Not deployed"}
                  </span>

                  <h1 className="pv-rise pv-rise-3 max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                    {project.title}
                  </h1>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2.5">
                  {project.projectLink && (
                    <a
                      href={project.projectLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-5 py-2.5 text-sm font-semibold text-black transition hover:-translate-y-0.5 hover:bg-lime-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <ExternalLink size={16} />
                      Live preview
                    </a>
                  )}

                  {project.gitRepoLink && (
                    <a
                      href={project.gitRepoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Github size={16} />
                      Source code
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Section navigation (scrollspy) */}
          <nav
            aria-label="Project sections"
            className="sticky top-20 z-30 -mx-1 overflow-x-auto rounded-2xl border border-gray-200/80 bg-white/80 p-1.5 shadow-sm backdrop-blur-xl [scrollbar-width:none] dark:border-white/10 dark:bg-black/50"
          >
            <ul className="flex min-w-max gap-1">
              {sections.map((section) => {
                const active = activeSection === section.id;
                return (
                  <li key={section.id}>
                    <button
                      onClick={() => scrollToSection(section.id)}
                      aria-current={active ? "true" : undefined}
                      className={`rounded-xl px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 ${
                        active
                          ? "bg-lime-500 text-black shadow-sm"
                          : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
                      }`}
                    >
                      {section.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Content & sidebar */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
            {/* Main column */}
            <div className="min-w-0 space-y-14">
              {/* About */}
              <section id="about" className="scroll-mt-40">
                <SectionTitle icon={Code2}>About this project</SectionTitle>
                <FormattedContent
                  content={project.description}
                  fallback="No project description available."
                />
              </section>

              {/* Technologies */}
              {technologiesList.length > 0 && (
                <section id="technologies" className="scroll-mt-40">
                  <SectionTitle icon={Layers3}>Technologies</SectionTitle>

                  <div className="flex flex-wrap gap-2.5">
                    {technologiesList.map((item, index) => (
                      <span
                        key={`${item}-${index}`}
                        className="cursor-default rounded-xl border border-lime-500/20 bg-lime-500/5 px-4 py-2 text-sm font-medium text-gray-700 transition duration-200 hover:-translate-y-0.5 hover:border-lime-500/60 hover:bg-lime-500/15 hover:shadow-md hover:shadow-lime-500/10 dark:text-gray-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Challenges */}
              {challenges.length > 0 && (
                <section id="challenges" className="scroll-mt-40">
                  <SectionTitle
                    icon={Wrench}
                    action={
                      challenges.length > 1 && (
                        <button
                          onClick={toggleAllChallenges}
                          className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-500 transition hover:bg-gray-100 hover:text-lime-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-lime-400"
                        >
                          {allOpen ? "Collapse all" : "Expand all"}
                        </button>
                      )
                    }
                  >
                    Challenges and solutions
                  </SectionTitle>

                  <div className="space-y-3">
                    {challenges.map((item, index) => (
                      <ChallengeItem
                        key={index}
                        index={index}
                        heading={item.heading}
                        details={item.details}
                        open={openChallenges.has(index)}
                        onToggle={() => toggleChallenge(index)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Future improvements */}
              {futurePlans.length > 0 && (
                <section id="future" className="scroll-mt-40">
                  <SectionTitle icon={Lightbulb}>What&apos;s next</SectionTitle>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {futurePlans.map((item, index) => (
                      <SpotlightCard
                        key={index}
                        glow="99,102,241"
                        className="rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50/70 to-white p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/10 dark:border-indigo-400/10 dark:from-indigo-500/[0.07] dark:to-white/[0.02] dark:hover:border-indigo-400/40"
                      >
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <h3 className="text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                            {item.heading}
                          </h3>
                          <ArrowUpRight
                            size={17}
                            className="mt-0.5 shrink-0 text-gray-400 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-500"
                          />
                        </div>

                        <p className="text-sm leading-6 text-gray-600 dark:text-gray-400">
                          {item.details || "Planned for a future release."}
                        </p>
                      </SpotlightCard>
                    ))}
                  </div>
                </section>
              )}

              {/* Stack */}
              {stackList.length > 0 && (
                <section id="stack" className="scroll-mt-40">
                  <SectionTitle icon={Code2}>Development stack</SectionTitle>

                  <div className="flex flex-wrap gap-2.5">
                    {stackList.map((item, index) => (
                      <span
                        key={`${item}-${index}`}
                        className="cursor-default rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-600 transition duration-200 hover:-translate-y-0.5 hover:border-gray-400 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:border-white/30"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar */}
            <aside className="min-w-0 space-y-5 lg:sticky lg:top-44 lg:self-start">
              {/* Status */}
              <div
                className={`rounded-2xl border p-5 ${
                  deployed
                    ? "border-lime-500/30 bg-lime-500/[0.06]"
                    : "border-red-500/20 bg-red-500/[0.04]"
                }`}
              >
                <div className="flex items-center gap-3">
                  {deployed ? (
                    <CheckCircle2 className="h-6 w-6 text-lime-500" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-500" />
                  )}
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {deployed ? "Successfully deployed" : "Not deployed"}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 text-gray-500 dark:text-gray-400">
                      {deployed
                        ? "This project is available online."
                        : "No live version is available right now."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Resources */}
              <div className="rounded-2xl border border-gray-200 p-5 dark:border-white/10">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                  Project links
                </h3>

                <div className="space-y-3">
                  {project.projectLink && (
                    <a
                      href={project.projectLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex w-full items-center justify-between rounded-xl bg-lime-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-lime-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
                    >
                      <span className="flex items-center gap-2">
                        <ExternalLink size={17} />
                        Live preview
                      </span>
                      <ArrowUpRight
                        size={17}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </a>
                  )}

                  {project.gitRepoLink && (
                    <a
                      href={project.gitRepoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex w-full items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
                    >
                      <span className="flex items-center gap-2">
                        <Github size={17} />
                        Source code
                      </span>
                      <ArrowUpRight
                        size={17}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </a>
                  )}

                  {!project.projectLink && !project.gitRepoLink && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No project links available.
                    </p>
                  )}
                </div>
              </div>

              {/* Summary */}
              <div className="rounded-2xl border border-gray-200 p-5 dark:border-white/10">
                <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-white">
                  At a glance
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      label: "Technologies",
                      value: technologiesList.length,
                      target: "technologies",
                    },
                    {
                      label: "Stack items",
                      value: stackList.length,
                      target: "stack",
                    },
                    {
                      label: "Challenges",
                      value: challenges.length,
                      target: "challenges",
                    },
                    {
                      label: "Planned",
                      value: futurePlans.length,
                      target: "future",
                    },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      disabled={stat.value === 0}
                      onClick={() => scrollToSection(stat.target)}
                      className="rounded-xl bg-gray-50 p-3 text-left transition hover:bg-lime-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 disabled:pointer-events-none disabled:opacity-50 dark:bg-white/5 dark:hover:bg-lime-500/10"
                    >
                      <span className="block text-2xl font-bold text-gray-900 dark:text-white">
                        {stat.value}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {stat.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>

          {/* Footer */}
          <div className="flex justify-center pt-4">
            <Button
              variant="outline"
              onClick={() => navigate("/#portfolio")}
              className="rounded-xl border-gray-200 dark:border-white/10"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to all projects
            </Button>
          </div>
        </div>
      </main>

      {/* Back to top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
        className={`fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-lime-500 text-black shadow-lg shadow-lime-500/30 transition duration-300 hover:-translate-y-1 hover:bg-lime-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
          showTop
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <ArrowUp size={20} />
      </button>

      {/* Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} banner`}
          onClick={() => setLightbox(false)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-10"
        >
          <button
            onClick={() => setLightbox(false)}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
          >
            <X size={20} />
          </button>

          <img
            src={bannerUrl}
            alt={`${project.title} project preview`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
};

export default ProjectView;
