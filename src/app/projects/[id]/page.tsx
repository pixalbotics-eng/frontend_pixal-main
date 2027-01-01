import { notFound, permanentRedirect } from "next/navigation";
import { getProjectServer } from "@/lib/server-api";
import { idFromSegment, projectPath, projectSegment } from "@/lib/slug";
import { getProjectsPage } from "@/lib/home-data";
import ProjectDetailClient from "./ProjectDetailClient";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id: segment } = await params;
  const id = idFromSegment(segment);
  const project = await getProjectServer(id);
  if (!project) notFound();

  // Old id-only URLs permanently redirect to the keyword URL.
  const canonical = projectSegment(project);
  if (decodeURIComponent(segment) !== canonical) permanentRedirect(`/projects/${canonical}`);

  // The next three projects in the list, going round, so each project is linked from three others.
  const all = (await getProjectsPage(1, 100))?.projects ?? [];
  const at = all.findIndex((p) => p._id === project._id);
  const more = at < 0 ? [] : [1, 2, 3].filter((n) => n < all.length).map((n) => all[(at + n) % all.length]).map((p) => ({ name: p.name, href: projectPath(p) }));

  return <ProjectDetailClient id={id} initialProject={project} more={more} />;
}
