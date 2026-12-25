import { M as redirect } from '../../../../../chunks/utils.js--kR9Fcle.js';

async function load({ params, parent }) {
  const { guild } = await parent();
  redirect(307, `/settings/${params.guild}${guild.viaDashboardRole ? "" : "/statistics"}`);
}

var _page = /*#__PURE__*/Object.freeze({
  __proto__: null,
  load: load
});

export { _page as _ };
//# sourceMappingURL=_page.js-CRJTblk8.js.map
