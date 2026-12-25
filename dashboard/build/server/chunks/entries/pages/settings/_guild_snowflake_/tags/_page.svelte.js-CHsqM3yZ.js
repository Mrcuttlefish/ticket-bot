import { ab as store_get, ac as unsubscribe_stores, ah as attr, ad as ensure_array_like, a9 as escape_html, a7 as attr_class, af as stringify, aa as getContext, ak as bind_props, S as derived } from '../../../../../chunks/index.js-NLYGLmrE.js';
import { p as page } from '../../../../../chunks/stores.js-C2P-deB0.js';
import { h as html, r as renderMarkdown } from '../../../../../chunks/markdown.js-BIjQnf0a.js';
import { R as Required } from '../../../../../chunks/Required.js-BUvC22z7.js';
import { T as ToastContainer, B as BootstrapToast } from '../../../../../chunks/FlatToast.svelte_svelte_type_style_lang.js-BxOETpF7.js';
import { t as tagsState } from '../../../../../chunks/state2.svelte.js-BsbCJPjv.js';
import '../../../../../chunks/uneval.js-7Jtky0YJ.js';
import '../../../../../chunks/url.js-DUsrn6y4.js';
import '../../../../../chunks/utils2.js-ejsMtG81.js';
import '../../../../../chunks/utils.js--kR9Fcle.js';
import '../../../../../chunks/root.js-CICqcBMU.js';
import '../../../../../chunks/exports.js-ttBjoXEq.js';
import '../../../../../chunks/state.svelte.js-BViFy3l_.js';
import '../../../../../chunks/index2.js-DH9RKYtd.js';

function TagInputs($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { tag = void 0 } = $$props;
    tag.matchType ??= "REGEX";
    tag.autoDm ??= false;
    const uid = derived(() => tag.id ?? "new");
    $$renderer2.push(`<div><label><span class="font-medium">Name</span> `);
    Required($$renderer2);
    $$renderer2.push(`<!----> <i class="fa-solid fa-circle-question cursor-help text-gray-500 dark:text-slate-400" title="The tag name - can contain UNICODE emoji (not emoji names)"></i> <input type="text" class="input form-input" required=""${attr("value", tag.name)}/></label></div> <div class="grid grid-cols-1 gap-2 sm:grid-cols-[10rem,1fr]"><label><span class="font-medium">Trigger type</span> `);
    $$renderer2.select({ class: "input form-multiselect", value: tag.matchType }, ($$renderer3) => {
      $$renderer3.option({ value: "REGEX" }, ($$renderer4) => {
        $$renderer4.push(`Regular expression`);
      });
      $$renderer3.option({ value: "WILDCARD" }, ($$renderer4) => {
        $$renderer4.push(`Wildcard`);
      });
    });
    $$renderer2.push(`</label> <label><span class="font-medium">Auto tag trigger</span> <i class="fa-solid fa-circle-question cursor-help text-gray-500 dark:text-slate-400"${attr("title", tag.matchType === "WILDCARD" ? "Optional. The whole message must match; * matches anything, e.g. how do i reset my *" : "Optional. A regular expression that triggers this tag when it matches part of a message")}></i> <input type="text" class="input form-input" maxlength="200"${attr("placeholder", tag.matchType === "WILDCARD" ? "e.g. how do i reset my *" : "e.g. reset.*password")}${attr("value", tag.regex)}/></label></div> <div><label${attr("for", `autoDm-${stringify(uid())}`)} class="font-medium">Send in a DM <input${attr("id", `autoDm-${stringify(uid())}`)} type="checkbox" class="form-checkbox"${attr("checked", tag.autoDm, true)}/> <span class="block text-sm font-normal text-gray-500 dark:text-slate-400">When the trigger matches, send the tag to the member privately instead of replying. If their
			DMs are closed, it replies.</span></label></div> <div><label class="font-medium"><span class="font-medium">Content</span> `);
    Required($$renderer2);
    $$renderer2.push(`<!----> <i class="fa-solid fa-circle-question cursor-help text-gray-500 dark:text-slate-400" title="The tag content"></i> <textarea class="input form-input h-24" maxlength="4096" required="">`);
    const $$body = escape_html(tag.content);
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea></label> `);
    if (tag.content) {
      $$renderer2.push(`<!--[0--><p class="text-sm font-medium">Preview</p> <div class="prose prose-slate block w-full break-words rounded-md bg-slate-100 p-3 font-mono text-sm shadow-sm dark:prose-invert prose-a:text-blurple dark:bg-slate-900">${html(renderMarkdown(tag.content.replace(/\n/g, "\n\n"), [
        [/{+\s?(user)?name\s?}+/gi, "@" + getContext("user").username]
      ]))}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
    bind_props($$props, { tag });
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { data } = $$props;
    `/api/admin/guilds/${store_get($$store_subs ??= {}, "$page", page).params.guild}/tags`;
    let { tags } = data;
    tagsState.tags = tags;
    let shown = tagsState.tags;
    let loading = false;
    let touch = {
      autoDm: false,
      content: null,
      matchType: "REGEX",
      name: null,
      regex: null
    };
    let expanded = null;
    let search = "";
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div class="mx-auto mb-6 max-w-5xl px-4"><h1 class="text-3xl font-bold">Tags</h1> <p class="text-gray-500 dark:text-slate-400">Saved responses staff can send with <span class="font-mono">/tag</span>. <a href="https://discordtickets.app/configuration/tags" target="_blank" rel="noopener noreferrer" class="text-blurple hover:underline">Documentation</a></p></div> `);
      {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <div class="m-2 mx-auto flex max-w-5xl flex-col-reverse gap-12 md:mt-8 lg:flex-row"><div class="w-full"><div class="grid grid-cols-1 gap-4"><div><input type="text" class="input form-input" placeholder="Search"${attr("value", search)}/></div> <!--[-->`);
      const each_array = ensure_array_like(shown);
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let tag = each_array[i];
        $$renderer3.push(`<div class="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-700"><span class="text-lg font-semibold">${escape_html(tag.name)}</span> `);
        if (tag.preventedCount) {
          $$renderer3.push(`<!--[0--><span class="ml-2 rounded-full bg-green-500/15 px-2 py-0.5 text-xs font-semibold text-green-700 dark:text-green-400" title="Members who saw this tag as a suggestion and didn't open a ticket">Prevented ${escape_html(tag.preventedCount)}
							${escape_html(tag.preventedCount === 1 ? "ticket" : "tickets")}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <p class="cursor-pointer select-none text-gray-500 transition duration-300 hover:text-blurple dark:text-slate-400 dark:hover:text-blurple"><i${attr_class(`fa-solid ${expanded === tag.id ? "fa-angle-up" : "fa-angle-down"} float-right text-xl`)}></i> <span class="text-sm">Click to ${escape_html(expanded === tag.id ? "collapse" : "expand")}</span></p> `);
        if (expanded === tag.id) {
          $$renderer3.push(`<!--[0--><div class="m-2"><form${attr("id", tag.id)}${attr("name", tag.name)}>`);
          TagInputs($$renderer3, {
            get tag() {
              return tagsState.tags[i];
            },
            set tag($$value) {
              tagsState.tags[i] = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></form> <div class="mt-4 flex flex-grow gap-4"><button type="button"${attr("disabled", loading, true)} class="flex-1 rounded-lg bg-red-300 p-2 px-5 font-medium transition duration-300 hover:bg-red-500 hover:text-white disabled:cursor-not-allowed dark:bg-red-500/75 dark:hover:bg-red-500 dark:hover:text-white">`);
          {
            $$renderer3.push(`<!--[-1--><i class="fa-solid fa-trash"></i>`);
          }
          $$renderer3.push(`<!--]--> Delete</button> <button type="submit"${attr("for", tag.id)}${attr("form", tag.id)}${attr("disabled", loading, true)} class="flex-1 rounded-lg bg-green-300 p-2 px-5 font-medium transition duration-300 hover:bg-green-500 hover:text-white disabled:cursor-not-allowed dark:bg-green-500/75 dark:hover:bg-green-500 dark:hover:text-white">`);
          {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> Save</button></div></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
      }
      $$renderer3.push(`<!--]--></div></div> <div class="w-full"><div class="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-700"><h3 class="text-center text-xl font-bold">Create a tag</h3> <form class="my-4 text-lg"><div class="grid grid-cols-1 gap-2">`);
      TagInputs($$renderer3, {
        get tag() {
          return touch;
        },
        set tag($$value) {
          touch = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> <button type="submit"${attr("disabled", loading, true)} class="mt-4 rounded-lg bg-green-300 p-2 px-5 font-medium transition duration-300 hover:bg-green-500 hover:text-white disabled:cursor-not-allowed dark:bg-green-500/75 dark:hover:bg-green-500 dark:hover:text-white">`);
      {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> Create</button></div></form></div></div></div> `);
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
//# sourceMappingURL=_page.svelte.js-CHsqM3yZ.js.map
