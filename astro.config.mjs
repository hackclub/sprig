import { defineConfig } from 'astro/config'
import preact from '@astrojs/preact'

import svelte from '@astrojs/svelte'
import rehypeExternalLinks from 'rehype-external-links'
import fs from "node:fs";
import generateMetadata from "./src/integrations/generate-metadata"
import vercel from "@astrojs/vercel"
const gameFiles = fs.readdirSync("games").filter(f => f.endsWith(".js")).map(game => `./games/${game}`);

// Astro deletes stylesheets no page links to, and misses the ones that only an import() loads,
// like those of the code editors. It does keep the files a script uses, so list them there.
const keepLazyStyles = {
	name: 'keep-lazy-styles',
	generateBundle(_, bundle) {
		for (const chunk of Object.values(bundle)) {
			if (chunk.type !== 'chunk' || !chunk.isDynamicEntry) continue
			for (const file of chunk.viteMetadata?.importedCss ?? []) chunk.viteMetadata.importedAssets.add(file)
		}
	}
}

export default defineConfig({
	site: 'https://sprig.hackclub.com',
	devToolbar: { enabled: false },
	integrations: [
		// This points react at preact/compat. Don't also map react in tsconfig.json: Astro
		// turns those paths into aliases that win over this one, and icons render blank.
		preact({ compat: true }),
		svelte(),
		generateMetadata()
	],
	output: 'server',
	adapter: vercel(),
	vite: {
		css: {
			preprocessorOptions: {
				scss: {
					api: 'modern'
				}
			}
		},
		server: {
      allowedHosts: [
				"sprig.hackclub.com",
        "d444gocccow80c8wkgsg4sss.a.selfhosted.hackclub.com"
      ],
      host: true, // Allow access from non-localhost domains
      cors: true, // Allow CORS (optional)
			headers: {
				"Access-Control-Allow-Origin": "*"
			}
    },
		resolve: {
			dedupe: [
				'@codemirror/state',
				'@codemirror/view',
				'@codemirror/language',
				'@codemirror/lint',
				'@codemirror/autocomplete',
				'@lezer/common',
				'@lezer/highlight',
				'@lezer/lr'
			]
		},
		optimizeDeps: {
			exclude: ['https']
		},
		plugins: [ keepLazyStyles ],
		ssr: {
			// If an import is broken in the Vercel deployment, adding it here might fix it!
			noExternal: [ 'tinykeys', 'react-icons' ]
		}
	},
	markdown: {
		shikiConfig: { theme: 'github-light' },
		rehypePlugins: [
			[ rehypeExternalLinks, { target: '_blank' } ]
		]
	}
})
