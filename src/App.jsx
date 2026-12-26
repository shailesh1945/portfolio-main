import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { PortfolioProvider } from "@/data/PortfolioContext";
import Certifications from "@/pages/Education/Certifications";
const Admin = lazy(() => import("@/admin/Admin"));
import "./assets/css/index.css";
import Experience from "./pages/Experience/Experience";
import Contact from "./pages/Contact/Contact";
import Projects from "./pages/Projects/Projects";
import Header from "./pages/Header/Header";
import Hero from "./pages/Hero/Hero";
import Skills from "./pages/Skills/Skills";
import Education from "./pages/Education/Education";
import Footer from "./pages/Footer/Footer";


function PublicPortfolio() {
  return (
    <div className="public-portfolio">
      <Header />
      <div id="hero">
        <Hero />
      </div>
      <div id="skills">
        <Skills />
      </div>
      <div id="experience">
        <Experience />
      </div>
      <div id="education">
        <Education />
        <Certifications />
      </div>
      <div id="projects">
        <Projects />
      </div>
      <div id="contact">
        <Contact />
      </div>
      <div id="footer">
        <Footer/>
      </div>
    </div>
  );
}

export default function App() {
  return <Routes>
    <Route path="/admin/*" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-white p-6">Loading admin…</div>}><Admin /></Suspense>} />
    <Route path="*" element={<PortfolioProvider><PublicPortfolio /></PortfolioProvider>} />
  </Routes>;
}
