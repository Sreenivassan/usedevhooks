import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <article className="doc" aria-labelledby="page-title">
      <header className="doc-h"><h1 id="page-title" tabIndex={-1}>Page not found</h1></header>
      <p>There is no page at this address. Try the search box above, or go to the <Link to="/">home page</Link>.</p>
    </article>
  );
}
