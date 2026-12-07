import { useEffect, useRef, useState } from "react";
import { MessageCircle, RotateCcw, Send } from "lucide-react";
import { commentsConfigured, readRecommendations, postRecommendation, submissionError } from "../lib/coffeeSupabase";
import "./CoffeeRecommendations.css";

const EMPTY = { nickname: "", cafe: "", location: "", comment: "", website: "" };

export default function CoffeeRecommendations() {
  const [fields, setFields] = useState(EMPTY);
  const [posts, setPosts] = useState([]);
  const [reading, setReading] = useState(commentsConfigured);
  const [readError, setReadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const pending = useRef(false);
  const requestId = useRef(null);

  useEffect(() => {
    if (!commentsConfigured) return;
    const controller = new AbortController();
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

  function refresh() { setReading(true); setReload((value) => value + 1); }

  async function submit(event) {
    event.preventDefault();
    if (!commentsConfigured || reading || pending.current) return;
    if (fields.website) { setError("We couldn't post this recommendation. Please try again."); return; }
    if (![fields.cafe, fields.location, fields.comment].every((value) => value.trim())) {
      setError("Please add a cafe name, location and recommendation."); return;
    }
    pending.current = true; setSending(true); setNotice(""); setError("");
    try {
      // Keep the same ID on retries, including a request whose response was lost.
      requestId.current ??= crypto.randomUUID();
      const saved = await postRecommendation(fields, requestId.current);
      setPosts((rows) => [saved, ...rows.filter((row) => row.id !== saved.id)].slice(0, 20));
      setFields(EMPTY); requestId.current = null;
      setNotice("Posted! Thanks for sharing your coffee spot ☕");
    } catch (cause) { setError(submissionError(cause)); }
    finally { pending.current = false; setSending(false); }
  }

  return (
    <section className="coffee-recommendations" aria-labelledby="coffee-recommendations-title">
      <div className="coffee-recommendations-heading">
        <MessageCircle size={22} aria-hidden="true" />
        <h3 id="coffee-recommendations-title" className="display">your next coffee stop?</h3>
      </div>
      <p className="coffee-recommendations-intro">Drop a café name, where it is, and your must-order drink. Share share lah ☕</p>
      <p className="coffee-recommendations-note">No account needed. Your nickname and recommendation will be public.</p>
      {!commentsConfigured && <p role="status">Recommendations are opening soon. Come back for a coffee chat!</p>}
      <form onSubmit={submit} className="coffee-form">
        <fieldset disabled={!commentsConfigured || sending}>
          <legend className="coffee-sr-only">Recommend a café</legend>
          <label htmlFor="cafe-nickname">Nickname <span>(optional)</span></label>
          <input id="cafe-nickname" name="nickname" value={fields.nickname} onChange={change} maxLength={40} placeholder="Coffee friend" autoComplete="nickname" />
          <label htmlFor="cafe-name">Café name</label>
          <input id="cafe-name" name="cafe" value={fields.cafe} onChange={change} maxLength={100} placeholder="Your favourite coffee spot" required />
          <label htmlFor="cafe-location">Location</label>
          <input id="cafe-location" name="location" value={fields.location} onChange={change} maxLength={120} placeholder="Neighbourhood or city" required />
          <label htmlFor="cafe-comment">What should we try?</label>
          <textarea id="cafe-comment" name="comment" value={fields.comment} onChange={change} maxLength={800} rows={4} placeholder="The drink, the vibes, the cake… tell us why you love it!" required aria-describedby="cafe-counter" />
          <span id="cafe-counter" className="coffee-counter">{fields.comment.length}/800</span>
          <div className="coffee-honeypot" aria-hidden="true">
            <label htmlFor="cafe-website">Leave this field empty</label>
            <input id="cafe-website" name="website" value={fields.website} onChange={change} tabIndex={-1} autoComplete="off" />
          </div>
          <button className="coffee-submit" type="submit" disabled={reading}><Send size={15} aria-hidden="true" /> {sending ? "Posting…" : "Share recommendation"}</button>
        </fieldset>
        {error && <p role="alert" className="coffee-feedback">{error}</p>}
        <p role="status" className="coffee-feedback">{notice}</p>
      </form>
      <div className="coffee-list-heading">
        <h4 className="display">the coffee list</h4>
        {commentsConfigured && <button type="button" onClick={refresh} disabled={reading || sending} aria-label="Refresh recommendations"><RotateCcw size={15} aria-hidden="true" /></button>}
      </div>
      {reading && <p role="status" className="coffee-recommendations-note">Loading recommendations…</p>}
      {readError && <p role="alert" className="coffee-feedback">Couldn't load the coffee list. Use refresh to try again.</p>}
      {!reading && !readError && posts.length === 0 && commentsConfigured && <p className="coffee-recommendations-note">No recommendations yet. Know a lovely café? Be the first to share!</p>}
      <ul className="coffee-posts">
        {posts.map((post) => (
          <li key={post.id}>
            <h5>{post.cafe}</h5>
            <p className="coffee-post-location">{post.location}</p>
            <p className="coffee-post-comment">{post.comment}</p>
            <p className="coffee-post-meta">{post.nickname} · <time dateTime={post.created_at}>{new Date(post.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</time></p>
          </li>
        ))}
      </ul>
      {posts.length === 20 && <p className="coffee-recommendations-note">Showing the latest 20 recommendations.</p>}
    </section>
  );
}
