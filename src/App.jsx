import { lazy, Suspense } from "react";
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import "./App.css";

import Layout from "./components/Layout";
import { LenisProvider } from "./contexts/LenisProvider";
import { ThemeProvider } from "./contexts/ThemeProvider";

const Home = lazy(() => import("./pages/Home"));
const ProjectView = lazy(() => import("./pages/ProjectView"));

// Global loader (Suspense fallback)
// const GlobalFallback = () => {
//   return (
//     <div
//       className="flex min-h-screen w-full items-center justify-center"
//       role="status"
//       aria-label="Loading page"
//     >
//       <div className="flex flex-col items-center gap-5">
//         {/* Spinner */}
//         <div className="w-32 h-32 border-b-2 border-lime-500 rounded-full animate-spin" />
//         {/* <div className="w-16 h-16 border-4 border-lime-500/30 border-t-lime-500 rounded-full animate-spin" /> */}

//         {/* Text */}
//         <p className="text-lg md:text-xl font-semibold text-center tracking-widest racking-widest text-gray-600 dark:text-gray-400">
//           Md Sofian Hasan
//         </p>
//       </div>
//     </div>
//   );
// };

const GlobalFallback = () => {
  return (
    <div
      className="flex min-h-screen w-full items-center justify-center"
      role="status"
      aria-label="Loading page"
    >
      <div className="flex flex-col items-center gap-5">
        {/* Spinner */}
        <div className="w-32 h-32 border-b-2 border-lime-500 rounded-full animate-spin" />

        {/* <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-lime-500/20 border-t-lime-500" />
          <div className="h-2 w-2 rounded-full bg-lime-500" />
        </div> */}

        {/* Loading text */}
        <p className="animate-pulse text-center text-lg font-semibold tracking-[0.2em] text-gray-600 dark:text-gray-400 md:text-xl">
          Md Sofian Hasan
        </p>

        <span className="text-xs tracking-widest text-gray-400">
          LOADING PORTFOLIO...
        </span>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <Router>
        <LenisProvider>
          {/* Routes only inside Suspense */}
          <Suspense fallback={<GlobalFallback />}>
            <Routes>
              {/* Layout wrapper */}
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/project/:id" element={<ProjectView />} />
              </Route>
            </Routes>
          </Suspense>

          <ToastContainer
            position="bottom-right"
            theme="dark"
            newestOnTop
            closeOnClick
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </LenisProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
