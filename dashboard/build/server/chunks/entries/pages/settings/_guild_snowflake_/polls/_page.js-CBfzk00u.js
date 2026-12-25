import { B as error } from '../../../../../chunks/utils.js--kR9Fcle.js';

async function load({ fetch, params }) {
  const base = `/api/admin/guilds/${params.guild}`;
  const options = { credentials: "include" };
  const response = await fetch(`${base}/polls`, options);
  const isJSON = response.headers.get("Content-Type")?.includes("json");
  const body = isJSON ? await response.json() : await response.text();
  if (!response.ok) error(response.status, isJSON ? JSON.stringify(body) : body);
  const channels = await (await fetch(`${base}/data?query=channels.cache`, options)).json();
  return {
    // text and announcement channels
    channels: channels.filter((channel) => [0, 5].includes(channel.type)).sort((a, b) => (a.rawPosition ?? 0) - (b.rawPosition ?? 0)),
    page: body
  };
}

var _page = /*#__PURE__*/Object.freeze({
  __proto__: null,
  load: load
});

export { _page as _ };
//# sourceMappingURL=_page.js-CBfzk00u.js.map
