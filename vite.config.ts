import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { SITE_URL, pages, notFoundMeta, structuredData, type PageMeta } from './src/site.ts'

export default defineConfig(({ mode }) => ({
  base: '/',
  build: {
    sourcemap: mode === 'development' ? 'inline' : false,
    minify: mode !== 'development',
  },
  plugins: [react(), tailwindcss(), staticPages()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT || 8443),
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: Number(process.env.PORT || 8443),
  },
}))

function staticPages(): Plugin {
  const esc = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const absolute = (path: string) => `${SITE_URL}${path}`
  const render = (html: string, meta: PageMeta, indexable = true) => {
    let result = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    result = result.replace('</head>', `${SITE_URL && indexable ? `    <link rel="canonical" href="${esc(absolute(meta.path))}">\n` : ''}${!indexable ? '    <meta name="robots" content="noindex">\n' : ''}  </head>`)
    return result
  }

  return {
    name: 'static-pages',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return {
          html,
          tags: [
            { tag: 'meta', attrs: { name: 'theme-color', content: '#3b2418' }, injectTo: 'head' },
            { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(structuredData()).replace(/</g, '\\u003c'), injectTo: 'head' },
          ],
        }
      },
    },
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (!index || index.type !== 'asset') return
      const html = String(index.source)
      index.source = render(html, pages[0])
      for (const page of pages.slice(1)) this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}/index.html`, source: render(html, page) })
      this.emitFile({ type: 'asset', fileName: '404.html', source: render(html, notFoundMeta, false) })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n${SITE_URL ? `\nSitemap: ${absolute('/sitemap.xml')}\n` : ''}` })
    },
  }
}
