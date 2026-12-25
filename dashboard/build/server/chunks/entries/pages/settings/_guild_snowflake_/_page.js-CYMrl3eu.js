import { M as redirect, B as error } from '../../../../chunks/utils.js--kR9Fcle.js';
import { c as can } from '../../../../chunks/permissions.js-Dc2ITe55.js';

async function load({ fetch, params, url }) {
  const fetchOptions = { credentials: "include" };
  const response = await fetch(`/api/admin/guilds/${params.guild}`, fetchOptions);
  const isJSON = response.headers.get("Content-Type")?.includes("json");
  const body = isJSON ? await response.json() : await response.text();
  if (response.status === 401 && body.elevate) {
    redirect(
      307,
      `/auth/login?r=${encodeURIComponent(url.pathname + url.search)}&role=${body.elevate}`
    );
  } else if (!response.ok) {
    error(response.status, isJSON ? JSON.stringify(body) : body);
  } else {
    const get = (path) => fetch(`/api/admin/guilds/${params.guild}/${path}`, fetchOptions).then((r) => r.ok ? r.json() : null).catch(() => null);
    const [categories, history] = await Promise.all([
      body.stats.categories.length === 0 && can(body, "categories") ? get("categories") : null,
      body.stats.tickets > 0 || !can(body, "history") ? null : get("history?type=panel&limit=1")
    ]);
    if (categories?.length)
      body.stats.categories = categories.map(({ id, name }) => ({ id, name }));
    const panelSent = !history || history.entries.length > 0;
    return {
      panelSent,
      guild: body,
      problems: await (await fetch(`/api/admin/guilds/${params.guild}/problems`, fetchOptions)).json()
    };
  }
}

var _page = /*#__PURE__*/Object.freeze({
  __proto__: null,
  load: load
});

export { _page as _ };
//# sourceMappingURL=_page.js-CYMrl3eu.js.map
