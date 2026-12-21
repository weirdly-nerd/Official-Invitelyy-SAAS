import { useState } from 'react';
import { Heart } from 'lucide-react';
import { api } from '../lib/api.js';

const RELATIONS = [
  'Family',
  "Bride's Friend",
  "Groom's Friend",
  'Cousin',
  'Colleague',
  'Well-Wisher'
];

export default function WishesWall({
  wishes = [],
  showWishes = true,
  subdomain,
  isPreview = false,
  labels = {},
  onWishAdded,
  onWishBlessed
}) {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [blessedIds, setBlessedIds] = useState(() => new Set());

  if (!showWishes) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const trimmedName = name.trim();
    const trimmedMsg = message.trim();
    if (!trimmedName || !trimmedMsg) {
      setError(labels.error || 'Please write both your name and a wish.');
      return;
    }

    if (isPreview || !subdomain) {
      onWishAdded?.({
        _id: `local_${Date.now()}`,
        name: trimmedName,
        relation: relation.trim(),
        message: trimmedMsg,
        blessings: 1
      });
      setSubmitted(true);
      setMessage('');
      return;
    }

    setSending(true);
    try {
      const created = await api.submitWish(subdomain, {
        name: trimmedName,
        relation: relation.trim(),
        message: trimmedMsg
      });
      onWishAdded?.(created);
      setSubmitted(true);
      setMessage('');
    } catch (err) {
      setError(err?.message || labels.error || 'Something went wrong. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleBless = async (wish) => {
    if (!wish?._id || blessedIds.has(wish._id)) return;
    setBlessedIds((prev) => new Set(prev).add(wish._id));
    onWishBlessed?.(wish._id, (wish.blessings || 0) + 1);
    if (isPreview || !subdomain || String(wish._id).startsWith('local_') || String(wish._id).length < 4) return;
    try {
      const res = await api.blessWish(subdomain, wish._id);
      if (typeof res?.blessings === 'number') {
        onWishBlessed?.(wish._id, res.blessings);
      }
    } catch {}
  };

  return (
    <section className="rb-wishes-inner">
      <h2 className="rb-hcap">{labels.title || 'Wishes Wall'}</h2>

      {wishes.length > 0 && (
        <div className="rb-wish-list">
          {wishes.map((w, idx) => {
            const id = w._id || `${w.name}-${idx}`;
            const blessed = blessedIds.has(w._id);
            return (
              <article key={id} className="rb-wish-card">
                <p className="rb-wish-quote">“{w.message}”</p>
                <div className="rb-wish-foot">
                  <div>
                    <span className="rb-wish-author">— {w.name}</span>
                    {w.relation && <span className="rb-wish-tag">{w.relation}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBless(w)}
                    className={`rb-bless-btn${blessed ? ' is-blessed' : ''}`}
                    aria-label={`Send blessing to ${w.name}`}
                    title="Send blessing"
                  >
                    <Heart className="h-3.5 w-3.5" fill={blessed ? 'currentColor' : 'none'} />
                    <span>{w.blessings || 0}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="rb-wish-form-wrap">
        {submitted ? (
          <div className="rb-wish-thanks" role="status">
            <p>{labels.thanks || 'Thank you for your wish! It has been added to the Wishes Wall. 💐'}</p>
            <button type="button" onClick={() => setSubmitted(false)} className="rb-wish-again">
              Write another wish
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rb-wish-form" noValidate>
            <input
              type="text"
              required
              placeholder={labels.name || 'Your name'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
            />
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              aria-label="Your relation to the couple"
            >
              <option value="">Relation (optional)</option>
              {RELATIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <textarea
              required
              placeholder={labels.message || 'Leave a wish for the couple'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              maxLength={400}
            />
            {error && (
              <p className="rb-wish-err" role="alert">
                {error}
              </p>
            )}
            <button type="submit" disabled={sending} className="rb-btn rb-send">
              {sending ? labels.sending || 'Sending…' : labels.submit || 'Leave a Wish'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
