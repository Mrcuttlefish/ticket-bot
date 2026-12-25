import { ab as store_get, ag as head, ah as attr, a9 as escape_html, ad as ensure_array_like, a7 as attr_class, a8 as clsx, ac as unsubscribe_stores, af as stringify, S as derived } from '../../../../chunks/index.js-NLYGLmrE.js';
import { p as page } from '../../../../chunks/stores.js-C2P-deB0.js';
import { b as base } from '../../../../chunks/server.js-DtCli5Nu.js';
import '../../../../chunks/url.js-DUsrn6y4.js';
import '../../../../chunks/utils.js--kR9Fcle.js';
import '../../../../chunks/root.js-CICqcBMU.js';
import '../../../../index.js-erM0vG5R.js';
import '../../_layout.server.js-D779jAUA.js';
import { b as avatarUrl } from '../../../../chunks/tickets.js-BC4Txdpb.js';
import '../../../../chunks/uneval.js-7Jtky0YJ.js';
import '../../../../chunks/utils2.js-ejsMtG81.js';
import '../../../../chunks/exports.js-ttBjoXEq.js';
import '../../../../chunks/state.svelte.js-BViFy3l_.js';
import '../../../../chunks/index2.js-DH9RKYtd.js';
import '../../../../chunks/internal2.js-E_1k4guc.js';
import '../../../../chunks/i18n.js-moWVPshl.js';

function TopBar($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { user, theme, home = base + "/settings" } = $$props;
    $$renderer2.push(`<div class="my-8 rounded-xl bg-white p-4 shadow-sm dark:bg-slate-700"><div class="grid grid-cols-1 gap-4 sm:mx-8 md:grid-cols-2"><div><a${attr("href", home)} class="flex justify-center md:justify-start"><img${attr("src", `/assets/wordmark-${stringify(theme)}.png`)} class="h-8" alt="Discord Tickets"/></a></div> <div><div class="mx-auto flex w-64 flex-shrink-0 items-center justify-center text-center md:float-right md:mx-0 md:justify-end md:text-left"><a${attr("href", `/auth/logout`)} class="flex items-center justify-center hover:font-medium md:justify-end" title="Logout"><img${attr("src", avatarUrl(user))} class="h-8 rounded-full" alt=""/> <span class="ml-3">${escape_html(user.username)}</span></a> <div class="ml-4">`);
    if (theme === "dark") {
      $$renderer2.push(`<!--[0--><i class="fa-solid fa-moon cursor-pointer p-1 text-lg transition duration-300 hover:text-blurple" title="Switch to light mode"></i>`);
    } else {
      $$renderer2.push(`<!--[-1--><i class="fa-solid fa-sun cursor-pointer p-1 text-lg transition duration-300 hover:text-blurple" title="Switch to dark mode"></i>`);
    }
    $$renderer2.push(`<!--]--></div></div></div></div></div>`);
  });
}
function _layout($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { data, children } = $$props;
    const { guild, user, theme } = data;
    const ticketsHref = `/${store_get($$store_subs ??= {}, "$page", page).params.guild}/tickets`;
    const status = derived(() => store_get($$store_subs ??= {}, "$page", page).url.searchParams.get("status") ?? "open");
    const onList = derived(() => store_get($$store_subs ??= {}, "$page", page).url.pathname === ticketsHref);
    const tabs = [
      {
        status: "open",
        href: ticketsHref,
        label: "Open tickets",
        icon: "fa-solid fa-ticket"
      },
      {
        status: "closed",
        href: `${ticketsHref}?status=closed`,
        label: "Transcripts",
        icon: "fa-solid fa-box-archive"
      }
    ];
    const active = (tab) => onList() && status() === tab.status;
    head("1rboupr", $$renderer2, ($$renderer3) => {
      if (guild.logo) {
        $$renderer3.push(`<!--[0--><link rel="icon"${attr("href", guild.logo)}/>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]-->`);
    });
    $$renderer2.push(`<div class="absolute h-max min-h-screen w-full bg-gray-200 text-gray-800 dark:bg-slate-900 dark:text-slate-300"><div class="m-2 sm:m-6 lg:m-12"><div class="mx-auto max-w-7xl">`);
    TopBar($$renderer2, { user, theme, home: "/" });
    $$renderer2.push(`<!----> <nav aria-label="Portal" class="mb-6 flex items-center gap-1 overflow-x-auto rounded-xl bg-white p-1.5 shadow-sm dark:bg-slate-800"><a${attr("href", ticketsHref)} class="mr-2 flex shrink-0 items-center gap-2 px-2 font-semibold">`);
    if (guild.logo) {
      $$renderer2.push(`<!--[0--><img${attr("src", guild.logo)} alt="" class="h-6 w-6 rounded-full"/>`);
    } else {
      $$renderer2.push(`<!--[-1--><span class="flex h-6 w-6 items-center justify-center rounded-full bg-blurple text-xs font-bold text-white" aria-hidden="true">${escape_html(guild.name.slice(0, 1))}</span>`);
    }
    $$renderer2.push(`<!--]--> <span class="max-w-40 truncate">${escape_html(guild.name)}</span></a> <!--[-->`);
    const each_array = ensure_array_like(tabs);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let tab = each_array[$$index];
      $$renderer2.push(`<a${attr("href", tab.href)}${attr("aria-current", active(tab) ? "page" : void 0)}${attr_class(`flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${active(tab) ? "bg-blurple text-white" : "text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-700"}`)}><i${attr_class(clsx(tab.icon))}></i> ${escape_html(tab.label)}</a>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (guild.canOpenSettings ?? guild.privilegeLevel >= 2) {
      $$renderer2.push(`<!--[0--><a${attr("href", `/settings/${guild.id}`)} data-sveltekit-reload="" class="ml-auto flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-700"><i class="fa-solid fa-gear"></i> Settings</a>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></nav> <main>`);
    children?.($$renderer2);
    $$renderer2.push(`<!----></main></div></div></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}

export { _layout as default };
//# sourceMappingURL=_layout.svelte.js-D7jCyimq.js.map
