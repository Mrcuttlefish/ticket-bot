import { ab as store_get, ac as unsubscribe_stores, ag as head, a9 as escape_html, ah as attr, ad as ensure_array_like, a7 as attr_class, aa as getContext, af as stringify, ak as bind_props, S as derived } from '../../../../../chunks/index.js-NLYGLmrE.js';
import { p as page } from '../../../../../chunks/stores.js-CdA9t3Kh.js';
import { h as html, r as renderMarkdown } from '../../../../../chunks/markdown.js-BIjQnf0a.js';
import { S as Section, R as Required } from '../../../../../chunks/Section.js-C-kG8SUC.js';
import { H as Hint } from '../../../../../chunks/Hint.js-B3ipMhPI.js';
import { P as PageHeader } from '../../../../../chunks/PageHeader.js-CLYihpZU.js';
import { T as ToastContainer, B as BootstrapToast } from '../../../../../chunks/FlatToast.svelte_svelte_type_style_lang.js-BxOETpF7.js';
import { t as tagsState } from '../../../../../chunks/state2.svelte.js-BsbCJPjv.js';
import '../../../../../chunks/uneval.js-7Jtky0YJ.js';
import '../../../../../chunks/exports.js-CIIDrYLb.js';
import '../../../../../chunks/utils2.js-ejsMtG81.js';
import '../../../../../chunks/utils.js--kR9Fcle.js';
import '../../../../../chunks/root.js-CICqcBMU.js';
import '../../../../../chunks/state.svelte.js-DSTqzqhW.js';
import '../../../../../chunks/index2.js-DH9RKYtd.js';

function TagInputs($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { tag = void 0 } = $$props;
    tag.matchType ??= "REGEX";
    tag.autoDm ??= false;
    const uid = derived(() => tag.id ?? "new");
    $$renderer2.push(`<div><label class="font-medium">Name `);
    Required($$renderer2);
    $$renderer2.push(`<!----> <input type="text" class="input form-input" required=""${attr("value", tag.name)}/></label> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->What staff pick after typing /tag, for example "refunds".`);
      }
    });
    $$renderer2.push(`<!----></div> <div><label class="font-medium">Content `);
    Required($$renderer2);
    $$renderer2.push(`<!----> <textarea class="input form-input h-24" maxlength="4096" required="">`);
    const $$body = escape_html(tag.content);
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea></label> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->The answer that is sent. Use **bold** and links like in Discord, and placeholders such as {user}.
		The Help page lists them all.`);
      }
    });
    $$renderer2.push(`<!----> `);
    if (tag.content) {
      $$renderer2.push(`<!--[0--><p class="mt-2 text-sm font-semibold">Preview</p> <div class="prose prose-slate block w-full max-w-none break-words rounded-md bg-slate-100 p-3 text-sm dark:prose-invert prose-a:text-blurple dark:bg-slate-900">${html(renderMarkdown(tag.content.replace(/\n/g, "\n\n"), [
        [
          /\{\s*(?:user|author)(?:\.name)?\s*\}/gi,
          "@" + getContext("user").username
        ]
      ]))}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <fieldset class="flex flex-col gap-4 rounded-lg border border-gray-200 p-4 dark:border-slate-600"><legend class="px-1 font-medium">Send automatically (optional)</legend> <div class="grid grid-cols-1 gap-4 sm:grid-cols-[14rem,minmax(0,1fr)]"><label class="font-medium">Trigger type `);
    $$renderer2.select({ class: "input form-multiselect", value: tag.matchType }, ($$renderer3) => {
      $$renderer3.option({ value: "WILDCARD" }, ($$renderer4) => {
        $$renderer4.push(`Simple (* means anything)`);
      });
      $$renderer3.option({ value: "REGEX" }, ($$renderer4) => {
        $$renderer4.push(`Advanced (regular expression)`);
      });
    });
    $$renderer2.push(`</label> <label class="font-medium">Trigger <input type="text" class="input form-input" maxlength="200"${attr("placeholder", tag.matchType === "WILDCARD" ? "*reset*password*" : "reset.*password")}${attr("value", tag.regex)}/></label></div> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        if (tag.matchType === "WILDCARD") {
          $$renderer3.push(`<!--[0-->The whole message has to match, so put * at both ends. For example *refund* matches any
			message with "refund" in it.`);
        } else {
          $$renderer3.push(`<!--[-1-->A regular expression that matches part of a message.`);
        }
        $$renderer3.push(`<!--]--> Leave the trigger empty if only staff should send this tag. Choose where tags reply in General settings,
		under Automatic replies.`);
      }
    });
    $$renderer2.push(`<!----> <div class="flex items-start gap-3"><input${attr("id", `autoDm-${stringify(uid())}`)} type="checkbox" class="form-checkbox m-0 mt-0.5"${attr("checked", tag.autoDm, true)}/> <div><label${attr("for", `autoDm-${stringify(uid())}`)} class="cursor-pointer font-medium">Send in a DM</label> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->Send the answer to the member privately instead of replying in the channel. If the member
				doesn't accept DMs, the bot replies in the channel.`);
      }
    });
    $$renderer2.push(`<!----></div></div></fieldset>`);
    bind_props($$props, { tag });
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { data } = $$props;
    const base = `/settings/${store_get($$store_subs ??= {}, "$page", page).params.guild}`;
    `/api/admin/guilds/${store_get($$store_subs ??= {}, "$page", page).params.guild}/tags`;
    let { tags } = data;
    tagsState.tags = tags;
    let shown = tagsState.tags;
    let loading = false;
    let touch = {
      autoDm: false,
      content: null,
      matchType: "WILDCARD",
      name: null,
      regex: null
    };
    let expanded = null;
    let search = "";
    let creating = tags.length === 0;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("1dqejed", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Tags - ${escape_html(data.guild?.name ?? "Discord Tickets")}</title>`);
        });
      });
      $$renderer3.push(`<div class="mx-auto max-w-5xl">`);
      {
        let actions = function($$renderer4) {
          if (!creating) {
            $$renderer4.push(`<!--[0--><button type="button" class="rounded-lg bg-blurple px-4 py-2 font-medium text-white transition duration-300 hover:bg-blurple/80"><i class="fa-solid fa-circle-plus mr-1"></i> Create a tag</button>`);
          } else {
            $$renderer4.push("<!--[-1-->");
          }
          $$renderer4.push(`<!--]-->`);
        };
        PageHeader($$renderer3, {
          title: "Tags",
          help: `${base}/help`,
          actions,
          children: ($$renderer4) => {
            $$renderer4.push(`<!---->Saved answers. Staff send them with <span class="font-mono">/tag</span>, and the bot can send
		them by itself when a message matches.`);
          }
        });
      }
      $$renderer3.push(`<!----> `);
      {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      if (creating) {
        $$renderer3.push(`<!--[0--><div class="mb-6">`);
        Section($$renderer3, {
          id: "create",
          title: "New tag",
          icon: "fa-solid fa-tag",
          children: ($$renderer4) => {
            $$renderer4.push(`<form class="flex flex-col gap-4">`);
            TagInputs($$renderer4, {
              get tag() {
                return touch;
              },
              set tag($$value) {
                touch = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> <div class="flex justify-end gap-3">`);
            if (tagsState.tags.length > 0) {
              $$renderer4.push(`<!--[0--><button type="button" class="rounded-lg px-5 py-2 font-medium transition duration-300 hover:bg-gray-200 dark:hover:bg-slate-600">Cancel</button>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> <button type="submit"${attr("disabled", loading, true)} class="rounded-lg bg-green-500 px-5 py-2 font-medium text-white transition duration-300 hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-60">`);
            {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> Create</button></div></form>`);
          },
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----></div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      if (tagsState.tags.length > 0) {
        $$renderer3.push(`<!--[0--><input type="search" class="input form-input mb-3 bg-white dark:bg-slate-700" placeholder="Search tags" aria-label="Search tags"${attr("value", search)}/> `);
        if (shown.length === 0) {
          $$renderer3.push(`<!--[0--><p class="py-4 text-center text-gray-500 dark:text-slate-400">No tags match your search.</p>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <div class="flex flex-col gap-3"><!--[-->`);
      const each_array = ensure_array_like(shown);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let tag = each_array[$$index];
        $$renderer3.push(`<div class="rounded-xl bg-white shadow-sm dark:bg-slate-700"><button type="button" class="flex w-full items-center justify-between gap-4 rounded-xl p-4 text-left"${attr("aria-expanded", expanded === tag.id)}><span class="min-w-0"><span class="flex flex-wrap items-center gap-2"><span class="text-lg font-semibold">${escape_html(tag.name)}</span> `);
        if (tag.regex) {
          $$renderer3.push(`<!--[0--><span class="rounded-full bg-blurple/10 px-2 py-0.5 text-xs font-semibold text-blurple dark:bg-blurple/30 dark:text-slate-200">Automatic</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (tag.preventedCount) {
          $$renderer3.push(`<!--[0--><span class="rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-semibold text-green-700 dark:text-green-400" title="Members who saw this tag as a suggestion and didn't open a ticket">Prevented ${escape_html(tag.preventedCount)}
									${escape_html(tag.preventedCount === 1 ? "ticket" : "tickets")}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></span> <span class="block truncate text-sm text-gray-500 dark:text-slate-400">${escape_html(tag.content)}</span></span> <i${attr_class(`fa-solid fa-chevron-down text-gray-500 transition dark:text-slate-400 ${expanded === tag.id ? "rotate-180" : ""}`)}></i></button> `);
        if (expanded === tag.id) {
          $$renderer3.push(`<!--[0--><form${attr("id", tag.id)} class="flex flex-col gap-4 px-4 pb-4">`);
          TagInputs($$renderer3, {
            get tag() {
              return tagsState.tags[tagsState.tags.findIndex((t) => t.id === tag.id)];
            },
            set tag($$value) {
              tagsState.tags[tagsState.tags.findIndex((t) => t.id === tag.id)] = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----> <div class="flex justify-between gap-3"><button type="button"${attr("disabled", loading, true)} class="rounded-lg px-4 py-2 font-medium text-red-600 transition duration-300 hover:bg-red-500/10 disabled:cursor-not-allowed dark:text-red-400"><i class="fa-solid fa-trash"></i> Delete</button> <button type="submit"${attr("disabled", loading, true)} class="rounded-lg bg-green-500 px-5 py-2 font-medium text-white transition duration-300 hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-60">`);
          {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> Save</button></div></form>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
      }
      $$renderer3.push(`<!--]--></div></div> `);
      {
        let children = function($$renderer4, { data: toasted }) {
          BootstrapToast($$renderer4, { data: toasted });
        };
        ToastContainer($$renderer3, {
          duration: 3e3,
          theme: data.theme,
          children,
          $$slots: { default: true }
        });
      }
      $$renderer3.push(`<!---->`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte.js-Dm5rCsCc.js.map
