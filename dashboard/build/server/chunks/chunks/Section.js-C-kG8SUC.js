import { ah as attr, af as stringify, ak as bind_props, a7 as attr_class, a9 as escape_html } from './index.js-NLYGLmrE.js';

function Required($$renderer) {
  $$renderer.push(`<i class="fa-solid fa-asterisk cursor-help text-pink-600 dark:text-pink-400" title="Required"></i>`);
}
function Section($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      title,
      description = "",
      icon = "",
      id,
      advanced = false,
      open = false,
      children
    } = $$props;
    function heading($$renderer3) {
      $$renderer3.push(`<h2${attr("id", `${stringify(id)}-title`)} class="text-xl font-bold">`);
      if (icon) {
        $$renderer3.push(`<!--[0--><i${attr_class(`${stringify(icon)} mr-1 w-6 text-center text-blurple`)}></i>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> ${escape_html(title)}</h2> `);
      if (description) {
        $$renderer3.push(`<!--[0--><p class="text-sm text-gray-500 dark:text-slate-400">${escape_html(description)}</p>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]-->`);
    }
    if (advanced) {
      $$renderer2.push(`<!--[0--><details${attr("id", id)}${attr("open", open, true)} class="group/section scroll-mt-4 rounded-xl bg-white shadow-sm dark:bg-slate-700"><summary class="flex cursor-pointer select-none list-none items-center justify-between gap-4 rounded-xl p-5 [&amp;::-webkit-details-marker]:hidden"><div>`);
      heading($$renderer2);
      $$renderer2.push(`<!----></div> <i class="fa-solid fa-chevron-down text-gray-500 transition group-open/section:rotate-180 dark:text-slate-400"></i></summary> <div class="flex flex-col gap-6 px-5 pb-5">`);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div></details>`);
    } else {
      $$renderer2.push(`<!--[-1--><section${attr("id", id)} class="scroll-mt-4 rounded-xl bg-white p-5 shadow-sm dark:bg-slate-700"${attr("aria-labelledby", `${stringify(id)}-title`)}><header class="mb-4">`);
      heading($$renderer2);
      $$renderer2.push(`<!----></header> <div class="flex flex-col gap-6">`);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div></section>`);
    }
    $$renderer2.push(`<!--]-->`);
    bind_props($$props, { open });
  });
}

export { Required as R, Section as S };
//# sourceMappingURL=Section.js-C-kG8SUC.js.map
