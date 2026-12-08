import { useEffect, useRef, useState } from "react";
import { Plus, RotateCcw, Send, X } from "lucide-react";
import { commentsConfigured, readRecommendations, postRecommendation, submissionError, readOwnedRecommendationIds, deleteRecommendation } from "../lib/coffeeSupabase";
import "./CoffeeRecommendations.css";

const EMPTY = { nickname: "", cafe: "", location: "", comment: "", website: "" };

export default function CoffeeRecommendations() {
  const [fields, setFields] = useState(EMPTY);
  const [posts, setPosts] = useState([]);
  const [ownedIds, setOwnedIds] = useState([]);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const deletePending = useRef(false);
  const [reading, setReading] = useState(commentsConfigured);
  const [readError, setReadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const pending = useRef(false);
  const requestId = useRef(null);
  const [open, setOpen] = useState(false);
  const cafeInput = useRef(null);

  // opening the form drops you straight into the café name
  useEffect(() => {
    if (open) cafeInput.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!commentsConfigured) return;
    const controller = new AbortController();
    readOwnedRecommendationIds(controller.signal).then((ids) => {
      if (!controller.signal.aborted) setOwnedIds(ids);
    }).catch(() => {
      if (!controller.signal.aborted) setDeleteError("Couldn't load your delete controls. Refresh to try again.");
    });
    readRecommendations(controller.signal).then((rows) => {
      if (!controller.signal.aborted) { setPosts(rows); setReadError(false); }
    }).catch(() => {
      if (!controller.signal.aborted) setReadError(true);
    }).finally(() => {
      if (!controller.signal.aborted) setReading(false);
    });
  return () => controller.abort();
  }, [reload]);

  function change(event) {
    setFields((value) => ({ ...value, [event.target.name]: event.target.value }));
    requestId.current = null;
    setNotice(""); setError("");
  }

  function refresh() { setDeleteError(""); setReading(true); setReload((value) => value + 1); }

  async function submit(event) {
    event.preventDefault();
    if (!commentsConfigured || reading || pending.current) return;
    if (fields.website) { setError("We couldn't post this recommendation. Please try again."); return; }
    if (![fields.cafe, fields.location].every((value) => value.trim())) {
      setError("Please add a cafe name and location."); return;
    }
    pending.current = true; setSending(true); setNotice(""); setError("");
    try {
      // Keep the same ID on retries, including a request whose response was lost.
      requestId.current ??= crypto.randomUUID();
      const saved = await postRecommendation(fields, requestId.current);
      setPosts((rows) => [saved, ...rows.filter((row) => row.id !== saved.id)].slice(0, 20));
      setOwnedIds((ids) => [...new Set([...ids, saved.id])]);
      setFields(EMPTY); requestId.current = null;
      setNotice("Posted! Thanks for sharing your coffee spot ☕");
      setOpen(false);
    } catch (cause) { setError(submissionError(cause)); }
    finally { pending.current = false; setSending(false); }
  }

    async function remove(id) {
    if (deletePending.current) return;
    deletePending.current = true;
    setDeleting(id); setDeleteError("");
    try {
      await deleteRecommendation(id);
      setPosts((rows) => rows.filter((row) => row.id !== id));
      setOwnedIds((ids) => ids.filter((value) => value !== id));
      setConfirmDelete(null); setNotice("Recommendation deleted.");
    } catch {
      setDeleteError("Couldn't delete this recommendation. Please refresh and try again.");
    } finally { setDeleting(null); deletePending.current = false; }
  }

  return (
    <section className="coffee-recommendations" aria-labelledby="coffee-recommendations-title">
      <header className="coffee-head">
        <div>
          <h3 id="coffee-recommendations-title" className="display">your next coffee stop?</h3>
          <p className="coffee-recommendations-intro">Drop a café, where it is, and what to order. Share share lah ☕</p>
        </div>
        {commentsConfigured && (
          <button
            type="button"
            className="coffee-toggle"
            aria-expanded={open}
            aria-controls="coffee-form"
            onClick={() => { setOpen((value) => !value); setError(""); }}
          >
            {open ? <><X size={15} aria-hidden="true" /> never mind</> : <><Plus size={15} aria-hidden="true" /> recommend a café</>}
          </button>
        )}
      </header>
      {!commentsConfigured && <p role="status" className="coffee-recommendations-note">Recommendations are opening soon. Come back for a coffee chat!</p>}

      {open && (
        <form id="coffee-form" onSubmit={submit} className="coffee-form">
          <fieldset disabled={!commentsConfigured || sending}>
            <legend className="coffee-sr-only">Recommend a café</legend>
            <div className="coffee-field">
              <label htmlFor="cafe-name">Café name</label>
              <input ref={cafeInput} id="cafe-name" name="cafe" value={fields.cafe} onChange={change} maxLength={100} placeholder="your favourite spot" required />
            </div>
            <div className="coffee-field">
              <label htmlFor="cafe-location">Location</label>
              <input id="cafe-location" name="location" value={fields.location} onChange={change} maxLength={120} placeholder="neighbourhood or city" required />
            </div>
            <div className="coffee-field">
              <label htmlFor="cafe-nickname">Nickname <span>(optional)</span></label>
              <input id="cafe-nickname" name="nickname" value={fields.nickname} onChange={change} maxLength={40} placeholder="Coffee friend" autoComplete="nickname" />
            </div>
            <div className="coffee-field coffee-field-wide">
              <label htmlFor="cafe-comment">What should I try? <span>(optional)</span></label>
              <textarea id="cafe-comment" name="comment" value={fields.comment} onChange={change} maxLength={800} rows={3} placeholder="the drink, the vibes, the cake… tell me why you love it!" aria-describedby="cafe-counter" />
              <span id="cafe-counter" className="coffee-counter">{fields.comment.length}/800</span>
            </div>
            <div className="coffee-honeypot" aria-hidden="true">
              <label htmlFor="cafe-website">Leave this field empty</label>
              <input id="cafe-website" name="website" value={fields.website} onChange={change} tabIndex={-1} autoComplete="off" />
            </div>
            <div className="coffee-form-foot">
              <p className="coffee-recommendations-note">No account needed. Posts are public, and you can delete yours from this browser (until its site data is cleared).</p>
              <button className="coffee-submit" type="submit" disabled={reading}><Send size={15} aria-hidden="true" /> {sending ? "Posting…" : "Share it"}</button>
            </div>
          </fieldset>
          {error && <p role="alert" className="coffee-feedback">{error}</p>}
        </form>
      )}
      <p role="status" className="coffee-feedback">{notice}</p>

      <div className="coffee-list-heading">
        <h4 className="display">the coffee list{posts.length > 0 && <span> ({posts.length})</span>}</h4>
        {commentsConfigured && <button type="button" onClick={refresh} disabled={reading || sending || deleting !== null} aria-label="Refresh recommendations"><RotateCcw size={15} aria-hidden="true" /></button>}
      </div>
      {reading && <p role="status" className="coffee-recommendations-note">Loading recommendations…</p>}
      {readError && <p role="alert" className="coffee-feedback">Couldn't load the coffee list. Use refresh to try again.</p>}
      {!reading && !readError && posts.length === 0 && commentsConfigured && <p className="coffee-recommendations-note">No recommendations yet. Know a lovely café? Be the first to share!</p>}
      {deleteError && <p role="alert" className="coffee-feedback">{deleteError}</p>}
      <ul className="coffee-posts">
        {posts.map((post) => (
          <li key={post.id}>
            <h5 className="display">{post.cafe}</h5>
            <p className="coffee-post-location">📍 {post.location}</p>
            {post.comment && <p className="coffee-post-comment">{post.comment}</p>}
            <p className="coffee-post-meta">— {post.nickname} · <time dateTime={post.created_at}>{new Date(post.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</time></p>
            {ownedIds.includes(post.id) && (
              <div className="coffee-delete">
                {confirmDelete === post.id ? <>
                  <span>Delete this?</span>
                  <button type="button" disabled={deleting !== null || reading} onClick={() => remove(post.id)}>{deleting === post.id ? "Deleting…" : "Yes, delete"}</button>
                  <button type="button" disabled={deleting !== null} onClick={() => setConfirmDelete(null)}>Cancel</button>
                </> : <button type="button" disabled={deleting !== null || reading} onClick={() => setConfirmDelete(post.id)}>Delete</button>}
              </div>
            )}
          </li>
        ))}
      </ul>
      {posts.length === 20 && <p className="coffee-recommendations-note">Showing the latest 20 recommendations.</p>}
    </section>
  );
}
