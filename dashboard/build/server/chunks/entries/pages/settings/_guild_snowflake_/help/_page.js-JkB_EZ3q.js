async function load({ fetch, params }) {
  const categories = await fetch(`/api/admin/guilds/${params.guild}/categories`, {
    credentials: "include"
  }).then((response) => response.ok ? response.json() : []).catch(() => []);
  return { categories };
}

var _page = /*#__PURE__*/Object.freeze({
  __proto__: null,
  load: load
});

export { _page as _ };
//# sourceMappingURL=_page.js-JkB_EZ3q.js.map
