import { ag as head, ad as ensure_array_like, af as stringify, ah as attr, a9 as escape_html, a7 as attr_class, ae as attr_style, S as derived } from '../../../../../chunks/index.js-NLYGLmrE.js';
import { T as ToastContainer, B as BootstrapToast } from '../../../../../chunks/FlatToast.svelte_svelte_type_style_lang.js-BxOETpF7.js';
import { P as PageHeader } from '../../../../../chunks/PageHeader.js-CLYihpZU.js';
import { H as Hint } from '../../../../../chunks/Hint.js-B3ipMhPI.js';
import '../../../../../chunks/uneval.js-7Jtky0YJ.js';
import '../../../../../chunks/index2.js-DH9RKYtd.js';

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;
const MAX_QUESTION = 250;
const MAX_OPTION = 80;
const HOUR = 60 * 60 * 1e3;
const DURATIONS = [
  ["", "Until someone closes it"],
  [10 * 60 * 1e3, "10 minutes"],
  [HOUR, "1 hour"],
  [4 * HOUR, "4 hours"],
  [12 * HOUR, "12 hours"],
  [24 * HOUR, "1 day"],
  [3 * 24 * HOUR, "3 days"],
  [7 * 24 * HOUR, "1 week"],
  [14 * 24 * HOUR, "2 weeks"],
  [30 * 24 * HOUR, "30 days"]
];
const emptyPoll = () => ({
  channel: "",
  duration: "",
  maxChoices: 1,
  options: ["", ""],
  privacy: "",
  question: "",
  results: ""
});
const share = (poll, option) => poll.voters && option.votes ? Math.round(option.votes / poll.voters * 100) : 0;
function PollCard($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { poll } = $$props;
    let loading = false;
    const when = (date) => new Date(date).toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" });
    const visible = derived(() => poll.options.every((option) => option.votes !== null));
    $$renderer2.push(`<article class="rounded-xl bg-white p-4 shadow-sm dark:bg-slate-700"${attr("aria-label", poll.question)}><header class="mb-3"><div class="flex flex-wrap items-start gap-2"><h3 class="min-w-0 flex-1 break-words text-lg font-semibold">${escape_html(poll.question)}</h3> <span${attr_class(`rounded-full px-2 py-0.5 text-xs font-semibold ${poll.closedAt ? "bg-gray-500/15 text-gray-600 dark:text-slate-300" : "bg-green-500/15 text-green-700 dark:text-green-400"}`)}>${escape_html(poll.closedAt ? "Closed" : "Open")}</span> <span class="rounded-full bg-blurple/15 px-2 py-0.5 text-xs font-semibold text-blurple dark:text-indigo-300"><i${attr_class(`fa-solid ${poll.anonymous ? "fa-user-secret" : "fa-users"}`)}></i> ${escape_html(poll.anonymous ? "Anonymous" : "Named")}</span></div> <p class="text-sm text-gray-500 dark:text-slate-400">${escape_html(poll.channel.name ? `#${poll.channel.name}` : "Deleted channel")} `);
    if (poll.createdBy) {
      $$renderer2.push(`<!--[0-->· by ${escape_html(poll.createdBy.displayName ?? poll.createdBy.id)}`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> · ${escape_html(when(poll.createdAt))} `);
    if (poll.closedAt) {
      $$renderer2.push(`<!--[0-->· closed ${escape_html(when(poll.closedAt))}`);
    } else if (poll.closesAt) {
      $$renderer2.push(`<!--[1-->· closes ${escape_html(when(poll.closesAt))}`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></p></header> <ul class="flex flex-col gap-2"><!--[-->`);
    const each_array = ensure_array_like(poll.options);
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      let option = each_array[i];
      $$renderer2.push(`<li><div class="flex justify-between gap-4 text-sm"><span class="min-w-0 break-words font-medium">${escape_html(option.label)}</span> `);
      if (visible()) {
        $$renderer2.push(`<!--[0--><span class="shrink-0 text-gray-500 dark:text-slate-400">${escape_html(share(poll, option))}% (${escape_html(option.votes)})</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div> `);
      if (visible()) {
        $$renderer2.push(`<!--[0--><div class="mt-1 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-800"><div class="h-full rounded-full bg-blurple"${attr_style("", { width: `${stringify(share(poll, option))}%` })}></div></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></li>`);
    }
    $$renderer2.push(`<!--]--></ul> <p class="mt-3 text-sm text-gray-500 dark:text-slate-400">${escape_html(poll.voters)}
		${escape_html(poll.voters === 1 ? "member" : "members")} voted. `);
    if (poll.maxChoices > 1) {
      $$renderer2.push(`<!--[0-->Up to ${escape_html(poll.maxChoices)} choices each.`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (!visible()) {
      $$renderer2.push(`<!--[0-->Results are shown when the poll closes.`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></p> <footer class="mt-3 flex flex-wrap items-center gap-2 text-sm font-medium">`);
    {
      $$renderer2.push("<!--[-1-->");
      if (poll.url) {
        $$renderer2.push(`<!--[0--><a${attr("href", poll.url)} target="_blank" rel="noopener noreferrer" class="mr-auto text-blurple hover:underline dark:text-indigo-300">View in Discord</a>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (!poll.anonymous && visible()) {
        $$renderer2.push(`<!--[0--><button type="button"${attr("disabled", loading, true)} class="rounded-lg bg-gray-100 px-3 py-1.5 transition hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-600">${escape_html("See who voted")}</button>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (!poll.closedAt) {
        $$renderer2.push(`<!--[0--><button type="button" class="rounded-lg bg-gray-100 px-3 py-1.5 transition hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-600">Close</button>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <button type="button" class="rounded-lg bg-red-300 px-3 py-1.5 transition hover:bg-red-500 hover:text-white dark:bg-red-500/75 dark:hover:bg-red-500">Delete</button>`);
    }
    $$renderer2.push(`<!--]--></footer></article>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data } = $$props;
    const url = `/api/admin/guilds/${data.guild.id}/polls`;
    let polls = data.page.polls;
    let next = data.page.next;
    let form = emptyPoll();
    let loading = false;
    head("1jsn10o", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Polls - ${escape_html(data.guild?.name ?? "Discord Tickets")}</title>`);
      });
    });
    $$renderer2.push(`<div class="mx-auto max-w-5xl">`);
    PageHeader($$renderer2, {
      title: "Polls",
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->Ask your server a question. Staff can also use <span class="font-mono">/poll create</span> in Discord.`);
      }
    });
    $$renderer2.push(`<!----></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="mx-auto flex max-w-5xl flex-col-reverse gap-8 pb-12 lg:flex-row lg:items-start"><section class="flex w-full min-w-0 flex-col gap-4" aria-label="Polls">`);
    const each_array = ensure_array_like(polls);
    if (each_array.length !== 0) {
      $$renderer2.push("<!--[-->");
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let poll = each_array[i];
        PollCard($$renderer2, {
          poll,
          url: `${url}/${stringify(poll.id)}`
        });
      }
    } else {
      $$renderer2.push(`<!--[!--><p class="rounded-xl bg-white p-6 text-center text-gray-500 shadow-sm dark:bg-slate-700 dark:text-slate-400">No polls yet.</p>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (next) {
      $$renderer2.push(`<!--[0--><button type="button"${attr("disabled", loading, true)} class="font-medium text-blurple hover:underline dark:text-indigo-300">Older polls</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></section> <form class="flex w-full min-w-0 flex-col gap-5 rounded-xl bg-white p-5 shadow-sm dark:bg-slate-700" aria-labelledby="new-poll"><h2 id="new-poll" class="text-xl font-bold">New poll</h2> <label class="font-medium">Question <input type="text" class="input form-input" required=""${attr("maxlength", MAX_QUESTION)}${attr("value", form.question)}/></label> <fieldset><legend class="font-medium">Options</legend> <!--[-->`);
    const each_array_1 = ensure_array_like(Array(form.options.length).keys());
    for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
      let i = each_array_1[$$index_1];
      $$renderer2.push(`<div class="flex items-center gap-2"><input type="text" class="input form-input"${attr("aria-label", `Option ${stringify(i + 1)}`)}${attr("placeholder", `Option ${stringify(i + 1)}`)}${attr("required", i < MIN_OPTIONS, true)}${attr("maxlength", MAX_OPTION)}${attr("value", form.options[i])}/> `);
      if (form.options.length > MIN_OPTIONS) {
        $$renderer2.push(`<!--[0--><button type="button"${attr("aria-label", `Remove option ${stringify(i + 1)}`)} class="px-2 text-gray-500 transition hover:text-red-500 dark:text-slate-400"><i class="fa-solid fa-xmark"></i></button>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (form.options.length < MAX_OPTIONS) {
      $$renderer2.push(`<!--[0--><button type="button" class="mt-1 text-sm font-medium text-blurple hover:underline dark:text-indigo-300"><i class="fa-solid fa-plus"></i> Add option</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></fieldset> <fieldset class="flex flex-col gap-2"><legend class="mb-1 font-medium">Who can see the votes?</legend> <label class="flex cursor-pointer gap-3 rounded-lg bg-gray-100 p-3 dark:bg-slate-800"><input type="radio" class="form-radio mt-1 text-blurple focus:ring-blurple" name="privacy" value="named" required=""${attr("checked", form.privacy === "named", true)}/> <span><span class="font-medium">Named</span> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->Everyone can see who voted for what.`);
      }
    });
    $$renderer2.push(`<!----></span></label> <label class="flex cursor-pointer gap-3 rounded-lg bg-gray-100 p-3 dark:bg-slate-800"><input type="radio" class="form-radio mt-1 text-blurple focus:ring-blurple" name="privacy" value="anonymous" required=""${attr("checked", form.privacy === "anonymous", true)}/> <span><span class="font-medium">Anonymous</span> `);
    Hint($$renderer2, {
      children: ($$renderer3) => {
        $$renderer3.push(`<!---->Votes and who made the poll are hidden from everyone, admins too. The bot keeps a
						private record for safety and legal reasons, which only the server's owner can export.`);
      }
    });
    $$renderer2.push(`<!----></span></label></fieldset> <label class="font-medium">Channel `);
    $$renderer2.select(
      {
        class: "input form-multiselect",
        required: true,
        value: form.channel
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "", disabled: true }, ($$renderer4) => {
          $$renderer4.push(`Choose a channel`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array_2 = ensure_array_like(data.channels);
        for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
          let channel = each_array_2[$$index_2];
          $$renderer3.option({ value: channel.id }, ($$renderer4) => {
            $$renderer4.push(`#${escape_html(channel.name)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(`</label> <label class="font-medium">Open for `);
    $$renderer2.select({ class: "input form-multiselect", value: form.duration }, ($$renderer3) => {
      $$renderer3.push(`<!--[-->`);
      const each_array_3 = ensure_array_like(DURATIONS);
      for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
        let [value, label] = each_array_3[$$index_3];
        $$renderer3.option({ value }, ($$renderer4) => {
          $$renderer4.push(`${escape_html(label)}`);
        });
      }
      $$renderer3.push(`<!--]-->`);
    });
    $$renderer2.push(`</label> <details><summary class="cursor-pointer font-medium">More options</summary> <div class="mt-3 flex flex-col gap-5"><label class="font-medium">Choices per member `);
    $$renderer2.select({ class: "input form-multiselect", value: form.maxChoices }, ($$renderer3) => {
      $$renderer3.push(`<!--[-->`);
      const each_array_4 = ensure_array_like(Array(form.options.length).keys());
      for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
        let i = each_array_4[$$index_4];
        $$renderer3.option({ value: i + 1 }, ($$renderer4) => {
          $$renderer4.push(`${escape_html(i === 0 ? "Only one" : `Up to ${i + 1}`)}`);
        });
      }
      $$renderer3.push(`<!--]-->`);
    });
    $$renderer2.push(`</label> <label class="font-medium">Show the results `);
    $$renderer2.select({ class: "input form-multiselect", value: form.results }, ($$renderer3) => {
      $$renderer3.option({ value: "" }, ($$renderer4) => {
        $$renderer4.push(`${escape_html("Default")}`);
      });
      $$renderer3.option({ value: "LIVE" }, ($$renderer4) => {
        $$renderer4.push(`While the poll is open`);
      });
      $$renderer3.option({ value: "CLOSED" }, ($$renderer4) => {
        $$renderer4.push(`When the poll closes`);
      });
    });
    $$renderer2.push(` `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></label></div></details> <button type="submit"${attr("disabled", loading, true)} class="rounded-lg bg-green-500 px-5 py-2 font-medium text-white transition duration-300 hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-60">`);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> Post poll</button></form></div> `);
    {
      let children = function($$renderer3, { data: toasted }) {
        BootstrapToast($$renderer3, { data: toasted });
      };
      ToastContainer($$renderer2, {
        duration: 3e3,
        theme: data.theme,
        children,
        $$slots: { default: true }
      });
    }
    $$renderer2.push(`<!---->`);
  });
}

export { _page as default };
//# sourceMappingURL=_page.svelte.js-BZzsuC1z.js.map
