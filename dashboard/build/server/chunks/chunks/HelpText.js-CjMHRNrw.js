import { ad as ensure_array_like, a9 as escape_html } from './index.js-NLYGLmrE.js';
import { s as splitCode } from './settings.js-C4JQdWOg.js';

function HelpText($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { text } = $$props;
    $$renderer2.push(`<!--[-->`);
    const each_array = ensure_array_like(splitCode(text));
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let part = each_array[$$index];
      if (part.code) {
        $$renderer2.push(`<!--[0--><code class="rounded bg-gray-100 px-1 py-0.5 font-mono text-[0.9em] text-gray-700 dark:bg-slate-800 dark:text-slate-200">${escape_html(part.text)}</code>`);
      } else {
        $$renderer2.push(`<!--[-1-->${escape_html(part.text)}`);
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}

export { HelpText as H };
//# sourceMappingURL=HelpText.js-CjMHRNrw.js.map
