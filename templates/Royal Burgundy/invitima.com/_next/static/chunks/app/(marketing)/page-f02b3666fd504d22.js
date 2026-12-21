(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
    [405], {
        91496: function(e, t, n) {
            Promise.resolve().then(n.bind(n, 65167)), Promise.resolve().then(n.bind(n, 10396)), Promise.resolve().then(n.bind(n, 92355)), Promise.resolve().then(n.bind(n, 14891)), Promise.resolve().then(n.bind(n, 12238)), Promise.resolve().then(n.bind(n, 91563)), Promise.resolve().then(n.bind(n, 12228)), Promise.resolve().then(n.t.bind(n, 65878, 23)), Promise.resolve().then(n.t.bind(n, 72972, 23))
        },
        19097: function(e, t, n) {
            "use strict";
            n.d(t, {
                ZP: function() {
                    return l
                },
                _: function() {
                    return i
                },
                zk: function() {
                    return s
                }
            });
            var a = n(57437);
            let s = {
                    w: 711,
                    h: 1440
                },
                i = {
                    left: 38,
                    top: 31,
                    w: 634,
                    h: 1376,
                    radius: 72
                },
                r = (e, t) => "".concat(e / t * 100, "%");

            function l(e) {
                let {
                    children: t,
                    className: n = "",
                    style: l,
                    screenRef: o
                } = e;
                return (0, a.jsxs)("div", {
                    className: "relative ".concat(n),
                    style: {
                        aspectRatio: "".concat(s.w, " / ").concat(s.h),
                        ...l
                    },
                    children: [(0, a.jsx)("div", {
                        ref: o,
                        className: "absolute overflow-hidden bg-white",
                        style: {
                            left: r(i.left, s.w),
                            top: r(i.top, s.h),
                            width: r(i.w, s.w),
                            height: r(i.h, s.h),
                            borderRadius: "".concat(r(i.radius, i.w), " / ").concat(r(i.radius, i.h))
                        },
                        children: t
                    }), (0, a.jsx)("img", {
                        src: "/image/mobile.webp",
                        alt: "",
                        "aria-hidden": "true",
                        draggable: !1,
                        className: "pointer-events-none absolute inset-0 h-full w-full select-none"
                    })]
                })
            }
        },
        65167: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return r
                }
            });
            var a = n(57437),
                s = n(2265);
            let i = [{
                q: "Do my guests need to install an app?",
                a: "No. Your invitation is a regular webpage — guests just tap the link you share on WhatsApp and it opens in their browser, on any phone."
            }, {
                q: "Do I also get a video and a PDF of my invitation?",
                a: "Yes, every invitation is 3-in-1. Once it is live you get the invitation website, a 30-second video of your card with your song (an MP4 for WhatsApp chats and Status) and a PDF with every section and photo. Download both from your dashboard as often as you like, at no extra cost."
            }, {
                q: "Can I change the template after publishing?",
                a: "Yes, you can switch templates from your dashboard at any time before or after going live — your content carries over automatically."
            }, {
                q: "What happens when my plan expires?",
                a: 'Your invitation stays visible for a 7-day grace period after expiry, then shows a soft "thank you for celebrating with us" page with a one-click renew button — guests never see a broken link.'
            }, {
                q: "Is the scratch-to-reveal date feature available on all plans?",
                a: "Yes, scratch-to-reveal is included on every plan, including the free 3-day preview."
            }, {
                q: "Can I use my own domain instead of a Invitima subdomain?",
                a: "Custom domain support is on our roadmap. For now, every invitation gets a free, shareable subdomain like yourname.invitima.com."
            }, {
                q: "How do refunds work?",
                a: "See our Refund Policy page for the full terms — in short, unused plans can be refunded within 24 hours of purchase, before your invitation goes live."
            }];

            function r() {
                let [e, t] = (0, s.useState)(null), n = (0, s.useId)();
                return (0, a.jsx)("div", {
                    className: "mx-auto max-w-2xl divide-y divide-ink/10",
                    children: i.map((s, i) => {
                        let r = e === i,
                            l = "".concat(n, "-faq-").concat(i);
                        return (0, a.jsxs)("div", {
                            className: "py-4",
                            children: [(0, a.jsx)("h3", {
                                className: "font-normal",
                                children: (0, a.jsxs)("button", {
                                    type: "button",
                                    onClick: () => t(r ? null : i),
                                    "aria-expanded": r,
                                    "aria-controls": l,
                                    className: "flex w-full items-center justify-between gap-4 text-left font-jost text-[14.5px] text-ink transition-colors hover:text-maroon",
                                    children: [s.q, (0, a.jsx)("span", {
                                        className: "shrink-0 text-lg text-gold",
                                        "aria-hidden": "true",
                                        children: r ? "−" : "+"
                                    })]
                                })
                            }), (0, a.jsx)("p", {
                                id: l,
                                hidden: !r,
                                className: "mt-2.5 font-jost text-[13.5px] leading-relaxed text-ink/60",
                                children: s.a
                            })]
                        }, s.q)
                    })
                })
            }
        },
        10396: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return r
                }
            });
            var a = n(57437),
                s = n(2265);
            let i = [{
                title: "Register",
                description: "Create your free account in under a minute."
            }, {
                title: "Claim your link",
                description: "Pick your names — we check availability instantly."
            }, {
                title: "Customise",
                description: "Choose a theme, then add your story, events and photos."
            }, {
                title: "Publish & share",
                description: "Go live and send the link on WhatsApp. No app needed."
            }];

            function r() {
                let e = (0, s.useRef)(null),
                    [t, n] = (0, s.useState)(0);
                return (0, s.useEffect)(() => {
                    let t = e.current;
                    if (!t) return;
                    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                        n(1);
                        return
                    }
                    let a = 0,
                        s = () => {
                            a = 0;
                            let e = t.getBoundingClientRect(),
                                s = .78 * window.innerHeight,
                                i = .35 * window.innerHeight;
                            n(Math.max(0, Math.min(1, (s - e.top) / (s - i))))
                        },
                        i = () => {
                            a || (a = requestAnimationFrame(s))
                        };
                    return s(), window.addEventListener("scroll", i, {
                        passive: !0
                    }), window.addEventListener("resize", i), () => {
                        cancelAnimationFrame(a), window.removeEventListener("scroll", i), window.removeEventListener("resize", i)
                    }
                }, []), (0, a.jsx)("section", {
                    id: "how-it-works",
                    className: "bg-paper py-28",
                    children: (0, a.jsxs)("div", {
                        className: "mx-auto w-[min(1180px,92vw)]",
                        children: [(0, a.jsxs)("div", {
                            className: "grid justify-items-center gap-3.5 text-center",
                            children: [(0, a.jsx)("span", {
                                className: "font-jost text-[11.5px] tracking-[0.26em] text-gold",
                                children: "HOW IT WORKS"
                            }), (0, a.jsx)("h2", {
                                className: "font-marcellus text-[clamp(28px,3.8vw,47px)] text-ink",
                                children: "From sign-up to sharing in four steps"
                            })]
                        }), (0, a.jsxs)("div", {
                            ref: e,
                            className: "relative mt-16 grid grid-cols-2 gap-x-5 gap-y-11 lg:grid-cols-4 lg:gap-8",
                            children: [(0, a.jsx)("div", {
                                className: "absolute left-[12.5%] top-[23px] hidden h-px w-[75%] bg-ink/10 lg:block",
                                children: (0, a.jsx)("span", {
                                    className: "absolute inset-0 block origin-left bg-maroon transition-transform duration-500 ease-out",
                                    style: {
                                        transform: "scaleX(".concat(t, ")")
                                    }
                                })
                            }), i.map((e, n) => {
                                let s = t >= n / i.length;
                                return (0, a.jsxs)("div", {
                                    className: "relative text-center",
                                    children: [(0, a.jsx)("div", {
                                        className: "relative z-[2] mx-auto mb-5 grid h-[46px] w-[46px] place-items-center rounded-full border font-marcellus text-[17px] transition-colors duration-500 ".concat(s ? "border-maroon bg-maroon text-white" : "border-ink/10 bg-paper text-ink/60"),
                                        children: n + 1
                                    }), (0, a.jsx)("h3", {
                                        className: "font-marcellus text-[18px] text-ink",
                                        children: e.title
                                    }), (0, a.jsx)("p", {
                                        className: "mx-auto mt-2 max-w-[26ch] font-jost text-[13px] text-ink/60",
                                        children: e.description
                                    })]
                                }, e.title)
                            })]
                        })]
                    })
                })
            }
        },
        92355: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return l
                }
            });
            var a = n(57437),
                s = n(2265);
            let i = [
                    ["Hello", null, "English", !1],
                    ["नमस्ते", "Namaste", "Hindi", !0],
                    ["Sat Sri Akal", null, "Punjabi", !1],
                    ["खम्मा घणी", "Khamma Ghani", "Rajasthani", !0],
                    ["Nomoskar", null, "Bengali", !1],
                    ["Kem Chho", null, "Gujarati", !1],
                    ["नमस्कार", "Namaskar", "Marathi", !0],
                    ["Vanakkam", null, "Tamil", !1],
                    ["Namaskaram", null, "Telugu", !1],
                    ["राम राम सा", "Ram Ram Sa", "Haryanvi", !0],
                    ["Namaskara", null, "Kannada", !1],
                    ["Aadab", null, "Urdu", !1],
                    ["सुस्वागतम्", "Suswagatam", "Sanskrit", !0],
                    ["Bonjour", null, "French", !1],
                    ["Hola", null, "Spanish", !1]
                ],
                r = "invitima:intro-played";

            function l() {
                let [e, t] = (0, s.useState)(null), [n, l] = (0, s.useState)(0), o = (0, s.useRef)(0);
                if ((0, s.useEffect)(() => {
                        let e = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
                            n = !1;
                        try {
                            n = "1" === sessionStorage.getItem(r)
                        } catch (e) {}
                        if (e || n) {
                            t("done");
                            return
                        }
                        try {
                            sessionStorage.setItem(r, "1")
                        } catch (e) {}
                        t("counting"), document.body.style.overflow = "hidden";
                        let a = performance.now(),
                            s = e => {
                                let n = Math.min(1, (e - a) / 3400);
                                l(100 * (n < .5 ? 2 * n * n : 1 - Math.pow(-2 * n + 2, 2) / 2)), n < 1 ? o.current = requestAnimationFrame(s) : t("parting")
                            };
                        return o.current = requestAnimationFrame(s), () => {
                            cancelAnimationFrame(o.current), document.body.style.overflow = ""
                        }
                    }, []), (0, s.useEffect)(() => {
                        if ("parting" !== e) return;
                        let n = setTimeout(() => {
                            document.body.style.overflow = "", t("done")
                        }, 1150);
                        return () => clearTimeout(n)
                    }, [e]), (0, s.useEffect)(() => {
                        let e = setTimeout(() => {
                            document.body.style.overflow = "", t("done")
                        }, 8e3);
                        return () => clearTimeout(e)
                    }, []), null === e || "done" === e) return null;
                let c = "parting" === e,
                    d = Math.min(i.length - 1, Math.floor(n / 100 * i.length)),
                    [u, m, x, p] = i[d];
                return (0, a.jsxs)("div", {
                    className: "pointer-events-none fixed inset-0 z-[9999]",
                    "aria-hidden": "true",
                    children: [(0, a.jsx)("div", {
                        className: "absolute inset-x-0 top-0 h-[51vh] bg-[#3A2E38] transition-transform duration-[1100ms] ease-[cubic-bezier(.76,0,.24,1)]",
                        style: {
                            transform: c ? "translateY(-100%)" : "translateY(0)"
                        }
                    }), (0, a.jsx)("div", {
                        className: "absolute inset-x-0 bottom-0 h-[51vh] bg-[#3A2E38] transition-transform duration-[1100ms] ease-[cubic-bezier(.76,0,.24,1)]",
                        style: {
                            transform: c ? "translateY(100%)" : "translateY(0)"
                        }
                    }), (0, a.jsxs)("div", {
                        className: "absolute inset-0 transition-opacity duration-500",
                        style: {
                            opacity: c ? 0 : 1
                        },
                        children: [(0, a.jsx)("span", {
                            className: "absolute left-[clamp(20px,4vw,46px)] top-[clamp(22px,4vw,38px)] font-marcellus text-[12px] tracking-[0.3em] text-[#E8CB8A]/55",
                            children: "INVITIMA"
                        }), (0, a.jsxs)("div", {
                            className: "absolute left-1/2 top-[48%] w-[92vw] -translate-x-1/2 -translate-y-1/2 text-center",
                            children: [(0, a.jsx)("div", {
                                className: "min-h-[1.2em] text-[clamp(40px,7vw,84px)] leading-[1.2] text-[#E8CB8A] ".concat(p ? "font-tiro" : "font-marcellus"),
                                style: {
                                    animation: "iv-greet-in .35s ease-out both"
                                },
                                children: u
                            }, x), (0, a.jsx)("div", {
                                className: "mt-5 font-jost text-[11.5px] font-light tracking-[0.16em] text-[#E8CB8A]/50",
                                children: m ? "".concat(m, "  \xb7  ").concat(x) : x
                            })]
                        }), (0, a.jsxs)("div", {
                            className: "absolute inset-x-0 bottom-0 px-[clamp(20px,4vw,46px)] pb-[clamp(24px,4vw,34px)]",
                            children: [(0, a.jsxs)("div", {
                                className: "mb-4 flex items-end justify-between text-[#E8CB8A]",
                                children: [(0, a.jsx)("span", {
                                    className: "pb-1.5 font-jost text-[10.5px] tracking-[0.24em] text-[#E8CB8A]/40",
                                    children: "Preparing your invitations"
                                }), (0, a.jsxs)("span", {
                                    className: "font-marcellus text-[clamp(34px,6vw,62px)] leading-[.85] tracking-[-0.02em]",
                                    children: [Math.round(n), (0, a.jsx)("sup", {
                                        className: "ml-[3px] align-super text-[0.32em] opacity-55",
                                        children: "%"
                                    })]
                                })]
                            }), (0, a.jsx)("div", {
                                className: "relative h-px bg-[#E8CB8A]/20",
                                children: (0, a.jsx)("span", {
                                    className: "absolute inset-0 block origin-left bg-gradient-to-r from-[#D4A94B] to-[#E8CB8A]",
                                    style: {
                                        transform: "scaleX(".concat(n / 100, ")")
                                    }
                                })
                            })]
                        })]
                    })]
                })
            }
        },
        14891: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return c
                }
            });
            var a = n(57437),
                s = n(2265),
                i = n(27648),
                r = n(94828);

            function l(e) {
                return "₹".concat(Number(e).toLocaleString("en-IN"))
            }
            let o = ["Your own link, like groom-bride.invitima.com", "Any theme from the collection, switched before you publish", "Unlimited guests and unlimited WhatsApp shares", "RSVP tracking with an exportable guest list", "Photo gallery, event schedule, live map and music", "A public wishes wall your guests sign", "Plus a 30-second video with your song and a PDF of your card"];

            function c(e) {
                var t, n, c;
                let {
                    plan: d,
                    designRange: u = null
                } = e, m = (0, s.useRef)(null), [x, p] = (0, s.useState)(!1), [h, f] = (0, s.useState)(null), v = (null == d ? void 0 : d.kind) === "credits", g = !!(u && u.min !== u.max) && !v, b = v ? d.price : u ? u.min : null !== (n = null == d ? void 0 : d.price) && void 0 !== n ? n : 0, w = !g && (null == d ? void 0 : d.originalPrice) > b && (v || !u) ? d.originalPrice : null, j = (null == d ? void 0 : null === (t = d.features) || void 0 === t ? void 0 : t.length) ? d.features : o;
                (0, s.useEffect)(() => {
                    let e = m.current;
                    if (!e) return;
                    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                        p(!0), f(b);
                        return
                    }
                    let t = new IntersectionObserver(e => {
                        let [n] = e;
                        n.isIntersecting && (p(!0), t.disconnect())
                    }, {
                        threshold: .25
                    });
                    return t.observe(e), () => t.disconnect()
                }, [b]), (0, s.useEffect)(() => {
                    if (!x) return;
                    let e = null != w ? w : b;
                    if (e === b) {
                        f(b);
                        return
                    }
                    let t = performance.now(),
                        n = requestAnimationFrame(function a(s) {
                            let i = Math.min(1, (s - t) / 1100);
                            f(Math.round(e + (b - e) * (1 - Math.pow(1 - i, 3)))), i < 1 && (n = requestAnimationFrame(a))
                        });
                    return () => cancelAnimationFrame(n)
                }, [x, w, b]);
                let y = null !== (c = null != h ? h : w) && void 0 !== c ? c : b,
                    N = w ? w - b : 0;
                return (0, a.jsxs)("div", {
                    ref: m,
                    className: "relative mx-auto mt-14 w-[min(520px,92vw)] rounded-2xl bg-white px-9 pb-8 pt-10 shadow-[0_40px_80px_-50px_rgba(58,46,56,.5)] transition-all duration-700 ease-out",
                    style: {
                        opacity: x ? 1 : 0,
                        transform: x ? "translateY(0)" : "translateY(44px)"
                    },
                    children: [(0, a.jsx)("svg", {
                        className: "pointer-events-none absolute inset-0 h-full w-full rounded-2xl",
                        viewBox: "0 0 100 100",
                        preserveAspectRatio: "none",
                        "aria-hidden": "true",
                        children: (0, a.jsx)("rect", {
                            x: "0",
                            y: "0",
                            width: "100",
                            height: "100",
                            pathLength: "100",
                            vectorEffect: "non-scaling-stroke",
                            fill: "none",
                            stroke: "#D4A94B",
                            strokeWidth: "1.4",
                            opacity: "0.8",
                            style: {
                                strokeDasharray: 100,
                                strokeDashoffset: x ? 0 : 100,
                                transition: "stroke-dashoffset 1.5s cubic-bezier(.4,0,.2,1) .4s"
                            }
                        })
                    }), (0, a.jsxs)("div", {
                        className: "flex items-start justify-between gap-5",
                        children: [(0, a.jsxs)("div", {
                            children: [(0, a.jsx)("h3", {
                                className: "max-w-[12ch] font-marcellus text-[23px] leading-[1.25] text-ink",
                                children: (null == d ? void 0 : d.name) || "Your own invitation website"
                            }), (0, a.jsx)("p", {
                                className: "mt-2 font-jost text-[12.5px] text-ink/60",
                                children: (null == d ? void 0 : d.durationMonths) > 0 ? "Fully personalised \xb7 live for ".concat(d.durationMonths, " months") : "Fully personalised \xb7 live in 2 minutes"
                            }), g && (0, a.jsxs)("p", {
                                className: "mt-1 font-jost text-[12px] text-ink/50",
                                children: ["Designs from ", l(u.min), " to ", l(u.max), "."]
                            })]
                        }), (0, a.jsxs)("div", {
                            className: "whitespace-nowrap text-right",
                            children: [!d && (0, a.jsx)(i.default, {
                                href: "/pricing",
                                className: "font-marcellus text-[26px] text-maroon underline underline-offset-4",
                                children: "See pricing"
                            }), d && w && (0, a.jsx)("span", {
                                className: "mr-2 text-[16px] text-ink/40 line-through",
                                children: l(w)
                            }), g && (0, a.jsx)("span", {
                                className: "mr-1.5 font-jost text-[13px] text-ink/60",
                                children: "from"
                            }), d && (0, a.jsx)("span", {
                                className: "font-marcellus text-[44px] tracking-[-0.02em] text-ink",
                                children: 0 === b ? "Free" : l(y)
                            }), d && b > 0 && (0, a.jsx)("span", {
                                className: "ml-1 font-jost text-[12px] text-ink/60",
                                children: v ? "for ".concat((0, r.Fe)(d)) : "per invitation"
                            }), N > 0 && (0, a.jsxs)("span", {
                                className: "mt-2 block rounded-[5px] bg-sage/20 px-2.5 py-1 text-[11px] text-[#54684A] transition-all duration-500",
                                style: {
                                    opacity: null !== h && h === b ? 1 : 0,
                                    transform: null !== h && h === b ? "scale(1)" : "scale(.8)"
                                },
                                children: ["You save ", l(N)]
                            })]
                        })]
                    }), (0, a.jsx)("ul", {
                        className: "mt-6 grid gap-2.5 border-t border-ink/10 pt-6",
                        children: j.map((e, t) => (0, a.jsxs)("li", {
                            className: "flex items-start gap-3 font-jost text-[13.5px] text-ink/80 transition-all duration-500",
                            style: {
                                opacity: x ? 1 : 0,
                                transform: x ? "translateX(0)" : "translateX(-14px)",
                                transitionDelay: "".concat(600 + 60 * t, "ms")
                            },
                            children: [(0, a.jsx)("span", {
                                className: "mt-0.5 grid h-[17px] w-[17px] shrink-0 place-items-center rounded-full bg-maroon text-[9px] text-white",
                                children: "✓"
                            }), e]
                        }, e))
                    }), (0, a.jsxs)(i.default, {
                        href: "/register",
                        className: "iv-btn iv-btn-ink mt-6 w-full justify-center py-4",
                        children: [(0, a.jsx)("span", {
                            children: d && b > 0 ? "Create your page — ".concat(g ? "from " : "").concat(l(b)) : "Create your page"
                        }), (0, a.jsx)("span", {
                            className: "iv-arw relative z-[2]",
                            children: "→"
                        })]
                    }), (0, a.jsxs)("p", {
                        className: "mt-4 text-center font-jost text-[12px] text-ink/60",
                        children: [(0, a.jsx)(i.default, {
                            href: "/templates",
                            className: "text-maroon underline underline-offset-[3px]",
                            children: "See the whole page first"
                        }), " ", "— then decide. Typed something wrong? Edits stay free."]
                    }), (0, a.jsxs)("div", {
                        className: "mt-3.5 flex flex-wrap justify-center gap-5 font-jost text-[11.5px] text-ink/60",
                        children: [(0, a.jsx)("span", {
                            children: "Secure payment via PayU"
                        }), (0, a.jsx)("span", {
                            children: "UPI, cards & netbanking"
                        })]
                    })]
                })
            }
        },
        92970: function(e, t, n) {
            "use strict";
            n.d(t, {
                Z: function() {
                    return o
                }
            });
            var a = n(57437),
                s = n(27648),
                i = n(19097),
                r = n(51294),
                l = n(37774);

            function o(e) {
                var t;
                let {
                    template: n,
                    showPrice: o = !1,
                    headingLevel: c = "h3"
                } = e, d = n.screenshot || n.thumbnail || n.previewImage, u = n.theme || n.defaultTheme || {};
                return (0, a.jsxs)("article", {
                    className: "group relative flex flex-col overflow-hidden rounded-[14px] bg-white shadow-[0_1px_2px_rgba(58,46,56,.05)] transition-all duration-500 ease-[cubic-bezier(.22,.61,.36,1)] hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-34px_rgba(58,46,56,.5)]",
                    children: [(0, a.jsxs)("div", {
                        className: "relative",
                        children: [(0, a.jsxs)("div", {
                            className: "relative grid h-[343px] justify-items-center overflow-hidden bg-gradient-to-b from-[#FBF0F3] to-[#F3DDE4] px-6 pt-7",
                            children: [n.badge && (0, a.jsx)("span", {
                                className: "absolute left-3.5 top-3.5 z-[4] rounded-full bg-gradient-to-r from-[#E2BC6C] to-[#C99C36] px-2.5 py-[5px] font-jost text-[9px] font-medium uppercase tracking-[0.16em] text-ink",
                                children: n.badge
                            }), (0, a.jsx)(r.Z, {
                                template: n,
                                className: "absolute right-3.5 top-3.5 !z-[4]"
                            }), (0, a.jsx)(i.ZP, {
                                className: "w-[180px] self-start drop-shadow-[0_14px_18px_rgba(58,46,56,.28)]",
                                children: (0, a.jsx)("img", {
                                    src: d,
                                    alt: "".concat(n.name, " invitation website preview"),
                                    loading: "lazy",
                                    className: "min-h-full w-full origin-top object-cover object-top transition-transform duration-[2600ms] ease-out group-hover:-translate-y-[26%]"
                                })
                            })]
                        }), (0, a.jsxs)(s.default, {
                            href: "/templates/".concat(n.slug),
                            className: "absolute bottom-3.5 right-3 z-[5] inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 font-jost text-[11px] text-ink shadow-[0_6px_16px_-6px_rgba(58,46,56,.4)] transition-transform duration-[400ms] hover:-translate-y-0.5",
                            children: [(0, a.jsxs)("svg", {
                                viewBox: "0 0 24 24",
                                className: "h-3 w-3",
                                fill: "none",
                                stroke: "currentColor",
                                strokeWidth: "2",
                                "aria-hidden": "true",
                                children: [(0, a.jsx)("path", {
                                    d: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"
                                }), (0, a.jsx)("circle", {
                                    cx: "12",
                                    cy: "12",
                                    r: "3"
                                })]
                            }), "Preview"]
                        })]
                    }), (0, a.jsxs)("div", {
                        className: "flex flex-1 flex-col justify-between px-[18px] pb-5 pt-[18px]",
                        children: [(0, a.jsxs)("div", {
                            children: [(0, a.jsxs)(c, {
                                className: "flex items-center justify-between gap-3 font-marcellus text-[18px] text-ink",
                                children: [n.name, (0, a.jsxs)("span", {
                                    className: "flex shrink-0 gap-1",
                                    children: [(0, a.jsx)("i", {
                                        className: "block h-2 w-2 rounded-full",
                                        style: {
                                            background: u.primaryColor
                                        },
                                        title: "Primary colour"
                                    }), (0, a.jsx)("i", {
                                        className: "block h-2 w-2 rounded-full",
                                        style: {
                                            background: u.secondaryColor
                                        },
                                        title: "Secondary colour"
                                    })]
                                })]
                            }), (0, a.jsx)("p", {
                                className: "mt-[7px] line-clamp-2 font-jost text-[12.5px] leading-[1.55] text-ink/60",
                                children: n.description
                            }), (null === (t = n.features) || void 0 === t ? void 0 : t.length) > 0 && (0, a.jsx)("div", {
                                className: "mt-3.5 flex flex-wrap gap-1.5",
                                children: n.features.map(e => (0, a.jsxs)("span", {
                                    className: "rounded-[5px] border border-ink/5 bg-[#FAF4EE] px-2.5 py-[5px] font-jost text-[10.5px] text-ink/60",
                                    children: [(0, a.jsx)("span", {
                                        className: "text-sage",
                                        children: "✓"
                                    }), " ", e]
                                }, e))
                            }), o && null != n.price && (0, a.jsxs)("p", {
                                className: "mt-4 flex items-baseline gap-2 border-t border-ink/5 pt-3.5",
                                children: [(0, a.jsx)("span", {
                                    className: "font-marcellus text-[20px] text-ink",
                                    children: (0, l.b)(n.price)
                                }), (0, a.jsx)("span", {
                                    className: "font-jost text-[11.5px] text-ink/50",
                                    children: "one-time \xb7 3 months live"
                                })]
                            })]
                        }), (0, a.jsxs)("div", {
                            className: "mt-4 flex gap-2.5",
                            children: [(0, a.jsx)(s.default, {
                                href: "/templates/".concat(n.slug),
                                className: "iv-btn iv-btn-ghost flex-1 justify-center px-3.5 py-[11px] text-[12.5px]",
                                children: (0, a.jsx)("span", {
                                    children: "Live demo"
                                })
                            }), (0, a.jsxs)(s.default, {
                                href: "/register?template=".concat(n.slug),
                                className: "iv-btn iv-btn-fill flex-1 justify-center px-3.5 py-[11px] text-[12.5px]",
                                children: [(0, a.jsx)("span", {
                                    children: "Use theme"
                                }), (0, a.jsx)("span", {
                                    className: "iv-arw relative z-[2]",
                                    children: "→"
                                })]
                            })]
                        })]
                    })]
                })
            }
        },
        12238: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return l
                }
            });
            var a = n(57437),
                s = n(2265),
                i = n(27648),
                r = n(92970);

            function l(e) {
                let {
                    templates: t,
                    filters: n
                } = e, [l, o] = (0, s.useState)(n[0]), c = (0, s.useRef)(null), [d, u] = (0, s.useState)({
                    left: 0,
                    width: 0
                });
                (0, s.useLayoutEffect)(() => {
                    var e;
                    let t = c.current;
                    if (!t) return;
                    let n = () => {
                        let e = t.querySelector('[aria-pressed="true"]');
                        e && (u({
                            left: e.offsetLeft,
                            width: e.offsetWidth
                        }), t.scrollWidth > t.clientWidth && t.scrollTo({
                            left: e.offsetLeft - (t.clientWidth - e.offsetWidth) / 2,
                            behavior: "smooth"
                        }))
                    };
                    return n(), null === (e = document.fonts) || void 0 === e || e.ready.then(n).catch(() => {}), window.addEventListener("resize", n), () => window.removeEventListener("resize", n)
                }, [l]);
                let m = l === n[0] ? t : t.filter(e => {
                    var t;
                    return null === (t = e.categories) || void 0 === t ? void 0 : t.includes(l)
                });
                return (0, a.jsx)("section", {
                    id: "templates",
                    className: "relative bg-blush px-4 py-20 sm:px-6 sm:py-28",
                    children: (0, a.jsxs)("div", {
                        className: "mx-auto w-[min(1180px,92vw)]",
                        children: [(0, a.jsxs)("div", {
                            className: "grid justify-items-center gap-3.5 text-center",
                            children: [(0, a.jsx)("div", {
                                className: "iv-orn",
                                children: (0, a.jsx)("svg", {
                                    viewBox: "0 0 16 16",
                                    className: "h-4 w-4",
                                    fill: "none",
                                    stroke: "currentColor",
                                    "aria-hidden": "true",
                                    children: (0, a.jsx)("path", {
                                        d: "M8 1l2 5 5 2-5 2-2 5-2-5-5-2 5-2z",
                                        strokeWidth: "1"
                                    })
                                })
                            }), (0, a.jsx)("h2", {
                                className: "font-marcellus text-[clamp(28px,3.8vw,47px)] leading-[1.1] text-ink",
                                children: "See the whole page before you pay"
                            }), (0, a.jsx)("p", {
                                className: "max-w-[52ch] font-jost text-[15.5px] text-ink/60",
                                children: "Real screens from live invitation websites, not mockups. Hover any card to scroll a working page yourself."
                            })]
                        }), (0, a.jsxs)("div", {
                            className: "mt-10 flex items-center justify-center gap-1.5",
                            children: [(0, a.jsx)("span", {
                                className: "mr-2 hidden shrink-0 font-jost text-[13px] text-ink/60 sm:inline",
                                children: "Preview in"
                            }), (0, a.jsxs)("div", {
                                ref: c,
                                className: "relative flex max-w-full gap-1 overflow-x-auto rounded-full border border-ink/[0.07] bg-white/[0.66] p-[5px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                                children: [(0, a.jsx)("span", {
                                    "aria-hidden": "true",
                                    className: "absolute bottom-[5px] top-[5px] z-0 rounded-full bg-maroon transition-[transform,width] duration-[550ms] ease-[cubic-bezier(.22,.61,.36,1)]",
                                    style: {
                                        width: d.width,
                                        transform: "translateX(".concat(d.left - 5, "px)")
                                    }
                                }), n.map(e => (0, a.jsx)("button", {
                                    type: "button",
                                    onClick: () => o(e),
                                    "aria-pressed": l === e,
                                    className: "relative z-[1] shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 font-jost text-[13px] sm:px-5 sm:text-[13.5px] transition-colors duration-[400ms] ".concat(l === e ? "text-white" : "text-ink/60 hover:text-ink"),
                                    children: e
                                }, e))]
                            })]
                        }), (0, a.jsx)("div", {
                            className: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
                            style: {
                                marginTop: "3.25rem"
                            },
                            children: m.map(e => (0, a.jsx)(r.Z, {
                                template: e
                            }, e.slug))
                        }), (0, a.jsxs)("div", {
                            className: "mt-14 grid justify-items-center gap-3.5",
                            children: [(0, a.jsxs)(i.default, {
                                href: "/templates",
                                className: "iv-btn iv-btn-ink",
                                children: [(0, a.jsx)("span", {
                                    children: "View more"
                                }), (0, a.jsx)("span", {
                                    className: "iv-arw relative z-[2]",
                                    children: "→"
                                })]
                            }), (0, a.jsx)("p", {
                                className: "max-w-[54ch] text-center font-jost text-[13px] text-ink/60",
                                children: "Every screen above becomes yours: your family name, your date, your venue, your photos."
                            })]
                        })]
                    })
                })
            }
        },
        91563: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return c
                }
            });
            var a = n(57437),
                s = n(2265),
                i = n(27648);
            let r = {
                emerald: "iv-pal-emerald",
                midnight: "iv-pal-midnight",
                blush: "iv-pal-blush",
                cream: "iv-pal-cream",
                night: "iv-pal-night",
                rose: "iv-pal-rose",
                marigold: "iv-pal-marigold"
            };

            function l(e) {
                let {
                    rings: t = 2
                } = e;
                return (0, a.jsxs)("svg", {
                    className: "iv-mandala",
                    viewBox: "0 0 40 40",
                    fill: "none",
                    stroke: "currentColor",
                    "aria-hidden": "true",
                    children: [(0, a.jsx)("circle", {
                        cx: "20",
                        cy: "20",
                        r: "12",
                        strokeWidth: ".8"
                    }), (0, a.jsx)("circle", {
                        cx: "20",
                        cy: "20",
                        r: "6",
                        strokeWidth: ".8"
                    }), t > 2 && (0, a.jsx)("circle", {
                        cx: "20",
                        cy: "20",
                        r: "16",
                        strokeWidth: ".7"
                    })]
                })
            }

            function o(e) {
                let {
                    card: t,
                    className: n = ""
                } = e, [s, ...i] = Array.isArray(t.kick) ? t.kick : t.kick ? [t.kick] : [];
                return (0, a.jsxs)("div", {
                    className: "iv-inv ".concat(r[t.palette] || r.cream, " ").concat(n),
                    "aria-hidden": "true",
                    children: [(0, a.jsx)("i", {
                        className: "iv-brd"
                    }), t.deva && (0, a.jsx)("div", {
                        className: "iv-deva",
                        children: t.deva
                    }), s && (0, a.jsx)("div", {
                        className: "iv-kick",
                        children: s
                    }), t.mandala && (0, a.jsx)(l, {
                        rings: t.mandalaRings
                    }), t.names && (0, a.jsx)("div", {
                        className: "iv-names",
                        style: t.namesSize ? {
                            fontSize: t.namesSize
                        } : void 0,
                        children: null === t.amp ? t.names : (0, a.jsxs)(a.Fragment, {
                            children: [t.names[0], (0, a.jsx)("i", {
                                className: "iv-amp",
                                children: t.amp || "&"
                            }), t.names[1]]
                        })
                    }), i.map(e => (0, a.jsx)("div", {
                        className: "iv-kick",
                        children: e
                    }, e)), t.countdown && (0, a.jsx)("div", {
                        className: "iv-cd",
                        children: t.countdown.map(e => {
                            let [t, n] = e;
                            return (0, a.jsxs)("div", {
                                children: [(0, a.jsx)("b", {
                                    children: t
                                }), (0, a.jsx)("i", {
                                    children: n
                                })]
                            }, n)
                        })
                    }), t.date && (0, a.jsx)("div", {
                        className: "iv-date",
                        children: t.date
                    })]
                })
            }

            function c(e) {
                let {
                    slides: t
                } = e, [n, r] = (0, s.useState)(Math.min(2, t.length - 1)), [l, c] = (0, s.useState)({
                    gap: 198,
                    visible: 2
                }), [d, u] = (0, s.useState)(null);
                (0, s.useEffect)(() => {
                    let e = () => {
                        var e;
                        return c((e = window.innerWidth) < 700 ? {
                            gap: 96,
                            visible: 1
                        } : e < 1080 ? {
                            gap: 150,
                            visible: 2
                        } : {
                            gap: 198,
                            visible: 2
                        })
                    };
                    return e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e)
                }, []);
                let m = (0, s.useCallback)(e => r(Math.max(0, Math.min(t.length - 1, e))), [t.length]),
                    x = t[n];
                return (0, a.jsxs)("section", {
                    id: "gallery",
                    className: "relative overflow-hidden bg-paper py-28",
                    children: [(0, a.jsx)("div", {
                        className: "pointer-events-none absolute left-1/2 top-[38%] h-[940px] w-[940px] max-w-[140vw] -translate-x-1/2 -translate-y-1/2",
                        style: {
                            background: "radial-gradient(circle, rgba(244,226,224,.85), transparent 62%)"
                        }
                    }), (0, a.jsxs)("div", {
                        className: "relative z-[2] mx-auto w-[min(1180px,92vw)]",
                        children: [(0, a.jsxs)("div", {
                            className: "grid items-start gap-14 lg:grid-cols-[1.15fr_1fr]",
                            children: [(0, a.jsxs)("h2", {
                                className: "max-w-[14ch] font-marcellus text-[clamp(30px,4.4vw,54px)] leading-[1.08] text-ink",
                                children: ["Step into our", (0, a.jsxs)("span", {
                                    className: "ml-[.4em] inline-block",
                                    children: ["theme", " ", (0, a.jsx)("span", {
                                        className: "inline-block font-italianno text-[1.55em] leading-[.72] text-gold",
                                        children: "collection"
                                    })]
                                })]
                            }), (0, a.jsxs)("div", {
                                children: [(0, a.jsx)("p", {
                                    className: "max-w-[44ch] font-jost text-[14.5px] leading-[1.75] text-ink/60",
                                    children: "Every theme is a complete, working invitation website — illustrated borders, animated reveals, and type set for both Hindi and English. Open one, make it yours, publish the same day."
                                }), (0, a.jsx)(i.default, {
                                    className: "iv-btn iv-btn-gold mt-5",
                                    href: "/templates",
                                    children: (0, a.jsx)("span", {
                                        children: "Explore collection"
                                    })
                                })]
                            })]
                        }), (0, a.jsxs)("div", {
                            className: "mt-14 min-h-[58px] text-center",
                            children: [(0, a.jsx)("h3", {
                                className: "font-marcellus text-[23px] text-ink",
                                children: x.name
                            }, x.slug), (0, a.jsx)("p", {
                                className: "mt-0.5 font-jost text-[12.5px] text-ink/60",
                                children: x.style
                            })]
                        }), (0, a.jsx)("div", {
                            role: "group",
                            "aria-label": "Theme carousel",
                            tabIndex: 0,
                            onKeyDown: e => {
                                "ArrowLeft" === e.key ? (e.preventDefault(), m(n - 1)) : "ArrowRight" === e.key && (e.preventDefault(), m(n + 1))
                            },
                            onTouchStart: e => u(e.touches[0].clientX),
                            onTouchEnd: e => {
                                if (null === d) return;
                                let t = e.changedTouches[0].clientX - d;
                                Math.abs(t) > 45 && m(n + (t < 0 ? 1 : -1)), u(null)
                            },
                            className: "relative mt-4 grid h-[330px] place-items-center outline-none sm:h-[372px]",
                            children: t.map((e, t) => {
                                let s = t - n,
                                    i = Math.abs(s),
                                    r = i > l.visible,
                                    c = 0 === s;
                                return (0, a.jsxs)("button", {
                                    type: "button",
                                    "aria-label": "Show ".concat(e.name),
                                    "aria-current": c,
                                    tabIndex: r ? -1 : 0,
                                    onClick: () => c ? null : m(t),
                                    className: "absolute h-[268px] w-[164px] overflow-hidden rounded-[18px] bg-paper shadow-[0_28px_46px_-28px_rgba(58,46,56,.6)] transition-[transform,opacity,box-shadow] duration-[900ms] ease-[cubic-bezier(.22,.61,.36,1)] sm:h-[318px] sm:w-[196px]",
                                    style: {
                                        transform: "translateX(".concat(s * l.gap, "px) translateY(").concat(18 * i, "px) rotate(").concat(5 * s, "deg) scale(").concat(c ? 1 : 1 === i ? .84 : .7, ")"),
                                        opacity: r ? 0 : 1,
                                        pointerEvents: r ? "none" : "auto",
                                        zIndex: 20 - i,
                                        boxShadow: c ? "0 46px 70px -34px rgba(58,46,56,.72)" : "0 28px 46px -28px rgba(58,46,56,.6)",
                                        cursor: c ? "default" : "pointer"
                                    },
                                    children: [e.image ? (0, a.jsx)("img", {
                                        src: e.image,
                                        alt: "".concat(e.name, " invitation preview"),
                                        loading: "lazy",
                                        draggable: !1,
                                        className: "h-full w-full object-cover object-top"
                                    }) : (0, a.jsx)(o, {
                                        card: e.card,
                                        className: "!text-[11px]"
                                    }), (0, a.jsx)("span", {
                                        className: "pointer-events-none absolute inset-0 bg-ink/20 transition-opacity duration-[600ms]",
                                        style: {
                                            opacity: c ? 0 : 1
                                        }
                                    })]
                                }, e.slug)
                            })
                        }), (0, a.jsxs)("div", {
                            className: "mt-10 flex items-center justify-center gap-3",
                            children: [(0, a.jsx)("button", {
                                type: "button",
                                onClick: () => m(n - 1),
                                disabled: 0 === n,
                                "aria-label": "Previous theme",
                                className: "grid h-[46px] w-[46px] place-items-center rounded-full border border-ink/20 text-[15px] text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-paper disabled:cursor-default disabled:opacity-30 disabled:hover:border-ink/20 disabled:hover:bg-transparent disabled:hover:text-ink",
                                children: "←"
                            }), (0, a.jsx)("span", {
                                className: "mx-2 flex gap-1.5",
                                children: t.map((e, t) => (0, a.jsx)("i", {
                                    className: "h-[5px] w-[5px] rounded-full transition-all duration-300 ".concat(t === n ? "scale-150 bg-maroon" : "bg-ink/20")
                                }, e.slug))
                            }), (0, a.jsx)("button", {
                                type: "button",
                                onClick: () => m(n + 1),
                                disabled: n === t.length - 1,
                                "aria-label": "Next theme",
                                className: "grid h-[46px] w-[66px] place-items-center rounded-full bg-gradient-to-r from-[#DDB35C] to-[#C79A35] text-[15px] text-ink transition-colors duration-300 hover:bg-maroon hover:from-maroon hover:to-maroon hover:text-white disabled:cursor-default disabled:opacity-30",
                                children: "→"
                            })]
                        }), (0, a.jsx)("div", {
                            className: "mt-8 text-center",
                            children: (0, a.jsxs)(i.default, {
                                className: "iv-btn iv-btn-ghost",
                                href: "/templates/".concat(x.slug),
                                "aria-label": "Open the ".concat(x.name, " live demo"),
                                children: [(0, a.jsxs)("span", {
                                    children: ["Open ", x.name, " live"]
                                }), (0, a.jsx)("span", {
                                    className: "iv-arw relative z-[2]",
                                    children: "→"
                                })]
                            })
                        })]
                    })]
                })
            }
        },
        51294: function(e, t, n) {
            "use strict";
            n.d(t, {
                Z: function() {
                    return s
                }
            });
            var a = n(57437);

            function s(e) {
                let {
                    template: t,
                    className: n = ""
                } = e;
                return (null == t ? void 0 : t.showNewBadge) ? (0, a.jsxs)("span", {
                    className: "z-10 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#D63469] to-[#B0204F] px-2.5 py-1 font-inter text-[0.6rem] font-bold uppercase tracking-wider text-white shadow-md shadow-rose-900/25 ".concat(n),
                    children: [(0, a.jsx)("span", {
                        className: "h-1.5 w-1.5 rounded-full bg-white/90",
                        "aria-hidden": "true"
                    }), "New"]
                }) : null
            }
        },
        94828: function(e, t, n) {
            "use strict";
            n.d(t, {
                FM: function() {
                    return i
                },
                Fe: function() {
                    return s
                },
                Sq: function() {
                    return a
                },
                d2: function() {
                    return r
                }
            });
            let a = [499, 999];

            function s(e) {
                var t;
                let n = (null == e ? void 0 : e.creditTiers) || [];
                if (!n.length) return "".concat(null !== (t = null == e ? void 0 : e.credits) && void 0 !== t ? t : 0, " invitations");
                let a = n.map(e => "".concat(e.credits, " ₹").concat(e.price)),
                    s = e.credits - n.reduce((e, t) => e + t.credits, 0);
                return "".concat(a.join(" + "), " designs").concat(s > 0 ? " + ".concat(s, " of any design") : "")
            }

            function i(e, t) {
                var n, a;
                if ((null !== (n = null == e ? void 0 : e.anyDesign) && void 0 !== n ? n : 0) > 0) return !0;
                let s = (null == e ? void 0 : e.tiers) || [];
                return s.length ? s.some(e => e.remaining > 0 && e.price >= (null != t ? t : 0)) : (null !== (a = null == e ? void 0 : e.available) && void 0 !== a ? a : 0) > 0 && (null == e ? void 0 : e.anyDesign) === void 0
            }

            function r(e) {
                let t = ((null == e ? void 0 : e.tiers) || []).map(e => "".concat(e.remaining, " for ₹").concat(e.price, " designs"));
                return t.length && e.anyDesign > 0 && t.push("".concat(e.anyDesign, " for any design")), t.join(" \xb7 ")
            }
        },
        37774: function(e, t, n) {
            "use strict";

            function a(e) {
                return "₹".concat(Number(e || 0).toLocaleString("en-IN"))
            }
            n.d(t, {
                b: function() {
                    return a
                }
            })
        },
        27648: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return s.a
                }
            });
            var a = n(72972),
                s = n.n(a)
        },
        12228: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return c
                }
            });
            var a = n(2265),
                s = {
                    xmlns: "http://www.w3.org/2000/svg",
                    width: 24,
                    height: 24,
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: 2,
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                };
            let i = e => {
                for (let t in e)
                    if (t.startsWith("aria-") || "role" === t || "title" === t) return !0;
                return !1
            };
            var r = n(56775);
            let l = (0, a.createContext)({}),
                o = () => (0, a.useContext)(l),
                c = (0, a.forwardRef)((e, t) => {
                    var n, l, c;
                    let {
                        color: d,
                        size: u,
                        strokeWidth: m,
                        absoluteStrokeWidth: x,
                        className: p = "",
                        children: h,
                        iconNode: f,
                        ...v
                    } = e, {
                        size: g = 24,
                        strokeWidth: b = 2,
                        absoluteStrokeWidth: w = !1,
                        color: j = "currentColor",
                        className: y = ""
                    } = null !== (n = o()) && void 0 !== n ? n : {}, N = (null != x ? x : w) ? 24 * Number(null != m ? m : b) / Number(null != u ? u : g) : null != m ? m : b;
                    return (0, a.createElement)("svg", {
                        ref: t,
                        ...s,
                        width: null !== (l = null != u ? u : g) && void 0 !== l ? l : s.width,
                        height: null !== (c = null != u ? u : g) && void 0 !== c ? c : s.height,
                        stroke: null != d ? d : j,
                        strokeWidth: N,
                        className: (0, r.z)("lucide", y, p),
                        ...!h && !i(v) && {
                            "aria-hidden": "true"
                        },
                        ...v
                    }, [...f.map(e => {
                        let [t, n] = e;
                        return (0, a.createElement)(t, n)
                    }), ...Array.isArray(h) ? h : [h]])
                })
        },
        56775: function(e, t, n) {
            "use strict";
            n.d(t, {
                z: function() {
                    return a
                }
            });
            let a = function() {
                for (var e = arguments.length, t = Array(e), n = 0; n < e; n++) t[n] = arguments[n];
                return t.filter((e, t, n) => !!e && "" !== e.trim() && n.indexOf(e) === t).join(" ").trim()
            }
        }
    },
    function(e) {
        e.O(0, [5878, 2972, 2971, 2117, 1744], function() {
            return e(e.s = 91496)
        }), _N_E = e.O()
    }
]);