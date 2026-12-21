(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
    [1584], {
        45329: function(e, a, t) {
            Promise.resolve().then(t.bind(t, 65167))
        },
        65167: function(e, a, t) {
            "use strict";
            t.d(a, {
                default: function() {
                    return s
                }
            });
            var n = t(57437),
                o = t(2265);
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

            function s() {
                let [e, a] = (0, o.useState)(null), t = (0, o.useId)();
                return (0, n.jsx)("div", {
                    className: "mx-auto max-w-2xl divide-y divide-ink/10",
                    children: i.map((o, i) => {
                        let s = e === i,
                            r = "".concat(t, "-faq-").concat(i);
                        return (0, n.jsxs)("div", {
                            className: "py-4",
                            children: [(0, n.jsx)("h3", {
                                className: "font-normal",
                                children: (0, n.jsxs)("button", {
                                    type: "button",
                                    onClick: () => a(s ? null : i),
                                    "aria-expanded": s,
                                    "aria-controls": r,
                                    className: "flex w-full items-center justify-between gap-4 text-left font-jost text-[14.5px] text-ink transition-colors hover:text-maroon",
                                    children: [o.q, (0, n.jsx)("span", {
                                        className: "shrink-0 text-lg text-gold",
                                        "aria-hidden": "true",
                                        children: s ? "−" : "+"
                                    })]
                                })
                            }), (0, n.jsx)("p", {
                                id: r,
                                hidden: !s,
                                className: "mt-2.5 font-jost text-[13.5px] leading-relaxed text-ink/60",
                                children: o.a
                            })]
                        }, o.q)
                    })
                })
            }
        }
    },
    function(e) {
        e.O(0, [2971, 2117, 1744], function() {
            return e(e.s = 45329)
        }), _N_E = e.O()
    }
]);