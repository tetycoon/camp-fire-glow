import React from "react";
import { TrendingUp, Target, Globe, Video, Palette, Users, Cpu } from "lucide-react";

const skills = [
    {
        icon: TrendingUp,
        title: "Custom AI Assistants",
        desc: "Calibrate ChatGPT and Claude for your business, job role, classroom, or career goals.",
    },
    {
        icon: Target,
        title: "Structured Prompt Mastery",
        desc: "Use proven frameworks to get accurate emails, lesson plans, proposals, and study notes on the first try.",
    },
    {
        icon: Globe,
        title: "Career, Resume & Funnel Copy",
        desc: "Generate ATS resumes, project portfolios, client proposals, and landing copy in minutes.",
    },
    {
        icon: Video,
        title: "AI Audio, Video & Media",
        desc: "Produce crisp scripts, voiceovers, and engaging visual content without complex software.",
    },
    {
        icon: Palette,
        title: "Instant Decks & Visual Aids",
        desc: "Build executive presentations, teaching slides, and seminar decks in under 10 minutes.",
    },
    {
        icon: Users,
        title: "Daily AI Productivity Stack",
        desc: "Combine 10+ practical AI tools into repeatable daily workflows you can rely on immediately.",
    },
];

const AIMasterclassSkillsSection: React.FC = () => {
    return (
        <section id="skills" className="py-20 sm:py-24 px-4 bg-white border-t border-slate-200/80 relative overflow-hidden">
            <div className="max-w-7xl mx-auto relative z-10">
                <div className="text-center mb-14">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-100 rounded-md text-[11px] font-bold uppercase tracking-widest text-slate-700 border border-slate-200 mb-4 shadow-2xs">
                        <Cpu className="w-3.5 h-3.5 text-blue-600" />
                        <span>Core Competencies &amp; AI Stack</span>
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
                        6 Practical AI Skills You&apos;ll{" "}
                        <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                            Master Live
                        </span>
                    </h2>
                    <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
                        Hands-on, live, and zero coding required. Every competency is demonstrated step-by-step so you can apply it right away.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {skills.map((s, i) => {
                        const Icon = s.icon;
                        return (
                            <div
                                key={i}
                                className="bg-slate-50/70 hover:bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/90 hover:border-blue-300 shadow-[0_8px_24px_rgba(15,23,42,0.03)] hover:shadow-[0_18px_36px_rgba(15,23,42,0.08)] hover:-translate-y-1 transition-all duration-300 group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 text-blue-600 flex items-center justify-center mb-5 shadow-2xs group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white group-hover:border-transparent transition-all duration-300">
                                    <Icon className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 tracking-tight">
                                    {s.title}
                                </h3>
                                <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default AIMasterclassSkillsSection;
