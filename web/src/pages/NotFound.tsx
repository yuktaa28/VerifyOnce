import { usePageTitle } from "../components/Layout";
import { PageHeader } from "../components/ui";
import { T, useI18n } from "../i18n";

export function NotFound() {
  const { t } = useI18n();
  usePageTitle(t("notFound.title"));
  return (
    <>
      <PageHeader crumbs={[{ label: t("notFound.title") }]} title={t("notFound.title")} icon="search">
        {t("notFound.lead")}
      </PageHeader>
      <div className="wrap py-8">
        <p>
          <T k="notFound.body" links={{ home: "/", sitemap: "/sitemap" }} />
        </p>
      </div>
    </>
  );
}
