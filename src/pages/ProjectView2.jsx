import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import
    {
        ArrowLeft,
        ArrowUpRight,
        CheckCircle2,
        Code2,
        ExternalLink,
        Github,
        Layers3,
        Lightbulb,
        LoaderCircle,
        Wrench,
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

// Section Heading
const SectionTitle = ({ icon: Icon, children }) => (
  <div className="mb-4 flex items-center gap-2.5">
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-500/10 text-lime-600 dark:text-lime-400">
      <Icon size={18} />
    </div>

    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
      {children}
    </h3>
  </div>
);

SectionTitle.propTypes = {
  icon: PropTypes.elementType.isRequired,
  children: PropTypes.node,
};

// Formatted Content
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
          className="font-semibold text-gray-800 dark:text-gray-100"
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
    <div className="space-y-4 text-sm leading-7 text-gray-600 dark:text-gray-300 sm:text-base">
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

// Project View
const ProjectView = () => {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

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

    if (id) {
      getProject();
    } else {
      setLoading(false);
    }
  }, [id]);

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-lime-500" />
      </div>
    );
  }

  // Not Found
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
          This project may have been removed or the link is invalid.
        </p>

        <Button onClick={() => navigate("/#portfolio")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Portfolio
        </Button>
      </div>
    );
  }

  // Project Data
  const technologiesList = parseList(project.technologies);
  const stackList = parseList(project.stack);

  const deployed = Boolean(project.deployed);

  // Main UI
  return (
    <main className="min-h-screen px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => navigate("/#portfolio")}
            className="group inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-lime-600 dark:text-gray-400 dark:hover:text-lime-400"
          >
            <ArrowLeft
              size={17}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to Portfolio
          </button>

          <span className="rounded-full border border-gray-200 bg-white/70 px-4 py-1.5 text-xs font-medium text-gray-500 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
            Project Overview
          </span>
        </div>

        {/* Project Card */}
        <section className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-darkHover/30">
          {/* Project Banner */}
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-100 sm:aspect-[21/9] dark:bg-white/5">
            <img
              src={project.projectBanner?.url || "/avatarHolder.jpg"}
              alt={`${project.title} project preview`}
              className="h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${
                    deployed
                      ? "bg-lime-400/20 text-lime-300"
                      : "bg-red-400/20 text-red-300"
                  }`}
                >
                  {deployed ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <XCircle size={14} />
                  )}

                  {deployed ? "Live & Deployed" : "Not Deployed"}
                </span>
              </div>

              <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {project.title}
              </h1>

              <p className="mt-2 text-sm text-white/70 sm:text-base">
                Project Details & Technology Overview
              </p>
            </div>
          </div>

          {/* Project Content */}
          <div className="grid grid-cols-1 gap-10 p-5 sm:p-8 lg:grid-cols-[1fr_300px] lg:gap-12">
            {/* Main Content */}
            <div className="min-w-0 space-y-10">
              {/* About Project */}
              <section>
                <SectionTitle icon={Code2}>About This Project</SectionTitle>

                <FormattedContent
                  content={project.description}
                  fallback="No project description available."
                />
              </section>

              {/* Technologies */}
              {technologiesList.length > 0 && (
                <section>
                  <SectionTitle icon={Layers3}>Technologies</SectionTitle>

                  <div className="flex flex-wrap gap-2">
                    {technologiesList.map((item, index) => (
                      <span
                        key={index}
                        className="rounded-lg border border-lime-500/15 bg-lime-500/5 px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:border-lime-500/40 hover:bg-lime-500/10 dark:text-gray-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Challenges & Solutions */}
              {project.challenges && (
                <section>
                  <SectionTitle icon={Wrench}>
                    Challenges & Solutions
                  </SectionTitle>

                  <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.025] sm:p-7">
                    {/* Decorative Background */}
                    <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime-500/[0.06] blur-3xl" />

                    <div className="relative space-y-6">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-500/10 text-lime-600 dark:text-lime-400">
                          <Wrench size={19} />
                        </div>

                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            Technical Challenges
                          </h4>
                          <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                            Key engineering challenges encountered during
                            development
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {project.challenges
                          .replace(/\r\n/g, "\n")
                          .split(/\n\s*\n/)
                          .filter(Boolean)
                          .flatMap((block) => block.split("\n"))
                          .filter((line) => /^\d+\.\s/.test(line.trim()))
                          .map((line, index) => {
                            const content = line
                              .trim()
                              .replace(/^\d+\.\s*/, "");
                            const [heading, ...details] = content.split(":**");

                            return (
                              <div
                                key={index}
                                className="group relative flex gap-4 rounded-xl border border-gray-100 bg-gray-50/80 p-4 transition-all duration-300 hover:border-lime-500/30 hover:bg-lime-500/[0.035] dark:border-white/[0.06] dark:bg-white/[0.02] dark:hover:border-lime-500/20"
                              >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lime-500/10 text-sm font-bold text-lime-700 dark:text-lime-400">
                                  {String(index + 1).padStart(2, "0")}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <h5 className="text-sm font-semibold text-gray-900 dark:text-white">
                                    {heading
                                      .replace(/^\*\*/, "")
                                      .replace(/\*\*$/, "")}
                                  </h5>

                                  <p className="mt-1 text-sm leading-6 text-gray-600 dark:text-gray-400">
                                    {details
                                      .join(":**")
                                      .replace(/\*\*/g, "")
                                      .trim()}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Future Improvements */}
              {project.futurePlans && (
                <section>
                  <SectionTitle icon={Lightbulb}>
                    Future Improvements
                  </SectionTitle>

                  <div className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/60 p-5 shadow-sm dark:border-indigo-400/10 dark:from-indigo-500/[0.07] dark:via-white/[0.025] dark:to-violet-500/[0.06] sm:p-7">
                    {/* Decorative Background */}
                    <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/[0.08] blur-3xl" />

                    <div className="relative space-y-6">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          <Lightbulb size={19} />
                        </div>

                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            What&apos;s Next?
                          </h4>
                          <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                            Planned features and opportunities for future
                            development
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {project.futurePlans
                          .replace(/\r\n/g, "\n")
                          .split(/\n\s*\n/)
                          .filter(Boolean)
                          .flatMap((block) => block.split("\n"))
                          .filter((line) => /^\d+\.\s/.test(line.trim()))
                          .map((line, index) => {
                            const content = line
                              .trim()
                              .replace(/^\d+\.\s*/, "");
                            const [heading, ...details] = content.split(":**");

                            return (
                              <div
                                key={index}
                                className="group rounded-xl border border-indigo-100/80 bg-white/80 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md dark:border-white/[0.07] dark:bg-white/[0.035] dark:hover:border-indigo-400/30"
                              >
                                <div className="mb-3 flex items-center justify-between">
                                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                    {String(index + 1).padStart(2, "0")}
                                  </span>

                                  <ArrowUpRight
                                    size={16}
                                    className="text-gray-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-500"
                                  />
                                </div>

                                <h5 className="text-sm font-semibold text-gray-900 dark:text-white">
                                  {heading
                                    .replace(/^\*\*/, "")
                                    .replace(/\*\*$/, "")}
                                </h5>

                                <p className="mt-2 text-xs leading-6 text-gray-500 dark:text-gray-400 sm:text-sm">
                                  {details
                                    .join(":**")
                                    .replace(/\*\*/g, "")
                                    .trim()}
                                </p>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {/* Development Stack */}
              {stackList.length > 0 && (
                <section>
                  <SectionTitle icon={Code2}>Development Stack</SectionTitle>

                  <div className="flex flex-wrap gap-2">
                    {stackList.map((item, index) => (
                      <span
                        key={index}
                        className="rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm font-medium text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar */}
            <aside className="min-w-0 space-y-6 lg:sticky lg:top-28 lg:self-start">
              {/* Deployment Status */}
              <div className="rounded-2xl border border-gray-200 bg-gray-50/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Deployment Status
                </p>

                <div className="mt-3 flex items-center gap-2">
                  {deployed ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-lime-500" />

                      <span className="font-semibold text-gray-900 dark:text-white">
                        Successfully Deployed
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-red-500" />

                      <span className="font-semibold text-gray-900 dark:text-white">
                        Not Deployed
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
                  {deployed
                    ? "This project is available online."
                    : "This project is not currently available as a live deployment."}
                </p>
              </div>

              {/* Project Resources */}
              <div className="rounded-2xl border border-gray-200 p-5 dark:border-white/10">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Project Resources
                </p>

                <div className="space-y-3">
                  {project.projectLink && (
                    <a
                      href={project.projectLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-between rounded-xl bg-lime-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-lime-400"
                    >
                      <span className="flex items-center gap-2">
                        <ExternalLink size={17} />
                        Live Preview
                      </span>

                      <ArrowUpRight size={17} />
                    </a>
                  )}

                  {project.gitRepoLink && (
                    <a
                      href={project.gitRepoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
                    >
                      <span className="flex items-center gap-2">
                        <Github size={17} />
                        Source Code
                      </span>

                      <ArrowUpRight size={17} />
                    </a>
                  )}

                  {!project.projectLink && !project.gitRepoLink && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No project links available.
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Project Info */}
              <div className="rounded-2xl border border-gray-200 p-5 dark:border-white/10">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Project Summary
                </p>

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Technologies
                    </span>

                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {technologiesList.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Stack
                    </span>

                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {stackList.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Status
                    </span>

                    <span
                      className={`text-sm font-semibold ${
                        deployed
                          ? "text-lime-600 dark:text-lime-400"
                          : "text-red-500"
                      }`}
                    >
                      {deployed ? "Live" : "Offline"}
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Footer */}
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            onClick={() => navigate("/#portfolio")}
            className="rounded-xl border-gray-200 dark:border-white/10"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to All Projects
          </Button>
        </div>
      </div>
    </main>
  );
};

export default ProjectView;

// import PropTypes from "prop-types";
// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { toast } from "react-toastify";

// import {
//   ArrowLeft,
//   ArrowUpRight,
//   CheckCircle2,
//   Code2,
//   ExternalLink,
//   Github,
//   Layers3,
//   Lightbulb,
//   LoaderCircle,
//   Wrench,
//   XCircle,
// } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import { axiosInstance } from "../utils/axiosInstance";

// // Helpers
// const parseList = (value, separator = ",") =>
//   value
//     ?.split(separator)
//     .map((item) => item.trim())
//     .filter(Boolean) || [];

// // Section Heading
// const SectionTitle = ({ icon: Icon, children }) => (
//   <div className="mb-4 flex items-center gap-2.5">
//     <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-500/10 text-lime-600 dark:text-lime-400">
//       <Icon size={18} />
//     </div>

//     <h3 className="text-base font-semibold text-gray-900 dark:text-white">
//       {children}
//     </h3>
//   </div>
// );

// SectionTitle.propTypes = {
//   icon: PropTypes.elementType.isRequired,
//   children: PropTypes.node,
// };

// // Formatted Content
// const FormattedContent = ({ content, fallback }) => {
//   if (!content?.trim()) {
//     return (
//       <p className="text-sm text-gray-500 dark:text-gray-400">{fallback}</p>
//     );
//   }

//   const renderInline = (text) =>
//     text.split(/(\*\*.*?\*\*)/g).map((part, index) =>
//       part.startsWith("**") && part.endsWith("**") ? (
//         <strong
//           key={index}
//           className="font-semibold text-gray-800 dark:text-gray-100"
//         >
//           {part.slice(2, -2)}
//         </strong>
//       ) : (
//         part
//       ),
//     );

//   const blocks = content
//     .replace(/\r\n/g, "\n")
//     .trim()
//     .split(/\n\s*\n/);

//   return (
//     <div className="space-y-4 text-sm leading-7 text-gray-600 dark:text-gray-300 sm:text-base">
//       {blocks.map((block, index) => {
//         const lines = block
//           .split("\n")
//           .map((line) => line.trim())
//           .filter(Boolean);

//         const isOrderedList = lines.every((line) => /^\d+\.\s/.test(line));

//         if (isOrderedList) {
//           return (
//             <ol
//               key={index}
//               className="list-decimal space-y-3 pl-5 marker:font-semibold marker:text-lime-600 dark:marker:text-lime-400"
//             >
//               {lines.map((line, itemIndex) => (
//                 <li key={itemIndex} className="pl-1">
//                   {renderInline(line.replace(/^\d+\.\s*/, ""))}
//                 </li>
//               ))}
//             </ol>
//           );
//         }

//         return <p key={index}>{renderInline(lines.join(" "))}</p>;
//       })}
//     </div>
//   );
// };

// FormattedContent.propTypes = {
//   content: PropTypes.string,
//   fallback: PropTypes.node,
// };

// /* ---------------------------------- */
// /* Project View                       */
// /* ---------------------------------- */

// const ProjectView = () => {
//   const [project, setProject] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const { id } = useParams();
//   const navigate = useNavigate();

//   useEffect(() => {
//     const getProject = async () => {
//       try {
//         setLoading(true);

//         const { data } = await axiosInstance.get(`/project/get/${id}`);

//         setProject(data.project);
//       } catch (error) {
//         toast.error(error?.response?.data?.message || "Failed to load project");
//         setProject(null);
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (id) {
//       getProject();
//     } else {
//       setLoading(false);
//     }
//   }, [id]);

//   /* ---------------------------------- */
//   /* Loading                            */
//   /* ---------------------------------- */

//   if (loading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center">
//         <LoaderCircle className="h-9 w-9 animate-spin text-lime-500" />
//       </div>
//     );
//   }

//   /* ---------------------------------- */
//   /* Not Found                          */
//   /* ---------------------------------- */

//   if (!project) {
//     return (
//       <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
//         <div className="rounded-2xl bg-gray-100 p-5 dark:bg-white/5">
//           <Code2 className="h-10 w-10 text-gray-400" />
//         </div>

//         <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
//           Project not found
//         </h2>

//         <p className="max-w-sm text-sm text-gray-500 dark:text-gray-400">
//           This project may have been removed or the link is invalid.
//         </p>

//         <Button onClick={() => navigate("/#portfolio")}>
//           <ArrowLeft className="mr-2 h-4 w-4" />
//           Back to Portfolio
//         </Button>
//       </div>
//     );
//   }

//   /* ---------------------------------- */
//   /* Project Data                       */
//   /* ---------------------------------- */

//   const technologiesList = parseList(project.technologies);
//   const stackList = parseList(project.stack);

//   const deployed = Boolean(project.deployed);

//   /* ---------------------------------- */
//   /* Main UI                            */
//   /* ---------------------------------- */

//   return (
//     <main className="min-h-screen px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
//       <div className="mx-auto max-w-6xl space-y-8">
//         {/* Navigation */}
//         <div className="flex flex-wrap items-center justify-between gap-4">
//           <button
//             onClick={() => navigate("/#portfolio")}
//             className="group inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-lime-600 dark:text-gray-400 dark:hover:text-lime-400"
//           >
//             <ArrowLeft
//               size={17}
//               className="transition-transform group-hover:-translate-x-1"
//             />
//             Back to Portfolio
//           </button>

//           <span className="rounded-full border border-gray-200 bg-white/70 px-4 py-1.5 text-xs font-medium text-gray-500 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
//             Project Overview
//           </span>
//         </div>

//         {/* Project Card */}
//         <section className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-darkHover/30">
//           {/* Project Banner */}
//           <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-100 sm:aspect-[21/9] dark:bg-white/5">
//             <img
//               src={project.projectBanner?.url || "/avatarHolder.jpg"}
//               alt={`${project.title} project preview`}
//               className="h-full w-full object-cover"
//             />

//             <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

//             <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
//               <div className="mb-3 flex flex-wrap items-center gap-2">
//                 <span
//                   className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${
//                     deployed
//                       ? "bg-lime-400/20 text-lime-300"
//                       : "bg-red-400/20 text-red-300"
//                   }`}
//                 >
//                   {deployed ? (
//                     <CheckCircle2 size={14} />
//                   ) : (
//                     <XCircle size={14} />
//                   )}

//                   {deployed ? "Live & Deployed" : "Not Deployed"}
//                 </span>
//               </div>

//               <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
//                 {project.title}
//               </h1>

//               <p className="mt-2 text-sm text-white/70 sm:text-base">
//                 Project Details & Technology Overview
//               </p>
//             </div>
//           </div>

//           {/* Project Content */}
//           <div className="grid grid-cols-1 gap-10 p-5 sm:p-8 lg:grid-cols-[1fr_300px] lg:gap-12">
//             {/* Main Content */}
//             <div className="min-w-0 space-y-10">
//               {/* About Project */}
//               <section>
//                 <SectionTitle icon={Code2}>About This Project</SectionTitle>

//                 <FormattedContent
//                   content={project.description}
//                   fallback="No project description available."
//                 />
//               </section>

//               {/* Technologies */}
//               {technologiesList.length > 0 && (
//                 <section>
//                   <SectionTitle icon={Layers3}>Technologies</SectionTitle>

//                   <div className="flex flex-wrap gap-2">
//                     {technologiesList.map((item, index) => (
//                       <span
//                         key={index}
//                         className="rounded-lg border border-lime-500/15 bg-lime-500/5 px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:border-lime-500/40 hover:bg-lime-500/10 dark:text-gray-200"
//                       >
//                         {item}
//                       </span>
//                     ))}
//                   </div>
//                 </section>
//               )}

//               {/* Challenges */}
//               {project.challenges && (
//                 <section>
//                   <SectionTitle icon={Wrench}>
//                     Challenges & Solutions
//                   </SectionTitle>

//                   <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-5 dark:border-white/10 dark:bg-white/[0.03] sm:p-6">
//                     <FormattedContent
//                       content={project.challenges}
//                       fallback="No project challenges available."
//                     />
//                   </div>
//                 </section>
//               )}

//               {/* Future Plans */}
//               {project.futurePlans && (
//                 <section>
//                   <SectionTitle icon={Lightbulb}>
//                     Future Improvements
//                   </SectionTitle>

//                   <div className="rounded-2xl border border-lime-500/20 bg-lime-500/[0.04] p-5 dark:bg-lime-500/[0.03] sm:p-6">
//                     <FormattedContent
//                       content={project.futurePlans}
//                       fallback="No future plans available."
//                     />
//                   </div>
//                 </section>
//               )}

//               {/* Development Stack */}
//               {stackList.length > 0 && (
//                 <section>
//                   <SectionTitle icon={Code2}>Development Stack</SectionTitle>

//                   <div className="flex flex-wrap gap-2">
//                     {stackList.map((item, index) => (
//                       <span
//                         key={index}
//                         className="rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm font-medium text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
//                       >
//                         {item}
//                       </span>
//                     ))}
//                   </div>
//                 </section>
//               )}
//             </div>

//             {/* Sidebar */}
//             <aside className="min-w-0 space-y-6 lg:sticky lg:top-28 lg:self-start">
//               {/* Deployment Status */}
//               <div className="rounded-2xl border border-gray-200 bg-gray-50/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
//                 <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
//                   Deployment Status
//                 </p>

//                 <div className="mt-3 flex items-center gap-2">
//                   {deployed ? (
//                     <>
//                       <CheckCircle2 className="h-5 w-5 text-lime-500" />

//                       <span className="font-semibold text-gray-900 dark:text-white">
//                         Successfully Deployed
//                       </span>
//                     </>
//                   ) : (
//                     <>
//                       <XCircle className="h-5 w-5 text-red-500" />

//                       <span className="font-semibold text-gray-900 dark:text-white">
//                         Not Deployed
//                       </span>
//                     </>
//                   )}
//                 </div>

//                 <p className="mt-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
//                   {deployed
//                     ? "This project is available online."
//                     : "This project is not currently available as a live deployment."}
//                 </p>
//               </div>

//               {/* Project Resources */}
//               <div className="rounded-2xl border border-gray-200 p-5 dark:border-white/10">
//                 <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
//                   Project Resources
//                 </p>

//                 <div className="space-y-3">
//                   {project.projectLink && (
//                     <a
//                       href={project.projectLink}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="flex w-full items-center justify-between rounded-xl bg-lime-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-lime-400"
//                     >
//                       <span className="flex items-center gap-2">
//                         <ExternalLink size={17} />
//                         Live Preview
//                       </span>

//                       <ArrowUpRight size={17} />
//                     </a>
//                   )}

//                   {project.gitRepoLink && (
//                     <a
//                       href={project.gitRepoLink}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="flex w-full items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
//                     >
//                       <span className="flex items-center gap-2">
//                         <Github size={17} />
//                         Source Code
//                       </span>

//                       <ArrowUpRight size={17} />
//                     </a>
//                   )}

//                   {!project.projectLink && !project.gitRepoLink && (
//                     <p className="text-sm text-gray-500 dark:text-gray-400">
//                       No project links available.
//                     </p>
//                   )}
//                 </div>
//               </div>

//               {/* Quick Project Info */}
//               <div className="rounded-2xl border border-gray-200 p-5 dark:border-white/10">
//                 <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
//                   Project Summary
//                 </p>

//                 <div className="space-y-4">
//                   <div className="flex items-center justify-between gap-3">
//                     <span className="text-sm text-gray-500 dark:text-gray-400">
//                       Technologies
//                     </span>

//                     <span className="text-sm font-semibold text-gray-900 dark:text-white">
//                       {technologiesList.length}
//                     </span>
//                   </div>

//                   <div className="flex items-center justify-between gap-3">
//                     <span className="text-sm text-gray-500 dark:text-gray-400">
//                       Stack
//                     </span>

//                     <span className="text-sm font-semibold text-gray-900 dark:text-white">
//                       {stackList.length}
//                     </span>
//                   </div>

//                   <div className="flex items-center justify-between gap-3">
//                     <span className="text-sm text-gray-500 dark:text-gray-400">
//                       Status
//                     </span>

//                     <span
//                       className={`text-sm font-semibold ${
//                         deployed
//                           ? "text-lime-600 dark:text-lime-400"
//                           : "text-red-500"
//                       }`}
//                     >
//                       {deployed ? "Live" : "Offline"}
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             </aside>
//           </div>
//         </section>

//         {/* Footer */}
//         <div className="flex justify-center pt-2">
//           <Button
//             variant="outline"
//             onClick={() => navigate("/#portfolio")}
//             className="rounded-xl border-gray-200 dark:border-white/10"
//           >
//             <ArrowLeft className="mr-2 h-4 w-4" />
//             Back to All Projects
//           </Button>
//         </div>
//       </div>
//     </main>
//   );
// };

// export default ProjectView;

// import {
//   ArrowLeft,
//   ArrowUpRight,
//   CheckCircle2,
//   Code2,
//   ExternalLink,
//   Github,
//   Layers3,
//   LoaderCircle,
//   XCircle,
// } from "lucide-react";
// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { toast } from "react-toastify";

// import { Button } from "@/components/ui/button";
// import { axiosInstance } from "../utils/axiosInstance";

// const parseList = (value, separator = ",") =>
//   value
//     ?.split(separator)
//     .map((item) => item.trim())
//     .filter(Boolean) || [];

// const SectionTitle = ({ icon: Icon, children }) => (
//   <div className="flex items-center gap-2.5 mb-4">
//     <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-500/10 text-lime-600 dark:text-lime-400">
//       <Icon size={18} />
//     </div>
//     <h3 className="text-base font-semibold text-gray-900 dark:text-white">
//       {children}
//     </h3>
//   </div>
// );

// const ProjectView = () => {
//   const [project, setProject] = useState(null);
//   const [loading, setLoading] = useState(true);

//   console.log(project);

//   const { id } = useParams();
//   const navigate = useNavigate();

//   useEffect(() => {
//     const getProject = async () => {
//       try {
//         setLoading(true);

//         const { data } = await axiosInstance.get(`/project/get/${id}`);
//         setProject(data.project);
//       } catch (error) {
//         toast.error(error?.response?.data?.message || "Failed to load project");
//       } finally {
//         setLoading(false);
//       }
//     };

//     if (id) getProject();
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <LoaderCircle className="h-9 w-9 animate-spin text-lime-500" />
//       </div>
//     );
//   }

//   if (!project) {
//     return (
//       <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
//         <div className="rounded-2xl bg-gray-100 p-5 dark:bg-white/5">
//           <Code2 className="h-10 w-10 text-gray-400" />
//         </div>
//         <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
//           Project not found
//         </h2>
//         <p className="text-sm text-gray-500 dark:text-gray-400">
//           This project may have been removed or the link is invalid.
//         </p>
//         <Button onClick={() => navigate("/#portfolio")}>
//           <ArrowLeft className="mr-2 h-4 w-4" />
//           Back to Portfolio
//         </Button>
//       </div>
//     );
//   }

//   const descriptionList = parseList(project.description, ".");
//   const technologiesList = parseList(project.technologies);
//   const stackList = parseList(project.stack);

//   return (
//     <main className="min-h-screen px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
//       <div className="mx-auto max-w-6xl space-y-8">
//         {/* Navigation */}
//         <div className="flex flex-wrap items-center justify-between gap-4">
//           <button
//             onClick={() => navigate("/#portfolio")}
//             className="group inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-lime-600 dark:text-gray-400 dark:hover:text-lime-400"
//           >
//             <ArrowLeft
//               size={17}
//               className="transition-transform group-hover:-translate-x-1"
//             />
//             Back to Portfolio
//           </button>

//           <span className="rounded-full border border-gray-200 bg-white/70 px-4 py-1.5 text-xs font-medium text-gray-500 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
//             Project Overview
//           </span>
//         </div>

//         {/* Project Hero */}
//         <section className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-darkHover/30">
//           <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-100 sm:aspect-[21/9] dark:bg-white/5">
//             <img
//               src={project.projectBanner?.url || "/avatarHolder.jpg"}
//               alt={`${project.title} project preview`}
//               className="h-full w-full object-cover"
//             />

//             <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

//             <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
//               <div className="mb-3 flex flex-wrap items-center gap-2">
//                 <span
//                   className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold backdrop-blur-md ${
//                     project.deployed
//                       ? "bg-lime-400/20 text-lime-300"
//                       : "bg-red-400/20 text-red-300"
//                   }`}
//                 >
//                   {project.deployed ? (
//                     <CheckCircle2 size={14} />
//                   ) : (
//                     <XCircle size={14} />
//                   )}
//                   {project.deployed ? "Live & Deployed" : "Not Deployed"}
//                 </span>
//               </div>

//               <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
//                 {project.title}
//               </h1>

//               <p className="mt-2 text-sm text-white/70 sm:text-base">
//                 Project Details & Technology Overview
//               </p>
//             </div>
//           </div>

//           {/* Project Content */}
//           <div className="grid grid-cols-1 gap-10 p-5 sm:p-8 lg:grid-cols-[1fr_300px] lg:gap-12">
//             {/* Main Content */}
//             <div className="min-w-0 space-y-9">
//               {/* Description */}
//               <section>
//                 <SectionTitle icon={Code2}>About This Project</SectionTitle>

//                 <div className="space-y-3 text-sm leading-7 text-gray-600 dark:text-gray-300 sm:text-base">
//                   {descriptionList.length > 0 ? (
//                     descriptionList.map((item, index) => (
//                       <p key={index}>{item}.</p>
//                     ))
//                   ) : (
//                     <p>No project description available.</p>
//                   )}
//                 </div>
//               </section>

//               {/* Technologies */}
//               {technologiesList.length > 0 && (
//                 <section>
//                   <SectionTitle icon={Layers3}>Technologies</SectionTitle>

//                   <div className="flex flex-wrap gap-2">
//                     {technologiesList.map((item, index) => (
//                       <span
//                         key={index}
//                         className="rounded-lg border border-lime-500/15 bg-lime-500/5 px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:border-lime-500/40 hover:bg-lime-500/10 dark:text-gray-200"
//                       >
//                         {item}
//                       </span>
//                     ))}
//                   </div>
//                 </section>
//               )}

//               {/* Stack */}
//               {stackList.length > 0 && (
//                 <section>
//                   <SectionTitle icon={Code2}>Development Stack</SectionTitle>

//                   <div className="flex flex-wrap gap-2">
//                     {stackList.map((item, index) => (
//                       <span
//                         key={index}
//                         className="rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm font-medium text-gray-600 dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
//                       >
//                         {item}
//                       </span>
//                     ))}
//                   </div>
//                 </section>
//               )}
//             </div>

//             {/* Sidebar */}
//             <aside className="min-w-0 space-y-6">
//               {/* Deployment Status */}
//               <div className="rounded-2xl border border-gray-200 bg-gray-50/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
//                 <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
//                   Deployment Status
//                 </p>

//                 <div className="mt-3 flex items-center gap-2">
//                   {project.deployed ? (
//                     <>
//                       <CheckCircle2 className="h-5 w-5 text-lime-500" />
//                       <span className="font-semibold text-gray-900 dark:text-white">
//                         Successfully Deployed
//                       </span>
//                     </>
//                   ) : (
//                     <>
//                       <XCircle className="h-5 w-5 text-red-500" />
//                       <span className="font-semibold text-gray-900 dark:text-white">
//                         Not Deployed
//                       </span>
//                     </>
//                   )}
//                 </div>

//                 <p className="mt-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
//                   {project.deployed
//                     ? "This project is available online."
//                     : "This project is not currently available as a live deployment."}
//                 </p>
//               </div>

//               {/* Project Links */}
//               <div className="rounded-2xl border border-gray-200 p-5 dark:border-white/10">
//                 <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
//                   Project Resources
//                 </p>

//                 <div className="space-y-3">
//                   {project.projectLink && (
//                     <a
//                       href={project.projectLink}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="flex w-full items-center justify-between rounded-xl bg-lime-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-lime-400"
//                     >
//                       <span className="flex items-center gap-2">
//                         <ExternalLink size={17} />
//                         Live Preview
//                       </span>
//                       <ArrowUpRight size={17} />
//                     </a>
//                   )}

//                   {project.gitRepoLink && (
//                     <a
//                       href={project.gitRepoLink}
//                       target="_blank"
//                       rel="noopener noreferrer"
//                       className="flex w-full items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-400 hover:bg-gray-50 dark:border-white/10 dark:text-gray-200 dark:hover:bg-white/5"
//                     >
//                       <span className="flex items-center gap-2">
//                         <Github size={17} />
//                         Source Code
//                       </span>
//                       <ArrowUpRight size={17} />
//                     </a>
//                   )}

//                   {!project.projectLink && !project.gitRepoLink && (
//                     <p className="text-sm text-gray-500 dark:text-gray-400">
//                       No project links available.
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </aside>
//           </div>
//         </section>

//         {/* Footer */}
//         <div className="flex justify-center pt-2">
//           <Button
//             variant="outline"
//             onClick={() => navigate("/#portfolio")}
//             className="rounded-xl border-gray-200 dark:border-white/10"
//           >
//             <ArrowLeft className="mr-2 h-4 w-4" />
//             Back to All Projects
//           </Button>
//         </div>
//       </div>
//     </main>
//   );
// };

// export default ProjectView;
