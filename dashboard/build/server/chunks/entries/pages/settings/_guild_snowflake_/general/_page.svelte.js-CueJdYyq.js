import { ab as store_get, ac as unsubscribe_stores, ag as head, a9 as escape_html, aj as spread_props, ad as ensure_array_like, ah as attr, ae as attr_style, af as stringify, a7 as attr_class, ak as bind_props, S as derived, a8 as clsx } from '../../../../../chunks/index.js-NLYGLmrE.js';
import { p as page } from '../../../../../chunks/stores.js-CdA9t3Kh.js';
import { d as durationToInput, w as workingHoursToForm, n as normaliseHolidays, g as buttonRolesToForm, h as buttonsToForm, i as WEBHOOK_SECRET_MASK, U as UnsavedChanges, S as SectionNav, C as Check, F as Field, R as RoleSelect, e as SaveBar, W as WorkingHours, L as LOG_EVENTS, N as NORMAL_NOTICES, t as trackChanges, j as CUSTOM_BUTTONS, B as BUTTON_STYLES } from '../../../../../chunks/WorkingHours.js-DrB_3esP.js';
import '../../../_layout.server.js-DDT2zK6K.js';
import { S as Section } from '../../../../../chunks/Section.js-C-kG8SUC.js';
import { P as PageHeader } from '../../../../../chunks/PageHeader.js-CLYihpZU.js';
import { H as Hint } from '../../../../../chunks/Hint.js-B3ipMhPI.js';
import { G as GENERAL_SECTIONS } from '../../../../../chunks/settings.js-BFoa3yUK.js';
import { d as dashboardRolesToForm, P as PERMISSIONS } from '../../../../../chunks/permissions.js-Dc2ITe55.js';
import { c as canOpen } from '../../../../../chunks/pages.js-BkF1MJyG.js';
import '../../../../../chunks/uneval.js-7Jtky0YJ.js';
import '../../../../../chunks/exports.js-CIIDrYLb.js';
import '../../../../../chunks/utils2.js-ejsMtG81.js';
import '../../../../../chunks/utils.js--kR9Fcle.js';
import '../../../../../chunks/root.js-CICqcBMU.js';
import '../../../../../chunks/state.svelte.js-DSTqzqhW.js';
import '../../../../../chunks/HelpText.js-LJ-IrYwJ.js';
import '../../../../../index.js-BWs_vkER.js';
import '../../../../../chunks/server.js-DtCli5Nu.js';
import '../../../../../chunks/index2.js-DH9RKYtd.js';
import '../../../../../chunks/internal2.js-B0Ah-Uah.js';
import '../../../../../chunks/i18n.js-moWVPshl.js';

function ButtonCustomiser($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { value = void 0, access = void 0, roles = [] } = $$props;
    const input = "form-input w-full rounded-md border-transparent bg-gray-100 text-base shadow-sm focus:border-2 focus:border-blurple focus:bg-white focus:ring-0 dark:bg-slate-800";
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div class="grid grid-cols-1 gap-3"><!--[-->`);
      const each_array = ensure_array_like(CUSTOM_BUTTONS);
      for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
        let [name, title] = each_array[$$index_1];
        $$renderer3.push(`<fieldset class="grid grid-cols-1 items-center gap-2 sm:grid-cols-[8rem,minmax(0,1fr),6rem,10rem]"><legend class="sr-only">${escape_html(title)} button</legend> <span class="text-base font-medium">${escape_html(title)}</span> <input type="text"${attr_class(clsx(input))} maxlength="80" placeholder="Default label"${attr("aria-label", `${stringify(title)} button label`)}${attr("value", value[name].label)}/> <input type="text"${attr_class(clsx(input))} maxlength="64" placeholder="Emoji"${attr("aria-label", `${stringify(title)} button emoji`)}${attr("value", value[name].emoji)}/> `);
        $$renderer3.select(
          {
            class: input,
            "aria-label": `${stringify(title)} button colour`,
            value: value[name].style
          },
          ($$renderer4) => {
            $$renderer4.option({ value: "" }, ($$renderer5) => {
              $$renderer5.push(`Default colour`);
            });
            $$renderer4.push(`<!--[-->`);
            const each_array_1 = ensure_array_like(BUTTON_STYLES);
            for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
              let [style, label] = each_array_1[$$index];
              $$renderer4.option({ value: style }, ($$renderer5) => {
                $$renderer5.push(`${escape_html(label)}`);
              });
            }
            $$renderer4.push(`<!--]-->`);
          }
        );
        $$renderer3.push(` `);
        if (access) {
          $$renderer3.push(`<!--[0--><details class="sm:col-span-4"${attr("open", access[name].allow.length + access[name].deny.length > 0, true)}><summary class="cursor-pointer text-sm text-gray-500 dark:text-slate-400">Who can use it `);
          if (access[name].allow.length + access[name].deny.length > 0) {
            $$renderer3.push(`<!--[0--><span class="text-blurple">(limited)</span>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></summary> <div class="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2"><label class="text-sm font-medium">Only these roles (empty: anyone who could already) `);
          RoleSelect($$renderer3, {
            roles,
            size: "h-24",
            label: `${stringify(title)} button: only these roles`,
            get value() {
              return access[name].allow;
            },
            set value($$value) {
              access[name].allow = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label> <label class="text-sm font-medium">Not these roles `);
          RoleSelect($$renderer3, {
            roles,
            size: "h-24",
            label: `${stringify(title)} button: not these roles`,
            get value() {
              return access[name].deny;
            },
            set value($$value) {
              access[name].deny = $$value;
              $$settled = false;
            }
          });
          $$renderer3.push(`<!----></label></div></details>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></fieldset>`);
      }
      $$renderer3.push(`<!--]--></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    bind_props($$props, { value, access });
  });
}
function HolidayPicker($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { value = [] } = $$props;
    let date = "";
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const format = (d) => new Intl.DateTimeFormat("default", { dateStyle: "medium", timeZone: "UTC" }).format(/* @__PURE__ */ new Date(`${d}T00:00:00Z`));
    $$renderer2.push(`<div class="flex flex-col gap-2"><div class="flex items-center gap-2"><input type="date" aria-label="Holiday date" class="input form-input mt-0 grow"${attr("value", date)}/> <button type="button" class="rounded-lg px-3 py-1 font-medium text-green-600 transition duration-300 hover:bg-green-500/10 disabled:opacity-50 dark:text-green-400"${attr("disabled", !date, true)} aria-label="Add holiday"><i class="fa-solid fa-circle-plus"></i> Add</button></div> `);
    if (value.length > 0) {
      $$renderer2.push(`<!--[0--><ul class="flex flex-wrap gap-2" aria-label="Holidays"><!--[-->`);
      const each_array = ensure_array_like(value);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let d = each_array[$$index];
        $$renderer2.push(`<li${attr_class("flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm font-normal dark:bg-slate-800", void 0, { "opacity-50": d < today })}><time${attr("datetime", d)}>${escape_html(format(d))}</time> <button type="button" class="text-red-400 hover:text-red-600"${attr("aria-label", `Remove ${stringify(d)}`)}><i class="fa-solid fa-xmark"></i></button></li>`);
      }
      $$renderer2.push(`<!--]--></ul> `);
      if (value.some((d) => d < today)) {
        $$renderer2.push(`<!--[0--><button type="button" class="self-start text-sm text-gray-500 hover:underline dark:text-slate-400">Remove past dates</button>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    } else {
      $$renderer2.push(`<!--[-1--><p class="text-sm font-normal text-gray-500 dark:text-slate-400">No holidays set.</p>`);
    }
    $$renderer2.push(`<!--]--></div>`);
    bind_props($$props, { value });
  });
}
function DashboardAccess($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { roles, value = [], disabled = false } = $$props;
    const MAX = 25;
    const roleOf = (id) => roles.find((role) => role.id === id);
    const available = derived(() => roles.filter((role) => !value.some(({ id }) => id === role.id)));
    $$renderer2.push(`<div class="flex flex-col gap-4">`);
    const each_array = ensure_array_like(value);
    if (each_array.length !== 0) {
      $$renderer2.push("<!--[-->");
      for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
        let entry = each_array[$$index_1];
        const name = roleOf(entry.id)?.name ?? "Deleted role";
        $$renderer2.push(`<fieldset class="rounded-lg border border-gray-200 p-4 dark:border-slate-600"${attr("disabled", disabled, true)}><legend class="sr-only">What ${escape_html(name)} can do</legend> <div class="mb-3 flex items-center justify-between gap-4"><p class="font-semibold"${attr_style(roleOf(entry.id)?._style)}>@${escape_html(name)}</p> `);
        if (!disabled) {
          $$renderer2.push(`<!--[0--><button type="button" class="shrink-0 text-sm text-red-500 hover:underline"${attr("aria-label", `Remove ${stringify(name)}`)}>Remove</button>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div> <div class="grid grid-cols-1 gap-3 sm:grid-cols-2"><!--[-->`);
        const each_array_1 = ensure_array_like(PERMISSIONS);
        for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
          let permission = each_array_1[$$index];
          $$renderer2.push(`<label class="flex items-start gap-3 font-medium"><input type="checkbox" class="form-checkbox mt-1 disabled:opacity-60"${attr("value", permission.id)}${attr("checked", entry.permissions.includes(permission.id), true)}/> <span>${escape_html(permission.label)} `);
          Hint($$renderer2, {
            children: ($$renderer3) => {
              $$renderer3.push(`<!---->${escape_html(permission.hint)}`);
            }
          });
          $$renderer2.push(`<!----></span></label>`);
        }
        $$renderer2.push(`<!--]--></div> `);
        if (entry.permissions.length === 0) {
          $$renderer2.push(`<!--[0--><p class="mt-3 text-sm text-orange-600 dark:text-orange-400">Tick at least one thing this role can do.</p>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></fieldset>`);
      }
    } else {
      $$renderer2.push(`<!--[!--><p class="text-gray-500 dark:text-slate-400">No roles yet, so only members with Manage Server can use the dashboard.</p>`);
    }
    $$renderer2.push(`<!--]--> `);
    if (disabled) {
      $$renderer2.push("<!--[0-->");
      Hint($$renderer2, {
        children: ($$renderer3) => {
          $$renderer3.push(`<!---->Only members with Manage Server can change this.`);
        }
      });
    } else if (value.length < MAX) {
      $$renderer2.push(`<!--[1--><label class="font-medium">Add a role <select class="input form-multiselect font-normal">`);
      $$renderer2.option({ value: "" }, ($$renderer3) => {
        $$renderer3.push(`Choose a role…`);
      });
      $$renderer2.push(`<!--[-->`);
      const each_array_2 = ensure_array_like(available());
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let role = each_array_2[$$index_2];
        $$renderer2.option({ value: role.id, style: role._style }, ($$renderer3) => {
          $$renderer3.push(`${escape_html(role.unicodeEmoji || "")}
						${escape_html(role.name)}`);
        });
      }
      $$renderer2.push(`<!--]--></select></label>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
    bind_props($$props, { value });
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { data } = $$props;
    let tmp = data, settings = tmp.settings, channels = tmp.channels, locales = tmp.locales, roles = tmp.roles;
    channels = channels.filter((c) => c.type === 0);
    roles = roles.filter((r) => r.name !== "@everyone").sort((a, b) => b.rawPosition - a.rawPosition);
    roles.forEach((r) => {
      r._hexColor = r.color > 0 ? `#${r.color.toString(16).padStart(6, "0")}` : null;
      r._style = r._hexColor ? `color: ${r._hexColor}` : "";
    });
    settings.autoClose = durationToInput(settings.autoClose);
    settings.logChannel = settings.logChannel ?? "";
    settings.transcriptChannel = settings.transcriptChannel ?? "";
    settings.transcriptDm ??= false;
    settings.logExclude = [...settings.logExclude ?? []];
    settings.staleAfter = durationToInput(settings.staleAfter);
    settings.workingHours = workingHoursToForm(settings.workingHours);
    settings.holidays = normaliseHolidays(settings.holidays);
    settings.closeRequests ??= true;
    settings.ghostPing ??= false;
    settings.ticketNumberOffset ??= 0;
    settings.webhookUrl ??= "";
    let buttonAccess = buttonRolesToForm(settings.buttons);
    settings.buttons = buttonsToForm(settings.buttons);
    settings.dashboardRoles = dashboardRolesToForm(settings.dashboardRoles);
    const viaDashboardRole = data.guild?.viaDashboardRole === true;
    settings.moveRelease ??= false;
    settings.moveResend ??= false;
    settings.userLimit ??= 0;
    settings.anonymousPollNotice ??= "";
    settings.anonymousTicketNotice ??= "";
    let hadWebhookSecret = settings.webhookSecret === WEBHOOK_SECRET_MASK;
    let webhookSecret = "";
    let removeWebhookSecret = false;
    let autoTag = Array.isArray(settings.autoTag) ? "custom" : settings.autoTag;
    let autoTagChannels = Array.isArray(settings.autoTag) ? [...settings.autoTag] : [];
    let loading = false;
    let saved = false;
    let savedComponentsV2 = settings.componentsV2 === true;
    const changes = trackChanges(() => ({
      autoTag,
      autoTagChannels,
      buttonAccess,
      removeWebhookSecret,
      settings,
      webhookSecret
    }));
    const localeName = (locale) => {
      try {
        const name = new Intl.DisplayNames([locale], { type: "language" }).of(locale);
        return `${name} (${locale})`;
      } catch {
        return locale;
      }
    };
    const swatch = (colour) => {
      const text = String(colour ?? "").trim();
      if (/^blurple$/i.test(text)) return "#5865f2";
      return CSS.supports("color", text) ? text : "transparent";
    };
    const base = `/settings/${data.guild?.id ?? store_get($$store_subs ??= {}, "$page", page).params.guild}`;
    const section = Object.fromEntries(GENERAL_SECTIONS.map((s) => [s.id, s]));
    function channelSelect($$renderer3, field) {
      $$renderer3.select(
        {
          class: "input form-multiselect",
          disabled: viaDashboardRole,
          "aria-label": field === "logChannel" ? "Log channel" : "Transcript channel",
          value: settings[field]
        },
        ($$renderer4) => {
          $$renderer4.option({ value: "" }, ($$renderer5) => {
            $$renderer5.push(`None`);
          });
          $$renderer4.push(`<!--[-->`);
          const each_array = ensure_array_like(channels);
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let channel = each_array[$$index];
            $$renderer4.option({ value: channel.id }, ($$renderer5) => {
              $$renderer5.push(`#${escape_html(channel.name)}`);
            });
          }
          $$renderer4.push(`<!--]-->`);
        }
      );
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("1vhm1mm", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>General settings - ${escape_html(data.guild?.name ?? "Discord Tickets")}</title>`);
        });
      });
      UnsavedChanges($$renderer3, { modified: changes.modified });
      $$renderer3.push(`<!----> <div class="mx-auto max-w-5xl">`);
      PageHeader($$renderer3, {
        title: "General settings",
        help: `${base}/help`,
        children: ($$renderer4) => {
          $$renderer4.push(`<!---->These apply to the whole server. Each category can change some of them for itself.`);
        }
      });
      $$renderer3.push(`<!----> `);
      {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <div class="grid grid-cols-1 gap-8 lg:grid-cols-[13rem,minmax(0,1fr)]">`);
      SectionNav($$renderer3, { sections: GENERAL_SECTIONS });
      $$renderer3.push(`<!----> <form class="flex flex-col gap-6">`);
      Section($$renderer3, spread_props([
        section.tickets,
        {
          children: ($$renderer4) => {
            Check($$renderer4, {
              name: "general.closeRequests",
              get checked() {
                return settings.closeRequests;
              },
              set checked($$value) {
                settings.closeRequests = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "general.closeButton",
              get checked() {
                return settings.closeButton;
              },
              set checked($$value) {
                settings.closeButton = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "general.claimButton",
              get checked() {
                return settings.claimButton;
              },
              set checked($$value) {
                settings.claimButton = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "general.archive",
              get checked() {
                return settings.archive;
              },
              set checked($$value) {
                settings.archive = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "general.userLimit",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="number" min="0" max="100" step="1" class="input form-input"${attr("value", settings.userLimit)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "general.blocklist",
              group: true,
              children: ($$renderer5) => {
                RoleSelect($$renderer5, {
                  roles,
                  label: "Blocked roles",
                  get value() {
                    return settings.blocklist;
                  },
                  set value($$value) {
                    settings.blocklist = $$value;
                    $$settled = false;
                  }
                });
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "general.moveRelease",
              get checked() {
                return settings.moveRelease;
              },
              set checked($$value) {
                settings.moveRelease = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "general.moveResend",
              get checked() {
                return settings.moveResend;
              },
              set checked($$value) {
                settings.moveResend = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "general.ticketNumberOffset",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="number" min="0" max="1000000000" step="1" class="input form-input"${attr("value", settings.ticketNumberOffset)}/>`);
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.automation,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "general.staleAfter",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input" placeholder="Off. For example 2d"${attr("value", settings.staleAfter)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "general.autoClose",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input" placeholder="Off. For example 12h"${attr("value", settings.autoClose)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "general.ghostPing",
              get checked() {
                return settings.ghostPing;
              },
              set checked($$value) {
                settings.ghostPing = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section["working-hours"],
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "general.workingHours",
              group: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<div class="mt-2 flex flex-col gap-4">`);
                WorkingHours($$renderer5, {
                  get value() {
                    return settings.workingHours;
                  },
                  set value($$value) {
                    settings.workingHours = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----></div>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "general.holidays",
              group: true,
              children: ($$renderer5) => {
                HolidayPicker($$renderer5, {
                  get value() {
                    return settings.holidays;
                  },
                  set value($$value) {
                    settings.holidays = $$value;
                    $$settled = false;
                  }
                });
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.channels,
        {
          children: ($$renderer4) => {
            if (viaDashboardRole) {
              $$renderer4.push(`<!--[0--><p class="text-sm text-gray-500 dark:text-slate-400" data-testid="destinations-locked"><i class="fa-solid fa-lock mr-1"></i>Only members with Manage Server can change the log
						and transcript settings, because they decide where every ticket goes.</p>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            Field($$renderer4, {
              name: "general.logChannel",
              children: ($$renderer5) => {
                channelSelect($$renderer5, "logChannel");
              }
            });
            $$renderer4.push(`<!----> `);
            if (settings.logChannel) {
              $$renderer4.push("<!--[0-->");
              Field($$renderer4, {
                name: "general.logExclude",
                group: true,
                children: ($$renderer5) => {
                  $$renderer5.push(`<div class="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2"><!--[-->`);
                  const each_array_1 = ensure_array_like(LOG_EVENTS);
                  for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                    let [event, label] = each_array_1[$$index_1];
                    $$renderer5.push(`<label class="flex items-center gap-2 font-normal"><input type="checkbox" class="form-checkbox"${attr("disabled", viaDashboardRole, true)}${attr("checked", !settings.logExclude.includes(event), true)}/> ${escape_html(label)}</label>`);
                  }
                  $$renderer5.push(`<!--]--></div>`);
                }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            Field($$renderer4, {
              name: "general.transcriptChannel",
              children: ($$renderer5) => {
                channelSelect($$renderer5, "transcriptChannel");
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "general.transcriptDm",
              disabled: viaDashboardRole,
              get checked() {
                return settings.transcriptDm;
              },
              set checked($$value) {
                settings.transcriptDm = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> `);
            if (!settings.archive && (settings.transcriptChannel || settings.transcriptDm)) {
              $$renderer4.push(`<!--[0--><p class="text-sm text-orange-600 dark:text-orange-400" role="status"><i class="fa-solid fa-triangle-exclamation mr-1"></i>"Save messages" is off, so there
						are no transcripts to send.</p>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section["auto-replies"],
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "general.autoTag",
              children: ($$renderer5) => {
                $$renderer5.select(
                  {
                    class: "input form-multiselect block font-normal",
                    value: autoTag
                  },
                  ($$renderer6) => {
                    $$renderer6.option({ value: "custom" }, ($$renderer7) => {
                      $$renderer7.push(`Only in the channels I choose`);
                    });
                    $$renderer6.option({ value: "ticket" }, ($$renderer7) => {
                      $$renderer7.push(`In all tickets`);
                    });
                    $$renderer6.option({ value: "!ticket" }, ($$renderer7) => {
                      $$renderer7.push(`Everywhere except tickets`);
                    });
                    $$renderer6.option({ value: "all" }, ($$renderer7) => {
                      $$renderer7.push(`Everywhere`);
                    });
                  }
                );
              }
            });
            $$renderer4.push(`<!----> `);
            if (autoTag === "custom") {
              $$renderer4.push(`<!--[0--><div><p class="font-medium">Channels</p> `);
              RoleSelect($$renderer4, {
                roles: channels,
                prefix: "#",
                label: "Auto tag channels",
                get value() {
                  return autoTagChannels;
                },
                set value($$value) {
                  autoTagChannels = $$value;
                  $$settled = false;
                }
              });
              $$renderer4.push(`<!----> `);
              if (autoTagChannels.length === 0) {
                $$renderer4.push("<!--[0-->");
                Hint($$renderer4, {
                  children: ($$renderer5) => {
                    $$renderer5.push(`<!---->With no channels chosen, tags never reply automatically.`);
                  }
                });
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></div>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.anonymous,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "general.anonymousPollNotice",
              children: ($$renderer5) => {
                $$renderer5.push(`<textarea class="input form-input" rows="3" maxlength="500"${attr("placeholder", NORMAL_NOTICES.poll)}>`);
                const $$body = escape_html(settings.anonymousPollNotice);
                if ($$body) {
                  $$renderer5.push(`${$$body}`);
                }
                $$renderer5.push(`</textarea>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "general.anonymousTicketNotice",
              children: ($$renderer5) => {
                $$renderer5.push(`<textarea class="input form-input" rows="3" maxlength="1000"${attr("placeholder", NORMAL_NOTICES.ticket)}>`);
                const $$body_1 = escape_html(settings.anonymousTicketNotice);
                if ($$body_1) {
                  $$renderer5.push(`${$$body_1}`);
                }
                $$renderer5.push(`</textarea>`);
              }
            });
            $$renderer4.push(`<!---->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.appearance,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "general.locale",
              children: ($$renderer5) => {
                $$renderer5.select({ class: "input form-multiselect", value: settings.locale }, ($$renderer6) => {
                  $$renderer6.push(`<!--[-->`);
                  const each_array_2 = ensure_array_like(locales);
                  for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
                    let locale = each_array_2[$$index_2];
                    $$renderer6.option({ value: locale }, ($$renderer7) => {
                      $$renderer7.push(`${escape_html(localeName(locale))}`);
                    });
                  }
                  $$renderer6.push(`<!--]-->`);
                });
              }
            });
            $$renderer4.push(`<!----> <div class="grid grid-cols-1 gap-4 sm:grid-cols-3"><!--[-->`);
            const each_array_3 = ensure_array_like(["primaryColour", "successColour", "errorColour"]);
            for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
              let colour = each_array_3[$$index_3];
              Field($$renderer4, {
                name: `general.${stringify(colour)}`,
                children: ($$renderer5) => {
                  $$renderer5.push(`<div class="flex items-center gap-2"><span class="h-8 w-8 shrink-0 rounded-md border border-gray-300 dark:border-slate-600"${attr_style(`background-color: ${stringify(swatch(settings[colour]))}`)} aria-hidden="true"></span> <input type="text" class="input form-input"${attr("value", settings[colour])}/></div>`);
                }
              });
            }
            $$renderer4.push(`<!--]--></div> `);
            Field($$renderer4, {
              name: "general.footer",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="text" class="input form-input" maxlength="2048"${attr("value", settings.footer)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Check($$renderer4, {
              name: "general.componentsV2",
              get checked() {
                return settings.componentsV2;
              },
              set checked($$value) {
                settings.componentsV2 = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----> <p class="-mt-4 pl-9 text-sm" data-testid="layout-status">`);
            if (savedComponentsV2) {
              $$renderer4.push(`<!--[0--><span class="text-green-600 dark:text-green-400"><i class="fa-solid fa-circle-check"></i> On for this server.</span> New tickets and new panels use it. To switch a panel you already sent, `);
              if (canOpen(data.guild, "panels")) {
                $$renderer4.push(`<!--[0--><a${attr("href", `${base}/panels`)} class="text-blurple hover:underline">update it on the Panels page</a>.`);
              } else {
                $$renderer4.push(`<!--[-1-->update it on the Panels page.`);
              }
              $$renderer4.push(`<!--]-->`);
            } else {
              $$renderer4.push(`<!--[-1--><span class="text-gray-500 dark:text-slate-400">Off: the bot uses classic embeds.</span>`);
            }
            $$renderer4.push(`<!--]--></p>`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.dashboard,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "general.dashboardRoles",
              group: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<div class="mt-2">`);
                DashboardAccess($$renderer5, {
                  roles,
                  disabled: viaDashboardRole,
                  get value() {
                    return settings.dashboardRoles;
                  },
                  set value($$value) {
                    settings.dashboardRoles = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----></div>`);
              }
            });
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.buttons,
        {
          children: ($$renderer4) => {
            Field($$renderer4, {
              name: "general.buttons",
              group: true,
              children: ($$renderer5) => {
                $$renderer5.push(`<div class="mt-2">`);
                ButtonCustomiser($$renderer5, {
                  roles,
                  get value() {
                    return settings.buttons;
                  },
                  set value($$value) {
                    settings.buttons = $$value;
                    $$settled = false;
                  },
                  get access() {
                    return buttonAccess;
                  },
                  set access($$value) {
                    buttonAccess = $$value;
                    $$settled = false;
                  }
                });
                $$renderer5.push(`<!----></div>`);
              }
            });
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      Section($$renderer3, spread_props([
        section.webhook,
        {
          children: ($$renderer4) => {
            if (viaDashboardRole) {
              $$renderer4.push(`<!--[0--><p class="text-sm text-gray-500 dark:text-slate-400" data-testid="webhook-locked"><i class="fa-solid fa-lock mr-1"></i>Only members with Manage Server can change the
						webhook, because the bot sends it the details of every ticket.</p>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            Field($$renderer4, {
              name: "general.webhookUrl",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="url" inputmode="url"${attr("placeholder", viaDashboardRole ? "None" : "https://example.com/tickets")} autocomplete="off" class="input form-input"${attr("disabled", viaDashboardRole, true)}${attr("value", settings.webhookUrl)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            Field($$renderer4, {
              name: "general.webhookSecret",
              children: ($$renderer5) => {
                $$renderer5.push(`<input type="password" autocomplete="new-password"${attr("placeholder", hadWebhookSecret ? viaDashboardRole ? "Saved (hidden)" : "Saved (hidden). Type to replace it" : viaDashboardRole ? "None" : "Optional")}${attr("disabled", viaDashboardRole, true)} class="input form-input"${attr("value", webhookSecret)}/>`);
              }
            });
            $$renderer4.push(`<!----> `);
            if (hadWebhookSecret && !viaDashboardRole) {
              $$renderer4.push(`<!--[0--><label for="removeWebhookSecret" class="flex items-center gap-3 text-base"><input type="checkbox" id="removeWebhookSecret" class="form-checkbox m-0"${attr("checked", removeWebhookSecret, true)}/> Remove the saved secret</label>`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]-->`);
          },
          $$slots: { default: true }
        }
      ]));
      $$renderer3.push(`<!----> `);
      SaveBar($$renderer3, {
        modified: changes.modified,
        loading,
        saved
      });
      $$renderer3.push(`<!----></form></div></div>`);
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
//# sourceMappingURL=_page.svelte.js-CueJdYyq.js.map
