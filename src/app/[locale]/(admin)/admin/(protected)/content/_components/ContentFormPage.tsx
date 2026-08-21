import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import {
  archiveContentEntity,
  createContentEntity,
  deleteContentEntity,
  updateContentEntity,
} from "@/lib/content/actions";
import { contentConfigs, type ContentEntity } from "@/lib/content/config";
import { defaultContentValues } from "@/lib/content/form-values";
import {
  getEditRecord,
  getCollectionRelationLinks,
  getPackageRelationLinks,
  getProjectOptions,
  getProjectServiceLinks,
  getServiceOptions,
} from "@/lib/content/queries";

import { ContentForm } from "./ContentForm";

type Locale = (typeof routing.locales)[number];

type NewProps = Readonly<{
  entity: ContentEntity;
  locale: Locale;
}>;

type EditProps = Readonly<{
  entity: ContentEntity;
  id: string;
  locale: Locale;
}>;

export async function NewContentFormPage({ entity, locale }: NewProps) {
  setRequestLocale(locale);
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const [t, serviceOptions, projectOptions] = await Promise.all([
    getTranslations({ locale, namespace: "Admin" }),
    getServiceOptions(),
    getProjectOptions(),
  ]);
  const formAction = createContentEntity.bind(null, entity, locale);

  return (
    <section className="admin-card content-stack" aria-labelledby="content-form-title">
      <ContentFormHeader
        eyebrow={t(contentConfigs[entity].labelKey)}
        title={t("content.common.newTitle", {
          entity: t(contentConfigs[entity].labelKey),
        })}
      />
      <ContentForm
        action={formAction}
        entity={entity}
        initialValues={defaultContentValues(entity)}
        isAdmin={capabilities.isAdmin}
        locale={locale}
        mode="create"
        projectOptions={projectOptions}
        serviceOptions={serviceOptions}
      />
    </section>
  );
}

export async function EditContentFormPage({ entity, id, locale }: EditProps) {
  setRequestLocale(locale);
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const [t, editRecord, serviceOptions, projectOptions, linkedServices, packageRelations, collectionRelations] =
    await Promise.all([
      getTranslations({ locale, namespace: "Admin" }),
      getEditRecord(entity, id),
      getServiceOptions(),
      getProjectOptions(),
      entity === "projects" ? getProjectServiceLinks(id) : Promise.resolve([]),
      entity === "packages"
        ? getPackageRelationLinks(id)
        : Promise.resolve({ projectIds: [], serviceIds: [] }),
      entity === "collections"
        ? getCollectionRelationLinks(id)
        : Promise.resolve({ projects: [] }),
    ]);

  if (!editRecord) {
    redirect({ href: contentConfigs[entity].href, locale });
    return null;
  }

  const updateAction = updateContentEntity.bind(null, entity, id, locale);
  const archiveAction = archiveContentEntity.bind(null, entity, id, locale);
  const deleteAction = deleteContentEntity.bind(null, entity, id, locale);

  return (
    <section className="admin-card content-stack" aria-labelledby="content-form-title">
      <ContentFormHeader
        eyebrow={t(contentConfigs[entity].labelKey)}
        title={t("content.common.editTitle", {
          entity: t(contentConfigs[entity].labelKey),
        })}
      />
      <ContentForm
        action={updateAction}
        archiveAction={archiveAction}
        currentId={id}
        deleteAction={deleteAction}
        entity={entity}
        collectionProjects={collectionRelations.projects}
        initialValues={editRecord}
        isAdmin={capabilities.isAdmin}
        linkedServices={linkedServices}
        packageRelations={packageRelations}
        locale={locale}
        mode="edit"
        projectOptions={projectOptions}
        serviceOptions={serviceOptions}
      />
    </section>
  );
}

function ContentFormHeader({
  eyebrow,
  title,
}: Readonly<{
  eyebrow: string;
  title: string;
}>) {
  return (
    <div>
      <span className="admin-badge">{eyebrow}</span>
      <h1 id="content-form-title">{title}</h1>
    </div>
  );
}
