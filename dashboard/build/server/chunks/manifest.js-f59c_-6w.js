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
		client: {start:"_app/immutable/entry/start.DwRfs-hO.js",app:"_app/immutable/entry/app.T0Xhimqi.js",imports:["_app/immutable/entry/start.DwRfs-hO.js","_app/immutable/chunks/AaKiN0KM.js","_app/immutable/chunks/CTYrzb0j.js","_app/immutable/chunks/COHgEoAa.js","_app/immutable/chunks/-UyI9lYi.js","_app/immutable/chunks/BxhoMzMO.js","_app/immutable/chunks/6XiACmnH.js","_app/immutable/chunks/B0XwC4Ot.js","_app/immutable/entry/app.T0Xhimqi.js","_app/immutable/chunks/Dp1pzeXC.js","_app/immutable/chunks/ZbvLg5CL.js","_app/immutable/chunks/COHgEoAa.js","_app/immutable/chunks/Bzak7iHL.js","_app/immutable/chunks/CTYrzb0j.js","_app/immutable/chunks/CErdNhBl.js","_app/immutable/chunks/DWfcSV9x.js","_app/immutable/chunks/Dak9oTug.js","_app/immutable/chunks/B2-RILMp.js","_app/immutable/chunks/HNu5pRpQ.js","_app/immutable/chunks/Bh5WQRyi.js","_app/immutable/chunks/6XiACmnH.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js-AS119sv_.js')),
			__memo(() => import('./nodes/1.js-DujHlbg0.js')),
			__memo(() => import('./nodes/2.js-glGuoB88.js')),
			__memo(() => import('./nodes/3.js-BIBbH7OA.js')),
			__memo(() => import('./nodes/4.js-D-Zyzz3X.js')),
			__memo(() => import('./nodes/5.js-B17Z3lIz.js')),
			__memo(() => import('./nodes/6.js-CrgzFt9V.js')),
			__memo(() => import('./nodes/7.js-Cxe4U_PM.js')),
			__memo(() => import('./nodes/8.js-Ct1YeiZD.js')),
			__memo(() => import('./nodes/9.js-CXA-YW37.js')),
			__memo(() => import('./nodes/10.js-Co-4dQF4.js')),
			__memo(() => import('./nodes/11.js-DX9Oj-yq.js')),
			__memo(() => import('./nodes/12.js-COm7e2Pl.js')),
			__memo(() => import('./nodes/13.js-BMdqbA8n.js')),
			__memo(() => import('./nodes/14.js-BY7OB_gq.js')),
			__memo(() => import('./nodes/15.js-CSHlc70D.js')),
			__memo(() => import('./nodes/16.js-Dwr8Awcl.js')),
			__memo(() => import('./nodes/17.js-BVgjIzae.js')),
			__memo(() => import('./nodes/18.js-ACOmUGds.js')),
			__memo(() => import('./nodes/19.js-fIFI8ch2.js')),
			__memo(() => import('./nodes/20.js-BPPbDdUm.js')),
			__memo(() => import('./nodes/21.js-ClQ9Nkvp.js')),
			__memo(() => import('./nodes/22.js-BmR2tHsN.js')),
			__memo(() => import('./nodes/23.js-VqvjUNVF.js'))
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
				id: "/settings/[guild=snowflake]/statistics",
				pattern: /^\/settings\/([^/]+?)\/statistics\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 22 },
				endpoint: null
			},
			{
				id: "/settings/[guild=snowflake]/tags",
				pattern: /^\/settings\/([^/]+?)\/tags\/?$/,
				params: [{"name":"guild","matcher":"snowflake","optional":false,"rest":false,"chained":false}],
				page: { layouts: [0,5,7,], errors: [1,6,,], leaf: 23 },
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
//# sourceMappingURL=manifest.js-f59c_-6w.js.map
