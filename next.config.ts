import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // La app no tiene backend: todo vive en el navegador, así que se exporta como
  // HTML/JS estático y el hosting solo sirve archivos.
  output: "export",
};

export default nextConfig;
