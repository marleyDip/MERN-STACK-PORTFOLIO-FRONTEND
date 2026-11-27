import PropTypes from "prop-types";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Plus,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { axiosInstance } from "../utils/axiosInstance";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const parseList = (value, separator = ",") =>
  value
    ?.split(separator)
    .map((item) => item.trim())
    .filter(Boolean) || [];

const parseNumbered = (text) =>
  (text || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^\d+\.\s/.test(line))
    .map((line) => {
      const body = line.replace(/^\d+\.\s*/, "");
      const bold = body.match(/^\*\*(.+?)\*\*:?\s*(.*)$/);
      let heading = body;
      let details = "";

      if (bold) {
        heading = bold[1];
        details = bold[2];
      } else if (body.includes(":")) {
        const i = body.indexOf(":");
        heading = body.slice(0, i);
        details = body.slice(i + 1);
      }

      return {
        heading: heading.replace(/\*\*/g, "").replace(/:$/, "").trim(),
        details: details.replace(/\*\*/g, "").trim(),
      };
    });

/* -------------------------------------------------------------------------- */
/* Building blocks                                                            */
/* -------------------------------------------------------------------------- */

const FormattedContent = ({ content, fallback }) => {
  if (!content?.trim()) {
    return <p className="text-zinc-500">{fallback}</p>;
  }

  const renderInline = (text) =>
    text.split(/(\*\*.*?\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={i} className="font-semibold text-zinc-950 dark:text-white">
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
    <div className="space-y-5 text-lg leading-8 text-zinc-600 dark:text-zinc-300 sm:text-xl sm:leading-9">
      {blocks.map((block, i) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);

        if (lines.every((l) => /^\d+\.\s/.test(l))) {
          return (
            <ol
              key={i}
              className="list-decimal space-y-3 pl-6 marker:font-semibold marker:text-lime-600 dark:marker:text-lime-400"
            >
              {lines.map((l, j) => (
                <li key={j} className="pl-1">
                  {renderInline(l.replace(/^\d+\.\s*/, ""))}
                </li>
              ))}
            </ol>
          );
        }

        return <p key={i}>{renderInline(lines.join(" "))}</p>;
      })}
    </div>
  );
};

FormattedContent.propTypes = {
  content: PropTypes.string,
  fallback: PropTypes.string,
};

// Endless horizontal ticker; pauses on hover, becomes a scroller for reduced motion
const Marquee = ({ items }) => {
  const loop = [...items, ...items];

  return (
    <div
      className="pv3-marquee group relative overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      aria-label={`Technologies: ${items.join(", ")}`}
    >
      <div className="pv3-track flex w-max gap-3 group-hover:[animation-play-state:paused]">
        {loop.map((item, i) => (
          <span
            key={`${item}-${i}`}
            aria-hidden={i >= items.length}
            className="whitespace-nowrap rounded-full border border-zinc-200 bg-white px-6 py-3 text-lg font-medium text-zinc-800 transition hover:border-lime-500 hover:bg-lime-400 hover:text-black dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:border-lime-400 dark:hover:bg-lime-400 dark:hover:text-black sm:text-xl"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

Marquee.propTypes = { items: PropTypes.arrayOf(PropTypes.string).isRequired };

const Skeleton = () => (
  <main className="min-h-screen bg-zinc-950 px-4 pt-32" aria-busy="true">
    <div className="mx-auto max-w-6xl animate-pulse space-y-5">
      <div className="h-6 w-24 rounded-full bg-white/10" />
      <div className="h-20 w-3/4 rounded-2xl bg-white/10" />
      <div className="h-5 w-1/2 rounded bg-white/10" />
    </div>
  </main>
);

/* -------------------------------------------------------------------------- */
/* Project View                                                               */
/* -------------------------------------------------------------------------- */

const ProjectView = () => {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  const [openRow, setOpenRow] = useState(0);

  const carouselRef = useRef(null);

  const { id } = useParams();
  const navigate = useNavigate();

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

    if (id) getProject();
    else setLoading(false);
  }, [id]);

  // Parallax value for the hero (stops updating once the hero is off screen)
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setScrollY(Math.min(window.scrollY, 900)),
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const technologies = useMemo(
    () => parseList(project?.technologies),
    [project],
  );
  const stack = useMemo(() => parseList(project?.stack), [project]);
  const challenges = useMemo(
    () => parseNumbered(project?.challenges),
    [project],
  );
  const roadmap = useMemo(() => parseNumbered(project?.futurePlans), [project]);

  const scrollCarousel = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.min(420, el.clientWidth * 0.85),
      behavior: "smooth",
    });
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };

  if (loading) return <Skeleton />;

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="rounded-2xl bg-zinc-100 p-5 dark:bg-white/5">
          <Code2 className="h-10 w-10 text-zinc-400" />
        </div>
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-white">
          Project not found
        </h2>
        <p className="max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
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

  return (
    <>
      <style>{`
        @keyframes pv3-rise {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .pv3-rise   { animation: pv3-rise .9s cubic-bezier(.2,.7,.2,1) both; }
        .pv3-d1 { animation-delay: .1s; }
        .pv3-d2 { animation-delay: .25s; }
        .pv3-d3 { animation-delay: .4s; }
        @keyframes pv3-scroll { to { transform: translateX(-50%); } }
        .pv3-track { animation: pv3-scroll 38s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .pv3-rise { animation: none; }
          .pv3-track { animation: none; }
          .pv3-marquee { overflow-x: auto; }
        }
      `}</style>

      <main className="min-h-screen bg-white text-zinc-900 dark:bg-zinc-950 dark:text-white">
        {/* ------------------------------ Hero ------------------------------ */}
        <section className="relative isolate flex min-h-[92vh] flex-col justify-end overflow-hidden bg-zinc-950">
          <img
            src={bannerUrl}
            alt={`${project.title} project preview`}
            className="absolute inset-0 -z-20 h-[120%] w-full object-cover opacity-70"
            style={{
              transform: `translateY(${scrollY * 0.25}px) scale(${1 + scrollY * 0.0002})`,
            }}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-zinc-950/20" />

          {/* Top actions */}
          <div className="absolute inset-x-0 top-24 mx-auto flex w-full max-w-6xl items-center justify-between px-4 sm:top-28 sm:px-6">
            <button
              onClick={() => navigate("/#portfolio")}
              className="group inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
            >
              <ArrowLeft
                size={16}
                className="transition-transform group-hover:-translate-x-1"
              />
              Portfolio
            </button>

            <button
              onClick={copyLink}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
            >
              <Copy size={14} />
              Copy link
            </button>
          </div>

          <div
            className="mx-auto w-full max-w-6xl px-4 pb-16 pt-48 sm:px-6 sm:pb-20"
            style={{ opacity: Math.max(0, 1 - scrollY / 520) }}
          >
            <span
              className={`pv3-rise inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold backdrop-blur-md ${
                deployed
                  ? "bg-lime-400/15 text-lime-300"
                  : "bg-red-400/15 text-red-300"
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
              {deployed ? "Live now" : "Not deployed"}
            </span>

            <h1 className="pv3-rise pv3-d1 mt-6 max-w-5xl text-5xl font-extrabold leading-[0.98] tracking-tighter text-white sm:text-7xl lg:text-8xl">
              {project.title}
            </h1>

            <div className="pv3-rise pv3-d2 mt-10 flex flex-wrap items-center gap-3">
              {project.projectLink && (
                <a
                  href={project.projectLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full bg-lime-400 px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-lime-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <ExternalLink size={16} />
                  Open live site
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              )}

              {project.gitRepoLink && (
                <a
                  href={project.gitRepoLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Github size={16} />
                  Source code
                </a>
              )}

              <a
                href="#story"
                className="pv3-rise pv3-d3 ml-auto hidden items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white sm:inline-flex"
              >
                Read the story
                <ArrowDown
                  size={16}
                  className="animate-bounce motion-reduce:animate-none"
                />
              </a>
            </div>
          </div>
        </section>

        {/* ------------------------------ Story ----------------------------- */}
        <section
          id="story"
          className="mx-auto grid max-w-6xl scroll-mt-24 gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[280px_1fr] lg:gap-16 lg:py-32"
        >
          <h2 className="text-4xl font-bold tracking-tight sm:text-5xl lg:sticky lg:top-28 lg:self-start">
            The story
          </h2>

          <div className="min-w-0">
            <FormattedContent
              content={project.description}
              fallback="No project description available."
            />

            {stack.length > 0 && (
              <div className="mt-12 border-t border-zinc-200 pt-8 dark:border-white/10">
                <p className="mb-4 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Built with
                </p>
                <div className="flex flex-wrap gap-2">
                  {stack.map((item, i) => (
                    <span
                      key={`${item}-${i}`}
                      className="rounded-lg bg-zinc-100 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-lime-400 hover:text-black dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-lime-400 dark:hover:text-black"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ---------------------------- Technologies ------------------------ */}
        {technologies.length > 0 && (
          <section className="border-y border-zinc-200 bg-zinc-50 py-16 dark:border-white/10 dark:bg-white/[0.02]">
            <div className="mx-auto mb-8 max-w-6xl px-4 sm:px-6">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Technologies used
              </h2>
            </div>
            <Marquee items={technologies} />
          </section>
        )}

        {/* ---------------------------- Challenges -------------------------- */}
        {challenges.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6 lg:py-32">
            <h2 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
              What was hard, and how it got solved
            </h2>

            <div className="mt-12 border-t border-zinc-200 dark:border-white/10">
              {challenges.map((item, i) => {
                const open = openRow === i;
                return (
                  <div
                    key={i}
                    className="border-b border-zinc-200 dark:border-white/10"
                  >
                    <button
                      onClick={() => setOpenRow(open ? -1 : i)}
                      aria-expanded={open}
                      className="group flex w-full items-center justify-between gap-6 py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 sm:py-8"
                    >
                      <span
                        className={`text-xl font-semibold tracking-tight transition-colors duration-300 sm:text-3xl ${
                          open
                            ? "text-lime-600 dark:text-lime-400"
                            : "text-zinc-900 group-hover:text-lime-600 dark:text-white dark:group-hover:text-lime-400"
                        }`}
                      >
                        {item.heading}
                      </span>

                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition duration-300 ${
                          open
                            ? "rotate-45 border-lime-500 bg-lime-400 text-black"
                            : "border-zinc-300 text-zinc-600 group-hover:border-lime-500 dark:border-white/20 dark:text-zinc-300"
                        }`}
                      >
                        <Plus size={20} />
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-500 ease-out ${
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-3xl pb-8 text-base leading-8 text-zinc-600 dark:text-zinc-300 sm:text-lg">
                          {item.details || "No additional details provided."}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ------------------------------ Roadmap --------------------------- */}
        {roadmap.length > 0 && (
          <section className="bg-zinc-950 py-24 text-white lg:py-32">
            <div className="mx-auto flex max-w-6xl items-end justify-between gap-6 px-4 sm:px-6">
              <h2 className="max-w-xl text-4xl font-bold tracking-tight sm:text-5xl">
                Where it goes next
              </h2>

              <div className="flex gap-2">
                <button
                  onClick={() => scrollCarousel(-1)}
                  aria-label="Scroll left"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 transition hover:border-lime-400 hover:text-lime-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={() => scrollCarousel(1)}
                  aria-label="Scroll right"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 transition hover:border-lime-400 hover:text-lime-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div
              ref={carouselRef}
              tabIndex={0}
              aria-label="Planned improvements"
              className="mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:none] focus-visible:outline-none sm:px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"
            >
              {roadmap.map((item, i) => (
                <article
                  key={i}
                  className="group flex min-h-[300px] w-[82vw] shrink-0 snap-start flex-col justify-between rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-7 transition duration-300 hover:-translate-y-1.5 hover:border-lime-400/50 sm:w-[380px]"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-5xl font-bold text-white/15 transition-colors group-hover:text-lime-400">
                      {i + 1}
                    </span>
                    <ArrowUpRight
                      size={22}
                      className="text-white/30 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-lime-400"
                    />
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">
                      {item.heading}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-zinc-400">
                      {item.details || "Planned for a future release."}
                    </p>
                  </div>
                </article>
              ))}
              <div className="w-4 shrink-0 sm:w-12" aria-hidden="true" />
            </div>
          </section>
        )}

        {/* ------------------------------ Footer ---------------------------- */}
        <section className="mx-auto max-w-6xl px-4 py-24 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
            Want to see more?
          </h2>
          <Button
            onClick={() => navigate("/#portfolio")}
            className="mt-8 rounded-full px-8 py-6 text-base"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back to all projects
          </Button>
        </section>
      </main>
    </>
  );
};

export default ProjectView;
