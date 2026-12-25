import { ah as attr, a9 as escape_html } from './index.js-NLYGLmrE.js';

function PageHeader($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { title, help = "", back, children, actions } = $$props;
    $$renderer2.push(`<header class="mb-6">`);
    if (back) {
      $$renderer2.push(`<!--[0--><a${attr("href", back.href)} class="text-sm text-gray-500 hover:text-blurple dark:text-slate-400"><i class="fa-solid fa-arrow-left"></i> ${escape_html(back.label)}</a>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="flex flex-wrap items-center justify-between gap-3"><h1 class="break-words text-3xl font-bold">${escape_html(title)}</h1> `);
    actions?.($$renderer2);
    $$renderer2.push(`<!----></div> <p class="text-gray-500 dark:text-slate-400">`);
    children?.($$renderer2);
    $$renderer2.push(`<!----> `);
    if (help) {
      $$renderer2.push(`<!--[0--><a${attr("href", help)} class="text-blurple hover:underline">Help</a>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></p></header>`);
  });
}

export { PageHeader as P };
//# sourceMappingURL=PageHeader.js-CLYihpZU.js.map
