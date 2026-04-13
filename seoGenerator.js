import fs from "fs";
import path from "path";

const isHtml = (p) => typeof p === "string" && p.endsWith(".html");

const normalizeUrl = (baseUrl, slug) =>
  slug === "index" ? `${baseUrl}/` : `${baseUrl}/${slug}`;

const getPriority = (p) => {
  if (p === "index.html") return "1.0";
  if (p.startsWith("blogs/")) return "0.6";
  return "0.8";
};

const getChangefreq = (p) => {
  if (p === "index.html") return "daily";
  if (p.startsWith("blogs/")) return "monthly";
  return "weekly";
};

const getLastmod = () => new Date().toISOString().split("T")[0];

const buildSitemapXml = (entries) => {
  const lastmod = getLastmod();
  const items = entries
    .map(
      ({ url, p }) =>
        `<url><loc>${url}</loc><lastmod>${lastmod}</lastmod><changefreq>${getChangefreq(p)}</changefreq><priority>${getPriority(p)}</priority></url>`
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</urlset>`;
};

const buildRobotsTxt = (baseUrl) =>
  `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml`;

export const generateSeoFiles = async ({ pages, blogs, baseUrl, outputDir, Sitemap, Robot }) => {
  const pageEntries = pages
    .filter((page) => isHtml(page.path) && page.slug)
    .map((page) => ({ url: normalizeUrl(baseUrl, page.slug), p: page.path }));

  const blogEntries = blogs
    .filter((blog) => isHtml(blog.path) && blog.slug)
    .map((blog) => ({ url: normalizeUrl(baseUrl, blog.slug), p: blog.path }));

  const seen = new Set();
  const entries = [...pageEntries, ...blogEntries].filter(({ url }) =>
    seen.has(url) ? false : seen.add(url)
  );

  const sitemapContent = buildSitemapXml(entries);
  const robotsContent = buildRobotsTxt(baseUrl);

  fs.writeFileSync(path.join(outputDir, "sitemap.xml"), sitemapContent, "utf8");
  fs.writeFileSync(path.join(outputDir, "robots.txt"), robotsContent, "utf8");

  await Sitemap.findOneAndUpdate(
    { baseUrl },
    { baseUrl, content: sitemapContent, updatedAt: new Date() },
    { upsert: true, new: true }
  );

  await Robot.findOneAndUpdate(
    { baseUrl },
    { baseUrl, content: robotsContent, updatedAt: new Date() },
    { upsert: true, new: true }
  );
};