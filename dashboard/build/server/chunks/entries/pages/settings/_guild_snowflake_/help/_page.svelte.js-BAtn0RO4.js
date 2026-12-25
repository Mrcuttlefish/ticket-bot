import { ab as store_get, ag as head, ah as attr, a9 as escape_html, ad as ensure_array_like, a7 as attr_class, af as stringify, ac as unsubscribe_stores, S as derived } from '../../../../../chunks/index.js-NLYGLmrE.js';
import { p as page } from '../../../../../chunks/stores.js-CdA9t3Kh.js';
import { P as PageHeader } from '../../../../../chunks/PageHeader.js-CLYihpZU.js';
import { H as HelpText } from '../../../../../chunks/HelpText.js-CjMHRNrw.js';
import { c as canOpen } from '../../../../../chunks/pages.js-BkF1MJyG.js';
import { P as PLACEHOLDER_GROUPS, a as searchDocs } from '../../../../../chunks/settings.js-C4JQdWOg.js';
import '../../../../../chunks/uneval.js-7Jtky0YJ.js';
import '../../../../../chunks/exports.js-CIIDrYLb.js';
import '../../../../../chunks/utils2.js-ejsMtG81.js';
import '../../../../../chunks/utils.js--kR9Fcle.js';
import '../../../../../chunks/root.js-CICqcBMU.js';
import '../../../../../chunks/state.svelte.js-DSTqzqhW.js';
import '../../../../../chunks/permissions.js-Dc2ITe55.js';

function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { data } = $$props;
    const base = `/settings/${store_get($$store_subs ??= {}, "$page", page).params.guild}`;
    let search = "";
    const results = derived(() => searchDocs(search));
    const searching = derived(() => search.trim() !== "");
    const categories = data.categories;
    const groups = derived(() => [
      {
        page: "general",
        title: "General settings",
        text: "For the whole server.",
        sections: results().general,
        href: (key) => `${base}/general#setting-${key}`
      },
      {
        page: "categories",
        title: "Category settings",
        text: categories.length === 1 ? `For ${categories[0].name}, your only category.` : "Each category has its own. Open one from the Categories page to change these.",
        sections: results().category,
        // with several categories there's no single place to link to
        href: (key) => categories.length === 1 ? `${base}/categories/${categories[0].id}#setting-${key}` : `${base}/categories`
      }
    ].filter((group) => canOpen(data.guild, group.page) && group.sections.length > 0));
    const count = derived(() => groups().flatMap((group) => group.sections).reduce((n, s) => n + s.settings.length, 0));
    const guides = [
      {
        pages: ["categories", "panels"],
        title: "Let members open tickets",
        steps: [
          [
            "Create a category",
            `${base}/categories/new`,
            "and choose the roles that will answer."
          ],
          [
            "Send a panel",
            `${base}/panels`,
            "to a channel members can see."
          ],
          ["", "", "Click the button on the panel yourself to try it."]
        ]
      },
      {
        pages: ["general"],
        title: "Keep a copy of closed tickets",
        steps: [
          [
            'Turn on "Save messages"',
            `${base}/general#setting-archive`,
            "in General settings."
          ],
          [
            "Choose a transcript channel",
            `${base}/general#setting-transcriptChannel`,
            "that only staff can see."
          ]
        ]
      },
      {
        pages: ["general"],
        title: "Close tickets nobody answers",
        steps: [
          [
            'Set "Remind after"',
            `${base}/general#setting-staleAfter`,
            "to a time such as 2d."
          ],
          [
            'Set "Close after"',
            `${base}/general#setting-autoClose`,
            "to a time such as 12h."
          ]
        ]
      },
      {
        pages: ["tags", "general"],
        title: "Answer common questions automatically",
        steps: [
          [
            "Create a tag",
            `${base}/tags`,
            "with the answer and a trigger."
          ],
          [
            "Choose where tags reply",
            `${base}/general#setting-autoTag`,
            "in General settings."
          ]
        ]
      }
    ].filter((guide) => guide.pages.every((id) => canOpen(data.guild, id)));
    head("6fy2sn", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Help - ${escape_html(data.guild?.name ?? "Discord Tickets")}</title>`);
      });
    });
    $$renderer2.push(`<div class="mx-auto max-w-5xl">`);
    PageHeader($$renderer2, {
      title: "Help",
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->What every setting does. Click a setting's name to change it.`);
      }
    });
    $$renderer2.push(`<!----> <label class="sr-only" for="help-search">Search settings</label> <input id="help-search" type="search" class="input form-input mb-1 bg-white text-lg dark:bg-slate-700" placeholder="Search, for example: transcript"${attr("value", search)}/> <p class="mb-6 h-5 text-sm text-gray-500 dark:text-slate-400" role="status">`);
    if (searching()) {
      $$renderer2.push(`<!--[0-->${escape_html(count() === 0 ? "Nothing found. Try a shorter or different word." : `${count()} setting${count() === 1 ? "" : "s"} found`)}`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></p> `);
    if (!searching()) {
      $$renderer2.push("<!--[0-->");
      if (guides.length > 0) {
        $$renderer2.push(`<!--[0--><h2 class="mb-3 text-2xl font-bold">How do I…</h2>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div class="mb-8 grid grid-cols-1 gap-3 md:grid-cols-2"><!--[-->`);
      const each_array = ensure_array_like(guides);
      for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
        let guide = each_array[$$index_1];
        $$renderer2.push(`<section class="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-700"><h3 class="mb-2 font-bold">${escape_html(guide.title)}</h3> <ol class="list-decimal space-y-1 pl-5 text-sm"><!--[-->`);
        const each_array_1 = ensure_array_like(guide.steps);
        for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
          let [link, href, text] = each_array_1[$$index];
          $$renderer2.push(`<li>`);
          if (link) {
            $$renderer2.push(`<!--[0--><a${attr("href", href)} class="text-blurple hover:underline">${escape_html(link)}</a>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--> ${escape_html(text)}</li>`);
        }
        $$renderer2.push(`<!--]--></ol></section>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <!--[-->`);
    const each_array_2 = ensure_array_like(groups());
    for (let $$index_5 = 0, $$length = each_array_2.length; $$index_5 < $$length; $$index_5++) {
      let group = each_array_2[$$index_5];
      $$renderer2.push(`<h2 class="text-2xl font-bold">${escape_html(group.title)}</h2> <p class="mb-3 text-gray-500 dark:text-slate-400">${escape_html(group.text)}</p> <div class="mb-8 flex flex-col gap-3"><!--[-->`);
      const each_array_3 = ensure_array_like(group.sections);
      for (let $$index_4 = 0, $$length2 = each_array_3.length; $$index_4 < $$length2; $$index_4++) {
        let section = each_array_3[$$index_4];
        $$renderer2.push(`<section class="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-700"><h3 class="mb-3 text-lg font-bold"><i${attr_class(`${stringify(section.icon)} mr-1 w-6 text-center text-blurple`)}></i> ${escape_html(section.title)}</h3> <dl class="flex flex-col gap-4"><!--[-->`);
        const each_array_4 = ensure_array_like(section.settings);
        for (let $$index_3 = 0, $$length3 = each_array_4.length; $$index_3 < $$length3; $$index_3++) {
          let setting = each_array_4[$$index_3];
          $$renderer2.push(`<div class="grid grid-cols-1 gap-x-6 gap-y-1 md:grid-cols-[14rem,minmax(0,1fr)]"><dt class="font-medium"><a${attr("href", group.href(setting.key))} class="hover:text-blurple hover:underline">${escape_html(setting.label)}</a></dt> <dd class="flex flex-col gap-1 text-sm"><p>`);
          HelpText($$renderer2, { text: setting.help });
          $$renderer2.push(`<!----></p> <!--[-->`);
          const each_array_5 = ensure_array_like(setting.more ?? []);
          for (let $$index_2 = 0, $$length4 = each_array_5.length; $$index_2 < $$length4; $$index_2++) {
            let text = each_array_5[$$index_2];
            $$renderer2.push(`<p class="text-gray-500 dark:text-slate-400">`);
            HelpText($$renderer2, { text });
            $$renderer2.push(`<!----></p>`);
          }
          $$renderer2.push(`<!--]--></dd></div>`);
        }
        $$renderer2.push(`<!--]--></dl></section>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (!searching()) {
      $$renderer2.push(`<!--[0--><h2 id="placeholders" class="scroll-mt-4 text-2xl font-bold">Placeholders</h2> <p class="mb-3 text-gray-500 dark:text-slate-400">Write these in a message and the bot swaps them for the real thing.</p> <div class="grid grid-cols-1 gap-3 md:grid-cols-2"><!--[-->`);
      const each_array_6 = ensure_array_like(PLACEHOLDER_GROUPS);
      for (let $$index_7 = 0, $$length = each_array_6.length; $$index_7 < $$length; $$index_7++) {
        let group = each_array_6[$$index_7];
        $$renderer2.push(`<section class="rounded-xl bg-white p-5 shadow-sm dark:bg-slate-700"><h3 class="mb-2 font-bold">${escape_html(group.title)}</h3> <dl class="grid grid-cols-[auto,minmax(0,1fr)] gap-x-4 gap-y-1 text-sm"><!--[-->`);
        const each_array_7 = ensure_array_like(group.items);
        for (let $$index_6 = 0, $$length2 = each_array_7.length; $$index_6 < $$length2; $$index_6++) {
          let [name, text] = each_array_7[$$index_6];
          $$renderer2.push(`<dt>`);
          HelpText($$renderer2, { text: `\`${stringify(name)}\`` });
          $$renderer2.push(`<!----></dt> <dd>`);
          HelpText($$renderer2, { text });
          $$renderer2.push(`<!----></dd>`);
        }
        $$renderer2.push(`<!--]--></dl></section>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte.js-BAtn0RO4.js.map
