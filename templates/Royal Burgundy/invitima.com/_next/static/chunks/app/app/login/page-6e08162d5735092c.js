(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
    [5785], {
        51174: function(e, t, s) {
            Promise.resolve().then(s.bind(s, 33133))
        },
        33133: function(e, t, s) {
            "use strict";
            s.r(t), s.d(t, {
                default: function() {
                    return m
                }
            });
            var n = s(57437),
                a = s(2265),
                r = s(27648),
                i = s(99376),
                l = s(92009),
                o = s(23524),
                c = s(52783),
                d = s(35617),
                x = s(15048);

            function u() {
                var e;
                let t = (0, i.useRouter)(),
                    s = (0, i.useSearchParams)(),
                    u = (e = s.get("next")) && e.startsWith("/") && !e.startsWith("//") ? e : null,
                    [m, f] = (0, a.useState)({
                        email: "",
                        password: ""
                    }),
                    [h, b] = (0, a.useState)(!1),
                    [p, g] = (0, a.useState)(""),
                    [j, v] = (0, a.useState)(!1),
                    [N, w] = (0, a.useState)(""),
                    [y, E] = (0, a.useState)(0),
                    [S, k] = (0, a.useState)(!1);
                (0, a.useEffect)(() => {
                    let e = s.get("error");
                    e && g(e)
                }, [s]), (0, a.useEffect)(() => {
                    if (y <= 0) return;
                    let e = setTimeout(() => E(e => e - 1), 1e3);
                    return () => clearTimeout(e)
                }, [y]);
                let B = async e => {
                        e.preventDefault(), g(""), v(!1), w(""), k(!0);
                        try {
                            await (0, l.pH)(m), t.push(u || "/dashboard"), t.refresh()
                        } catch (e) {
                            e instanceof l.MS && "EMAIL_NOT_VERIFIED" === e.code ? (v(!0), g(e.message)) : g(e instanceof l.MS ? e.message : "Something went wrong. Please try again.")
                        } finally {
                            k(!1)
                        }
                    },
                    _ = async () => {
                        if (!(y > 0) && m.email) {
                            E(60), w("Verification email sent — check your inbox.");
                            try {
                                await (0, l.G2)(m.email)
                            } catch (e) {}
                        }
                    };
                return (0, n.jsx)("main", {
                    className: "flex min-h-screen items-center justify-center bg-stone-50/70 px-4 py-12",
                    children: (0, n.jsxs)("div", {
                        className: "w-full max-w-md rounded-2xl border border-stone-200/80 bg-white p-8 shadow-xl",
                        children: [(0, n.jsxs)("div", {
                            className: "text-center",
                            children: [(0, n.jsx)(r.default, {
                                href: "/",
                                className: "inline-flex items-center gap-2.5",
                                children: (0, n.jsx)(c.Z, {
                                    variant: "mark",
                                    size: 48
                                })
                            }), (0, n.jsxs)("h1", {
                                className: "mt-4 font-playfair text-2xl font-bold text-stone-900",
                                children: ["Welcome back to ", (0, n.jsx)("span", {
                                    className: "text-[#8B263E]",
                                    children: "Invitima"
                                })]
                            }), (0, n.jsx)("p", {
                                className: "mt-1 font-inter text-xs text-stone-500",
                                children: "Log in to manage and edit your wedding invitations"
                            })]
                        }), (0, n.jsx)("div", {
                            className: "mt-7",
                            children: (0, n.jsx)(o.Z, {
                                text: "Log in with Google",
                                onSuccess: () => {
                                    t.push(u || "/gallery"), t.refresh()
                                },
                                onError: e => g(e)
                            })
                        }), (0, n.jsxs)("div", {
                            className: "relative my-6",
                            children: [(0, n.jsx)("div", {
                                className: "absolute inset-0 flex items-center",
                                children: (0, n.jsx)("div", {
                                    className: "w-full border-t border-stone-200"
                                })
                            }), (0, n.jsx)("div", {
                                className: "relative flex justify-center text-xs",
                                children: (0, n.jsx)("span", {
                                    className: "bg-white px-3 font-inter text-stone-600",
                                    children: "or continue with email"
                                })
                            })]
                        }), (0, n.jsxs)("form", {
                            onSubmit: B,
                            className: "space-y-4",
                            children: [(0, n.jsxs)("div", {
                                children: [(0, n.jsx)("label", {
                                    className: "font-inter text-xs font-medium text-stone-700",
                                    children: "Email address"
                                }), (0, n.jsx)("input", {
                                    type: "email",
                                    required: !0,
                                    placeholder: "you@example.com",
                                    value: m.email,
                                    onChange: e => f({ ...m,
                                        email: e.target.value
                                    }),
                                    className: "mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 font-inter text-sm outline-none transition-all focus:border-[#8B263E] focus:ring-2 focus:ring-[#8B263E]/10"
                                })]
                            }), (0, n.jsxs)("div", {
                                children: [(0, n.jsxs)("div", {
                                    className: "flex items-center justify-between",
                                    children: [(0, n.jsx)("label", {
                                        className: "font-inter text-xs font-medium text-stone-700",
                                        children: "Password"
                                    }), (0, n.jsx)(r.default, {
                                        href: "/forgot-password",
                                        className: "font-inter text-xs font-medium text-[#8B263E] transition-colors hover:text-[#721f32] hover:underline",
                                        children: "Forgot password?"
                                    })]
                                }), (0, n.jsxs)("div", {
                                    className: "relative mt-1",
                                    children: [(0, n.jsx)("input", {
                                        type: h ? "text" : "password",
                                        required: !0,
                                        placeholder: "••••••••",
                                        value: m.password,
                                        onChange: e => f({ ...m,
                                            password: e.target.value
                                        }),
                                        className: "w-full rounded-xl border border-stone-300 px-4 py-2.5 pr-11 font-inter text-sm outline-none transition-all focus:border-[#8B263E] focus:ring-2 focus:ring-[#8B263E]/10"
                                    }), (0, n.jsx)("button", {
                                        type: "button",
                                        onClick: () => b(!h),
                                        className: "absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition-colors hover:text-stone-700 focus:outline-none",
                                        "aria-label": h ? "Hide password" : "Show password",
                                        children: h ? (0, n.jsx)(d.Z, {
                                            className: "h-4 w-4"
                                        }) : (0, n.jsx)(x.Z, {
                                            className: "h-4 w-4"
                                        })
                                    })]
                                })]
                            }), p && !j && (0, n.jsx)("div", {
                                className: "rounded-lg bg-red-50 p-3 text-center font-inter text-xs text-red-600",
                                children: p
                            }), j && (0, n.jsxs)("div", {
                                className: "rounded-lg bg-amber-50 p-3.5 text-center",
                                children: [(0, n.jsx)("p", {
                                    className: "font-inter text-xs text-amber-900",
                                    children: p
                                }), N ? (0, n.jsx)("p", {
                                    className: "mt-2 font-inter text-xs font-semibold text-emerald-700",
                                    children: N
                                }) : (0, n.jsx)("button", {
                                    type: "button",
                                    onClick: _,
                                    disabled: y > 0,
                                    className: "mt-2.5 rounded-full bg-amber-600 px-4 py-1.5 font-inter text-xs font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50",
                                    children: y > 0 ? "Resend in ".concat(y, "s") : "Resend verification email"
                                })]
                            }), (0, n.jsx)("button", {
                                type: "submit",
                                disabled: S,
                                className: "w-full rounded-full bg-[#8B263E] py-3 font-inter text-sm font-semibold text-white shadow-md transition-all hover:bg-[#721f32] hover:shadow-lg disabled:opacity-50",
                                children: S ? "Logging in…" : "Log In"
                            })]
                        }), (0, n.jsxs)("p", {
                            className: "mt-6 text-center font-inter text-sm text-stone-500",
                            children: ["Don't have an account?", " ", (0, n.jsx)(r.default, {
                                href: "/register",
                                className: "font-semibold text-[#8B263E] hover:underline",
                                children: "Create an account"
                            })]
                        })]
                    })
                })
            }

            function m() {
                return (0, n.jsx)(a.Suspense, {
                    fallback: null,
                    children: (0, n.jsx)(u, {})
                })
            }
        }
    },
    function(e) {
        e.O(0, [5878, 2972, 2009, 2247, 2971, 2117, 1744], function() {
            return e(e.s = 51174)
        }), _N_E = e.O()
    }
]);