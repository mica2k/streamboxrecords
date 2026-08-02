import { Helmet } from 'react-helmet-async';
import { useLanguage } from '@/contexts/LanguageContext';

// Use the current domain so Belgian visitors on streambox-records.be get .be canonicals
// while other visitors on streambox-records.com get .com canonicals.
const SITE_URL =
  typeof window !== 'undefined'
    ? window.location.origin.replace(/\/$/, '')
    : 'https://streambox-records.com';
const DEFAULT_OG = `${SITE_URL}/og-image.jpg?v=4`;
const DEFAULT_LANG = 'en';

interface SEOProps {
  /** Page title (without brand suffix). Falls back to translated meta.title */
  title?: string;
  /** Meta description. Falls back to translated meta.description */
  description?: string;
  /** Open Graph / Twitter title. Falls back to the page title */
  ogTitle?: string;
  /** Open Graph / Twitter description. Falls back to the meta description */
  ogDescription?: string;
  /** Path of the current page, e.g. "/", "/artists" */
  path: string;
  /** Optional OG image URL */
  image?: string;
  /** Schema.org type for JSON-LD (default WebPage) */
  schemaType?: 'WebPage' | 'AboutPage' | 'CollectionPage' | 'ContactPage';
  /** If true, prevent indexing (e.g. /investors) */
  noIndex?: boolean;
  /** Breadcrumb trail (excluding Home, which is prepended automatically) */
  breadcrumbs?: { name: string; path: string }[];
  /** Extra schema.org nodes merged into the page @graph (FAQPage, Event, …) */
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}

const SEO = ({
  title,
  description,
  ogTitle,
  ogDescription,
  path,
  image = DEFAULT_OG,
  schemaType = 'WebPage',
  noIndex = false,
  breadcrumbs,
  structuredData,
}: SEOProps) => {
  const { lang, t } = useLanguage();

  const finalTitle = title ?? t.meta.title;
  const fullTitle =
    finalTitle.includes('Streambox') ? finalTitle : `${finalTitle} | Streambox Records`;
  const finalDescription = description ?? t.meta.description;
  const socialTitle = ogTitle
    ? ogTitle.includes('Streambox')
      ? ogTitle
      : `${ogTitle} | Streambox Records`
    : fullTitle;
  const socialDescription = ogDescription ?? finalDescription;
  const canonical = `${SITE_URL}${path === '/' ? '/' : path}`;

  const webPage: Record<string, unknown> = {
    '@type': schemaType,
    '@id': `${canonical}#webpage`,
    name: fullTitle,
    description: finalDescription,
    url: canonical,
    inLanguage: lang,
    isPartOf: {
      '@id': `${SITE_URL}/#website`,
    },
    primaryImageOfPage: { '@type': 'ImageObject', url: image },
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
  };

  // A ContactPage's main entity is the organization being contacted —
  // this is what lets search engines surface the email / phone.
  if (schemaType === 'ContactPage' || schemaType === 'AboutPage') {
    webPage.mainEntity = { '@id': `${SITE_URL}/#organization` };
    webPage.about = { '@id': `${SITE_URL}/#organization` };
  }

  const breadcrumbNode = breadcrumbs?.length
    ? {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [{ name: 'Streambox Records', path: '/' }, ...breadcrumbs].map(
          (item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            item: `${SITE_URL}${item.path === '/' ? '/' : item.path}`,
          }),
        ),
      }
    : null;

  if (breadcrumbNode) {
    webPage.breadcrumb = { '@id': `${canonical}#breadcrumb` };
  }

  const extraNodes = structuredData
    ? Array.isArray(structuredData)
      ? structuredData
      : [structuredData]
    : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [webPage, ...(breadcrumbNode ? [breadcrumbNode] : []), ...extraNodes],
  };

  return (
    <Helmet>
      <html lang={lang} />
      <title>{fullTitle}</title>
      <meta name="description" content={finalDescription} />
      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
      )}

      {/* Canonical + hreflang */}
      <link rel="canonical" href={canonical} />
      <link rel="alternate" hrefLang="en" href={canonical} />
      <link rel="alternate" hrefLang="fr" href={canonical} />
      <link rel="alternate" hrefLang="nl" href={canonical} />
      <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}${path === '/' ? '/' : path}`} />

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Streambox Records" />
      <meta property="og:locale" content={lang === 'fr' ? 'fr_BE' : lang === 'nl' ? 'nl_BE' : 'en_US'} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={socialTitle} />
      <meta property="og:description" content={socialDescription} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:alt" content="Streambox Records logo — independent music label, Belgium" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={socialTitle} />
      <meta name="twitter:description" content={socialDescription} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content="Streambox Records logo — independent music label, Belgium" />

      {/* Structured data per page */}
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  );
};

export { SITE_URL, DEFAULT_LANG };
export default SEO;
