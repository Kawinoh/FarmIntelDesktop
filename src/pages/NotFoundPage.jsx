import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="panel access-panel">
      <h3>Page Not Found</h3>
      <p>The page you requested does not exist.</p>
      <Link className="nav-item active" to="/">
        Go to Dashboard
      </Link>
    </section>
  );
}
