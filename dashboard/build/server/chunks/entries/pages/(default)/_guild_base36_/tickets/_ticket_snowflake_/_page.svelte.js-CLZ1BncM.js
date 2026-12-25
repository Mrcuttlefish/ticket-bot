import { ab as store_get, ag as head, ah as attr, a9 as escape_html, a7 as attr_class, ad as ensure_array_like, af as stringify, ac as unsubscribe_stores, ae as attr_style, a8 as clsx, S as derived } from '../../../../../../chunks/index.js-NLYGLmrE.js';
import { p as page } from '../../../../../../chunks/stores.js-C2P-deB0.js';
import { h as html, s as safeHref, r as renderMarkdown } from '../../../../../../chunks/markdown.js-BIjQnf0a.js';
import { c as addAuthors, M as MAX_MESSAGE_LENGTH, d as displayName, h as hexColour, r as resolveMentions, f as formatBytes, b as avatarUrl, e as resolveMedia } from '../../../../../../chunks/tickets.js-Du47mKCB.js';
import '../../../../../../chunks/uneval.js-7Jtky0YJ.js';
import '../../../../../../chunks/url.js-DUsrn6y4.js';
import '../../../../../../chunks/utils2.js-ejsMtG81.js';
import '../../../../../../chunks/utils.js--kR9Fcle.js';
import '../../../../../../chunks/root.js-CICqcBMU.js';
import '../../../../../../chunks/exports.js-ttBjoXEq.js';
import '../../../../../../chunks/state.svelte.js-BViFy3l_.js';

function Components($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { items = [], refs = {}, attachments = [] } = $$props;
    const md = (text) => renderMarkdown(resolveMentions(text, refs), [], { images: false });
    const media = (url) => safeHref(resolveMedia(url, attachments) ?? "");
    const fileName = (url) => String(url ?? "").replace(/^attachment:\/\//, "");
    const buttonStyles = {
      1: "bg-blurple text-white",
      3: "bg-green-600 text-white",
      4: "bg-red-500 text-white"
    };
    function button($$renderer3, b) {
      const cls = `inline-flex items-center gap-1.5 rounded px-3 py-1 text-sm font-medium ${buttonStyles[b.style] ?? "bg-gray-200 text-gray-800 dark:bg-slate-600 dark:text-slate-100"} ${b.disabled ? "opacity-50" : ""}`;
      if (b.url && safeHref(b.url)) {
        $$renderer3.push(`<!--[0--><a${attr("href", safeHref(b.url))} target="_blank" rel="noopener noreferrer"${attr_class(clsx(cls))}>`);
        if (b.emoji?.name && !b.emoji.id) {
          $$renderer3.push(`<!--[0--><span aria-hidden="true">${escape_html(b.emoji.name)}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> ${escape_html(b.label ?? "")} <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i></a>`);
      } else {
        $$renderer3.push(`<!--[-1--><span${attr_class(clsx(cls))} data-testid="component-button">`);
        if (b.emoji?.id) {
          $$renderer3.push(`<!--[0--><img${attr("src", `https://cdn.discordapp.com/emojis/${b.emoji.id}.${b.emoji.animated ? "gif" : "png"}?size=32`)}${attr("alt", b.emoji.name ? `:${b.emoji.name}:` : "")} class="h-4 w-4"/>`);
        } else if (b.emoji?.name) {
          $$renderer3.push(`<!--[1--><span aria-hidden="true">${escape_html(b.emoji.name)}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> ${escape_html(b.label ?? "")}</span>`);
      }
      $$renderer3.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--[-->`);
    const each_array = ensure_array_like(items);
    for (let $$index_2 = 0, $$length = each_array.length; $$index_2 < $$length; $$index_2++) {
      let item = each_array[$$index_2];
      if (item.type === "text") {
        $$renderer2.push(`<!--[0--><div class="prose prose-sm max-w-none break-words dark:prose-invert prose-p:my-0">${html(md(item.content))}</div>`);
      } else if (item.type === "container") {
        $$renderer2.push(`<!--[1--><div class="mt-1 flex max-w-xl flex-col gap-2 rounded-lg border-l-4 bg-gray-100 p-3 dark:bg-slate-800"${attr_style(`border-color: ${stringify(hexColour(item.accentColor, "transparent"))}`)} data-testid="component-container">`);
        Components($$renderer2, { items: item.items, refs, attachments });
        $$renderer2.push(`<!----></div>`);
      } else if (item.type === "section") {
        $$renderer2.push(`<!--[2--><div class="flex items-start gap-3"><div class="flex min-w-0 grow flex-col gap-1">`);
        Components($$renderer2, { items: item.items, refs, attachments });
        $$renderer2.push(`<!----></div> `);
        if (item.accessory?.type === "thumbnail" && media(item.accessory.url)) {
          $$renderer2.push(`<!--[0--><img${attr("src", media(item.accessory.url))}${attr("alt", item.accessory.description ?? "")} class="h-16 w-16 shrink-0 rounded object-cover" loading="lazy"/>`);
        } else if (item.accessory?.type === "button") {
          $$renderer2.push(`<!--[1--><div class="shrink-0">`);
          button($$renderer2, item.accessory);
          $$renderer2.push(`<!----></div>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
      } else if (item.type === "separator") {
        $$renderer2.push("<!--[3-->");
        if (item.divider) {
          $$renderer2.push(`<!--[0--><hr${attr_class(`border-gray-300 dark:border-slate-600 ${item.spacing === "large" ? "my-3" : "my-1"}`)}/>`);
        } else {
          $$renderer2.push(`<!--[-1--><div${attr_class(clsx(item.spacing === "large" ? "h-4" : "h-1"))}></div>`);
        }
        $$renderer2.push(`<!--]-->`);
      } else if (item.type === "gallery") {
        $$renderer2.push(`<!--[4--><div class="flex flex-wrap gap-2"><!--[-->`);
        const each_array_1 = ensure_array_like(item.items);
        for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
          let m = each_array_1[$$index];
          if (media(m.url)) {
            $$renderer2.push(`<!--[0--><img${attr("src", media(m.url))}${attr("alt", m.description ?? "")} class="max-h-48 max-w-xs rounded" loading="lazy"/>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]--></div>`);
      } else if (item.type === "thumbnail" && media(item.url)) {
        $$renderer2.push(`<!--[5--><img${attr("src", media(item.url))}${attr("alt", item.description ?? "")} class="h-16 w-16 rounded"/>`);
      } else if (item.type === "file") {
        $$renderer2.push(`<!--[6--><div class="flex items-center gap-2 text-sm"><i class="fa-solid fa-file text-gray-500 dark:text-slate-400"></i> ${escape_html(fileName(item.url))}</div>`);
      } else if (item.type === "row") {
        $$renderer2.push(`<!--[7--><div class="mt-1 flex flex-wrap gap-2"><!--[-->`);
        const each_array_2 = ensure_array_like(item.items);
        for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
          let c = each_array_2[$$index_1];
          if (c.type === "button") {
            $$renderer2.push("<!--[0-->");
            button($$renderer2, c);
          } else if (c.type === "select") {
            $$renderer2.push(`<!--[1--><span class="inline-flex min-w-48 items-center justify-between gap-4 rounded border border-gray-300 bg-gray-100 px-3 py-1 text-sm text-gray-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400"${attr("title", c.options?.join(", "))}>${escape_html(c.placeholder ?? "Make a selection")} <i class="fa-solid fa-chevron-down text-xs"></i></span>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]-->`);
        }
        $$renderer2.push(`<!--]--></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function Message($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { message, refs = {}, grouped = false } = $$props;
    const time = new Intl.DateTimeFormat("default", { timeStyle: "short" });
    const full = new Intl.DateTimeFormat("default", { dateStyle: "full", timeStyle: "long" });
    const short = new Intl.DateTimeFormat("default", { dateStyle: "medium", timeStyle: "short" });
    const avatar = derived(() => avatarUrl(message.author));
    const html$1 = derived(() => renderMarkdown(resolveMentions(message.content, refs).replace(/\n/g, "  \n"), [], { images: false }));
    const isImage = (a) => /^image\//.test(a.contentType ?? "") && !a.expired && safeHref(a.url);
    $$renderer2.push(`<article${attr_class(`group flex gap-3 px-4 ${grouped ? "py-0.5" : "mt-3 py-1"} hover:bg-gray-100 dark:hover:bg-slate-800/60`, void 0, { "opacity-60": message.deleted })}${attr("aria-label", `Message from ${stringify(displayName(message.author))}`)}${attr("data-message-id", message.id)}><div class="w-10 shrink-0">`);
    if (!grouped) {
      $$renderer2.push(`<!--[0--><img${attr("src", avatar())} alt="" class="h-10 w-10 rounded-full bg-gray-200 dark:bg-slate-600" loading="lazy" onerror="this.__e=event"/>`);
    } else {
      $$renderer2.push(`<!--[-1--><time${attr("datetime", message.createdAt)} class="invisible block pt-1 text-right text-[10px] text-gray-500 group-hover:visible dark:text-slate-400">${escape_html(time.format(new Date(message.createdAt)))}</time>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="min-w-0 grow">`);
    if (!grouped) {
      $$renderer2.push(`<!--[0--><p class="flex flex-wrap items-baseline gap-x-2"><span class="font-semibold"${attr_style(message.author?.roleColour ? `color: ${message.author.roleColour}` : "")}>${escape_html(displayName(message.author))}</span> `);
      if (message.author?.bot) {
        $$renderer2.push(`<!--[0--><span class="rounded bg-blurple px-1 text-[10px] font-bold uppercase text-white">Bot</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (message.viaWeb) {
        $$renderer2.push(`<!--[0--><span class="rounded bg-gray-200 px-1 text-[10px] font-semibold uppercase dark:bg-slate-600">Web</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <time${attr("datetime", message.createdAt)}${attr("title", full.format(new Date(message.createdAt)))} class="text-xs text-gray-500 dark:text-slate-400">${escape_html(short.format(new Date(message.createdAt)))}</time></p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (message.content) {
      $$renderer2.push(`<!--[0--><div class="prose prose-sm max-w-none break-words dark:prose-invert prose-p:my-0">${html(html$1())}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (message.editedAt) {
      $$renderer2.push(`<!--[0--><span class="text-[10px] text-gray-500 dark:text-slate-400"${attr("title", full.format(new Date(message.editedAt)))}>(edited)</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (message.deleted) {
      $$renderer2.push(`<!--[0--><span class="text-[10px] font-semibold text-red-500">(deleted)</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <!--[-->`);
    const each_array = ensure_array_like(message.embeds ?? []);
    for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
      let embed = each_array[$$index_1];
      $$renderer2.push(`<div class="mt-1 flex max-w-xl gap-3 rounded-lg border-l-4 bg-gray-100 p-3 dark:bg-slate-800"${attr_style(`border-color: ${stringify(hexColour(embed.color))}`)} data-testid="embed"><div class="flex min-w-0 grow flex-col gap-1">`);
      if (embed.author?.name) {
        $$renderer2.push(`<!--[0--><p class="flex items-center gap-2 text-sm font-semibold">`);
        if (safeHref(embed.author.iconURL ?? "")) {
          $$renderer2.push(`<!--[0--><img${attr("src", safeHref(embed.author.iconURL))} alt="" class="h-6 w-6 rounded-full"/>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> ${escape_html(embed.author.name)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (embed.title) {
        $$renderer2.push("<!--[0-->");
        if (embed.url && safeHref(embed.url)) {
          $$renderer2.push(`<!--[0--><a${attr("href", safeHref(embed.url))} target="_blank" rel="noopener noreferrer" class="font-semibold text-blurple hover:underline">${escape_html(embed.title)}</a>`);
        } else {
          $$renderer2.push(`<!--[-1--><p class="font-semibold">${escape_html(embed.title)}</p>`);
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (embed.description) {
        $$renderer2.push(`<!--[0--><div class="prose prose-sm max-w-none break-words dark:prose-invert prose-p:my-0">${html(renderMarkdown(resolveMentions(embed.description, refs), [], { images: false }))}</div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (embed.fields?.length) {
        $$renderer2.push(`<!--[0--><div class="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3"><!--[-->`);
        const each_array_1 = ensure_array_like(embed.fields);
        for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
          let field = each_array_1[$$index];
          $$renderer2.push(`<div${attr_class(clsx(field.inline ? "" : "sm:col-span-3"))}><p class="text-sm font-semibold">${escape_html(field.name)}</p> <div class="prose prose-sm max-w-none break-words dark:prose-invert prose-p:my-0">${html(renderMarkdown(resolveMentions(field.value, refs), [], { images: false }))}</div></div>`);
        }
        $$renderer2.push(`<!--]--></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (embed.image && safeHref(embed.image)) {
        $$renderer2.push(`<!--[0--><img${attr("src", safeHref(embed.image))} alt="" class="mt-2 max-h-64 max-w-full rounded" loading="lazy"/>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (embed.footer?.text) {
        $$renderer2.push(`<!--[0--><p class="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">`);
        if (safeHref(embed.footer.iconURL ?? "")) {
          $$renderer2.push(`<!--[0--><img${attr("src", safeHref(embed.footer.iconURL))} alt="" class="h-4 w-4 rounded-full"/>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> ${escape_html(embed.footer.text)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div> `);
      if (embed.thumbnail && safeHref(embed.thumbnail)) {
        $$renderer2.push(`<!--[0--><img${attr("src", safeHref(embed.thumbnail))} alt="" class="h-16 w-16 shrink-0 rounded object-cover" loading="lazy"/>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (message.components?.length) {
      $$renderer2.push(`<!--[0--><div class="mt-1 flex flex-col gap-1" data-testid="components">`);
      Components($$renderer2, {
        items: message.components,
        refs,
        attachments: message.attachments
      });
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (message.attachments?.length) {
      $$renderer2.push(`<!--[0--><div class="mt-1 flex flex-wrap gap-2"><!--[-->`);
      const each_array_2 = ensure_array_like(message.attachments);
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let a = each_array_2[$$index_2];
        if (isImage(a)) {
          $$renderer2.push(`<!--[0--><a${attr("href", safeHref(a.url))} target="_blank" rel="noopener noreferrer"><img${attr("src", safeHref(a.url))}${attr("alt", a.name)} class="max-h-64 max-w-xs rounded" loading="lazy"/></a>`);
        } else {
          $$renderer2.push(`<!--[-1--><div class="flex items-center gap-2 rounded border border-gray-200 bg-gray-100 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"><i class="fa-solid fa-file text-gray-500 dark:text-slate-400"></i> `);
          if (a.expired || !safeHref(a.url)) {
            $$renderer2.push(`<!--[0--><span>${escape_html(a.name)}</span> <span class="text-xs text-gray-500 dark:text-slate-400">(link expired)</span>`);
          } else {
            $$renderer2.push(`<!--[-1--><a${attr("href", safeHref(a.url))} target="_blank" rel="noopener noreferrer" class="text-blurple hover:underline">${escape_html(a.name)}</a>`);
          }
          $$renderer2.push(`<!--]--> <span class="text-xs text-gray-500 dark:text-slate-400">${escape_html(formatBytes(a.size))}</span></div>`);
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></article>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { data } = $$props;
    data.guild.id;
    let ticket = data.ticket;
    let messages = data.page.messages ?? [];
    let older = data.page.next ?? null;
    const refs = {
      users: addAuthors({ ...data.ticket.users ?? {}, ...data.page.users ?? {} }, data.page.messages),
      roles: data.page.roles ?? {},
      channels: data.page.channels ?? {}
    };
    let draft = "";
    let anonymous = false;
    const permissions = derived(() => ticket.permissions ?? {});
    const canReply = derived(() => ticket.open && permissions().canReply);
    const dateFormat = new Intl.DateTimeFormat("default", { dateStyle: "medium", timeStyle: "short" });
    const backHref = `/${store_get($$store_subs ??= {}, "$page", page).params.guild}/tickets`;
    const grouped = (i) => {
      if (i === 0) return false;
      const a = messages[i - 1];
      const b = messages[i];
      return a.author?.id === b.author?.id && new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() < 5 * 60 * 1e3;
    };
    head("3j0gp6", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>#${escape_html(ticket.number)} ${escape_html(ticket.topic ?? "")} - ${escape_html(data.guild.name)}</title>`);
      });
    });
    $$renderer2.push(`<div class="mx-auto flex max-w-6xl flex-col gap-6 px-4 lg:flex-row"><section class="flex min-w-0 grow flex-col overflow-hidden rounded-xl bg-white shadow-sm dark:bg-slate-700"><header class="flex flex-wrap items-center gap-3 border-b border-gray-200 p-5 dark:border-slate-600"><a${attr("href", backHref)} class="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 transition duration-300 hover:bg-blurple hover:text-white dark:bg-slate-800 dark:text-slate-400" aria-label="Back to tickets"><i class="fa-solid fa-arrow-left"></i></a> <h1 class="min-w-0 grow truncate text-2xl font-bold"><span class="text-gray-500 dark:text-slate-400">#${escape_html(ticket.number)}</span> ${escape_html(ticket.topic || ticket.category?.name || "Ticket")}</h1> <span${attr_class(`rounded-full px-3 py-0.5 text-xs font-semibold ${ticket.open ? "bg-green-500/15 text-green-700 dark:text-green-400" : "bg-gray-300 text-gray-700 dark:bg-slate-600 dark:text-slate-200"}`)} data-testid="ticket-status">${escape_html(ticket.open ? "Open" : "Closed")}</span> `);
    if (ticket.open) {
      $$renderer2.push(`<!--[0--><span class="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400" title="Live updates"><span${attr_class(`h-2 w-2 rounded-full ${"bg-gray-400"}`)}></span> `);
      {
        $$renderer2.push(`<!--[-1-->${escape_html("Connecting…")}`);
      }
      $$renderer2.push(`<!--]--></span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></header> <div class="max-h-[65vh] min-h-64 overflow-y-auto bg-white pb-4 dark:bg-slate-700" aria-label="Messages" role="log">`);
    if (older) {
      $$renderer2.push(`<!--[0--><div class="p-2 text-center"><button type="button" class="text-sm text-blurple hover:underline">Load earlier messages</button></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (messages.length === 0) {
      $$renderer2.push(`<!--[0--><p class="p-8 text-center text-gray-500 dark:text-slate-400">No messages yet.</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <!--[-->`);
    const each_array = ensure_array_like(messages);
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      let message = each_array[i];
      Message($$renderer2, { message, refs, grouped: grouped(i) });
    }
    $$renderer2.push(`<!--]--></div> `);
    if (canReply()) {
      $$renderer2.push(`<!--[0--><form class="border-t border-gray-200 p-4 dark:border-slate-600"><label for="reply" class="sr-only">Reply</label> <textarea id="reply" rows="3"${attr("maxlength", MAX_MESSAGE_LENGTH)} placeholder="Reply in the ticket channel… (Ctrl+Enter to send)" class="input form-input w-full resize-y">`);
      const $$body = escape_html(draft);
      if ($$body) {
        $$renderer2.push(`${$$body}`);
      }
      $$renderer2.push(`</textarea> <div class="mt-2 flex flex-wrap items-center gap-3"><span class="text-xs text-gray-500 dark:text-slate-400">${escape_html(draft.length)}/${escape_html(MAX_MESSAGE_LENGTH)}</span> `);
      if (permissions().canReplyAnonymously) {
        $$renderer2.push(`<!--[0--><label for="anonymous" class="text-sm"><input type="checkbox" id="anonymous" class="form-checkbox mr-1"${attr("checked", anonymous, true)}/> Send anonymously <span class="text-xs text-gray-500 dark:text-slate-400">(as "Staff")</span></label>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <button type="submit"${attr("disabled", !draft.trim(), true)} class="ml-auto rounded-lg bg-blurple px-5 py-2 font-medium text-white transition duration-300 hover:bg-blurple/80 disabled:cursor-not-allowed disabled:opacity-60">`);
      {
        $$renderer2.push(`<!--[-1--><i class="fa-solid fa-paper-plane"></i> Send`);
      }
      $$renderer2.push(`<!--]--></button></div></form>`);
    } else if (!ticket.open) {
      $$renderer2.push(`<!--[1--><p class="border-t border-gray-200 bg-gray-100 p-4 text-center text-sm text-gray-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400">This ticket is closed${escape_html(ticket.closedAt ? ` (${dateFormat.format(new Date(ticket.closedAt))})` : "")}. This is the archived transcript.</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></section> <aside class="flex w-full shrink-0 flex-col gap-6 lg:w-80"><div class="rounded-xl bg-white p-5 text-sm shadow-sm dark:bg-slate-700"><h2 class="mb-3 text-xl font-bold"><i class="fa-solid fa-circle-info mr-1 text-blurple"></i> Details</h2> <dl class="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2"><dt class="text-gray-500 dark:text-slate-400">Category</dt> <dd>${escape_html(ticket.category?.emoji ?? "")} ${escape_html(ticket.category?.name ?? "Deleted")}</dd> <dt class="text-gray-500 dark:text-slate-400">Opened by</dt> <dd>${escape_html(displayName(refs.users[ticket.createdById]))}</dd> `);
    if (ticket.claimedById) {
      $$renderer2.push(`<!--[0--><dt class="text-gray-500 dark:text-slate-400">Claimed by</dt> <dd>${escape_html(displayName(refs.users[ticket.claimedById]))}</dd>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <dt class="text-gray-500 dark:text-slate-400">Opened</dt> <dd>${escape_html(dateFormat.format(new Date(ticket.createdAt)))}</dd> `);
    if (ticket.closedAt) {
      $$renderer2.push(`<!--[0--><dt class="text-gray-500 dark:text-slate-400">Closed</dt> <dd>${escape_html(dateFormat.format(new Date(ticket.closedAt)))}</dd>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (ticket.closedById) {
      $$renderer2.push(`<!--[0--><dt class="text-gray-500 dark:text-slate-400">Closed by</dt> <dd>${escape_html(displayName(refs.users[ticket.closedById]))}</dd>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (ticket.closedReason) {
      $$renderer2.push(`<!--[0--><dt class="text-gray-500 dark:text-slate-400">Reason</dt> <dd class="whitespace-pre-wrap break-words">${escape_html(ticket.closedReason)}</dd>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></dl></div> `);
    if (ticket.questionAnswers?.length) {
      $$renderer2.push(`<!--[0--><div class="rounded-xl bg-white p-5 text-sm shadow-sm dark:bg-slate-700"><h2 class="mb-3 text-xl font-bold"><i class="fa-solid fa-clipboard-question mr-1 text-blurple"></i> Answers</h2> <dl class="flex flex-col gap-2"><!--[-->`);
      const each_array_1 = ensure_array_like(ticket.questionAnswers);
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let answer = each_array_1[$$index_1];
        $$renderer2.push(`<div><dt class="text-gray-500 dark:text-slate-400">${escape_html(answer.label ?? answer.question?.label)}</dt> <dd class="whitespace-pre-wrap break-words">${escape_html(answer.value || "—")}</dd></div>`);
      }
      $$renderer2.push(`<!--]--></dl></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (ticket.feedback) {
      $$renderer2.push(`<!--[0--><div class="rounded-xl bg-white p-5 text-sm shadow-sm dark:bg-slate-700"><h2 class="mb-3 text-xl font-bold"><i class="fa-solid fa-star mr-1 text-blurple"></i> Feedback</h2> <p${attr("aria-label", `Rating ${stringify(ticket.feedback.rating)} out of 5`)}>${escape_html("★".repeat(ticket.feedback.rating))}${escape_html("☆".repeat(5 - ticket.feedback.rating))}</p> `);
      if (ticket.feedback.comment) {
        $$renderer2.push(`<!--[0--><p class="mt-1 whitespace-pre-wrap">${escape_html(ticket.feedback.comment)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (ticket.open && permissions().canClose) {
      $$renderer2.push(`<!--[0--><div class="rounded-xl bg-white p-5 text-sm shadow-sm dark:bg-slate-700">`);
      {
        $$renderer2.push(`<!--[-1--><button type="button" class="w-full rounded-xl bg-red-300 px-4 py-3 font-semibold shadow-sm transition duration-300 hover:bg-red-500 hover:text-white dark:bg-red-500/20 dark:hover:bg-red-500"><i class="fa-solid fa-lock mr-1"></i> Close ticket…</button>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></aside></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte.js-CLZ1BncM.js.map
