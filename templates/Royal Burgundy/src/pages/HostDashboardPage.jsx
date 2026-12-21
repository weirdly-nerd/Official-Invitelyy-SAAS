import { useEffect, useState } from 'react';
import { Download, Eye, Heart, Lock, Palette, Trash2, Users } from 'lucide-react';
import { api } from '../lib/api.js';
import { PALETTES } from '../components/OrnateMotifs.jsx';

const PIN_KEY = 'rb_host_pin';

export default function HostDashboardPage() {
  const [pin, setPin] = useState(() => {
    try {
      return window.sessionStorage.getItem(PIN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const [palette, setPalette] = useState('burgundy');
  const [quote, setQuote] = useState('');
  const [hashtag, setHashtag] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const loadOverview = async (activePin) => {
    setLoading(true);
    setAuthError('');
    try {
      const res = await api.hostOverview(activePin);
      setData(res);
      setPalette(res.invite?.settings?.palette || 'burgundy');
      setQuote(res.invite?.content?.coupleQuote || '');
      setHashtag(res.invite?.content?.hashtag || '');
    } catch (err) {
      setAuthError(err?.message || 'Unable to load dashboard.');
      setPin('');
      try {
        window.sessionStorage.removeItem(PIN_KEY);
      } catch {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pin) loadOverview(pin);
  }, [pin]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await api.hostLogin(pinInput.trim());
      const clean = pinInput.trim();
      setPin(clean);
      try {
        window.sessionStorage.setItem(PIN_KEY, clean);
      } catch {}
    } catch (err) {
      setAuthError(err?.message || 'Incorrect PIN.');
    }
  };

  const handleSaveTheme = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice('');
    try {
      await api.hostUpdateSettings(pin, { palette, coupleQuote: quote, hashtag });
      setSavedNotice('Saved! Refresh the main invitation to see your updated defaults.');
      await loadOverview(pin);
    } catch (err) {
      setSavedNotice(err?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleWish = async (id) => {
    await api.hostToggleWish(pin, id);
    await loadOverview(pin);
  };

  const handleDeleteWish = async (id) => {
    await api.hostDeleteWish(pin, id);
    await loadOverview(pin);
  };

  if (!pin || !data) {
    return (
      <main className="min-h-screen bg-[#2a0710] px-4 py-16 text-[#f8eedf] flex items-center justify-center font-inter">
        <div className="w-full max-w-sm rounded-2xl border border-[#ead29c]/35 bg-[#3d0813]/90 p-8 shadow-2xl">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full border border-[#ead29c]/40 bg-[#5a0f1f] text-[#ead29c]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-center font-cinzel text-xl tracking-wider text-[#ead29c]">Host Console</h1>
          <p className="mt-1.5 text-center text-xs text-[#f8eedf]/70">
            Enter your host PIN to view RSVPs, guest counts, and moderate wishes. (Default PIN: <strong>1234</strong>)
          </p>
          <form onSubmit={handleLogin} className="mt-6 space-y-3">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN (e.g. 1234)"
              className="w-full rounded-xl border border-[#ead29c]/35 bg-[#2a0710] px-4 py-2.5 text-center text-sm tracking-[0.25em] text-white outline-none focus:border-[#ead29c]"
              autoFocus
            />
            {authError && <p className="text-center text-xs text-rose-300">{authError}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#ead29c] py-2.5 text-xs font-semibold uppercase tracking-widest text-[#3d0813] transition hover:bg-[#f5e4bc]"
            >
              {loading ? 'Unlocking…' : 'Unlock Dashboard'}
            </button>
          </form>
          <div className="mt-6 text-center">
            <a href="/" className="text-xs text-[#ead29c]/75 underline underline-offset-4 hover:text-[#ead29c]">
              ← Back to Invitation
            </a>
          </div>
        </div>
      </main>
    );
  }

  const { stats, rsvps, wishes } = data;

  return (
    <div className="min-h-screen bg-[#f6eee2] text-[#4a2a22] font-inter">
      <header className="border-b border-[#c9a25a]/30 bg-[#3d0813] text-[#f8eedf]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="font-cinzel text-xs uppercase tracking-[0.22em] text-[#ead29c]">Host Console</p>
            <h1 className="font-cormorant text-2xl font-semibold text-white">Rahul &amp; Priya — Guest Manager</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/"
              className="rounded-full border border-[#ead29c]/45 px-4 py-1.5 text-xs font-medium text-[#ead29c] hover:bg-white/10"
            >
              View Invitation
            </a>
            <a
              href={api.hostCsvUrl(pin)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ead29c] px-4 py-1.5 text-xs font-semibold text-[#3d0813] hover:bg-[#f5e4bc]"
            >
              <Download className="h-3.5 w-3.5" />
              Export RSVPs CSV
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        {/* Stats */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[#c9a25a]/35 bg-[#fbf6ec] p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#8b6f5f]">
              <Eye className="h-3.5 w-3.5 text-[#9a733a]" /> Page Views
            </p>
            <p className="mt-2 font-cinzel text-3xl text-[#5a0f1f]">{stats.views}</p>
          </div>
          <div className="rounded-xl border border-[#c9a25a]/35 bg-[#fbf6ec] p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#8b6f5f]">
              <Users className="h-3.5 w-3.5 text-[#9a733a]" /> Attending Guests
            </p>
            <p className="mt-2 font-cinzel text-3xl text-[#5a0f1f]">{stats.totalGuests}</p>
            <p className="mt-0.5 text-[11px] text-[#8b6f5f]">
              {stats.attendingResponses} accepted · {stats.declinedResponses} declined
            </p>
          </div>
          <div className="rounded-xl border border-[#c9a25a]/35 bg-[#fbf6ec] p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#8b6f5f]">
              <Heart className="h-3.5 w-3.5 text-[#9a733a]" /> Wishes
            </p>
            <p className="mt-2 font-cinzel text-3xl text-[#5a0f1f]">{stats.totalWishes}</p>
          </div>
          <div className="rounded-xl border border-[#c9a25a]/35 bg-[#fbf6ec] p-4 shadow-sm">
            <p className="text-xs uppercase tracking-wider text-[#8b6f5f]">Top Ceremony</p>
            <p className="mt-2 font-cinzel text-xl text-[#5a0f1f]">
              Wedding ({stats.eventCounts?.Wedding || 0})
            </p>
            <p className="mt-0.5 text-[11px] text-[#8b6f5f]">confirmed headcount</p>
          </div>
        </section>

        {/* Per-Ceremony Breakdown */}
        <section className="rounded-xl border border-[#c9a25a]/35 bg-[#fbf6ec] p-5 shadow-sm">
          <h2 className="font-cinzel text-sm uppercase tracking-[0.18em] text-[#9a733a]">
            Ceremony Headcount Breakdown
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {Object.entries(stats.eventCounts || {}).map(([evName, count]) => (
              <div key={evName} className="rounded-lg border border-[#c9a25a]/25 bg-white/80 p-3 text-center">
                <p className="text-xs font-medium text-[#8b6f5f]">{evName}</p>
                <p className="mt-1 font-cinzel text-2xl text-[#5a0f1f]">{count}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Default Theme & Quote Customizer */}
        <section className="rounded-xl border border-[#c9a25a]/35 bg-[#fbf6ec] p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-cinzel text-sm uppercase tracking-[0.18em] text-[#9a733a]">
            <Palette className="h-4 w-4" /> Customize Default Palette &amp; Details
          </h2>
          <form onSubmit={handleSaveTheme} className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#8b6f5f]">Default Color Theme</label>
              <select
                value={palette}
                onChange={(e) => setPalette(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#c9a25a]/40 bg-white px-3 py-2 text-sm"
              >
                {Object.values(PALETTES).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#8b6f5f]">Hashtag</label>
              <input
                value={hashtag}
                onChange={(e) => setHashtag(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#c9a25a]/40 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#8b6f5f]">Desktop Sidebar Quote</label>
              <input
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#c9a25a]/40 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-3 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#5a0f1f] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#ead29c] hover:bg-[#3d0813]"
              >
                {saving ? 'Saving…' : 'Save Defaults'}
              </button>
              {savedNotice && <p className="text-xs text-[#5a0f1f]">{savedNotice}</p>}
            </div>
          </form>
        </section>

        {/* RSVPs Table */}
        <section className="rounded-xl border border-[#c9a25a]/35 bg-[#fbf6ec] p-5 shadow-sm">
          <h2 className="font-cinzel text-sm uppercase tracking-[0.18em] text-[#9a733a]">
            Guest RSVPs ({rsvps.length})
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#c9a25a]/30 text-xs uppercase text-[#8b6f5f]">
                  <th className="py-2 pr-4">Guest</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Guests</th>
                  <th className="py-2 pr-4">Events</th>
                  <th className="py-2">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c9a25a]/20">
                {rsvps.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-medium">{r.guestName}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          r.attending === 'yes'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {r.attending === 'yes' ? 'Attending' : 'Declined'}
                      </span>
                    </td>
                    <td className="py-3 pr-4">{r.attending === 'yes' ? r.guestCount : '—'}</td>
                    <td className="py-3 pr-4 text-xs text-[#8b6f5f]">{(r.events || []).join(', ') || '—'}</td>
                    <td className="py-3 text-xs text-[#8b6f5f]">{r.message || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Wishes Moderation */}
        <section className="rounded-xl border border-[#c9a25a]/35 bg-[#fbf6ec] p-5 shadow-sm">
          <h2 className="font-cinzel text-sm uppercase tracking-[0.18em] text-[#9a733a]">
            Wishes Moderation ({wishes.length})
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {wishes.map((w) => (
              <div key={w._id} className="flex flex-col justify-between rounded-lg border border-[#c9a25a]/25 bg-white p-4">
                <div>
                  <p className="font-cormorant text-lg text-[#4a2a22]">“{w.message}”</p>
                  <p className="mt-1 text-xs text-[#8b6f5f]">
                    — <strong>{w.name}</strong> {w.relation ? `(${w.relation})` : ''} · ❤️ {w.blessings || 0}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggleWish(w._id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      w.approved !== false
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {w.approved !== false ? 'Visible on Wall' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteWish(w._id)}
                    className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
