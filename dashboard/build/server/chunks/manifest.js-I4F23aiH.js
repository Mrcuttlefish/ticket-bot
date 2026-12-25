const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set(["assets/topgg-dark.webp","assets/topgg-light.webp","assets/undraw_reviews.svg","assets/wordmark-dark.png","assets/wordmark-light.png","favicon.png"]),
	mimeTypes: {".webp":"image/webp",".svg":"image/svg+xml",".png":"image/png"},
	_: {
		client: {start:"_app/immutable/entry/start._-W6VLlw.js",app:"_app/immutable/entry/app.jZwNjzOW.js",imports:["_app/immutable/entry/start._-W6VLlw.js","_app/immutable/chunks/DB4oX7-C.js","_app/immutable/chunks/bfH1I-wB.js","_app/immutable/chunks/BpZGkwUv.js","_app/immutable/chunks/-UyI9lYi.js","_app/immutable/chunks/RFZpjwlk.js","_app/immutable/chunks/BmynRAt_.js","_app/immutable/chunks/B0XwC4Ot.js","_app/immutable/entry/app.jZwNjzOW.js","_app/immutable/chunks/Dp1pzeXC.js","_app/immutable/chunks/BdmydQWE.js","_app/immutable/chunks/BpZGkwUv.js","_app/immutable/chunks/Bzak7iHL.js","_app/immutable/chunks/bfH1I-wB.js","_app/immutable/chunks/82w6ua27.js","_app/immutable/chunks/u1_Cv9NY.js","_app/immutable/chunks/CI3tWzSD.js","_app/immutable/chunks/Cvej81Z3.js","_app/immutable/chunks/BFmvzIwo.js","_app/immutable/chunks/CxRca4eX.js","_app/immutable/chunks/BmynRAt_.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js-8pRT8pHb.js')),
			__memo(() => import('./nodes/1.js-39t7iJpt.js')),
			__memo(() => import('./nodes/2.js-NhMMnCDE.js')),
			__memo(() => import('./nodes/3.js-BkrM72mX.js')),
			__memo(() => import('./nodes/4.js-BscQPJE0.js')),
			__memo(() => import('./nodes/5.js-d5Ea-4XO.js')),
			__memo(() => import('./nodes/6.js-Ggcstlcs.js')),
			__memo(() => import('./nodes/7.js-D1LDyTf-.js')),
			__memo(() => import('./nodes/8.js-CxMYspNc.js')),
			__memo(() => import('./nodes/9.js-CXA-YW37.js')),
			__memo(() => import('./nodes/10.js-DuFNJBPR.js')),
			__memo(() => import('./nodes/11.js-DVff569I.js')),
			__memo(() => import('./nodes/12.js-COm7e2Pl.js')),
			__memo(() => import('./nodes/13.js-KW0tDrwf.js')),
			__memo(() => import('./nodes/14.js-IRq2VWA7.js')),
			__memo(() => import('./nodes/15.js-Byl-1yLY.js')),
			__memo(() => import('./nodes/16.js-PtmjZZGT.js')),
			__memo(() => import('./nodes/17.js-DDz5bRPG.js')),
			__memo(() => import('./nodes/18.js-BK4F9L9z.js')),
			__memo(() => import('./nodes/19.js-CR28RJU3.js')),
			__memo(() => import('./nodes/20.js-CrHjpBpj.js')),
			__memo(() => import('./nodes/21.js-4CET628v.js')),
			__memo(() => import('./nodes/22.js-DrAX1qMd.js')),
			__memo(() => import('./nodes/23.js-DsvSEV-m.js')),
			__memo(() => import('./nodes/24.js-dfqFmWf2.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/(default)",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,3,], leaf: 8 },
				endpoint: null
			},
			{
				id: "/(default)/invite",
				pattern: /^\/invite\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,3,], leaf: 12 },
				endpoint: null
			},
			{
				id: "/(default)/login",
				pattern: /^\/login\/?$/,
				params: [],
				page: { layouts: [0,2,], errors: [1,3,], leaf: 13 },
				endpoint: null
			},
			{
				id: "/settings",
				pattern: /^\/settings\/?$/,
				params: [],
				page: { layouts: [0,5,], errors: [1,6,], leaf: 14 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]",
				pattern: /^\/settings\/([^/]+?)\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,], errors: [1,6,], leaf: 15 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/categories",
				pattern: /^\/settings\/([^/]+?)\/categories\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 16 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/categories/[category=category]",
				pattern: /^\/settings\/([^/]+?)\/categories\/([^/]+?)\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false},{"name":"category","matcher":"category","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 17 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/feedback",
				pattern: /^\/settings\/([^/]+?)\/feedback\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 18 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/general",
				pattern: /^\/settings\/([^/]+?)\/general\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 19 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/history",
				pattern: /^\/settings\/([^/]+?)\/history\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 20 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/panels",
				pattern: /^\/settings\/([^/]+?)\/panels\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 21 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/polls",
				pattern: /^\/settings\/([^/]+?)\/polls\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 22 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/statistics",
				pattern: /^\/settings\/([^/]+?)\/statistics\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 23 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/tags",
				pattern: /^\/settings\/([^/]+?)\/tags\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 24 },
				endpoint: null
			},
			{
				id: "/(default)/[guild=base36]",
				pattern: /^\/([^/]+?)\/?$/,
				params: [{"name":"guild","matcher":"base36","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,2,4,], errors: [1,3,,], leaf: 9 },
				endpoint: null
			},
			{
				id: "/(default)/[guild=base36]/tickets",
				pattern: /^\/([^/]+?)\/tickets\/?$/,
				params: [{"name":"guild","matcher":"base36","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,2,4,], errors: [1,3,,], leaf: 10 },
				endpoint: null
			},
			{
				id: "/(default)/[guild=base36]/tickets/[ticket=snowflake]",
				pattern: /^\/([^/]+?)\/tickets\/([^/]+?)\/?$/,
				params: [{"name":"guild","matcher":"base36","optional":false,"rest":false,"chained":false},{"name":"ticket","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,2,4,], errors: [1,3,,], leaf: 11 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			const { match: snowflake } = await import ('./entries/matchers/snowflake.js-YSXWpcYi.js');
			const { match: category } = await import ('./entries/matchers/category.js-Cq7OhK66.js');
			const { match: base36 } = await import ('./entries/matchers/base36.js-B-s4BEmK.js');
			return { snowflake, category, base36 };
		},
		server_assets: {}
	}
}
})();

export { manifest as m };
//# sourceMappingURL=manifest.js-I4F23aiH.js.map
