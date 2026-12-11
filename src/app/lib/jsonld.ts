import { caseStudySchema, projectByPath, projectsItemListSchema } from '@/app/data/projects';
import { baseGraph, breadcrumbSchema, type JsonLdNode, type RouteMeta } from '@/app/data/routes';
import { PERSON, SITE, absoluteUrl } from '@/app/data/site';

/**
 * The JSON-LD document for a route. Shared by the prerender step and by
 * DocumentHead, so client-side navigation swaps in exactly the graph the
 * destination page would have been served with.
 */
export function jsonLdDocument(route: RouteMeta) {
  const graph: JsonLdNode[] = baseGraph();

  if (route.path === '/') {
    graph.push(
      {
        '@type': 'ProfilePage',
        '@id': `${absoluteUrl(route.path)}#profile`,
        mainEntity: { '@id': PERSON.id },
        isPartOf: { '@id': `${SITE.origin}/#website` },
        description: `Portfolio of ${PERSON.name}, a backend developer working in TypeScript, Node.js and PostgreSQL.`,
      },
      projectsItemListSchema(),
    );
  }

  const project = projectByPath(route.path);
  if (project) graph.push(caseStudySchema(project));

  const breadcrumb = breadcrumbSchema(route);
  if (breadcrumb) graph.push(breadcrumb);

  return { '@context': 'https://schema.org', '@graph': graph };
}
