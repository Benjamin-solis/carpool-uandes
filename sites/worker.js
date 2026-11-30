// El sitio es estático: el Worker solo entrega los archivos exportados por Next.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
