/** @type {import('next').NextConfig} */
const nextConfig = {
  // The old site had one page per section; keep those links working. Those
  // sections now live on the plain version of the site.
  async redirects() {
    return ["about", "projects", "stack", "contact"].map((page) => ({
      source: `/${page}`,
      destination: page === "about" ? "/plain#how" : page === "projects" ? "/plain#work" : `/plain#${page}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
