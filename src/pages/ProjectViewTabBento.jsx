import PropTypes from "prop-types";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  Github,
  Layers3,
  Lightbulb,
  Wrench,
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
    return <p className="text-sm text-zinc-500">{fallback}</p>;
  }

  const renderInline = (text) =>
    text.split(/(\*\*.*?\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={i} className="font-semibold text-zinc-900 dark:text-white">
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
    <div className="space-y-4 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300 sm:text-base sm:leading-8">
      {blocks.map((block, i) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);

        if (lines.every((l) => /^\d+\.\s/.test(l))) {
          return (
            <ol
              key={i}
              className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-lime-600 dark:marker:text-lime-400"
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

// Banner inside a browser-style frame that tilts toward the cursor
const TiltFrame = ({ src, alt, host }) => {
  const ref = useRef(null);

  const canAnimate = () =>
    typeof window !== "undefined" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onMove = (event) => {
    const el = ref.current;
    if (!el || !canAnimate()) return;
    const r = el.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1100px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) scale3d(1.015,1.015,1.015)`;
  };

  const onLeave = () => {
    if (ref.current) {
      ref.current.style.transform =
        "perspective(1100px) rotateY(0deg) rotateX(0deg) scale3d(1,1,1)";
    }
  };

  return (
    <div onMouseMove={onMove} onMouseLeave={onLeave} className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-lime-400/25 via-emerald-400/10 to-transparent blur-3xl"
      />
      <div
        ref={ref}
        className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-black/10 transition-transform duration-200 ease-out will-change-transform dark:border-white/10 dark:bg-zinc-900 dark:shadow-black/50"
      >
        <div className="flex items-center gap-3 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-white/15" />
          </div>
          <div className="min-w-0 flex-1 truncate rounded-md bg-white px-3 py-1 text-center text-xs text-zinc-500 dark:bg-white/5 dark:text-zinc-400">
            {host}
          </div>
        </div>
        <img
          src={src}
          alt={alt}
          className="aspect-[16/10] w-full object-cover"
        />
      </div>
    </div>
  );
};

TiltFrame.propTypes = {
  src: PropTypes.string.isRequired,
  alt: PropTypes.string.isRequired,
  host: PropTypes.string,
};

const Skeleton = () => (
  <main
    className="min-h-screen px-4 pb-20 pt-28 sm:px-6 sm:pt-32"
    aria-busy="true"
  >
    <div className="mx-auto grid max-w-6xl animate-pulse items-center gap-10 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="h-6 w-28 rounded-full bg-zinc-200 dark:bg-white/10" />
        <div className="h-12 w-4/5 rounded-xl bg-zinc-200 dark:bg-white/10" />
        <div className="h-4 w-full rounded bg-zinc-200 dark:bg-white/10" />
        <div className="h-4 w-2/3 rounded bg-zinc-200 dark:bg-white/10" />
      </div>
      <div className="aspect-[16/10] rounded-2xl bg-zinc-200 dark:bg-white/10" />
    </div>
  </main>
);

/* -------------------------------------------------------------------------- */
/* Project View                                                               */
/* -------------------------------------------------------------------------- */

const ProjectView = () => {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");
  const [selected, setSelected] = useState(0);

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

  const tabs = useMemo(
    () =>
      [
        { id: "overview", label: "Overview", icon: Layers3, show: true },
        {
          id: "challenges",
          label: "Challenges",
          icon: Wrench,
          count: challenges.length,
          show: challenges.length > 0,
        },
        {
          id: "roadmap",
          label: "Roadmap",
          icon: Lightbulb,
          count: roadmap.length,
          show: roadmap.length > 0,
        },
      ].filter((t) => t.show),
    [challenges, roadmap],
  );

  const onTabKey = (event) => {
    const index = tabs.findIndex((t) => t.id === tab);
    if (event.key === "ArrowRight") setTab(tabs[(index + 1) % tabs.length].id);
    if (event.key === "ArrowLeft")
      setTab(tabs[(index - 1 + tabs.length) % tabs.length].id);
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
  const host = project.projectLink
    ? project.projectLink.replace(/^https?:\/\//, "").replace(/\/$/, "")
    : "not deployed yet";

  const current = challenges[selected] || challenges[0];

  return (
    <>
      <style>{`
        @keyframes pv2-in {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .pv2-in { animation: pv2-in .35s ease-out both; }
        @keyframes pv2-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
        .pv2-grow { transform-origin: top; animation: pv2-grow .9s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .pv2-in, .pv2-grow { animation: none; }
        }
      `}</style>

      <main className="min-h-screen px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
        <div className="mx-auto max-w-6xl">
          {/* Top bar */}
          <div className="mb-10 flex items-center justify-between gap-3">
            <button
              onClick={() => navigate("/#portfolio")}
              className="group inline-flex items-center gap-2 rounded-lg text-sm font-medium text-zinc-500 transition hover:text-lime-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:text-zinc-400 dark:hover:text-lime-400"
            >
              <ArrowLeft
                size={17}
                className="transition-transform group-hover:-translate-x-1"
              />
              Portfolio
            </button>

            <button
              onClick={copyLink}
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <Copy size={13} />
              Copy link
            </button>
          </div>

          {/* Split hero */}
          <section className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            <div className="min-w-0">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
                  deployed
                    ? "border-lime-500/30 bg-lime-500/10 text-lime-700 dark:text-lime-300"
                    : "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300"
                }`}
              >
                {deployed ? (
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-500 opacity-60 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-500" />
                  </span>
                ) : (
                  <XCircle size={13} />
                )}
                {deployed ? "Live" : "Offline"}
              </span>

              <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight text-zinc-900 dark:text-white sm:text-5xl lg:text-6xl">
                {project.title}
              </h1>

              <p className="mt-5 line-clamp-4 max-w-xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
                {(project.description || "")
                  .replace(/\*\*/g, "")
                  .replace(/\s+/g, " ")
                  .trim() || "No project description available."}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                {project.projectLink && (
                  <a
                    href={project.projectLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-lime-500 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-offset-2 dark:bg-white dark:text-black dark:hover:bg-lime-400 dark:focus-visible:ring-offset-black"
                  >
                    <ExternalLink size={16} />
                    Open live site
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </a>
                )}

                {project.gitRepoLink && (
                  <a
                    href={project.gitRepoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 px-5 py-3 text-sm font-semibold text-zinc-800 transition hover:border-zinc-900 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:border-white/15 dark:text-zinc-100 dark:hover:border-white/40 dark:hover:bg-white/5"
                  >
                    <Github size={16} />
                    View source
                  </a>
                )}
              </div>
            </div>

            <TiltFrame
              src={bannerUrl}
              alt={`${project.title} project preview`}
              host={host}
            />
          </section>

          {/* Tabs */}
          <section className="mt-20">
            <div
              role="tablist"
              aria-label="Project details"
              onKeyDown={onTabKey}
              className="flex gap-1 overflow-x-auto border-b border-zinc-200 [scrollbar-width:none] dark:border-white/10"
            >
              {tabs.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    role="tab"
                    id={`tab-${t.id}`}
                    aria-selected={active}
                    aria-controls={`panel-${t.id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setTab(t.id)}
                    className={`relative inline-flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 ${
                      active
                        ? "text-zinc-900 dark:text-white"
                        : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                    }`}
                  >
                    <t.icon size={16} />
                    {t.label}
                    {t.count > 0 && (
                      <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                        {t.count}
                      </span>
                    )}
                    <span
                      className={`absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-lime-500 transition-opacity duration-200 ${
                        active ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="pt-10">
              {/* Overview */}
              {tab === "overview" && (
                <div
                  key="overview"
                  role="tabpanel"
                  id="panel-overview"
                  aria-labelledby="tab-overview"
                  className="pv2-in grid gap-6 lg:grid-cols-3"
                >
                  <div className="rounded-3xl border border-zinc-200 p-6 dark:border-white/10 sm:p-8 lg:col-span-2">
                    <h2 className="mb-5 text-xl font-semibold text-zinc-900 dark:text-white">
                      About this project
                    </h2>
                    <FormattedContent
                      content={project.description}
                      fallback="No project description available."
                    />
                  </div>

                  <div className="space-y-6">
                    <div
                      className={`rounded-3xl border p-6 ${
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
                        <div className="min-w-0">
                          <p className="font-semibold text-zinc-900 dark:text-white">
                            {deployed ? "Deployed" : "Not deployed"}
                          </p>
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {deployed ? host : "No live version available"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {technologies.length > 0 && (
                      <div className="rounded-3xl border border-zinc-200 p-6 dark:border-white/10">
                        <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-white">
                          Technologies
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {technologies.map((item, i) => (
                            <span
                              key={`${item}-${i}`}
                              className="rounded-lg border border-lime-500/20 bg-lime-500/5 px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:border-lime-500/60 hover:bg-lime-500/15 dark:text-zinc-200"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {stack.length > 0 && (
                      <div className="rounded-3xl border border-zinc-200 p-6 dark:border-white/10">
                        <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-white">
                          Development stack
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {stack.map((item, i) => (
                            <span
                              key={`${item}-${i}`}
                              className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-200 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Challenges: list on the left, detail on the right */}
              {tab === "challenges" && current && (
                <div
                  key="challenges"
                  role="tabpanel"
                  id="panel-challenges"
                  aria-labelledby="tab-challenges"
                  className="pv2-in grid gap-6 lg:grid-cols-[320px_1fr]"
                >
                  <ul className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] lg:flex-col lg:overflow-visible lg:pb-0">
                    {challenges.map((item, i) => {
                      const active = i === selected;
                      return (
                        <li key={i} className="shrink-0 lg:shrink">
                          <button
                            onClick={() => setSelected(i)}
                            aria-current={active ? "true" : undefined}
                            className={`flex w-64 items-start gap-3 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 lg:w-full ${
                              active
                                ? "border-lime-500/50 bg-lime-500/10"
                                : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/5"
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                                active
                                  ? "bg-lime-500 text-black"
                                  : "bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-300"
                              }`}
                            >
                              {i + 1}
                            </span>
                            <span className="line-clamp-2 text-sm font-medium text-zinc-900 dark:text-white">
                              {item.heading}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <div
                    key={selected}
                    className="pv2-in flex min-h-[260px] flex-col justify-between rounded-3xl border border-zinc-200 bg-gradient-to-br from-lime-500/[0.05] to-transparent p-6 dark:border-white/10 sm:p-8"
                  >
                    <div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        Challenge {selected + 1} of {challenges.length}
                      </p>
                      <h3 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">
                        {current.heading}
                      </h3>
                      <p className="mt-4 max-w-2xl text-base leading-8 text-zinc-600 dark:text-zinc-300">
                        {current.details || "No additional details provided."}
                      </p>
                    </div>

                    <div className="mt-8 flex gap-2">
                      <button
                        onClick={() =>
                          setSelected(
                            (selected - 1 + challenges.length) %
                              challenges.length,
                          )
                        }
                        aria-label="Previous challenge"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 text-zinc-700 transition hover:border-lime-500 hover:text-lime-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:border-white/15 dark:text-zinc-200"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        onClick={() =>
                          setSelected((selected + 1) % challenges.length)
                        }
                        aria-label="Next challenge"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-300 text-zinc-700 transition hover:border-lime-500 hover:text-lime-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500 dark:border-white/15 dark:text-zinc-200"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Roadmap: a real sequence, so a timeline fits */}
              {tab === "roadmap" && (
                <div
                  key="roadmap"
                  role="tabpanel"
                  id="panel-roadmap"
                  aria-labelledby="tab-roadmap"
                  className="pv2-in mx-auto max-w-3xl"
                >
                  <ol className="relative space-y-6 pl-10">
                    <span
                      aria-hidden="true"
                      className="pv2-grow absolute bottom-3 left-[15px] top-3 w-px bg-gradient-to-b from-lime-500 via-zinc-300 to-transparent dark:via-white/15"
                    />
                    {roadmap.map((item, i) => (
                      <li key={i} className="group relative">
                        <span
                          className={`absolute -left-10 top-4 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                            i === 0
                              ? "border-lime-500 bg-lime-500 text-black"
                              : "border-zinc-300 bg-white text-zinc-500 group-hover:border-lime-500 group-hover:text-lime-600 dark:border-white/20 dark:bg-zinc-950 dark:text-zinc-400"
                          }`}
                        >
                          {i + 1}
                        </span>

                        <div className="rounded-2xl border border-zinc-200 p-5 transition duration-300 group-hover:translate-x-1 group-hover:border-lime-500/40 group-hover:bg-lime-500/[0.04] dark:border-white/10">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-base font-semibold text-zinc-900 dark:text-white">
                              {item.heading}
                            </h3>
                            {i === 0 && (
                              <span className="shrink-0 rounded-full bg-lime-500/15 px-2.5 py-0.5 text-xs font-semibold text-lime-700 dark:text-lime-300">
                                Up next
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-sm leading-7 text-zinc-600 dark:text-zinc-400">
                            {item.details || "Planned for a future release."}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </section>

          {/* Footer */}
          <div className="mt-20 flex justify-center">
            <Button
              variant="outline"
              onClick={() => navigate("/#portfolio")}
              className="rounded-xl border-zinc-200 dark:border-white/10"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to all projects
            </Button>
          </div>
        </div>
      </main>
    </>
  );
};

export default ProjectView;
