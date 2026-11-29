import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PORTAL } from "../components/Layout";
import { PageHeader } from "../components/ui";

export function NotFound() {
  useEffect(() => {
    document.title = `Page not found · ${PORTAL}`;
  }, []);
  return (
    <>
      <PageHeader crumbs={[{ label: "Page not found" }]} title="Page not found">
        That address is not part of this portal.
      </PageHeader>
      <div className="wrap py-6">
        <p>
          Go to the <Link to="/">home page</Link> or see the <Link to="/sitemap">sitemap</Link>.
        </p>
      </div>
    </>
  );
}
