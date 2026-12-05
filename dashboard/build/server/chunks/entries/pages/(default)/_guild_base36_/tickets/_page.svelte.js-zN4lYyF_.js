import { ag as head, a9 as escape_html, ad as ensure_array_like, ah as attr, a7 as attr_class, a8 as clsx, ab as store_get, ac as unsubscribe_stores, S as derived } from '../../../../../chunks/index.js-NLYGLmrE.js';
import '../../../../../chunks/url.js-DUsrn6y4.js';
import '../../../../../chunks/utils2.js-ejsMtG81.js';
import '../../../../../chunks/utils.js--kR9Fcle.js';
import '../../../../../chunks/root.js-CICqcBMU.js';
import '../../../../../chunks/exports.js-ttBjoXEq.js';
import '../../../../../chunks/state.svelte.js-BViFy3l_.js';
import { p as page } from '../../../../../chunks/stores.js-C2P-deB0.js';
import { d as displayName } from '../../../../../chunks/tickets.js-BC4Txdpb.js';
import '../../../../../chunks/uneval.js-7Jtky0YJ.js';

function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { data } = $$props;
    let tickets = data.result.tickets;
    let users = data.result.users ?? {};
    let next = data.result.next;
    let loadingMore = false;
    let q = data.q;
    const statuses = [
      { value: "open", label: "Open", icon: "fa-solid fa-ticket" },
      {
        value: "closed",
        label: "Closed",
        icon: "fa-solid fa-box-archive"
      },
      { value: "all", label: "All", icon: "fa-solid fa-layer-group" }
    ];
    const headings = {
      open: [
        "Open tickets",
        "Read and reply to tickets that are still open."
      ],
      closed: ["Transcripts", "Read the transcripts of closed tickets."],
      all: [
        "All tickets",
        "Open tickets and the transcripts of closed ones."
      ]
    };
    const heading = derived(() => headings[data.status] ?? headings.open);
    const isStaff = data.guild.privilegeLevel >= 1;
    const dateFormat = new Intl.DateTimeFormat("default", { dateStyle: "medium", timeStyle: "short" });
    function filterUrl(changes) {
      const params = new URLSearchParams(store_get($$store_subs ??= {}, "$page", page).url.searchParams);
      for (const [k, v] of Object.entries(changes)) {
        if (v) params.set(k, v);
        else params.delete(k);
      }
      const qs = params.toString();
      return `${store_get($$store_subs ??= {}, "$page", page).url.pathname}${qs ? `?${qs}` : ""}`;
    }
    head("wezwye", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>${escape_html(heading()[0])} - ${escape_html(data.guild.name)}</title>`);
      });
    });
    $$renderer2.push(`<div class="mx-auto mb-6 max-w-5xl px-4"><h1 class="text-3xl font-bold">${escape_html(isStaff ? heading()[0] : `Your ${heading()[0].toLowerCase()}`)}</h1> <p class="text-gray-500 dark:text-slate-400">${escape_html(isStaff ? heading()[1] : "Only tickets you opened are shown.")} `);
    if (isStaff) {
      $$renderer2.push(`<!--[0-->Transcripts follow the same rules as in Discord: you see the categories you're staff for.`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></p></div> <div class="mx-auto max-w-5xl px-4"><section class="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-700" aria-label="Tickets"><div class="mb-4 flex flex-wrap items-center justify-between gap-4"><div class="flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-slate-800" role="tablist" aria-label="Ticket status"><!--[-->`);
    const each_array = ensure_array_like(statuses);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let s = each_array[$$index];
      $$renderer2.push(`<a role="tab"${attr("aria-selected", data.status === s.value)}${attr("href", filterUrl({ status: s.value === "open" ? "" : s.value }))}${attr_class(`flex items-center gap-2 rounded-md px-3 py-1 text-sm font-medium transition ${data.status === s.value ? "bg-blurple text-white" : "text-gray-600 hover:bg-gray-200 dark:text-slate-300 dark:hover:bg-slate-700"}`)}><i${attr_class(clsx(s.icon))}></i> ${escape_html(s.label)}</a>`);
    }
    $$renderer2.push(`<!--]--></div> <form role="search" class="flex items-center gap-2"><input type="search" class="input form-input w-56" placeholder="Search topic or number" aria-label="Search tickets"${attr("value", q)}/> <button type="submit" class="rounded-lg bg-blurple px-4 py-2 font-medium text-white transition duration-300 hover:bg-blurple/80"><i class="fa-solid fa-magnifying-glass"></i> Search</button></form></div> `);
    if (tickets.length === 0) {
      $$renderer2.push(`<!--[0--><div class="rounded-xl bg-gray-100 p-8 text-center shadow-sm dark:bg-slate-800"><i class="fa-regular fa-folder-open mb-2 text-4xl text-gray-400 dark:text-slate-500"></i> <p>No ${escape_html(data.status === "all" ? "" : data.status)} tickets${escape_html(data.q ? ` matching "${data.q}"` : "")}.</p></div>`);
    } else {
      $$renderer2.push(`<!--[-1--><ul class="grid grid-cols-1 gap-3" aria-label="Tickets"><!--[-->`);
      const each_array_1 = ensure_array_like(tickets);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let ticket = each_array_1[$$index_1];
        $$renderer2.push(`<li><a${attr("href", `${store_get($$store_subs ??= {}, "$page", page).url.pathname}/${ticket.id}`)} class="link group flex items-center gap-4 rounded-xl bg-gray-100 p-4 shadow-sm dark:bg-slate-800"><span class="text-2xl" aria-hidden="true">${escape_html(ticket.category?.emoji || "🎫")}</span> <div class="min-w-0 grow"><p class="truncate text-lg font-semibold"><span class="text-gray-500 transition duration-300 group-hover:text-white dark:text-slate-400">#${escape_html(ticket.number)}</span> ${escape_html(ticket.topic || ticket.category?.name || "Ticket")}</p> <p class="truncate text-sm text-gray-500 transition duration-300 group-hover:text-white dark:text-slate-400"><i class="fa-solid fa-list mr-1"></i> ${escape_html(ticket.category?.name ?? "Deleted category")} `);
        if (isStaff) {
          $$renderer2.push(`<!--[0--><i class="fa-solid fa-user ml-3 mr-1"></i> ${escape_html(displayName(users[ticket.createdById]))}`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <i class="fa-solid fa-calendar-days ml-3 mr-1"></i> ${escape_html(dateFormat.format(new Date(ticket.createdAt)))} `);
        if (ticket.messageCount) {
          $$renderer2.push(`<!--[0--><i class="fa-solid fa-message ml-3 mr-1"></i> ${escape_html(ticket.messageCount)} message${escape_html(ticket.messageCount === 1 ? "" : "s")}`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></p></div> <span${attr_class(`shrink-0 rounded-full px-3 py-0.5 text-xs font-semibold ${ticket.open ? "bg-green-500/15 text-green-700 dark:text-green-400" : "bg-gray-300 text-gray-700 dark:bg-slate-600 dark:text-slate-200"}`)}>${escape_html(ticket.open ? "Open" : "Closed")}</span> <i class="fa-solid fa-chevron-right text-gray-400 transition duration-300 group-hover:text-white"></i></a></li>`);
      }
      $$renderer2.push(`<!--]--></ul> `);
      if (next) {
        $$renderer2.push(`<!--[0--><div class="mt-4 text-center"><button type="button" class="rounded-lg px-4 py-2 font-medium text-blurple transition hover:bg-blurple/10"${attr("disabled", loadingMore, true)}>${escape_html("Load more")}</button></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></section></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte.js-zN4lYyF_.js.map
