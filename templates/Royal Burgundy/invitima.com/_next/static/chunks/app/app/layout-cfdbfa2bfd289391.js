(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
    [3541], {
        26887: function(e, n, t) {
            Promise.resolve().then(t.bind(t, 26888))
        },
        26888: function(e, n, t) {
            "use strict";
            t.d(n, {
                S: function() {
                    return c
                },
                default: function() {
                    return o
                }
            });
            var i = t(57437),
                u = t(2265);
            let r = (0, u.createContext)({
                phone: "",
                siteName: "Invitima"
            });

            function o(e) {
                let {
                    phone: n,
                    siteName: t,
                    children: u
                } = e;
                return (0, i.jsx)(r.Provider, {
                    value: {
                        phone: n || "",
                        siteName: t || "Invitima"
                    },
                    children: u
                })
            }
            let c = () => (0, u.useContext)(r)
        }
    },
    function(e) {
        e.O(0, [2971, 2117, 1744], function() {
            return e(e.s = 26887)
        }), _N_E = e.O()
    }
]);