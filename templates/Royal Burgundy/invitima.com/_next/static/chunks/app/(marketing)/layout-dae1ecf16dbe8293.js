(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
    [3041], {
        97356: function(e, t, n) {
            Promise.resolve().then(n.bind(n, 4431)), Promise.resolve().then(n.bind(n, 86812)), Promise.resolve().then(n.t.bind(n, 65878, 23)), Promise.resolve().then(n.t.bind(n, 72972, 23))
        },
        4431: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return c
                }
            });
            var a = n(57437),
                r = n(2265),
                s = n(27648),
                i = n(99376),
                l = n(92009),
                o = n(52783);

            function c() {
                let [e, t] = (0, r.useState)(!1), [n, c] = (0, r.useState)(!1), [u, d] = (0, r.useState)(!1), f = (0, i.usePathname)();
                (0, r.useEffect)(() => {
                    let e = () => t(window.scrollY > 40);
                    return e(), window.addEventListener("scroll", e, {
                        passive: !0
                    }), () => window.removeEventListener("scroll", e)
                }, []), (0, r.useEffect)(() => {
                    c(!1)
                }, [f]), (0, r.useEffect)(() => {
                    (0, l.aM)().then(e => {
                        (null == e ? void 0 : e.user) && d(!0)
                    }).catch(() => d(!1))
                }, []);
                let h = [{
                    label: "Templates",
                    href: "/templates"
                }, {
                    label: "How it works",
                    href: "/#how-it-works"
                }, {
                    label: "Pricing",
                    href: "/pricing"
                }, {
                    label: "FAQ",
                    href: "/faq"
                }, {
                    label: "Contact",
                    href: "/contact"
                }];
                return (0, a.jsxs)("header", {
                    className: "fixed left-0 top-0 z-[900] w-full transition-[background,box-shadow] duration-500 ".concat(e ? "bg-paper/85 shadow-[0_1px_0_rgba(58,46,56,.12)] backdrop-blur-[14px]" : ""),
                    children: [(0, a.jsxs)("nav", {
                        className: "mx-auto flex w-[min(1180px,92vw)] items-center justify-between gap-6 transition-[height] duration-500 ".concat(e ? "h-[62px]" : "h-[74px]"),
                        children: [(0, a.jsxs)(s.default, {
                            href: "/",
                            className: "flex items-center gap-2.5",
                            children: [(0, a.jsx)(o.Z, {
                                priority: !0,
                                height: e ? 30 : 36,
                                className: "transition-[height] duration-500"
                            }), (0, a.jsx)("small", {
                                className: "hidden font-jost text-[8.5px] tracking-[0.28em] text-ink/60 sm:block",
                                children: "INVITES & WISHES"
                            })]
                        }), (0, a.jsx)("div", {
                            className: "hidden gap-[30px] font-jost text-[14px] md:flex",
                            children: h.map(e => (0, a.jsxs)(s.default, {
                                href: e.href,
                                className: "group relative py-1 text-ink/60 transition-colors duration-[350ms] hover:text-ink",
                                children: [e.label, (0, a.jsx)("span", {
                                    className: "absolute bottom-0 left-0 h-px w-full origin-right scale-x-0 bg-maroon transition-transform duration-[450ms] ease-[cubic-bezier(.22,.61,.36,1)] group-hover:origin-left group-hover:scale-x-100"
                                })]
                            }, e.href))
                        }), (0, a.jsxs)("div", {
                            className: "flex items-center gap-4 font-jost text-[14px]",
                            children: [u ? (0, a.jsxs)(s.default, {
                                href: "/dashboard",
                                className: "iv-btn iv-btn-fill hidden px-[22px] py-[11px] text-[13.5px] sm:inline-flex",
                                children: [(0, a.jsx)("span", {
                                    children: "Dashboard"
                                }), (0, a.jsx)("span", {
                                    className: "iv-arw relative z-[2]",
                                    children: "→"
                                })]
                            }) : (0, a.jsxs)(a.Fragment, {
                                children: [(0, a.jsx)(s.default, {
                                    href: "/login",
                                    className: "hidden text-ink/70 transition-colors hover:text-ink md:inline",
                                    children: "Log in"
                                }), (0, a.jsxs)(s.default, {
                                    href: "/register",
                                    className: "iv-btn iv-btn-fill hidden px-[22px] py-[11px] text-[13.5px] sm:inline-flex",
                                    children: [(0, a.jsx)("span", {
                                        children: "Create your page"
                                    }), (0, a.jsx)("span", {
                                        className: "iv-arw relative z-[2]",
                                        children: "→"
                                    })]
                                })]
                            }), (0, a.jsxs)("button", {
                                type: "button",
                                onClick: () => c(!n),
                                className: "relative h-3.5 w-[26px] md:hidden",
                                "aria-label": "Toggle navigation menu",
                                "aria-expanded": n,
                                children: [(0, a.jsx)("i", {
                                    className: "absolute left-0 block h-[1.5px] w-full bg-ink transition-transform duration-300",
                                    style: {
                                        top: 0,
                                        transform: n ? "translateY(6px) rotate(45deg)" : "none"
                                    }
                                }), (0, a.jsx)("i", {
                                    className: "absolute bottom-0 left-0 block h-[1.5px] w-full bg-ink transition-transform duration-300",
                                    style: {
                                        transform: n ? "translateY(-6px) rotate(-45deg)" : "none"
                                    }
                                })]
                            })]
                        })]
                    }), n && (0, a.jsx)("div", {
                        className: "border-b border-ink/10 bg-paper/95 px-6 py-6 shadow-xl backdrop-blur-lg md:hidden",
                        children: (0, a.jsxs)("nav", {
                            className: "mx-auto flex w-[min(1180px,92vw)] flex-col gap-4",
                            children: [h.map(e => (0, a.jsx)(s.default, {
                                href: e.href,
                                className: "font-jost text-base text-ink/80 hover:text-maroon",
                                children: e.label
                            }, e.href)), (0, a.jsx)("div", {
                                className: "mt-2 flex flex-col gap-3 border-t border-ink/10 pt-4",
                                children: u ? (0, a.jsxs)(s.default, {
                                    href: "/dashboard",
                                    className: "iv-btn iv-btn-fill w-full justify-center",
                                    children: [(0, a.jsx)("span", {
                                        children: "Dashboard"
                                    }), (0, a.jsx)("span", {
                                        className: "iv-arw relative z-[2]",
                                        children: "→"
                                    })]
                                }) : (0, a.jsxs)(a.Fragment, {
                                    children: [(0, a.jsx)(s.default, {
                                        href: "/login",
                                        className: "iv-btn iv-btn-ghost w-full justify-center",
                                        children: (0, a.jsx)("span", {
                                            children: "Log in"
                                        })
                                    }), (0, a.jsxs)(s.default, {
                                        href: "/register",
                                        className: "iv-btn iv-btn-fill w-full justify-center",
                                        children: [(0, a.jsx)("span", {
                                            children: "Create your page"
                                        }), (0, a.jsx)("span", {
                                            className: "iv-arw relative z-[2]",
                                            children: "→"
                                        })]
                                    })]
                                })
                            })]
                        })
                    })]
                })
            }
        },
        86812: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return i
                }
            });
            var a = n(2265),
                r = n(99376),
                s = n(92009);

            function i() {
                let e = (0, r.usePathname)(),
                    t = (0, a.useRef)(null);
                return (0, a.useEffect)(() => {
                    t.current !== e && (t.current = e, (0, s._W)({
                        userAgent: navigator.userAgent
                    }).catch(() => {}))
                }, [e]), null
            }
        },
        52783: function(e, t, n) {
            "use strict";
            n.d(t, {
                Z: function() {
                    return c
                }
            });
            var a = n(57437),
                r = n(33145);
            let s = "/image/Logo.webp",
                i = {
                    width: 144,
                    height: 48
                },
                l = (0, r.getImageProps)({
                    src: s,
                    alt: "",
                    width: 320,
                    height: 107
                }).props.src,
                o = {
                    backgroundSize: "319% auto",
                    backgroundPosition: "5.4% 47.6%"
                };

            function c(e) {
                let {
                    variant: t = "lockup",
                    className: n = "",
                    height: c = 34,
                    size: u = 40,
                    alt: d = "Invitima",
                    priority: f = !1
                } = e;
                return "mark" === t ? (0, a.jsx)("span", {
                    role: "img",
                    "aria-label": d,
                    className: "inline-block shrink-0 bg-no-repeat ".concat(n),
                    style: {
                        width: u,
                        height: u,
                        backgroundImage: "url(".concat(l, ")"),
                        ...o
                    }
                }) : (0, a.jsx)(r.default, {
                    src: s,
                    alt: d,
                    ...i,
                    style: {
                        height: c,
                        width: "auto"
                    },
                    className: "block shrink-0 ".concat(n),
                    priority: f
                })
            }
        },
        33145: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return r.a
                }
            });
            var a = n(48461),
                r = n.n(a);
            n.o(a, "getImageProps") && n.d(t, {
                getImageProps: function() {
                    return a.getImageProps
                }
            })
        },
        27648: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return r.a
                }
            });
            var a = n(72972),
                r = n.n(a)
        },
        99376: function(e, t, n) {
            "use strict";
            var a = n(35475);
            n.o(a, "usePathname") && n.d(t, {
                usePathname: function() {
                    return a.usePathname
                }
            }), n.o(a, "useRouter") && n.d(t, {
                useRouter: function() {
                    return a.useRouter
                }
            }), n.o(a, "useSearchParams") && n.d(t, {
                useSearchParams: function() {
                    return a.useSearchParams
                }
            })
        },
        48461: function(e, t, n) {
            "use strict";
            Object.defineProperty(t, "__esModule", {
                    value: !0
                }),
                function(e, t) {
                    for (var n in t) Object.defineProperty(e, n, {
                        enumerable: !0,
                        get: t[n]
                    })
                }(t, {
                    default: function() {
                        return o
                    },
                    getImageProps: function() {
                        return l
                    }
                });
            let a = n(47043),
                r = n(55346),
                s = n(65878),
                i = a._(n(5084));

            function l(e) {
                let {
                    props: t
                } = (0, r.getImgProps)(e, {
                    defaultLoader: i.default,
                    imgConf: {
                        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
                        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
                        path: "/_next/image",
                        loader: "default",
                        dangerouslyAllowSVG: !1,
                        unoptimized: !1
                    }
                });
                for (let [e, n] of Object.entries(t)) void 0 === n && delete t[e];
                return {
                    props: t
                }
            }
            let o = s.Image
        }
    },
    function(e) {
        e.O(0, [5878, 2972, 2009, 2971, 2117, 1744], function() {
            return e(e.s = 97356)
        }), _N_E = e.O()
    }
]);