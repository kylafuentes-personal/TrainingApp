import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Editor } from "@/components/editor";
import { currentUser } from "@/lib/auth";
import { planFor } from "@/lib/plans";
import { WATERMARK_DOMAIN } from "@/lib/site";
import { templateById } from "@/lib/templates";
import { usageFor } from "@/lib/usage";

export default async function TemplatePage(props: PageProps<"/studio/[template]">) {
  const { template: templateId } = await props.params;
  const template = templateById(templateId);
  if (!template) notFound();

  const user = await currentUser();
  if (!user) redirect(`/signin?next=/studio/${templateId}`);

  const usage = usageFor(user);
  const plan = planFor(user.plan);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link href="/studio" className="text-sm text-muted hover:text-foreground">
        ← All templates
      </Link>

      <div className="mt-6">
        <Editor
          template={template}
          handle={user.display_name}
          domain={WATERMARK_DOMAIN}
          minimalWatermark={plan.watermarkRemovable}
          initialUsage={{ used: usage.used, limit: usage.limit, remaining: usage.remaining }}
        />
      </div>
    </div>
  );
}
