import React, { useState, useEffect, useRef } from "react";
import { GradientText } from "./GradiantText";
import { AuroraBackground } from "../Utils/AuroraBackground";
import { LogoIcon } from "../Utils/LogoIcon";
import { Link } from "react-router-dom";
import { FeatureCard } from "./FeatureCard";
import { useAuth } from "../Apicalls/useAuthStore";

const AiSummariesIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {" "}
    <path
      d="M12 2L2 7L12 12L22 7L12 2Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />{" "}
    <path
      d="M2 17L12 22L22 17"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />{" "}
    <path
      d="M2 12L12 17L22 12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />{" "}
  </svg>
);
const VoiceGenerationIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {" "}
    <path
      d="M3 10V14M7 8V16M11 12V12.01M15 10V14M19 12V12.01M21 8V16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />{" "}
  </svg>
);
const ShareIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {" "}
    <path
      d="M21 12L3 4V20L21 12Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />{" "}
    <path
      d="M3 12H12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />{" "}
  </svg>
);

const AnimatedSection = ({ children, className }) => {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("opacity-0", "translate-y-10");
          entry.target.classList.add("opacity-100", "translate-y-0");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, []);
  return (
    <div
      ref={ref}
      className={`opacity-0 translate-y-10 transition-all duration-700 ease-in-out ${className}`}
    >
      {children}
    </div>
  );
};

const Navbar = ({ user }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-gray-900/80 backdrop-blur-sm border-b border-gray-800"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-2">
            {" "}
            <LogoIcon />{" "}
            <span className="font-bold text-xl font-heading text-gray-100">
              EchoNews
            </span>{" "}
          </div>

          <Link
            to={user ? "/dashboard" : "/login"}
            className="text-white font-semibold text-sm py-2 px-5 rounded-full bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:shadow-lg hover:shadow-fuchsia-500/30 transform hover:-translate-y-0.5 transition-all duration-300"
          >
            {" "}
            Get Started Free{" "}
          </Link>
        </div>
      </div>
    </nav>
  );
};

const VoiceWave = () => (
  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full">
    <svg
      viewBox="0 0 500 200"
      className="w-full h-full"
      preserveAspectRatio="xMidYMid meet"
    >
      <path
        d="M 0 100 C 50 50, 150 150, 200 100 S 300 0, 400 100 S 500 150, 500 100"
        fill="none"
        stroke="#EC4899"
        strokeWidth="2"
        className="animate-wave"
      />
      <path
        d="M 0 100 C 50 150, 150 50, 200 100 S 300 200, 400 100 S 500 50, 500 100"
        fill="none"
        stroke="#D946EF"
        strokeWidth="2"
        className="animate-wave animation-delay-2"
      />
      <path
        d="M 0 100 C 50 120, 150 80, 200 100 S 300 150, 400 100 S 500 120, 500 100"
        fill="none"
        stroke="#F472B6"
        strokeWidth="1"
        className="animate-wave animation-delay-4"
      />
    </svg>
    <style>{`
            @keyframes wave {
                0% { d: path("M 0 100 C 50 50, 150 150, 200 100 S 300 0, 400 100 S 500 150, 500 100"); }
                50% { d: path("M 0 100 C 50 150, 150 50, 200 100 S 300 200, 400 100 S 500 50, 500 100"); }
                100% { d: path("M 0 100 C 50 50, 150 150, 200 100 S 300 0, 400 100 S 500 150, 500 100"); }
            }
            .animate-wave { animation: wave 10s linear infinite; }
        `}</style>
  </div>
);

const Hero = ({ user }) => (
  <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 bg-gray-900 overflow-hidden">
    <AuroraBackground />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
      <AnimatedSection>
        {" "}
        <h1 className="text-4xl md:text-6xl font-extrabold font-heading text-gray-100 leading-tight">
          {" "}
          The world’s news, <GradientText>summarized</GradientText> by AI and{" "}
          <GradientText>spoken</GradientText> in Murf’s lifelike voices.{" "}
        </h1>{" "}
      </AnimatedSection>
      <AnimatedSection className="mt-6 max-w-2xl mx-auto">
        {" "}
        <p className="text-lg md:text-xl text-gray-400">
          {" "}
          EchoNews delivers daily audio briefings crafted by AI — listen, don’t
          scroll.{" "}
        </p>{" "}
      </AnimatedSection>
      <AnimatedSection className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link
          to={user ? "/dashboard" : "/login"}
          className="w-full sm:w-auto text-white font-semibold py-3 px-8 rounded-full bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:shadow-lg hover:shadow-fuchsia-500/40 transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center space-x-2"
        >
          {" "}
          <span>🎧</span> <span>Start Listening</span>{" "}
        </Link>
        <a
          href="#"
          className="w-full sm:w-auto font-semibold py-3 px-8 rounded-full border-2 border-gray-700 text-gray-200 hover:bg-gray-800 hover:border-gray-600 transform hover:-translate-y-1 transition-all duration-300 flex items-center justify-center space-x-2"
        >
          {" "}
          <span>▶</span> <span>Watch Demo</span>{" "}
        </a>
      </AnimatedSection>
    </div>
    <div className="absolute inset-x-0 bottom-0 h-64 md:h-96 -z-10 opacity-30 md:opacity-50">
      {" "}
      <VoiceWave />{" "}
    </div>
  </section>
);

const Features = () => (
  <section className="relative py-20 bg-gray-900">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-3 gap-8">
        <AnimatedSection>
          {" "}
          <FeatureCard icon={<AiSummariesIcon />} title="AI Summaries">
            {" "}
            EchoNews scans the web and summarizes the top stories that matter to
            you.{" "}
          </FeatureCard>{" "}
        </AnimatedSection>
        <AnimatedSection className="transition-delay-200">
          {" "}
          <FeatureCard icon={<VoiceGenerationIcon />} title="Voice Generation">
            {" "}
            Powered by Murf, your AI turns text into natural, expressive voice
            briefings.{" "}
          </FeatureCard>{" "}
        </AnimatedSection>
        <AnimatedSection className="transition-delay-400">
          {" "}
          <FeatureCard icon={<ShareIcon />} title="Share Anywhere">
            {" "}
            Email or link-share your voice briefings so anyone can listen.{" "}
          </FeatureCard>{" "}
        </AnimatedSection>
      </div>
    </div>
  </section>
);

const Demo = () => (
  <section className="py-20 md:py-32 bg-gray-900 relative overflow-hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <AnimatedSection className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-extrabold font-heading text-gray-100">
          {" "}
          Your news, <GradientText>voiced.</GradientText>{" "}
        </h2>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400">
          {" "}
          See how EchoNews transforms your personalized feed into an audio
          experience.{" "}
        </p>
      </AnimatedSection>
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
        <AnimatedSection>
          <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-2xl border border-gray-700/50">
            <p className="text-sm font-semibold text-gray-400 mb-4">
              Your Personalized News Feed
            </p>
            <div className="space-y-3">
              {[
                {
                  title: "Tech Giants Announce AI Alliance",
                  source: "TechCrunch",
                },
                {
                  title: "Global Markets Rally on Economic Data",
                  source: "Reuters",
                },
                {
                  title: "The Future of Remote Work: A New Study",
                  source: "Harvard Business Review",
                },
                {
                  title: "Breakthrough in Fusion Energy Research",
                  source: "Science Daily",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-gray-900/70 p-3 rounded-lg flex items-center space-x-3"
                >
                  <div className="w-10 h-10 bg-gray-700 rounded-md"></div>
                  <div>
                    {" "}
                    <p className="font-semibold text-sm text-gray-200">
                      {item.title}
                    </p>{" "}
                    <p className="text-xs text-gray-500">{item.source}</p>{" "}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-center mt-4 text-gray-500 text-sm">
            Your news, summarized and ready for AI.
          </p>
        </AnimatedSection>
        <AnimatedSection className="transition-delay-200">
          <div className="bg-gradient-to-br from-gray-900 to-black p-6 rounded-2xl shadow-2xl shadow-fuchsia-500/10 border border-gray-800">
            <p className="text-sm font-semibold text-gray-400 mb-2">
              Today's Briefing
            </p>
            <div className="flex items-center space-x-4">
              <button className="w-16 h-16 flex items-center justify-center rounded-full bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white shadow-lg shadow-fuchsia-500/20">
                {" "}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>{" "}
              </button>
              <div className="flex-1 h-12 bg-gray-800/50 rounded-lg overflow-hidden relative">
                <div className="absolute inset-0 flex items-center space-x-1 px-2">
                  {Array(25)
                    .fill(0)
                    .map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-pink-500 rounded-full"
                        style={{ height: `${Math.sin(i * 0.4) * 30 + 40}%` }}
                      ></div>
                    ))}
                </div>
              </div>
            </div>
          </div>
          <p className="text-center mt-4 text-gray-500 text-sm">
            Play today's briefing, voiced by Murf.
          </p>
        </AnimatedSection>
      </div>
    </div>
  </section>
);

const HowItWorks = () => {
  const steps = [
    "Choose Topics",
    "Get AI Summaries",
    "Listen via Murf",
    "Share with Friends",
  ];
  return (
    <section className="py-20 bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold font-heading text-gray-100">
            {" "}
            How It Works{" "}
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-400">
            {" "}
            Four simple steps from text to speech.{" "}
          </p>
        </AnimatedSection>
        <div className="relative">
          <div className="absolute left-1/2 -translate-x-1/2 top-5 w-0.5 h-[calc(100%-40px)] bg-gray-800 hidden md:block"></div>
          <div className="md:grid md:grid-cols-4 flex flex-col items-center gap-8 md:gap-0">
            {steps.map((step, index) => (
              <div
                key={step}
                className="flex flex-col items-center text-center px-4 relative w-full"
              >
                <div className="relative z-10 w-12 h-12 rounded-full bg-gray-800 border-2 border-fuchsia-800 flex items-center justify-center font-bold text-fuchsia-400 shadow-lg">
                  <div className="absolute inset-0.5 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500 blur-lg opacity-40"></div>
                  {index + 1}
                </div>
                <p className="mt-4 font-semibold font-heading text-gray-200">
                  {step}
                </p>
                {index < steps.length - 1 && (
                  <div className="md:hidden w-0.5 h-8 bg-gray-800 mt-4"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const SocialProof = () => (
  <section className="py-20 bg-gray-900">
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <AnimatedSection>
        <p className="font-semibold text-gray-200">
          {" "}
          Built for the <GradientText>Murf CC5 Hackathon</GradientText>{" "}
        </p>
        <p className="mt-2 text-gray-400">Powered by Murf, and Gemini.</p>
      </AnimatedSection>
      <AnimatedSection className="mt-16">
        <div className="relative max-w-2xl mx-auto">
          <div className="absolute -inset-2 bg-gradient-to-r from-fuchsia-600 to-pink-600 rounded-lg blur opacity-20"></div>
          <div className="relative bg-gray-800/80 backdrop-blur-sm p-4 sm:p-6 rounded-xl shadow-lg border border-gray-700">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-400">EchoNews Dashboard</p>
              <div className="w-3 h-3 bg-fuchsia-500 rounded-full animate-pulse"></div>
            </div>
            <div className="mt-4 text-left">
              <p className="text-gray-400">Next Briefing Scheduled:</p>
              <p className="text-2xl font-bold text-gray-100">9:00 AM</p>
            </div>
          </div>
        </div>
      </AnimatedSection>
    </div>
  </section>
);

const FinalCTA = ({ user }) => (
  <section className="relative py-20 md:py-32 bg-gray-900 overflow-hidden">
    <AuroraBackground />
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <AnimatedSection>
        <h2 className="text-4xl md:text-5xl font-extrabold font-heading text-gray-100">
          {" "}
          Stop Reading. <GradientText>Start Listening.</GradientText>{" "}
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-lg text-gray-400">
          {" "}
          Experience AI-generated voice briefings today.{" "}
        </p>
        <div className="mt-10">
          <Link
            to={user ? "/dashboard" : "/login"}
            className="group relative inline-block text-white font-semibold py-4 px-10 rounded-full bg-gradient-to-r from-fuchsia-600 to-pink-600 transform hover:-translate-y-1 transition-all duration-300"
          >
            <span className="absolute -inset-1 bg-gradient-to-r from-fuchsia-600 to-pink-600 rounded-full blur-lg opacity-60 group-hover:opacity-100 transition-opacity duration-300"></span>
            <span className="relative">Get Started for Free</span>
          </Link>
        </div>
      </AnimatedSection>
    </div>
  </section>
);

const Footer = () => (
  <footer className="bg-gray-900/50 text-gray-400 border-t border-gray-800">
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between">
        <div className="flex justify-center md:order-1">
          <div className="flex items-center space-x-2">
            {" "}
            <LogoIcon />{" "}
            <span className="font-bold text-lg font-heading text-gray-200">
              EchoNews
            </span>{" "}
          </div>
        </div>
        <div className="mt-8 md:mt-0 md:order-2 flex justify-center space-x-6">
          Powered By ❤️{" "}
          <a href="https://murf.ai/studio" className="hover:text-white">
            Murf AI
          </a>{" "}
          <a
            href="https://ai.google.dev/gemini-api/docs"
            className="hover:text-white"
          >
            Gemini
          </a>{" "}
        </div>
      </div>
      <div className="mt-8 text-center text-sm text-gray-500">
        {" "}
        <p>&copy; 2025 EchoNews. All rights reserved.</p>{" "}
      </div>
    </div>
  </footer>
);

export default function EchoNews() {
  const { user } = useAuth();
  return (
    <>
      <div className="bg-gray-900">
        <Navbar user={user} />
        <main>
          <Hero user={user} />
          <Features />
          <Demo />
          <HowItWorks />
          <SocialProof />
          <FinalCTA user={user} />
        </main>
        <Footer />
      </div>
    </>
  );
}
