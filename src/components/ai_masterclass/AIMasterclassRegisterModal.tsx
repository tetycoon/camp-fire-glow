import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, ShieldCheck, X, Search, MessageSquare, AlertCircle, Calendar, Building2, Briefcase, BookOpen, GraduationCap, Clock } from "lucide-react";
import { useAIMasterclassRegisterModal } from "./AIMasterclassRegisterModalContext";
import { RazorpayOptions } from "@/types/razorpay";
import { getMasterclassDateStrings } from "../../lib/masterclassDateUtils";
import { countryCodes } from "../../lib/countryCodes";
import { calculateInclusiveGstBreakdown, isValidGstin, sanitizeTextInput, isAuthorizedTestEmail } from "../../lib/gstUtils";
import { AI_MASTERCLASS_CONFIG, MASTERCLASS_TRACKS, MasterclassTrackId, getMasterclassTrack } from "./aiMasterclassConfig";
import { trackMetaInitiateCheckout, trackMetaLead, trackMetaPurchase } from "@/lib/metaTracking";

const trackIconMap: Record<MasterclassTrackId, React.ElementType> = {
    business: Building2,
    professionals: Briefcase,
    teachers: BookOpen,
    students: GraduationCap,
};

const GOOGLE_SHEET_URL = AI_MASTERCLASS_CONFIG.LINKS.appsScriptUrl;


function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
        if (document.getElementById("razorpay-script")) {
            resolve(true);
            return;
        }
        const script = document.createElement("script");
        script.id = "razorpay-script";
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}


function getTrackingAttribution(): Record<string, string> {
    try {
        const params = new URLSearchParams(window.location.search);
        const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
        const attribution: Record<string, string> = {};
        for (const k of keys) {
            const val = params.get(k) || sessionStorage.getItem(k) || "";
            if (val) {
                attribution[k] = val;
                try {
                    sessionStorage.setItem(k, val);
                } catch (_) {}
            }
        }
        return attribution;
    } catch (_) {
        return {};
    }
}

const defaultCountry = countryCodes.find(c => c.code === "+91") || countryCodes[0];

interface AIMasterclassRegisterModalProps {
    lockedTrackId?: MasterclassTrackId;
    basePriceOverride?: number;
    completePriceOverride?: number;
    hideGst?: boolean;
}

const AIMasterclassRegisterModal: React.FC<AIMasterclassRegisterModalProps> = ({
    lockedTrackId,
    basePriceOverride,
    completePriceOverride,
    hideGst = false,
}) => {
    const navigate = useNavigate();
    const purchaseTrackedRef = useRef(false);
    const leadTrackedRef = useRef(false);
    const { isOpen, initialIncludePdfMaterial, selectedTrackId, setSelectedTrackId, closeRegisterModal } = useAIMasterclassRegisterModal();
    const effectiveTrackId = lockedTrackId || selectedTrackId;
    const activeTrack = getMasterclassTrack(effectiveTrackId);
    const { regularDate, orderedSlots, wednesdaySlot, fridaySlot, sundaySlot, nextSession } = getMasterclassDateStrings();
    const [preferredSlotId, setPreferredSlotId] = useState<"wednesday" | "friday" | "sunday">(nextSession.id);
    const selectedSlot = orderedSlots.find(s => s.id === preferredSlotId) || nextSession;
    const [form, setForm] = useState({ name: "", email: "", phone: "", profession: "", language: "Tamil", coupon: "WELCOME33", countryCode: "+91" });
    const [claimGst, setClaimGst] = useState(false);
    const [gstin, setGstin] = useState("");
    const [companyName, setCompanyName] = useState("");
    const [seatsCount, setSeatsCount] = useState(1);
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [couponChecking, setCouponChecking] = useState(false);
    const [paymentId, setPaymentId] = useState<string>("");
    const [visible, setVisible] = useState(false);
    const [discountApplied, setDiscountApplied] = useState(false);
    const [affiliateId, setAffiliateId] = useState<string>("");
    const [includePdfMaterial, setIncludePdfMaterial] = useState(false);

    useEffect(() => {
        const id = sessionStorage.getItem("ai_affiliate_id") || localStorage.getItem("ai_affiliate_id") || "";
        if (id) {
            setAffiliateId(id);
        }
    }, [isOpen]);

    const basePricePerSeat = basePriceOverride ?? 99;
    const completeTotalPerSeat = completePriceOverride ?? 499;
    const pdfMaterialPrice = Math.max(0, completeTotalPerSeat - basePricePerSeat); // Add-on for Resource Toolkit
    const inclusiveSessionPrice = (basePricePerSeat + (includePdfMaterial ? pdfMaterialPrice : 0)) * seatsCount;
    const { baseAmount: baseSessionAmount, gstAmount, totalAmount, totalInPaise } = calculateInclusiveGstBreakdown(inclusiveSessionPrice);

    // Country code search state
    const [countrySearch, setCountrySearch] = useState("");
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
    const countryDropdownRef = useRef<HTMLDivElement>(null);
    const countryInputRef = useRef<HTMLInputElement>(null);

    const filteredCountries = useMemo(() => {
        if (!countrySearch.trim()) return countryCodes;
        const q = countrySearch.toLowerCase().trim();
        return countryCodes.filter(c =>
            c.name.toLowerCase().includes(q) ||
            c.code.includes(q) ||
            c.iso.toLowerCase().includes(q)
        );
    }, [countrySearch]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (countryDropdownRef.current && !countryDropdownRef.current.contains(e.target as Node)) {
                setShowCountryDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setIncludePdfMaterial(initialIncludePdfMaterial);
            requestAnimationFrame(() => setVisible(true));
            document.body.style.overflow = "hidden";
            const trackContentId =
                effectiveTrackId === "teachers"
                    ? "ai_teacher"
                    : effectiveTrackId === "business"
                    ? "ai_business"
                    : effectiveTrackId === "students"
                    ? "ai_student"
                    : effectiveTrackId === "professionals"
                    ? "working_professionals"
                    : "ai_masterclass";
            const initAmount = (basePricePerSeat + (initialIncludePdfMaterial ? pdfMaterialPrice : 0)) * seatsCount;
            trackMetaInitiateCheckout({
                contentId: trackContentId,
                contentName: effectiveTrackId === "teachers" ? "AI Teacher Session" : activeTrack.name,
                contentCategory: "Course Registration Modal",
                value: initAmount,
                currency: "INR",
                numItems: seatsCount || 1,
            });
        } else {
            setVisible(false);
            document.body.style.overflow = "";
        }
        return () => { document.body.style.overflow = ""; };
    }, [isOpen, initialIncludePdfMaterial]);

    const handleClose = () => {
        setVisible(false);
        setTimeout(() => {
            closeRegisterModal();
            if (!submitted) {
                setForm({ name: "", email: "", phone: "", profession: "", language: "Tamil", coupon: "WELCOME33", countryCode: "+91" });
                setClaimGst(false);
                setGstin("");
                setCompanyName("");
                setDiscountApplied(false);
                setPreferredSlotId(nextSession.id);
                setIncludePdfMaterial(false);
            }
        }, 300);
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) handleClose();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN || AI_MASTERCLASS_CONFIG.PAUSED_TRACKS.includes(activeTrack.id)) {
            setErrorMsg("Admissions for this session are currently paused.");
            return;
        }

        if (!form.name.trim()) {
            alert("Please enter your full name.");
            return;
        }
        if (!form.email.trim() || !form.email.includes("@")) {
            alert("Please enter a valid email address.");
            return;
        }
        if (!form.phone.trim() || form.phone.replace(/[^0-9]/g, "").length < 7) {
            alert("Please enter a valid WhatsApp/Mobile number.");
            return;
        }

        if (claimGst) {
            if (!isValidGstin(gstin)) {
                alert("Please enter a valid 15-character Indian GSTIN (e.g., 33AAAAA0000A1Z5).");
                return;
            }
            if (!companyName.trim()) {
                alert("Please enter your registered Legal Company Name for the GST Invoice.");
                return;
            }
        }

        const safeName = sanitizeTextInput(form.name, 100);
        const safeEmail = form.email.trim().toLowerCase();
        const safeCompany = claimGst ? sanitizeTextInput(companyName, 120) : "";
        const safeGstin = claimGst ? gstin.trim().toUpperCase() : "";

        // Meta Pixel Lead event is fired ONLY after backend accepts and saves the registration details

        setLoading(true);

        // Start loading Razorpay Checkout in parallel so Google Sheets still captures the lead even if checkout.js is blocked.
        const razorpayPromise = loadRazorpayScript();

        const pageUrl = window.location.href;
        const isTestEmail = isAuthorizedTestEmail(safeEmail);
        const attribution = getTrackingAttribution();
        const clientLeadId = "lead_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 9);
        const finalAmount = isTestEmail ? 100 : totalInPaise; // 100 paise (₹1) for test, else ₹117 * seatsCount

        const trackScheduleSlot = activeTrack.scheduleFixed
            ? "Every Friday Evening (5:30 PM - 8:30 PM IST)"
            : `${activeTrack.scheduleDay} (${activeTrack.scheduleTime})`;
        const trackSessionDate = activeTrack.scheduleFixed
            ? "Every Friday Evening"
            : activeTrack.scheduleDay;
        const trackSessionTime = activeTrack.scheduleFixed
            ? "Evening 5:30 PM - 8:30 PM IST"
            : activeTrack.scheduleTime;
        const trackCourseName = includePdfMaterial
            ? `AI Secrets Revealed Masterclass (${activeTrack.name}) + Resource Toolkit`
            : `AI Secrets Revealed Masterclass (${activeTrack.name})`;

        try {
            const response = await fetch(GOOGLE_SHEET_URL, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify({
                    leadId: clientLeadId,
                    utm_source: attribution.utm_source,
                    utm_medium: attribution.utm_medium,
                    utm_campaign: attribution.utm_campaign,
                    utm_content: attribution.utm_content,
                    utm_term: attribution.utm_term,
                    gclid: attribution.gclid,
                    fbclid: attribution.fbclid,
                    utm: attribution,
                    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
                    userType: sanitizeTextInput(activeTrack.name, 80),
                    trackId: activeTrack.id,
                    pageUrl,
                    affiliateId: affiliateId || "",
                    leadSource: affiliateId ? `Affiliate (${affiliateId})` : "Direct",
                    name: safeName + (seatsCount > 1 ? ` (+ ${seatsCount - 1} Seats)` : ""),
                    email: safeEmail,
                    phone: `${form.countryCode}${form.phone.replace(/\D/g, "")}`,
                    countryCode: form.countryCode, isInternational: form.countryCode !== "+91",
                    language: form.language,
                    batch: `${activeTrack.name} (Live Online)` + (includePdfMaterial ? ` + Resource Toolkit (₹${completeTotalPerSeat})` : ""),
                    preferredSlot: trackScheduleSlot,
                    hasPdfMaterial: includePdfMaterial ? "YES" : "NO",
                    course: trackCourseName,
                    baseAmount: isTestEmail ? 1 : (hideGst || form.countryCode !== "+91" ? totalAmount : baseSessionAmount),
                    gstAmount: (isTestEmail || hideGst || form.countryCode !== "+91") ? 0 : gstAmount,
                    noGst: hideGst,
                    amount: isTestEmail ? 1 : totalAmount,
                    sessionDate: trackSessionDate,
                    sessionTime: trackSessionTime,
                    companyName: safeCompany,
                    gstin: safeGstin,
                    seats: seatsCount
                }),
            });

            const result = await response.json();

            if (!result.success || !result.orderId) {
                alert(`Order creation failed: ${result.error || "Please check your network and try again."}\nIf payment failed please contact +91 7558133039`);
                setLoading(false);
                return;
            }

            // Meta Pixel Lead tracking (strictly after valid form submit + eventID dedupe + Advanced Matching)
            const leadEventId = String(result.leadId || result.orderId || clientLeadId).trim();
            const leadStorageKey = `lead_tracked_${leadEventId}`;
            const alreadyTrackedLead = leadTrackedRef.current || (leadEventId && sessionStorage.getItem(leadStorageKey));
            const trackContentId =
                effectiveTrackId === "teachers"
                    ? "ai_teacher"
                    : effectiveTrackId === "business"
                    ? "ai_business"
                    : effectiveTrackId === "students"
                    ? "ai_student"
                    : effectiveTrackId === "professionals"
                    ? "working_professionals"
                    : "ai_masterclass";

            if (!alreadyTrackedLead && leadEventId) {
                leadTrackedRef.current = true;
                const isAiTeacherFlow = effectiveTrackId === "teachers";
                const leadValue = isTestEmail ? 1 : totalAmount;
                trackMetaLead({
                    eventId: leadEventId,
                    contentId: trackContentId,
                    contentName: isAiTeacherFlow
                        ? "AI Teacher Session"
                        : (includePdfMaterial
                            ? `${activeTrack.name} + Resource Toolkit`
                            : activeTrack.name),
                    contentCategory: isAiTeacherFlow
                        ? "AI Teacher Session"
                        : "Masterclass Registration Form",
                    value: leadValue,
                    currency: "INR",
                    user: {
                        name: safeName,
                        email: safeEmail,
                        phone: `${form.countryCode}${form.phone.replace(/\D/g, "")}`,
                        country: selectedCountry.iso,
                    },
                });

                if (typeof (window as any).gtag === "function") {
                    try {
                        (window as any).gtag("event", "generate_lead", {
                            event_category: "Registration Form",
                            event_label: includePdfMaterial
                                ? "AI Secrets Revealed + Toolkit"
                                : "AI Secrets Revealed",
                            transaction_id: leadEventId
                        });
                    } catch (_) {}
                }
            }

            const loaded = await razorpayPromise;
            if (!loaded) {
                alert("Failed to load payment gateway. Please try again.");
                setLoading(false);
                return;
            }

            const options: RazorpayOptions = {
                key: result.keyId,
                order_id: result.orderId,
                amount: finalAmount,
                currency: "INR",
                name: AI_MASTERCLASS_CONFIG.ORGANIZATION_NAME,
                description: hideGst
                    ? `${trackCourseName} — ${activeTrack.scheduleShort} (${seatsCount} Seat${seatsCount > 1 ? "s" : ""})`
                    : `${trackCourseName} — ${activeTrack.scheduleShort} (${seatsCount} Seat${seatsCount > 1 ? "s" : ""}, Incl. 18% GST)`,
                prefill: {
                    name: safeName,
                    email: safeEmail,
                    contact: `${form.countryCode}${form.phone.replace(/\D/g, "")}`,
                },
                notes: {
                    product_key: "ai_masterclass",
                    track: activeTrack.name,
                    course: trackCourseName,
                    hasPdfMaterial: includePdfMaterial ? "YES" : "NO",
                    batch: `${activeTrack.name} (${form.language})`,
                    preferredSlot: trackScheduleSlot,
                    sessionDate: trackSessionDate,
                    sessionTime: trackSessionTime,
                    gstin: safeGstin || "N/A",
                    company: safeCompany || "N/A",
                    affiliateId: affiliateId || "N/A",
                },
                theme: {
                    color: "#2563eb",
                },
                handler: async (response) => {
                    const paymentId = String(response?.razorpay_payment_id || "").trim();
                    const orderId = String(response?.razorpay_order_id || result.orderId || "").trim();
                    const signature = String(response?.razorpay_signature || "").trim();

                    if (!paymentId || !orderId || !signature) {
                        setLoading(false);
                        alert("Payment verification failed: Missing Razorpay signature or payment ID.");
                        return;
                    }

                    try {
                        const verifyRes = await fetch(GOOGLE_SHEET_URL, {
                            method: "POST",
                            headers: { "Content-Type": "text/plain;charset=utf-8" },
                            body: JSON.stringify({
                                paymentSuccess: true,
                                razorpay_order_id: orderId,
                                razorpay_payment_id: paymentId,
                                razorpay_signature: signature,
                                isInternational: form.countryCode !== "+91",
                                email: safeEmail,
                                name: safeName,
                                language: form.language,
                                userType: sanitizeTextInput(activeTrack.name, 80),
                                preferredSlot: trackScheduleSlot,
                                sessionDate: trackSessionDate,
                                sessionTime: trackSessionTime,
                                baseAmount: isTestEmail ? 1 : (hideGst || form.countryCode !== "+91" ? totalAmount : baseSessionAmount),
                                gstAmount: (isTestEmail || hideGst || form.countryCode !== "+91") ? 0 : gstAmount,
                                noGst: hideGst,
                                amount: isTestEmail ? 1 : totalAmount,
                                companyName: safeCompany,
                                gstin: safeGstin,
                                affiliateId: affiliateId || "",
                                leadSource: affiliateId ? `Affiliate (${affiliateId})` : "Direct",
                                hasPdfMaterial: includePdfMaterial ? "YES" : "NO",
                                course: trackCourseName
                            })
                        });
                        const verifyData = await verifyRes.json();
                        if (!verifyData || !verifyData.success) {
                            setLoading(false);
                            alert(`Payment verification failed: ${verifyData?.error || "Unable to verify payment signature."}`);
                            return;
                        }

                        setPaymentId(paymentId);
                        setSubmitted(true);
                        setLoading(false);

                        // Handle private coupons if used
                        const privateCoupons = ["ATY7K2BX9QM4", "CP3ZN8DW6RL5", "EK4YT1FJ8HP3", "GN2VA6HM5XB9", "IQ7CW2JR1UD4", "KP8MZ3LT5YN1", "MX2QA9NV6BR4", "OW4EC7PF1GS6", "QH9DK5RJ3LV2", "ST7NB8UW4CM6"];
                        if (privateCoupons.includes(form.coupon.trim())) {
                            fetch(GOOGLE_SHEET_URL, {
                                method: "POST",
                                headers: { "Content-Type": "text/plain;charset=utf-8" },
                                body: JSON.stringify({ action: "markCouponUsed", couponCode: form.coupon.trim(), email: safeEmail })
                            }).catch(() => {});
                        }

                        // Track Purchase event (exactly once upon confirmed payment + Advanced Matching)
                        const actualPaidAmount = Number(verifyData.amount) || (isTestEmail ? 1 : totalAmount);
                        if (!purchaseTrackedRef.current) {
                            purchaseTrackedRef.current = true;
                            const isAiTeacherFlow = effectiveTrackId === "teachers";
                            trackMetaPurchase({
                                eventId: paymentId,
                                contentId: trackContentId,
                                contentName: isAiTeacherFlow
                                    ? "AI Teacher Session"
                                    : (includePdfMaterial ? `${activeTrack.name} + Session Material (PDF)` : activeTrack.name),
                                contentCategory: "Course Purchase",
                                value: actualPaidAmount,
                                currency: "INR",
                                numItems: seatsCount || 1,
                                user: {
                                    name: safeName,
                                    email: safeEmail,
                                    phone: `${form.countryCode}${form.phone.replace(/\D/g, "")}`,
                                    country: selectedCountry.iso,
                                },
                            });

                            // Google Analytics 4 Purchase
                            if (typeof (window as any).gtag === 'function') {
                                (window as any).gtag('event', 'purchase', {
                                    transaction_id: paymentId,
                                    value: actualPaidAmount,
                                    currency: 'INR',
                                    items: [
                                        {
                                            item_id: 'ai-masterclass',
                                            item_name: 'AI Secrets Revealed Masterclass',
                                            price: actualPaidAmount,
                                            quantity: seatsCount || 1
                                        }
                                    ]
                                });
                            }
                        }

                        closeRegisterModal();

                        const token = verifyData.invoiceToken || "";
                        if (token) {
                            try {
                                sessionStorage.setItem(`inv_tok_${paymentId}`, token);
                            } catch (_) {}
                            try {
                                localStorage.setItem(`inv_tok_${paymentId}`, token);
                            } catch (_) {}
                        }

                        // Never place token in URL query params to prevent token leakage in history, logs, or Referer headers
                        const thankYouUrl = `/thank-you?paymentId=${encodeURIComponent(paymentId)}&orderId=${encodeURIComponent(orderId)}&track=${encodeURIComponent(activeTrack.id)}`;
                        navigate(thankYouUrl, {
                            state: {
                                paymentId,
                                orderId,
                                token,
                                invoice: verifyData.invoice,
                                backendUrl: GOOGLE_SHEET_URL,
                                alreadyTrackedPurchase: true,
                                name: safeName,
                                email: safeEmail,
                                phone: `${form.countryCode}${form.phone.replace(/\D/g, "")}`,
                                course: trackCourseName,
                                trackId: activeTrack.id,
                                whatsappCommunity: activeTrack.whatsappCommunity,
                                amount: totalAmount,
                                noGst: hideGst,
                                hasPdfMaterial: includePdfMaterial ? "YES" : "NO"
                            }
                        });
                    } catch {
                        setLoading(false);
                        alert("Could not verify payment with server. Please check your email or contact +91 7558133039.");
                    }
                },
                modal: { ondismiss: () => setLoading(false) },
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response: any) {
                alert(`Payment failed. Please contact +91 7558133039`);
            });
            rzp.open();

        } catch (error) {
            console.error("Masterclass registration error:", error);
            alert("Server error. If payment failed please contact +91 7558133039");
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 overflow-y-auto transition-all duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
            style={{ backdropFilter: "blur(6px)", background: "rgba(15, 23, 42, 0.65)" }}
            onClick={handleBackdropClick}
        >
            <div
                className={`relative w-full max-w-lg my-auto rounded-2xl sm:rounded-3xl p-5 sm:p-6 bg-white border border-slate-200 shadow-2xl transition-all duration-300 max-h-[92vh] flex flex-col ${visible ? "scale-100 translate-y-0" : "scale-95 translate-y-2"}`}
            >
                <button
                    onClick={handleClose}
                    className="absolute top-3.5 right-3.5 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full p-1.5 transition-colors z-20 cursor-pointer"
                    aria-label="Close"
                >
                    <X className="w-4 h-4" />
                </button>

                {submitted ? (
                    <div className="text-center py-6 space-y-4">
                        <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 mb-1">Enrolled Successfully! 🎉</h3>
                            <p className="text-slate-600 text-xs sm:text-sm">Welcome to the AI Secrets Revealed Masterclass.</p>
                        </div>
                        <div className="bg-slate-100 border border-slate-200 text-slate-700 text-xs px-4 py-1.5 rounded-full inline-block font-mono">
                            Payment ID: {paymentId}
                        </div>
                        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2.5">
                            <div className="text-xs font-bold text-emerald-950 flex items-center justify-center gap-1.5">
                                <MessageSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                                <span>Join Official WhatsApp Community</span>
                            </div>
                            <p className="text-xs text-slate-600">
                                Track: <strong>{activeTrack.name}</strong><br />
                                Schedule: <strong>{activeTrack.scheduleFixed ? `${activeTrack.scheduleDay} (${activeTrack.scheduleTime})` : "Upcoming Batch — Date Announced in WhatsApp"}</strong><br />
                                Meeting link &amp; updates will be shared inside the community group.
                            </p>
                            <a
                                href={activeTrack.whatsappCommunity}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 text-xs transition-all cursor-pointer"
                            >
                                <MessageSquare className="w-4 h-4" />
                                <span>Join {activeTrack.shortName} WhatsApp Community</span>
                            </a>
                        </div>
                        <button onClick={handleClose} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl transition-colors cursor-pointer text-xs">
                            CLOSE
                        </button>
                    </div>
                ) : (
                    <div className="overflow-y-auto pr-1 -mr-1 flex-1">
                        <div className="text-center mb-3">
                            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                                Register <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Now</span>
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5 font-medium">
                                {includePdfMaterial
                                    ? `Masterclass + Resource Toolkit Pass • Total ₹${completeTotalPerSeat}${hideGst ? "" : " (Incl. 18% GST)"}`
                                    : `3-Hour Live Interactive Masterclass • Just ₹${basePricePerSeat}${hideGst ? "" : " (Incl. 18% GST)"}`}
                            </p>
                            {affiliateId && (
                                <div className="mt-1.5 inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide">
                                    <span>🏷️ Referral Code: #{affiliateId} Applied</span>
                                </div>
                            )}
                            <div className="hidden">
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3">
                            {/* Audience Field / Masterclass Track Selector (hidden when track is locked for dedicated landing page) */}
                            {!lockedTrackId && (
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider ml-0.5 block">
                                    Select Your Field / Masterclass Track *
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {MASTERCLASS_TRACKS.map((track) => {
                                        const Icon = trackIconMap[track.id];
                                        const selected = effectiveTrackId === track.id;
                                        return (
                                            <button
                                                key={track.id}
                                                type="button"
                                                onClick={() => setSelectedTrackId(track.id)}
                                                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                                                    selected
                                                        ? "bg-blue-50/90 border-2 border-blue-600 shadow-2xs"
                                                        : "bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300"
                                                }`}
                                            >
                                                <div
                                                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                                        selected
                                                            ? "bg-blue-600 text-white"
                                                            : "bg-white border border-slate-200 text-slate-500"
                                                    }`}
                                                >
                                                    <Icon className="w-3.5 h-3.5" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-xs font-bold text-slate-900 leading-tight">
                                                        {track.name}
                                                    </div>
                                                    <div
                                                        className={`text-[10px] font-semibold mt-0.5 ${
                                                            track.scheduleFixed ? "text-emerald-700" : "text-amber-700"
                                                        }`}
                                                    >
                                                        {track.scheduleFixed
                                                            ? "Every Friday • 5:30–8:30 PM"
                                                            : "Date Announced Soon"}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            )}

                            {/* Dynamic Live Session Schedule Information Card (hidden for business track) */}
                            {AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN && !AI_MASTERCLASS_CONFIG.PAUSED_TRACKS.includes(activeTrack.id) ? (
                                activeTrack.id !== "business" && (
                                    <div
                                        className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                                            activeTrack.scheduleFixed
                                                ? "bg-blue-50/90 border-blue-200 text-slate-800"
                                                : "bg-amber-50/80 border-amber-200 text-amber-950"
                                        }`}
                                    >
                                        {activeTrack.scheduleFixed ? (
                                            <Calendar className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                        ) : (
                                            <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                        )}
                                        <div>
                                            <p className="font-bold text-slate-900">
                                                Live Session Schedule:{" "}
                                                {activeTrack.scheduleFixed
                                                    ? `${activeTrack.scheduleDay} (${activeTrack.scheduleTime})`
                                                    : `${activeTrack.scheduleDay} • ${activeTrack.scheduleTime}`}
                                            </p>
                                            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed font-medium">
                                                {activeTrack.scheduleNote}
                                            </p>
                                        </div>
                                    </div>
                                )
                            ) : (
                                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
                                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-bold text-amber-900">Live Session Schedule: Currently Paused</p>
                                        <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed font-medium">
                                            We are currently not conducting live AI Masterclass sessions. Checkouts and new registrations are temporarily on hold.
                                        </p>
                                    </div>
                                </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider ml-0.5">Full Name</label>
                                    <input
                                        required
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        placeholder="Enter your name"
                                        autoComplete="name"
                                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider ml-0.5">Email Address</label>
                                    <input
                                        required
                                        type="email"
                                        value={form.email}
                                        onChange={e => setForm({ ...form, email: e.target.value })}
                                        placeholder="email@example.com"
                                        autoComplete="email"
                                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-700 uppercase tracking-wider ml-0.5">WhatsApp Number</label>
                                <div className="flex gap-2">
                                    {/* Searchable Country Code Picker */}
                                    <div className="relative shrink-0" ref={countryDropdownRef} style={{ width: '110px' }}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowCountryDropdown(!showCountryDropdown);
                                                setCountrySearch("");
                                                setTimeout(() => countryInputRef.current?.focus(), 50);
                                            }}
                                            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2 py-2 text-sm text-slate-900 hover:bg-slate-100 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all cursor-pointer flex items-center justify-center gap-1.5"
                                        >
                                            <span className="text-base leading-none">{selectedCountry.flag}</span>
                                            <span className="font-semibold text-xs">{selectedCountry.code}</span>
                                            <svg className="w-3 h-3 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                        </button>

                                        {showCountryDropdown && (
                                            <div className="absolute top-full left-0 mt-1 w-72 max-h-60 rounded-xl border border-slate-200 bg-white shadow-2xl z-50 overflow-hidden flex flex-col">
                                                {/* Search input */}
                                                <div className="p-2 border-b border-slate-100 flex items-center gap-2 bg-slate-50">
                                                    <Search className="w-4 h-4 text-slate-400 shrink-0" />
                                                    <input
                                                        ref={countryInputRef}
                                                        type="text"
                                                        value={countrySearch}
                                                        onChange={e => setCountrySearch(e.target.value)}
                                                        placeholder="Search country or code..."
                                                        className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
                                                        autoComplete="off"
                                                    />
                                                </div>
                                                {/* Results list */}
                                                <div className="overflow-y-auto flex-1 max-h-48 divide-y divide-slate-100">
                                                    {filteredCountries.length === 0 ? (
                                                        <div className="px-4 py-3 text-xs text-slate-400 text-center">No results found</div>
                                                    ) : (
                                                        filteredCountries.map((c, idx) => (
                                                            <button
                                                                key={`${c.iso}-${idx}`}
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedCountry(c);
                                                                    setForm({ ...form, countryCode: c.code });
                                                                    setShowCountryDropdown(false);
                                                                    setCountrySearch("");
                                                                }}
                                                                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs hover:bg-slate-50 transition-colors text-left ${
                                                                    selectedCountry.iso === c.iso && selectedCountry.code === c.code ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-700'
                                                                }`}
                                                            >
                                                                <span className="text-sm leading-none w-5 text-center">{c.flag}</span>
                                                                <span className="flex-1 truncate">{c.name}</span>
                                                                <span className="text-xs text-slate-400 font-mono">{c.code}</span>
                                                            </button>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <input
                                        required
                                        type="tel"
                                        value={form.phone}
                                        onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
                                        placeholder="Mobile Number"
                                        autoComplete="tel"
                                        pattern="[0-9]{6,15}"
                                        title="Please enter a valid phone number"
                                        className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                    />
                                </div>
                            </div>

                            {/* Add-on Order Bump: Masterclass Session Material (PDF) */}
                            <div
                                onClick={() => setIncludePdfMaterial(!includePdfMaterial)}
                                className={`p-3 sm:p-3.5 rounded-xl border transition-all cursor-pointer select-none text-left ${
                                    includePdfMaterial
                                        ? "bg-blue-50/90 border-2 border-blue-600 shadow-xs"
                                        : "bg-slate-50 hover:bg-slate-100/80 border-slate-200"
                                }`}
                            >
                                <div className="flex items-start gap-2.5">
                                    <input
                                        type="checkbox"
                                        id="pdf-material-opt-in"
                                        checked={includePdfMaterial}
                                        onChange={(e) => setIncludePdfMaterial(e.target.checked)}
                                        onClick={(e) => e.stopPropagation()}
                                        className="mt-1 w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 accent-blue-600 cursor-pointer"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                                            <label
                                                htmlFor="pdf-material-opt-in"
                                                className="text-xs sm:text-sm font-bold text-slate-900 cursor-pointer flex items-center gap-1.5"
                                            >
                                                <span>📑 I want resource toolkit worth of ₹ 10,000</span>
                                            </label>
                                            <div className="flex flex-col items-end shrink-0">
                                                <span className="text-[10px] font-black text-blue-700 bg-blue-100/90 border border-blue-200 px-2 py-0.5 rounded-md">
                                                    Total ₹{completeTotalPerSeat}
                                                </span>
                                                <span className="text-[10px] font-bold text-slate-400 line-through mt-0.5">
                                                    ₹10,000
                                                </span>
                                            </div>
                                        </div>
                                        <ul className="mt-2 space-y-1 text-[11px] text-slate-700 font-medium">
                                            <li className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                                                <span>1. Session PDF Material</span>
                                            </li>
                                            <li className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                                                <span>2. 10+ AI Tool Kit</span>
                                            </li>
                                            <li className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                                                <span>3. Multiple AI Agent Link</span>
                                            </li>
                                            <li className="flex items-center gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                                                <span>4. 10+ Secret AI Website</span>
                                            </li>
                                        </ul>
                                        <p className="text-[10px] text-slate-500 mt-1.5 italic">
                                            Delivered directly to your registered email.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            

                            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg py-1 px-2.5 text-center font-medium">
                                ⚠️ Note: We do not provide recorded sessions. Live attendance is required.
                            </div>

                            <div className="flex items-start gap-2 ml-0.5">
                                <input 
                                    type="checkbox" 
                                    required 
                                    id="wa-opt-in"
                                    defaultChecked
                                    className="mt-0.5 w-3.5 h-3.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <label htmlFor="wa-opt-in" className="text-[11px] text-slate-600 leading-tight">
                                    I agree to receive workshop link, updates and reminders on WhatsApp.
                                </label>
                            </div>

                            {AI_MASTERCLASS_CONFIG.ADMISSIONS_OPEN && !AI_MASTERCLASS_CONFIG.PAUSED_TRACKS.includes(activeTrack.id) ? (
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm sm:text-base py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-70"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="animate-spin w-4 h-4" />
                                            <span>Initiating Secure Checkout...</span>
                                        </>
                                    ) : (
                                        hideGst
                                            ? `Proceed to Payment — ₹${totalAmount}`
                                            : `Proceed to Payment — ₹${totalAmount} (Incl. 18% GST)`
                                    )}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    className="w-full bg-slate-300 text-slate-500 font-bold text-sm sm:text-base py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-not-allowed"
                                >
                                    Admissions Currently Paused
                                </button>
                            )}

                            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-wider pb-1">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Secured by Razorpay • 256-Bit SSL Encryption
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AIMasterclassRegisterModal;
