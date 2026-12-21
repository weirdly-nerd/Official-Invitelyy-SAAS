(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
    [7342], {
        71064: function(e, t, n) {
            Promise.resolve().then(n.bind(n, 23662))
        },
        23662: function(e, t, n) {
            "use strict";
            n.r(t), n.d(t, {
                default: function() {
                    return f
                }
            });
            var s = n(57437),
                r = n(2265),
                l = n(27648),
                a = n(99376),
                i = n(92009),
                o = n(23524),
                c = n(52783),
                d = n(55650),
                u = n(35617),
                m = n(15048);

            function x() {
                let e = (0, a.useRouter)(),
                    t = (0, a.useSearchParams)().get("template") || "",
                    [n, x] = (0, r.useState)({
                        name: "",
                        email: "",
                        phone: "",
                        password: ""
                    }),
                    [f, h] = (0, r.useState)(!1),
                    [p, b] = (0, r.useState)(""),
                    [v, g] = (0, r.useState)(!1),
                    [j, y] = (0, r.useState)(null),
                    [N, w] = (0, r.useState)(0);
                (0, r.useEffect)(() => {
                    t && (document.cookie = "pendingTemplate=".concat(encodeURIComponent(t), "; path=/; domain=.").concat(d.B4, "; max-age=1800; samesite=lax"))
                }, [t]), (0, r.useEffect)(() => {
                    if (N <= 0) return;
                    let e = setTimeout(() => w(e => e - 1), 1e3);
                    return () => clearTimeout(e)
                }, [N]);
                let E = async e => {
                        e.preventDefault(), b(""), g(!0);
                        try {
                            let e = await (0, i.a$)({ ...n,
                                templateSlug: t || void 0
                            });
                            y({
                                email: (null == e ? void 0 : e.email) || n.email,
                                devVerifyUrl: null == e ? void 0 : e.devVerifyUrl
                            }), w(60)
                        } catch (e) {
                            b(e instanceof i.MS ? e.message : "Something went wrong. Please try again.")
                        } finally {
                            g(!1)
                        }
                    },
                    k = async () => {
                        if (!(N > 0)) {
                            w(60);
                            try {
                                let e = await (0, i.G2)(j.email);
                                (null == e ? void 0 : e.devVerifyUrl) && y(t => ({ ...t,
                                    devVerifyUrl: e.devVerifyUrl
                                }))
                            } catch (e) {}
                        }
                    };
                return j ? (0, s.jsx)("main", {
                    className: "flex min-h-screen items-center justify-center bg-stone-50/70 px-4 py-12",
                    children: (0, s.jsxs)("div", {
                        className: "w-full max-w-md rounded-2xl border border-stone-200/80 bg-white p-8 text-center shadow-xl",
                        children: [(0, s.jsx)("div", {
                            className: "mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl",
                            children: "✉️"
                        }), (0, s.jsx)("h1", {
                            className: "mt-5 font-playfair text-2xl font-bold text-stone-900",
                            children: "Check your inbox"
                        }), (0, s.jsxs)("p", {
                            className: "mt-2 font-inter text-sm text-stone-600",
                            children: ["We sent a verification link to ", (0, s.jsx)("strong", {
                                className: "text-stone-900",
                                children: j.email
                            }), ". Click it to activate your account — you’ll be signed in automatically."]
                        }), j.devVerifyUrl && (0, s.jsxs)("div", {
                            className: "mt-5 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-3 text-left",
                            children: [(0, s.jsx)("p", {
                                className: "font-inter text-[0.7rem] font-semibold uppercase tracking-wider text-amber-700",
                                children: "Development only"
                            }), (0, s.jsx)("a", {
                                href: j.devVerifyUrl,
                                className: "mt-1 block break-all font-inter text-xs text-amber-900 underline",
                                children: j.devVerifyUrl
                            })]
                        }), (0, s.jsx)("button", {
                            type: "button",
                            onClick: k,
                            disabled: N > 0,
                            className: "mt-6 w-full rounded-full border border-stone-300 py-2.5 font-inter text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 disabled:opacity-50",
                            children: N > 0 ? "Resend in ".concat(N, "s") : "Resend verification email"
                        }), (0, s.jsx)("button", {
                            type: "button",
                            onClick: () => y(null),
                            className: "mt-3 font-inter text-xs text-stone-500 underline",
                            children: "Wrong address? Start over"
                        })]
                    })
                }) : (0, s.jsx)("main", {
                    className: "flex min-h-screen items-center justify-center bg-stone-50/70 px-4 py-12",
                    children: (0, s.jsxs)("div", {
                        className: "w-full max-w-md rounded-2xl border border-stone-200/80 bg-white p-8 shadow-xl",
                        children: [(0, s.jsxs)("div", {
                            className: "text-center",
                            children: [(0, s.jsx)(l.default, {
                                href: "/",
                                className: "inline-flex items-center gap-2.5",
                                children: (0, s.jsx)(c.Z, {
                                    variant: "mark",
                                    size: 48
                                })
                            }), (0, s.jsxs)("h1", {
                                className: "mt-4 font-playfair text-2xl font-bold text-stone-900",
                                children: ["Create your ", (0, s.jsx)("span", {
                                    className: "text-[#8B263E]",
                                    children: "Invitima"
                                }), " Account"]
                            }), (0, s.jsx)("p", {
                                className: "mt-1 font-inter text-xs text-stone-500",
                                children: "Design breathtaking Indian digital wedding invitations in minutes"
                            })]
                        }), (0, s.jsx)("div", {
                            className: "mt-7",
                            children: (0, s.jsx)(o.Z, {
                                text: "Sign up with Google",
                                onSuccess: () => {
                                    e.push("/gallery".concat(t ? "?template=".concat(encodeURIComponent(t)) : "")), e.refresh()
                                },
                                onError: e => b(e)
                            })
                        }), (0, s.jsxs)("div", {
                            className: "relative my-6",
                            children: [(0, s.jsx)("div", {
                                className: "absolute inset-0 flex items-center",
                                children: (0, s.jsx)("div", {
                                    className: "w-full border-t border-stone-200"
                                })
                            }), (0, s.jsx)("div", {
                                className: "relative flex justify-center text-xs",
                                children: (0, s.jsx)("span", {
                                    className: "bg-white px-3 font-inter text-stone-600",
                                    children: "or sign up with email"
                                })
                            })]
                        }), (0, s.jsxs)("form", {
                            onSubmit: E,
                            className: "space-y-4",
                            children: [(0, s.jsxs)("div", {
                                children: [(0, s.jsx)("label", {
                                    className: "font-inter text-xs font-medium text-stone-700",
                                    children: "Full Name"
                                }), (0, s.jsx)("input", {
                                    type: "text",
                                    required: !0,
                                    placeholder: "e.g. Rahul Sharma",
                                    value: n.name,
                                    onChange: e => x({ ...n,
                                        name: e.target.value
                                    }),
                                    className: "mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 font-inter text-sm outline-none transition-all focus:border-[#8B263E] focus:ring-2 focus:ring-[#8B263E]/10"
                                })]
                            }), (0, s.jsxs)("div", {
                                children: [(0, s.jsx)("label", {
                                    className: "font-inter text-xs font-medium text-stone-700",
                                    children: "Email Address"
                                }), (0, s.jsx)("input", {
                                    type: "email",
                                    required: !0,
                                    placeholder: "you@example.com",
                                    value: n.email,
                                    onChange: e => x({ ...n,
                                        email: e.target.value
                                    }),
                                    className: "mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 font-inter text-sm outline-none transition-all focus:border-[#8B263E] focus:ring-2 focus:ring-[#8B263E]/10"
                                })]
                            }), (0, s.jsxs)("div", {
                                children: [(0, s.jsx)("label", {
                                    className: "font-inter text-xs font-medium text-stone-700",
                                    children: "Phone Number (Optional)"
                                }), (0, s.jsx)("input", {
                                    type: "tel",
                                    placeholder: "+91 98765 43210",
                                    value: n.phone,
                                    onChange: e => x({ ...n,
                                        phone: e.target.value
                                    }),
                                    className: "mt-1 w-full rounded-xl border border-stone-300 px-4 py-2.5 font-inter text-sm outline-none transition-all focus:border-[#8B263E] focus:ring-2 focus:ring-[#8B263E]/10"
                                })]
                            }), (0, s.jsxs)("div", {
                                children: [(0, s.jsx)("label", {
                                    className: "font-inter text-xs font-medium text-stone-700",
                                    children: "Password"
                                }), (0, s.jsxs)("div", {
                                    className: "relative mt-1",
                                    children: [(0, s.jsx)("input", {
                                        type: f ? "text" : "password",
                                        required: !0,
                                        minLength: 8,
                                        placeholder: "Min. 8 characters",
                                        value: n.password,
                                        onChange: e => x({ ...n,
                                            password: e.target.value
                                        }),
                                        className: "w-full rounded-xl border border-stone-300 px-4 py-2.5 pr-11 font-inter text-sm outline-none transition-all focus:border-[#8B263E] focus:ring-2 focus:ring-[#8B263E]/10"
                                    }), (0, s.jsx)("button", {
                                        type: "button",
                                        onClick: () => h(!f),
                                        className: "absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 transition-colors hover:text-stone-700 focus:outline-none",
                                        "aria-label": f ? "Hide password" : "Show password",
                                        children: f ? (0, s.jsx)(u.Z, {
                                            className: "h-4 w-4"
                                        }) : (0, s.jsx)(m.Z, {
                                            className: "h-4 w-4"
                                        })
                                    })]
                                })]
                            }), p && (0, s.jsx)("div", {
                                className: "rounded-lg bg-red-50 p-3 text-center font-inter text-xs text-red-600",
                                children: p
                            }), (0, s.jsx)("button", {
                                type: "submit",
                                disabled: v,
                                className: "w-full rounded-full bg-[#8B263E] py-3 font-inter text-sm font-semibold text-white shadow-md transition-all hover:bg-[#721f32] hover:shadow-lg disabled:opacity-50",
                                children: v ? "Creating account…" : "Create Free Account"
                            })]
                        }), (0, s.jsxs)("p", {
                            className: "mt-6 text-center font-inter text-sm text-stone-500",
                            children: ["Already have an account?", " ", (0, s.jsx)(l.default, {
                                href: "/login",
                                className: "font-semibold text-[#8B263E] hover:underline",
                                children: "Log in"
                            })]
                        })]
                    })
                })
            }

            function f() {
                return (0, s.jsx)(r.Suspense, {
                    fallback: null,
                    children: (0, s.jsx)(x, {})
                })
            }
        },
        55650: function(e, t, n) {
            "use strict";

            function s(e) {
                let t = (e || "").trim();
                return t ? t.includes("localhost") ? "" : t : ""
            }
            n.d(t, {
                B4: function() {
                    return l
                },
                CD: function() {
                    return r
                },
                _O: function() {
                    return i
                },
                z5: function() {
                    return o
                }
            });
            let r = s("invitima.com") || "invitima.com",
                l = r.split(":")[0],
                a = r.includes("localhost") ? "http" : "https",
                i = "".concat(a, "://").concat(r);

            function o(e) {
                return (null == e ? void 0 : e.customDomain) ? "https://".concat(e.customDomain) : "".concat(a, "://").concat(null == e ? void 0 : e.subdomain, ".").concat(r)
            }
            s("https://invitima.com")
        }
    },
    function(e) {
        e.O(0, [5878, 2972, 2009, 2247, 2971, 2117, 1744], function() {
            return e(e.s = 71064)
        }), _N_E = e.O()
    }
]);