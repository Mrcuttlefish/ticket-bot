import { a7 as attr_class } from './index.js-NLYGLmrE.js';

function Notice($$renderer, $$props) {
  let { kind = "success", children } = $$props;
  $$renderer.push(`<div role="status"${attr_class(`mb-4 flex items-center gap-3 rounded-xl border-2 px-4 py-3 ${kind === "warning" ? "border-orange-500/60 bg-orange-400/10 text-orange-700 dark:text-orange-300" : "border-green-500/60 bg-green-500/10 text-green-800 dark:text-green-300"}`)}><i${attr_class(`fa-solid ${kind === "warning" ? "fa-triangle-exclamation" : "fa-circle-check"} text-xl`)}></i> <div>`);
  children?.($$renderer);
  $$renderer.push(`<!----></div></div>`);
}

export { Notice as N };
//# sourceMappingURL=Notice.js-C7JIj7hC.js.map
