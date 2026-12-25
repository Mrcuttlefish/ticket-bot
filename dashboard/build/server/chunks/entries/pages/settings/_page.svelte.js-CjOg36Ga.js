import { ag as head, ad as ensure_array_like, a9 as escape_html, ah as attr } from '../../../chunks/index.js-NLYGLmrE.js';
import { P as PageHeader } from '../../../chunks/PageHeader.js-CLYihpZU.js';
import '../../../chunks/uneval.js-7Jtky0YJ.js';

function server($$renderer, guild, href, action) {
  $$renderer.push(`<li><a${attr("href", href)} class="link group flex h-full items-center gap-4 rounded-xl bg-white p-4 shadow-sm dark:bg-slate-700">`);
  if (guild.logo) {
    $$renderer.push(`<!--[0--><img${attr("src", guild.logo)} alt="" class="h-12 w-12 shrink-0 rounded-full"/>`);
  } else {
    $$renderer.push(`<!--[-1--><span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blurple text-lg font-bold text-white" aria-hidden="true">${escape_html(guild.name.slice(0, 1))}</span>`);
  }
  $$renderer.push(`<!--]--> <span class="min-w-0 grow truncate text-lg font-semibold">${escape_html(guild.name)}</span> <span class="shrink-0 text-sm text-gray-500 transition duration-300 group-hover:text-white dark:text-slate-400">${escape_html(action)} <i class="fa-solid fa-chevron-right ml-1"></i></span></a></li>`);
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data } = $$props;
    const { client, guilds } = data;
    const added = guilds.filter((g) => g.added);
    const others = guilds.filter((g) => !g.added);
    const formatter = new Intl.NumberFormat();
    const stats = [
      ["Servers", formatter.format(client.stats.guilds)],
      ["Members", formatter.format(client.stats.members)],
      ["Tickets", formatter.format(client.stats.tickets)],
      ["Categories", formatter.format(client.stats.categories)],
      ["Tags", formatter.format(client.stats.tags)],
      [
        "Saved messages",
        formatter.format(client.stats.archivedMessages)
      ],
      [
        "Active users",
        formatter.format(client.stats.activatedUsers)
      ],
      ["Response time", client.stats.avgResponseTime],
      ["Resolution time", client.stats.avgResolutionTime]
    ];
    head("1i19ct2", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Servers - ${escape_html(client.username)}</title>`);
      });
    });
    $$renderer2.push(`<div class="mx-auto max-w-5xl">`);
    PageHeader($$renderer2, {
      title: added.length > 0 ? "Choose a server" : "Add the bot to a server",
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->${escape_html(added.length > 0 ? "Pick a server to change its ticket settings." : "The bot isn't in any of your servers yet. Add it to one to get started.")}`);
      }
    });
    $$renderer2.push(`<!----> `);
    if (added.length > 0) {
      $$renderer2.push(`<!--[0--><ul class="grid grid-cols-1 gap-3 md:grid-cols-2"><!--[-->`);
      const each_array = ensure_array_like(added);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let guild = each_array[$$index];
        server($$renderer2, guild, `/settings/${guild.id}`, "Settings");
      }
      $$renderer2.push(`<!--]--></ul> <h2 class="mb-3 mt-8 text-xl font-bold">Add the bot to another server</h2>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <ul class="grid grid-cols-1 gap-3 md:grid-cols-2"><!--[-->`);
    const each_array_1 = ensure_array_like(others);
    for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
      let guild = each_array_1[$$index_1];
      server($$renderer2, guild, `/invite?guild=${guild.id}`, "Add");
    }
    $$renderer2.push(`<!--]--> <li><a href="/invite" class="link flex h-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-400/60 p-4 text-lg font-semibold"><i class="fa-solid fa-circle-plus"></i> Add to a server</a></li></ul> <h2 class="mb-3 mt-8 text-xl font-bold">${escape_html(client.username)} <span class="text-base font-normal text-gray-500 dark:text-slate-400">in all servers</span></h2> <dl class="grid grid-cols-2 gap-3 sm:grid-cols-3"><!--[-->`);
    const each_array_2 = ensure_array_like(stats);
    for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
      let [label, value] = each_array_2[$$index_2];
      $$renderer2.push(`<div class="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-700"><dt class="text-sm text-gray-500 dark:text-slate-400">${escape_html(label)}</dt> <dd class="text-lg font-bold">${escape_html(value)}</dd></div>`);
    }
    $$renderer2.push(`<!--]--></dl></div>`);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte.js-CjOg36Ga.js.map
