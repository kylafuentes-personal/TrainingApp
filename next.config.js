/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // libSQL ships native bindings; keep it out of the bundled server output.
    serverComponentsExternalPackages: ["@libsql/client", "libsql"],
  },
};

module.exports = nextConfig;
