import { defineConfig, lazyPlugins } from 'vite-plus';
// import { devtools } from '@tanstack/devtools-vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { nitro } from 'nitro/vite';
import { visualizer } from 'rollup-plugin-visualizer';

const config = defineConfig( {
	server: {
		cors: false,
		allowedHosts: [ 'www.easyprocess.adrianwheeler.dev', 'easyprocess.adrianwheeler.dev' ],
		open: 'https://easyprocess.adrianwheeler.dev/IDEv2/DV/Sandbox_Adrian/Page/Login'
	},
	fmt: {
		trailingComma: 'none',
		singleQuote: true,
		useTabs: true,
		bracketSpacing: true
	},
	lint: {
		jsPlugins: [ {
			name: 'vite-plus',
			specifier: 'vite-plus/oxlint-plugin'
		}, {
			name: 'query',
			specifier: 'oxlint-plugin-query'
		}, {
			name: '@stylistic',
			specifier: '@stylistic/eslint-plugin'
		} ],
		rules: {
			'vite-plus/prefer-vite-plus-imports': 'error',
			'query/no-rest-destructuring': 'warn',
			'query/exhaustive-deps': 'error',
			'query/stable-query-client': 'error',
			'query/no-unstable-deps': 'warn',
			'query/infinite-query-property-order': 'warn',
			// 'query/no-void-query-fn': 'error',
			// 'query/prefer-query-options': 'error',
			'query/mutation-property-order': 'warn',
			'@stylistic/array-bracket-spacing': [ 'error', 'always' ],
    		'@stylistic/space-in-parens': [ 'error', 'always' ]
		},
		options: { typeAware: true, typeCheck: true }
	},
	resolve: { tsconfigPaths: true },
	plugins: [
		// devtools(),
		tanstackStart( {
			prerender: {
				enabled: true,
				crawlLinks: true
			},
			sitemap: {
				enabled: true,
				host: 'https://easyprocess.adrianwheeler.dev'
			},
			pages: [ {
				path: '/IDEv2/DV/Sandbox_Adrian/Page/Home',
				prerender: { enabled: true }
			}, {
				path: '/IDEv2/QA/Sandbox_Adrian/Page/Home',
				prerender: { enabled: true }
			}, {
				path: '/IDEv2/PD/Sandbox_Adrian/Page/Home',
				prerender: { enabled: true }
			} ]
		} ),
		nitro(),
		viteReact(),
		babel( { presets: [ reactCompilerPreset() ] } ),
		tailwindcss(),
		visualizer( {
			filename: 'stats.html',
			gzipSize: true,
			brotliSize: true,
			emitFile: true
		} )
	],
	// plugins: lazyPlugins( () => [
	// 	// devtools(),
	// 	tanstackStart( {
	// 		prerender: {
	// 			enabled: true,
	// 			crawlLinks: true
	// 		},
	// 		sitemap: {
	// 			enabled: true,
	// 			host: 'https://easyprocess.adrianwheeler.dev'
	// 		},
	// 		pages: [ {
	// 			path: '/IDEv2/DV/Sandbox_Adrian/Page/Home',
	// 			prerender: { enabled: true }
	// 		}, {
	// 			path: '/IDEv2/QA/Sandbox_Adrian/Page/Home',
	// 			prerender: { enabled: true }
	// 		}, {
	// 			path: '/IDEv2/PD/Sandbox_Adrian/Page/Home',
	// 			prerender: { enabled: true }
	// 		} ]
	// 	} ),
	// 	nitro(),
	// 	viteReact(),
	// 	babel( { presets: [ reactCompilerPreset() ] } ),
	// 	tailwindcss(),
	// 	visualizer( {
	// 		filename: 'stats.html',
	// 		gzipSize: true,
	// 		brotliSize: true,
	// 		emitFile: true
	// 	} )
	// ] ),
	build: {
		rolldownOptions: {
			checks: {
				pluginTimings: false
			},
			output: {
				codeSplitting: {
					groups: [ {
						name( moduleId ) {
							if ( !moduleId.includes( 'node_modules' ) ) return;
							if ( moduleId.includes( 'ckeditor5' ) ) return 'ckeditor5';
							if ( moduleId.includes( '@tanstack/ai' ) ) return 'ai';
							if ( moduleId.includes( '@tanstack/react-query' ) ) return 'query';
							if ( moduleId.includes( '@tanstack/react-form' ) ) return 'form';
							if ( moduleId.includes( '@tanstack/markdown' ) ) return 'markdown';
							if ( moduleId.includes( '@tanstack' ) ) return 'tanstack';
							if ( moduleId.includes( '/zod/' ) ) return 'zod';
							if ( moduleId.includes( 'react-dom' ) || moduleId.includes( '/react/' ) ) return 'react-vendor';
							if ( moduleId.includes( '@prisma' ) ) return 'prisma';
						},
						minShareCount: 2
					} ]
				}
			}
		}
	}
} );

export default config;