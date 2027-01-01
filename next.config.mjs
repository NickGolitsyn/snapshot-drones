/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [new URL("https://0ge3dw2wm7.ufs.sh/f/**")],
  },
};

export default nextConfig;
