const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "_app",
	assets: new Set(["assets/topgg-dark.webp","assets/topgg-light.webp","assets/wordmark-dark.png","assets/wordmark-light.png","favicon.png"]),
	mimeTypes: {".webp":"image/webp",".png":"image/png"},
	_: {
		client: {start:"_app/immutable/entry/start.B2k5DE-W.js",app:"_app/immutable/entry/app.BvrXBS4_.js",imports:["_app/immutable/entry/start.B2k5DE-W.js","_app/immutable/chunks/CG7zjI-Q.js","_app/immutable/chunks/D0ZoNubl.js","_app/immutable/chunks/D0GzUJeY.js","_app/immutable/chunks/-UyI9lYi.js","_app/immutable/chunks/UxrsrvcK.js","_app/immutable/chunks/DpOlT7-1.js","_app/immutable/chunks/B0XwC4Ot.js","_app/immutable/entry/app.BvrXBS4_.js","_app/immutable/chunks/Dp1pzeXC.js","_app/immutable/chunks/DzT11aTV.js","_app/immutable/chunks/D0GzUJeY.js","_app/immutable/chunks/Bzak7iHL.js","_app/immutable/chunks/D0ZoNubl.js","_app/immutable/chunks/b4zTXTVC.js","_app/immutable/chunks/Zc2aWwmp.js","_app/immutable/chunks/DJBUwrC4.js","_app/immutable/chunks/oDrN9LQw.js","_app/immutable/chunks/B2ug3vZY.js","_app/immutable/chunks/C1a6Sbs0.js","_app/immutable/chunks/DpOlT7-1.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js-D0RfdtNV.js')),
			__memo(() => import('./nodes/1.js-CDIn8ABO.js')),
			__memo(() => import('./nodes/2.js-9wRzpBvU.js')),
			__memo(() => import('./nodes/3.js-BhgzPS6H.js')),
			__memo(() => import('./nodes/4.js-Ow2hFoSH.js')),
			__memo(() => import('./nodes/5.js-Vpq5xg7-.js')),
			__memo(() => import('./nodes/6.js-h7cK43sK.js')),
			__memo(() => import('./nodes/7.js-fNEjyHrd.js')),
			__memo(() => import('./nodes/8.js-CrcXP-oe.js')),
			__memo(() => import('./nodes/9.js-CXA-YW37.js')),
			__memo(() => import('./nodes/10.js-CrOPg6NI.js')),
			__memo(() => import('./nodes/11.js-DmX5fGnV.js')),
			__memo(() => import('./nodes/12.js-COm7e2Pl.js')),
			__memo(() => import('./nodes/13.js-jje9euPu.js')),
			__memo(() => import('./nodes/14.js-CuYzodu9.js')),
			__memo(() => import('./nodes/15.js-DVxeDMHq.js')),
			__memo(() => import('./nodes/16.js-BEBUsV98.js')),
			__memo(() => import('./nodes/17.js-CYDJE8_h.js')),
			__memo(() => import('./nodes/18.js-BEZsUIn4.js')),
			__memo(() => import('./nodes/19.js-D1ID900Z.js')),
			__memo(() => import('./nodes/20.js-DfATc6VU.js')),
			__memo(() => import('./nodes/21.js-CgxiWEQN.js')),
			__memo(() => import('./nodes/22.js-D7guv8Q0.js')),
			__memo(() => import('./nodes/23.js-BIMcUX8x.js')),
			__memo(() => import('./nodes/24.js-B2SZyX66.js')),
			__memo(() => import('./nodes/25.js-BLC6eBQH.js'))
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
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 15 },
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
				id: "/settings/[guild=snowflake]/help",
				pattern: /^\/settings\/([^/]+?)\/help\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 20 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/history",
				pattern: /^\/settings\/([^/]+?)\/history\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 21 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/panels",
				pattern: /^\/settings\/([^/]+?)\/panels\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 22 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/polls",
				pattern: /^\/settings\/([^/]+?)\/polls\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 23 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/statistics",
				pattern: /^\/settings\/([^/]+?)\/statistics\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 24 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/tags",
				pattern: /^\/settings\/([^/]+?)\/tags\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 25 },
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
//# sourceMappingURL=manifest.js-C0c58xm-.js.map
