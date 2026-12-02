import React from "react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "../ui/accordion";
import { HelpCircle } from "lucide-react";

const faqs = [
    {
        q: "What are the 4 different AI Masterclass tracks available?",
        a: "We offer 4 specialized 3-hour live masterclasses: (1) AI for Business (founders & entrepreneurs), (2) AI for Working Professionals (corporate employees & managers), (3) AI for Teachers (school/college educators & trainers), and (4) AI for Students — Career Guidance with AI (students & freshers). You can choose your exact field right inside the Register Now form.",
    },
    {
        q: "When will each masterclass session be conducted?",
        a: "The AI for Business masterclass is conducted Every Friday Evening (5:30 PM – 8:30 PM IST). For AI for Working Professionals, AI for Teachers, and AI for Students (Career Guidance with AI), batch dates are not fixed yet—once you register, the confirmed date, timing, and live classroom link will be announced inside our Official WhatsApp Community.",
    },
    {
        q: "Do I need technical or coding skills?",
        a: "Not at all! All 4 masterclasses are designed for complete non-technical attendees—business owners, employees, teachers, and students alike. Everything is taught step-by-step in clear Tamil & English (Bilingual).",
    },
    {
        q: "How much does the masterclass cost and what packages are available?",
        a: "We offer two options valid for any of the 4 tracks: (1) Standard Live Pass for ₹99 (inclusive of 18% GST), which grants full access to the 3-hour live interactive session for your chosen field. (2) Complete Package for ₹499, which includes the live session plus our complete Resource Toolkit: Session PDF Material, 10+ AI Tool Kit, Multiple AI Agent Links, and 10+ Secret AI Websites.",
    },
    {
        q: "How will I receive the confirmed session date and live meeting link?",
        a: "Immediately after completing registration via Razorpay, you will receive access to our Official WhatsApp Community. All live classroom meeting links, schedule confirmations, and reminders are shared directly inside the community.",
    },
    {
        q: "What if I have specific questions related to my business, job, teaching, or career?",
        a: "Every 3-hour live masterclass includes a dedicated interactive Live Q&A segment where Antony Praveen answers questions tailored specifically to your field.",
    },
];

const AIMasterclassFAQSection: React.FC = () => {
    return (
        <section id="faq" className="py-24 px-4 bg-white border-t border-slate-100 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-xs font-bold text-slate-700 shadow-2xs border border-slate-200 mb-6">
                        <HelpCircle className="w-4 h-4 text-blue-600" />
                        FREQUENTLY ASKED QUESTIONS
                    </div>
                    <h2 className="text-4xl sm:text-5xl font-black text-slate-900 mb-6 tracking-tight">
                        Got{" "}
                        <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 bg-clip-text text-transparent">
                            Questions?
                        </span>{" "}
                        We&apos;ve Got Answers
                    </h2>
                    <p className="text-slate-600 text-lg font-medium max-w-xl mx-auto">
                        Everything you need to know about our 4 specialized AI Masterclass tracks.
                    </p>
                </div>

                <div className="space-y-4">
                    <Accordion type="single" collapsible className="w-full space-y-4">
                        {faqs.map((faq, i) => (
                            <AccordionItem
                                key={i}
                                value={`faq-${i}`}
                                className="border border-slate-200/90 bg-slate-50/60 rounded-2xl px-6 sm:px-8 data-[state=open]:bg-white data-[state=open]:border-blue-300 data-[state=open]:shadow-xl transition-all duration-300"
                            >
                                <AccordionTrigger className="hover:no-underline py-6 text-left">
                                    <span className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                                        {faq.q}
                                    </span>
                                </AccordionTrigger>
                                <AccordionContent className="pb-8 pt-2">
                                    <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-medium">
                                        {faq.a}
                                    </p>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </div>
        </section>
    );
};

export default AIMasterclassFAQSection;
