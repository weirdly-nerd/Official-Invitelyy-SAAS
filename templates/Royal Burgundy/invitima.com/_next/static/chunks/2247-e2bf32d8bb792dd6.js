(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
    [2247], {
        52783: function(e, t, n) {
            "use strict";
            n.d(t, {
                Z: function() {
                    return c
                }
            });
            var r = n(57437),
                o = n(33145);
            let i = "/image/Logo.webp",
                l = {
                    width: 144,
                    height: 48
                },
                a = (0, o.getImageProps)({
                    src: i,
                    alt: "",
                    width: 320,
                    height: 107
                }).props.src,
                s = {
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
                return "mark" === t ? (0, r.jsx)("span", {
                    role: "img",
                    "aria-label": d,
                    className: "inline-block shrink-0 bg-no-repeat ".concat(n),
                    style: {
                        width: u,
                        height: u,
                        backgroundImage: "url(".concat(a, ")"),
                        ...s
                    }
                }) : (0, r.jsx)(o.default, {
                    src: i,
                    alt: d,
                    ...l,
                    style: {
                        height: c,
                        width: "auto"
                    },
                    className: "block shrink-0 ".concat(n),
                    priority: f
                })
            }
        },
        23524: function(e, t, n) {
            "use strict";
            n.d(t, {
                Z: function() {
                    return a
                }
            });
            var r = n(57437),
                o = n(2265),
                i = n(92009),
                l = n(40257);

            function a(e) {
                let {
                    text: t = "Continue with Google",
                    onSuccess: n,
                    onError: a,
                    className: s = ""
                } = e, [c, u] = (0, o.useState)(!1), [d, f] = (0, o.useState)(!1), [h, m] = (0, o.useState)(""), [g, p] = (0, o.useState)(""), v = (0, o.useRef)(null), x = "644537499617-u22fit4na2865rvt0uvvdh0tbbteu9ke.apps.googleusercontent.com";
                (0, o.useEffect)(() => {
                    var e, t;
                    if (!x) return;
                    let r = () => {
                        var e, t, r, o;
                        if (null === (t = window.google) || void 0 === t ? void 0 : null === (e = t.accounts) || void 0 === e ? void 0 : e.oauth2) try {
                            v.current = window.google.accounts.oauth2.initCodeClient({
                                client_id: x,
                                scope: "openid email profile",
                                ux_mode: "popup",
                                callback: async e => {
                                    if (e.error) {
                                        a && a(e.error_description || e.error);
                                        return
                                    }
                                    if (e.code) {
                                        u(!0);
                                        try {
                                            let t = await (0, i.Ig)({
                                                code: e.code,
                                                redirectUri: "postmessage"
                                            });
                                            n && n(t)
                                        } catch (e) {
                                            a && a(e instanceof i.MS ? e.message : "Google authentication failed")
                                        } finally {
                                            u(!1)
                                        }
                                    }
                                }
                            })
                        } catch (e) {
                            console.warn("Google OAuth2 init error:", e)
                        }
                        if (null === (o = window.google) || void 0 === o ? void 0 : null === (r = o.accounts) || void 0 === r ? void 0 : r.id) try {
                            window.google.accounts.id.initialize({
                                client_id: x,
                                callback: async e => {
                                    if (e.credential) {
                                        u(!0);
                                        try {
                                            let t = await (0, i.Ig)({
                                                credential: e.credential
                                            });
                                            n && n(t)
                                        } catch (e) {
                                            a && a(e instanceof i.MS ? e.message : "Google authentication failed")
                                        } finally {
                                            u(!1)
                                        }
                                    }
                                }
                            })
                        } catch (e) {
                            console.warn("Google GSI init error:", e)
                        }
                    };
                    if (null === (t = window.google) || void 0 === t ? void 0 : null === (e = t.accounts) || void 0 === e ? void 0 : e.oauth2) r();
                    else {
                        let e = document.createElement("script");
                        e.src = "https://accounts.google.com/gsi/client", e.async = !0, e.defer = !0, e.onload = r, document.body.appendChild(e)
                    }
                }, [x, n, a]);
                let w = async () => {
                        if (x) {
                            var e, t;
                            if (v.current) {
                                v.current.requestCode();
                                return
                            }
                            if (null === (t = window.google) || void 0 === t ? void 0 : null === (e = t.accounts) || void 0 === e ? void 0 : e.id) {
                                window.google.accounts.id.prompt();
                                return
                            }
                            let n = new URLSearchParams({
                                client_id: x,
                                redirect_uri: "".concat(window.location.origin, "/api/backend/auth/google/callback"),
                                response_type: "code",
                                scope: "openid email profile",
                                access_type: "offline",
                                prompt: "consent"
                            });
                            window.location.href = "https://accounts.google.com/o/oauth2/v2/auth?".concat(n.toString());
                            return
                        }
                        if ("true" === l.env.NEXT_PUBLIC_ALLOW_DEV_GOOGLE_LOGIN) {
                            f(!0);
                            return
                        }
                        a && a("Google sign-in is not configured yet. Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable it, or sign in with your email and password.")
                    },
                    b = async e => {
                        e.preventDefault();
                        let t = h.trim() || "demo.user@gmail.com",
                            r = g.trim() || "Google User";
                        u(!0), f(!1);
                        try {
                            let e = await (0, i.Ig)({
                                email: t,
                                name: r,
                                googleId: "google_dev_".concat(Date.now()),
                                avatar: "https://lh3.googleusercontent.com/a/default-user"
                            });
                            n && n(e)
                        } catch (e) {
                            a && a(e instanceof i.MS ? e.message : "Google authentication failed")
                        } finally {
                            u(!1)
                        }
                    };
                return (0, r.jsxs)(r.Fragment, {
                    children: [(0, r.jsx)("div", {
                        className: "w-full ".concat(s),
                        children: (0, r.jsxs)("button", {
                            type: "button",
                            disabled: c,
                            onClick: w,
                            className: "flex w-full items-center justify-center gap-3 rounded-full border border-stone-300 bg-white px-4 py-2.5 font-inter text-sm font-medium text-stone-700 shadow-sm transition-all duration-200 hover:bg-stone-50 hover:border-stone-400 hover:shadow disabled:opacity-50",
                            children: [(0, r.jsxs)("svg", {
                                className: "h-5 w-5",
                                viewBox: "0 0 24 24",
                                children: [(0, r.jsx)("path", {
                                    fill: "#4285F4",
                                    d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                }), (0, r.jsx)("path", {
                                    fill: "#34A853",
                                    d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                }), (0, r.jsx)("path", {
                                    fill: "#FBBC05",
                                    d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                                }), (0, r.jsx)("path", {
                                    fill: "#EA4335",
                                    d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                                })]
                            }), (0, r.jsx)("span", {
                                children: c ? "Authenticating…" : t
                            })]
                        })
                    }), d && (0, r.jsx)("div", {
                        className: "fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 backdrop-blur-xs animate-in fade-in duration-150",
                        children: (0, r.jsxs)("div", {
                            className: "w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl",
                            children: [(0, r.jsxs)("div", {
                                className: "flex items-center gap-3",
                                children: [(0, r.jsx)("div", {
                                    className: "flex h-10 w-10 items-center justify-center rounded-full bg-blue-50",
                                    children: (0, r.jsxs)("svg", {
                                        className: "h-6 w-6",
                                        viewBox: "0 0 24 24",
                                        children: [(0, r.jsx)("path", {
                                            fill: "#4285F4",
                                            d: "M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        }), (0, r.jsx)("path", {
                                            fill: "#34A853",
                                            d: "M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        }), (0, r.jsx)("path", {
                                            fill: "#FBBC05",
                                            d: "M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                                        }), (0, r.jsx)("path", {
                                            fill: "#EA4335",
                                            d: "M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                                        })]
                                    })
                                }), (0, r.jsxs)("div", {
                                    children: [(0, r.jsx)("h3", {
                                        className: "font-playfair text-lg font-bold text-stone-900",
                                        children: "Developer sign-in"
                                    }), (0, r.jsx)("p", {
                                        className: "font-inter text-xs text-stone-500",
                                        children: "Local testing stub — not Google, nothing is verified"
                                    })]
                                })]
                            }), (0, r.jsxs)("form", {
                                onSubmit: b,
                                className: "mt-5 space-y-3",
                                children: [(0, r.jsxs)("div", {
                                    children: [(0, r.jsx)("label", {
                                        className: "font-inter text-xs font-medium text-stone-700",
                                        children: "Google Account Name"
                                    }), (0, r.jsx)("input", {
                                        type: "text",
                                        placeholder: "e.g. Rahul Sharma",
                                        value: g,
                                        onChange: e => p(e.target.value),
                                        className: "mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-inter text-sm outline-none focus:border-[#8B263E]"
                                    })]
                                }), (0, r.jsxs)("div", {
                                    children: [(0, r.jsx)("label", {
                                        className: "font-inter text-xs font-medium text-stone-700",
                                        children: "Google Email Address"
                                    }), (0, r.jsx)("input", {
                                        type: "email",
                                        placeholder: "e.g. rahul.sharma@gmail.com",
                                        value: h,
                                        onChange: e => m(e.target.value),
                                        className: "mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 font-inter text-sm outline-none focus:border-[#8B263E]"
                                    })]
                                }), (0, r.jsxs)("div", {
                                    className: "mt-6 flex gap-2.5",
                                    children: [(0, r.jsx)("button", {
                                        type: "button",
                                        onClick: () => f(!1),
                                        className: "flex-1 rounded-full border border-stone-300 bg-white py-2 font-inter text-xs font-medium text-stone-700 hover:bg-stone-50",
                                        children: "Cancel"
                                    }), (0, r.jsx)("button", {
                                        type: "submit",
                                        className: "flex-1 rounded-full bg-[#8B263E] py-2 font-inter text-xs font-medium text-white hover:bg-[#721f32]",
                                        children: "Sign in with Google"
                                    })]
                                })]
                            })]
                        })
                    })]
                })
            }
        },
        33145: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return o.a
                }
            });
            var r = n(48461),
                o = n.n(r);
            n.o(r, "getImageProps") && n.d(t, {
                getImageProps: function() {
                    return r.getImageProps
                }
            })
        },
        27648: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return o.a
                }
            });
            var r = n(72972),
                o = n.n(r)
        },
        99376: function(e, t, n) {
            "use strict";
            var r = n(35475);
            n.o(r, "usePathname") && n.d(t, {
                usePathname: function() {
                    return r.usePathname
                }
            }), n.o(r, "useRouter") && n.d(t, {
                useRouter: function() {
                    return r.useRouter
                }
            }), n.o(r, "useSearchParams") && n.d(t, {
                useSearchParams: function() {
                    return r.useSearchParams
                }
            })
        },
        40257: function(e, t, n) {
            "use strict";
            var r, o;
            e.exports = (null == (r = n.g.process) ? void 0 : r.env) && "object" == typeof(null == (o = n.g.process) ? void 0 : o.env) ? n.g.process : n(44227)
        },
        44227: function(e) {
            ! function() {
                var t = {
                        229: function(e) {
                            var t, n, r, o = e.exports = {};

                            function i() {
                                throw Error("setTimeout has not been defined")
                            }

                            function l() {
                                throw Error("clearTimeout has not been defined")
                            }

                            function a(e) {
                                if (t === setTimeout) return setTimeout(e, 0);
                                if ((t === i || !t) && setTimeout) return t = setTimeout, setTimeout(e, 0);
                                try {
                                    return t(e, 0)
                                } catch (n) {
                                    try {
                                        return t.call(null, e, 0)
                                    } catch (n) {
                                        return t.call(this, e, 0)
                                    }
                                }
                            }! function() {
                                try {
                                    t = "function" == typeof setTimeout ? setTimeout : i
                                } catch (e) {
                                    t = i
                                }
                                try {
                                    n = "function" == typeof clearTimeout ? clearTimeout : l
                                } catch (e) {
                                    n = l
                                }
                            }();
                            var s = [],
                                c = !1,
                                u = -1;

                            function d() {
                                c && r && (c = !1, r.length ? s = r.concat(s) : u = -1, s.length && f())
                            }

                            function f() {
                                if (!c) {
                                    var e = a(d);
                                    c = !0;
                                    for (var t = s.length; t;) {
                                        for (r = s, s = []; ++u < t;) r && r[u].run();
                                        u = -1, t = s.length
                                    }
                                    r = null, c = !1,
                                        function(e) {
                                            if (n === clearTimeout) return clearTimeout(e);
                                            if ((n === l || !n) && clearTimeout) return n = clearTimeout, clearTimeout(e);
                                            try {
                                                n(e)
                                            } catch (t) {
                                                try {
                                                    return n.call(null, e)
                                                } catch (t) {
                                                    return n.call(this, e)
                                                }
                                            }
                                        }(e)
                                }
                            }

                            function h(e, t) {
                                this.fun = e, this.array = t
                            }

                            function m() {}
                            o.nextTick = function(e) {
                                var t = Array(arguments.length - 1);
                                if (arguments.length > 1)
                                    for (var n = 1; n < arguments.length; n++) t[n - 1] = arguments[n];
                                s.push(new h(e, t)), 1 !== s.length || c || a(f)
                            }, h.prototype.run = function() {
                                this.fun.apply(null, this.array)
                            }, o.title = "browser", o.browser = !0, o.env = {}, o.argv = [], o.version = "", o.versions = {}, o.on = m, o.addListener = m, o.once = m, o.off = m, o.removeListener = m, o.removeAllListeners = m, o.emit = m, o.prependListener = m, o.prependOnceListener = m, o.listeners = function(e) {
                                return []
                            }, o.binding = function(e) {
                                throw Error("process.binding is not supported")
                            }, o.cwd = function() {
                                return "/"
                            }, o.chdir = function(e) {
                                throw Error("process.chdir is not supported")
                            }, o.umask = function() {
                                return 0
                            }
                        }
                    },
                    n = {};

                function r(e) {
                    var o = n[e];
                    if (void 0 !== o) return o.exports;
                    var i = n[e] = {
                            exports: {}
                        },
                        l = !0;
                    try {
                        t[e](i, i.exports, r), l = !1
                    } finally {
                        l && delete n[e]
                    }
                    return i.exports
                }
                r.ab = "//";
                var o = r(229);
                e.exports = o
            }()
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
                        return s
                    },
                    getImageProps: function() {
                        return a
                    }
                });
            let r = n(47043),
                o = n(55346),
                i = n(65878),
                l = r._(n(5084));

            function a(e) {
                let {
                    props: t
                } = (0, o.getImgProps)(e, {
                    defaultLoader: l.default,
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
            let s = i.Image
        },
        12228: function(e, t, n) {
            "use strict";
            n.d(t, {
                default: function() {
                    return c
                }
            });
            var r = n(2265),
                o = {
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
            var l = n(56775);
            let a = (0, r.createContext)({}),
                s = () => (0, r.useContext)(a),
                c = (0, r.forwardRef)((e, t) => {
                    var n, a, c;
                    let {
                        color: u,
                        size: d,
                        strokeWidth: f,
                        absoluteStrokeWidth: h,
                        className: m = "",
                        children: g,
                        iconNode: p,
                        ...v
                    } = e, {
                        size: x = 24,
                        strokeWidth: w = 2,
                        absoluteStrokeWidth: b = !1,
                        color: y = "currentColor",
                        className: j = ""
                    } = null !== (n = s()) && void 0 !== n ? n : {}, k = (null != h ? h : b) ? 24 * Number(null != f ? f : w) / Number(null != d ? d : x) : null != f ? f : w;
                    return (0, r.createElement)("svg", {
                        ref: t,
                        ...o,
                        width: null !== (a = null != d ? d : x) && void 0 !== a ? a : o.width,
                        height: null !== (c = null != d ? d : x) && void 0 !== c ? c : o.height,
                        stroke: null != u ? u : y,
                        strokeWidth: k,
                        className: (0, l.z)("lucide", j, m),
                        ...!g && !i(v) && {
                            "aria-hidden": "true"
                        },
                        ...v
                    }, [...p.map(e => {
                        let [t, n] = e;
                        return (0, r.createElement)(t, n)
                    }), ...Array.isArray(g) ? g : [g]])
                })
        },
        95480: function(e, t, n) {
            "use strict";
            n.d(t, {
                Z: function() {
                    return c
                }
            });
            var r = n(2265),
                o = n(56775);
            let i = e => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
                l = e => e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, n) => n ? n.toUpperCase() : t.toLowerCase()),
                a = e => {
                    let t = l(e);
                    return t.charAt(0).toUpperCase() + t.slice(1)
                };
            var s = n(12228);
            let c = (e, t) => {
                let n = (0, r.forwardRef)((n, l) => {
                    let {
                        className: c,
                        ...u
                    } = n;
                    return (0, r.createElement)(s.default, {
                        ref: l,
                        iconNode: t,
                        className: (0, o.z)("lucide-".concat(i(a(e))), "lucide-".concat(e), c),
                        ...u
                    })
                });
                return n.displayName = a(e), n
            }
        },
        35617: function(e, t, n) {
            "use strict";
            n.d(t, {
                Z: function() {
                    return r
                }
            });
            let r = (0, n(95480).Z)("eye-off", [
                ["path", {
                    d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
                    key: "ct8e1f"
                }],
                ["path", {
                    d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
                    key: "151rxh"
                }],
                ["path", {
                    d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
                    key: "13bj9a"
                }],
                ["path", {
                    d: "m2 2 20 20",
                    key: "1ooewy"
                }]
            ])
        },
        15048: function(e, t, n) {
            "use strict";
            n.d(t, {
                Z: function() {
                    return r
                }
            });
            let r = (0, n(95480).Z)("eye", [
                ["path", {
                    d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
                    key: "1nclc0"
                }],
                ["circle", {
                    cx: "12",
                    cy: "12",
                    r: "3",
                    key: "1v7zrd"
                }]
            ])
        },
        56775: function(e, t, n) {
            "use strict";
            n.d(t, {
                z: function() {
                    return r
                }
            });
            let r = function() {
                for (var e = arguments.length, t = Array(e), n = 0; n < e; n++) t[n] = arguments[n];
                return t.filter((e, t, n) => !!e && "" !== e.trim() && n.indexOf(e) === t).join(" ").trim()
            }
        }
    }
]);