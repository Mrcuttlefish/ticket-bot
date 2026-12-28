import { ad as ensure_array_like, ah as attr, af as stringify, a7 as attr_class, a9 as escape_html, ak as bind_props, a8 as clsx, S as derived } from './index.js-NLYGLmrE.js';
import { D as DOCS } from './settings.js-BFoa3yUK.js';
import { R as Required } from './Section.js-C-kG8SUC.js';
import { H as HelpText } from './HelpText.js-LJ-IrYwJ.js';
import './exports.js-CIIDrYLb.js';
import './utils2.js-ejsMtG81.js';
import './utils.js--kR9Fcle.js';
import './root.js-CICqcBMU.js';
import './state.svelte.js-DSTqzqhW.js';
import { m as ms } from '../entries/pages/_layout.server.js-DDT2zK6K.js';

function SectionNav($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { sections } = $$props;
    $$renderer2.push(`<nav aria-label="On this page" class="hidden lg:block"><ul class="sticky top-4 flex flex-col gap-0.5"><!--[-->`);
    const each_array = ensure_array_like(sections);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let section = each_array[$$index];
      $$renderer2.push(`<li><a${attr("href", `#${stringify(section.id)}`)} class="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"><i${attr_class(`${stringify(section.icon)} w-5 shrink-0 text-center text-gray-500 dark:text-slate-400`)}></i> ${escape_html(section.title)}</a></li>`);
    }
    $$renderer2.push(`<!--]--></ul></nav>`);
  });
}
function SaveBar($$renderer, $$props) {
  let { modified, loading, saved = false, label = "Save changes" } = $$props;
  $$renderer.push(`<div class="sticky bottom-0 z-10 -mx-2 mt-6 flex items-center justify-end gap-4 border-t border-gray-200 bg-gray-200/90 px-4 py-3 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90 sm:-mx-4"><p class="text-sm" role="status" aria-live="polite">`);
  if (loading) {
    $$renderer.push(`<!--[0-->Saving…`);
  } else if (modified) {
    $$renderer.push(`<!--[1--><span class="text-orange-600 dark:text-orange-400">You have unsaved changes</span>`);
  } else if (saved) {
    $$renderer.push(`<!--[2--><span class="text-green-600 dark:text-green-400"><i class="fa-solid fa-check"></i> Saved</span>`);
  } else {
    $$renderer.push("<!--[-1-->");
  }
  $$renderer.push(`<!--]--></p> <button type="submit"${attr("disabled", loading, true)} class="rounded-lg bg-green-500 px-5 py-2 font-medium text-white transition duration-300 hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-60">`);
  if (loading) {
    $$renderer.push(`<!--[0--><i class="fa-solid fa-spinner animate-spin"></i>`);
  } else {
    $$renderer.push("<!--[-1-->");
  }
  $$renderer.push(`<!--]--> ${escape_html(label)}</button></div>`);
}
function SettingHelp($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { doc, id } = $$props;
    $$renderer2.push(`<div class="mt-1 text-sm font-normal text-gray-500 dark:text-slate-400"><p${attr("id", id)}>`);
    HelpText($$renderer2, { text: doc.help });
    $$renderer2.push(`<!----></p> `);
    if (doc.more?.length) {
      $$renderer2.push(`<!--[0--><details class="mt-0.5"><summary class="w-fit cursor-pointer select-none text-blurple hover:underline dark:text-indigo-300">More about this<span class="sr-only">: ${escape_html(doc.label)}</span></summary> <div class="mt-1 flex flex-col gap-1 border-l-2 border-blurple/40 pl-3"><!--[-->`);
      const each_array = ensure_array_like(doc.more);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let text = each_array[$$index];
        $$renderer2.push(`<p>`);
        HelpText($$renderer2, { text });
        $$renderer2.push(`<!----></p>`);
      }
      $$renderer2.push(`<!--]--></div></details>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function Field($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { name, required = false, group = false, children } = $$props;
    const [page, field] = name.split(".");
    const doc = DOCS[page][field];
    const helpId = `help-${field}`;
    $$renderer2.push(`<div${attr("id", `setting-${stringify(field)}`)} class="scroll-mt-4 rounded-md">`);
    if (group) {
      $$renderer2.push(`<!--[0--><div role="group"${attr("aria-label", doc.label)}><p class="font-medium">${escape_html(doc.label)} `);
      if (required) {
        $$renderer2.push("<!--[0-->");
        Required($$renderer2);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></p> `);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push(`<!--[-1--><label class="font-medium">${escape_html(doc.label)} `);
      if (required) {
        $$renderer2.push("<!--[0-->");
        Required($$renderer2);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      children?.($$renderer2);
      $$renderer2.push(`<!----></label>`);
    }
    $$renderer2.push(`<!--]--> `);
    SettingHelp($$renderer2, { doc, id: helpId });
    $$renderer2.push(`<!----></div>`);
  });
}
function Check($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { name, checked = false, disabled = false } = $$props;
    const [page, field] = name.split(".");
    const doc = DOCS[page][field];
    const helpId = `help-${field}`;
    const inputId = `input-${field}`;
    $$renderer2.push(`<div${attr("id", `setting-${stringify(field)}`)} class="flex scroll-mt-4 items-start gap-3 rounded-md"><input type="checkbox"${attr("id", inputId)} class="form-checkbox m-0 mt-0.5"${attr("aria-describedby", helpId)}${attr("disabled", disabled, true)}${attr("checked", checked, true)}/> <div><label${attr("for", inputId)} class="cursor-pointer font-medium">${escape_html(doc.label)}</label> `);
    SettingHelp($$renderer2, { doc, id: helpId });
    $$renderer2.push(`<!----></div></div>`);
    bind_props($$props, { checked });
  });
}
function UnsavedChanges($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { modified } = $$props;
  });
}
function trackChanges(read) {
  const now = derived(() => JSON.stringify(read()));
  let saved = null;
  return {
    get modified() {
      return saved !== null && now() !== saved;
    },
    /** The state as it is now, for `markSaved` once a request finishes. */
    snapshot: () => now(),
    /** @param {string} [snapshot] */
    markSaved(snapshot = now()) {
      saved = snapshot;
    }
  };
}
function RoleSelect($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      roles,
      value = [],
      label = "Roles",
      size = "h-32",
      exclude = [],
      disabled = false,
      required = false,
      prefix = ""
    } = $$props;
    const options = derived(() => roles.filter((r) => !exclude.includes(r.id)));
    const chosen = derived(() => options().filter((r) => value?.includes(r.id)));
    function toggle(event) {
      const option = event.target;
      if (disabled || event.button !== 0 || !(option instanceof HTMLOptionElement)) return;
      event.preventDefault();
      const select = event.currentTarget;
      const { scrollTop } = select;
      option.selected = !option.selected;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      select.focus({ preventScroll: true });
      requestAnimationFrame(() => select.scrollTop = scrollTop);
    }
    $$renderer2.select(
      {
        multiple: true,
        "aria-label": label,
        disabled,
        required,
        class: `input form-multiselect ${stringify(size)} font-normal disabled:opacity-60`,
        onmousedown: toggle,
        value
      },
      ($$renderer3) => {
        $$renderer3.push(`<!--[-->`);
        const each_array = ensure_array_like(options());
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let role = each_array[$$index];
          $$renderer3.option(
            {
              value: role.id,
              class: "m-1 cursor-pointer rounded p-1",
              style: value?.includes(role.id) ? "" : role._style
            },
            ($$renderer4) => {
              $$renderer4.push(`${escape_html(role.unicodeEmoji || "")}
			${escape_html(prefix)}${escape_html(role.name)}`);
            }
          );
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(` `);
    if (chosen().length > 0) {
      $$renderer2.push(`<!--[0--><ul class="flex flex-wrap gap-1.5"${attr("aria-label", `${stringify(label)}: chosen`)}><!--[-->`);
      const each_array_1 = ensure_array_like(chosen());
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let role = each_array_1[$$index_1];
        $$renderer2.push(`<li class="flex items-center gap-1.5 rounded-full bg-blurple/10 px-2.5 py-0.5 text-sm font-medium dark:bg-blurple/30">${escape_html(prefix)}${escape_html(role.name)} `);
        if (!disabled) {
          $$renderer2.push(`<!--[0--><button type="button" class="text-gray-500 hover:text-red-500 dark:text-slate-400"${attr("aria-label", `Remove ${stringify(role.name)} from ${stringify(label)}`)}><i class="fa-solid fa-xmark"></i></button>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></li>`);
      }
      $$renderer2.push(`<!--]--></ul>`);
    } else {
      $$renderer2.push(`<!--[-1--><p class="text-sm font-normal text-gray-500 dark:text-slate-400">None chosen${escape_html(disabled ? "" : ". Click one to add it, click again to remove it")}.</p>`);
    }
    $$renderer2.push(`<!--]-->`);
    bind_props($$props, { value });
  });
}
const WEBHOOK_SECRET_MASK = "********";
function durationToInput(value, { allowOff = false } = {}) {
  if (value === null || value === void 0) return "";
  if (value === 0) return allowOff ? "off" : "";
  return ms(value);
}
function workingHoursToForm(workingHours) {
  const [timezone = "UTC", ...days] = Array.isArray(workingHours) ? workingHours : [];
  const out = [timezone];
  for (let i = 0; i < 7; i++) {
    const day = days[i];
    out.push(Array.isArray(day) && day.length === 2 && day[0] !== day[1] ? [...day] : []);
  }
  return out;
}
function normaliseHolidays(dates) {
  return [...new Set((dates ?? []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
}
const override = {
  /** @param {boolean | null | undefined} value */
  toSelect: (value) => value === true ? "on" : value === false ? "off" : "inherit",
  /** @param {string} value */
  fromSelect: (value) => value === "on" ? true : value === "off" ? false : null
};
function closedChannelToForm(keepClosedFor) {
  if (keepClosedFor === null || keepClosedFor === void 0) return { mode: "delete", after: "" };
  if (keepClosedFor === 0) return { mode: "keep", after: "" };
  return { mode: "timed", after: ms(keepClosedFor) };
}
const NORMAL_NOTICES = {
  poll: "🔒 Anonymous. Nobody in the server can see who voted. The bot keeps a private record for safety and legal reasons.",
  ticket: "Your account is stored privately with the ticket, so that you can be identified if it's ever needed for safety or legal reasons."
};
const LOG_EVENTS = [
  ["ticket.create", "Tickets created"],
  ["ticket.close", "Tickets closed"],
  ["ticket.reopen", "Tickets reopened"],
  ["ticket.delete", "Closed ticket channels deleted"],
  ["ticket.claim", "Tickets claimed"],
  ["ticket.unclaim", "Tickets released"],
  ["ticket.update", "Tickets changed (topic, members, priority…)"],
  ["message.update", "Messages edited"],
  ["message.delete", "Messages deleted"],
  ["poll", "Polls created, closed and deleted"],
  ["admin", "Settings changes"]
];
const CUSTOM_BUTTONS = [
  ["create", "Create ticket (panels)"],
  ["claim", "Claim"],
  ["unclaim", "Release"],
  ["close", "Close"],
  ["edit", "Edit answers"],
  ["reopen", "Reopen"],
  ["transcript", "Transcript"],
  ["delete", "Delete"]
];
const BUTTON_STYLES = [
  ["PRIMARY", "Blurple"],
  ["SECONDARY", "Grey"],
  ["SUCCESS", "Green"],
  ["DANGER", "Red"]
];
const CREATOR_ROLE_EVENTS = [
  ["open", "Ticket opened"],
  ["claim", "Ticket claimed"],
  ["close", "Ticket closed"]
];
function buttonsToForm(buttons) {
  return Object.fromEntries(
    CUSTOM_BUTTONS.map(([name]) => [
      name,
      {
        emoji: buttons?.[name]?.emoji ?? "",
        label: buttons?.[name]?.label ?? "",
        style: buttons?.[name]?.style ?? ""
      }
    ])
  );
}
function creatorRolesToForm(creatorRoles) {
  return Object.fromEntries(
    CREATOR_ROLE_EVENTS.map(([event]) => [
      event,
      {
        add: [...creatorRoles?.[event]?.add ?? []],
        remove: [...creatorRoles?.[event]?.remove ?? []]
      }
    ])
  );
}
function automationsToForm(rules) {
  return (Array.isArray(rules) ? rules : []).map((rule) => ({
    action: rule.action ?? "TAG",
    after: durationToInput(rule.after) || "",
    tag: rule.tag ?? "",
    waitingOn: rule.waitingOn ?? "STAFF"
  }));
}
function buttonRolesToForm(buttons) {
  return Object.fromEntries(
    CUSTOM_BUTTONS.map(([name]) => [
      name,
      { allow: [...buttons?.[name]?.allow ?? []], deny: [...buttons?.[name]?.deny ?? []] }
    ])
  );
}
const zones = /* @__PURE__ */ JSON.parse('["Africa/Abidjan","Africa/Accra","Africa/Addis_Ababa","Africa/Algiers","Africa/Asmara","Africa/Asmera","Africa/Bamako","Africa/Bangui","Africa/Banjul","Africa/Bissau","Africa/Blantyre","Africa/Brazzaville","Africa/Bujumbura","Africa/Cairo","Africa/Casablanca","Africa/Ceuta","Africa/Conakry","Africa/Dakar","Africa/Dar_es_Salaam","Africa/Djibouti","Africa/Douala","Africa/El_Aaiun","Africa/Freetown","Africa/Gaborone","Africa/Harare","Africa/Johannesburg","Africa/Juba","Africa/Kampala","Africa/Khartoum","Africa/Kigali","Africa/Kinshasa","Africa/Lagos","Africa/Libreville","Africa/Lome","Africa/Luanda","Africa/Lubumbashi","Africa/Lusaka","Africa/Malabo","Africa/Maputo","Africa/Maseru","Africa/Mbabane","Africa/Mogadishu","Africa/Monrovia","Africa/Nairobi","Africa/Ndjamena","Africa/Niamey","Africa/Nouakchott","Africa/Ouagadougou","Africa/Porto-Novo","Africa/Sao_Tome","Africa/Timbuktu","Africa/Tripoli","Africa/Tunis","Africa/Windhoek","America/Adak","America/Anchorage","America/Anguilla","America/Antigua","America/Araguaina","America/Argentina/Buenos_Aires","America/Argentina/Catamarca","America/Argentina/ComodRivadavia","America/Argentina/Cordoba","America/Argentina/Jujuy","America/Argentina/La_Rioja","America/Argentina/Mendoza","America/Argentina/Rio_Gallegos","America/Argentina/Salta","America/Argentina/San_Juan","America/Argentina/San_Luis","America/Argentina/Tucuman","America/Argentina/Ushuaia","America/Aruba","America/Asuncion","America/Atikokan","America/Atka","America/Bahia","America/Bahia_Banderas","America/Barbados","America/Belem","America/Belize","America/Blanc-Sablon","America/Boa_Vista","America/Bogota","America/Boise","America/Buenos_Aires","America/Cambridge_Bay","America/Campo_Grande","America/Cancun","America/Caracas","America/Catamarca","America/Cayenne","America/Cayman","America/Chicago","America/Chihuahua","America/Coral_Harbour","America/Cordoba","America/Costa_Rica","America/Creston","America/Cuiaba","America/Curacao","America/Danmarkshavn","America/Dawson","America/Dawson_Creek","America/Denver","America/Detroit","America/Dominica","America/Edmonton","America/Eirunepe","America/El_Salvador","America/Ensenada","America/Fort_Nelson","America/Fort_Wayne","America/Fortaleza","America/Glace_Bay","America/Godthab","America/Goose_Bay","America/Grand_Turk","America/Grenada","America/Guadeloupe","America/Guatemala","America/Guayaquil","America/Guyana","America/Halifax","America/Havana","America/Hermosillo","America/Indiana/Indianapolis","America/Indiana/Knox","America/Indiana/Marengo","America/Indiana/Petersburg","America/Indiana/Tell_City","America/Indiana/Vevay","America/Indiana/Vincennes","America/Indiana/Winamac","America/Indianapolis","America/Inuvik","America/Iqaluit","America/Jamaica","America/Jujuy","America/Juneau","America/Kentucky/Louisville","America/Kentucky/Monticello","America/Knox_IN","America/Kralendijk","America/La_Paz","America/Lima","America/Los_Angeles","America/Louisville","America/Lower_Princes","America/Maceio","America/Managua","America/Manaus","America/Marigot","America/Martinique","America/Matamoros","America/Mazatlan","America/Mendoza","America/Menominee","America/Merida","America/Metlakatla","America/Mexico_City","America/Miquelon","America/Moncton","America/Monterrey","America/Montevideo","America/Montreal","America/Montserrat","America/Nassau","America/New_York","America/Nipigon","America/Nome","America/Noronha","America/North_Dakota/Beulah","America/North_Dakota/Center","America/North_Dakota/New_Salem","America/Nuuk","America/Ojinaga","America/Panama","America/Pangnirtung","America/Paramaribo","America/Phoenix","America/Port-au-Prince","America/Port_of_Spain","America/Porto_Acre","America/Porto_Velho","America/Puerto_Rico","America/Punta_Arenas","America/Rainy_River","America/Rankin_Inlet","America/Recife","America/Regina","America/Resolute","America/Rio_Branco","America/Rosario","America/Santa_Isabel","America/Santarem","America/Santiago","America/Santo_Domingo","America/Sao_Paulo","America/Scoresbysund","America/Shiprock","America/Sitka","America/St_Barthelemy","America/St_Johns","America/St_Kitts","America/St_Lucia","America/St_Thomas","America/St_Vincent","America/Swift_Current","America/Tegucigalpa","America/Thule","America/Thunder_Bay","America/Tijuana","America/Toronto","America/Tortola","America/Vancouver","America/Virgin","America/Whitehorse","America/Winnipeg","America/Yakutat","America/Yellowknife","Antarctica/Casey","Antarctica/Davis","Antarctica/DumontDUrville","Antarctica/Macquarie","Antarctica/Mawson","Antarctica/McMurdo","Antarctica/Palmer","Antarctica/Rothera","Antarctica/South_Pole","Antarctica/Syowa","Antarctica/Troll","Antarctica/Vostok","Arctic/Longyearbyen","Asia/Aden","Asia/Almaty","Asia/Amman","Asia/Anadyr","Asia/Aqtau","Asia/Aqtobe","Asia/Ashgabat","Asia/Ashkhabad","Asia/Atyrau","Asia/Baghdad","Asia/Bahrain","Asia/Baku","Asia/Bangkok","Asia/Barnaul","Asia/Beirut","Asia/Bishkek","Asia/Brunei","Asia/Calcutta","Asia/Chita","Asia/Choibalsan","Asia/Chongqing","Asia/Chungking","Asia/Colombo","Asia/Dacca","Asia/Damascus","Asia/Dhaka","Asia/Dili","Asia/Dubai","Asia/Dushanbe","Asia/Famagusta","Asia/Gaza","Asia/Harbin","Asia/Hebron","Asia/Ho_Chi_Minh","Asia/Hong_Kong","Asia/Hovd","Asia/Irkutsk","Asia/Istanbul","Asia/Jakarta","Asia/Jayapura","Asia/Jerusalem","Asia/Kabul","Asia/Kamchatka","Asia/Karachi","Asia/Kashgar","Asia/Kathmandu","Asia/Katmandu","Asia/Khandyga","Asia/Kolkata","Asia/Krasnoyarsk","Asia/Kuala_Lumpur","Asia/Kuching","Asia/Kuwait","Asia/Macao","Asia/Macau","Asia/Magadan","Asia/Makassar","Asia/Manila","Asia/Muscat","Asia/Nicosia","Asia/Novokuznetsk","Asia/Novosibirsk","Asia/Omsk","Asia/Oral","Asia/Phnom_Penh","Asia/Pontianak","Asia/Pyongyang","Asia/Qatar","Asia/Qostanay","Asia/Qyzylorda","Asia/Rangoon","Asia/Riyadh","Asia/Saigon","Asia/Sakhalin","Asia/Samarkand","Asia/Seoul","Asia/Shanghai","Asia/Singapore","Asia/Srednekolymsk","Asia/Taipei","Asia/Tashkent","Asia/Tbilisi","Asia/Tehran","Asia/Tel_Aviv","Asia/Thimbu","Asia/Thimphu","Asia/Tokyo","Asia/Tomsk","Asia/Ujung_Pandang","Asia/Ulaanbaatar","Asia/Ulan_Bator","Asia/Urumqi","Asia/Ust-Nera","Asia/Vientiane","Asia/Vladivostok","Asia/Yakutsk","Asia/Yangon","Asia/Yekaterinburg","Asia/Yerevan","Atlantic/Azores","Atlantic/Bermuda","Atlantic/Canary","Atlantic/Cape_Verde","Atlantic/Faeroe","Atlantic/Faroe","Atlantic/Jan_Mayen","Atlantic/Madeira","Atlantic/Reykjavik","Atlantic/South_Georgia","Atlantic/St_Helena","Atlantic/Stanley","Australia/ACT","Australia/Adelaide","Australia/Brisbane","Australia/Broken_Hill","Australia/Canberra","Australia/Currie","Australia/Darwin","Australia/Eucla","Australia/Hobart","Australia/LHI","Australia/Lindeman","Australia/Lord_Howe","Australia/Melbourne","Australia/NSW","Australia/North","Australia/Perth","Australia/Queensland","Australia/South","Australia/Sydney","Australia/Tasmania","Australia/Victoria","Australia/West","Australia/Yancowinna","Brazil/Acre","Brazil/DeNoronha","Brazil/East","Brazil/West","CEST","CET","CST6CDT","Canada/Atlantic","Canada/Central","Canada/Eastern","Canada/Mountain","Canada/Newfoundland","Canada/Pacific","Canada/Saskatchewan","Canada/Yukon","Chile/Continental","Chile/EasterIsland","Cuba","EDT","EET","EST","EST5EDT","Egypt","Eire","Etc/GMT","Etc/GMT+0","Etc/GMT+1","Etc/GMT+10","Etc/GMT+11","Etc/GMT+12","Etc/GMT+2","Etc/GMT+3","Etc/GMT+4","Etc/GMT+5","Etc/GMT+6","Etc/GMT+7","Etc/GMT+8","Etc/GMT+9","Etc/GMT-0","Etc/GMT-1","Etc/GMT-10","Etc/GMT-11","Etc/GMT-12","Etc/GMT-13","Etc/GMT-14","Etc/GMT-2","Etc/GMT-3","Etc/GMT-4","Etc/GMT-5","Etc/GMT-6","Etc/GMT-7","Etc/GMT-8","Etc/GMT-9","Etc/GMT0","Etc/Greenwich","Etc/UCT","Etc/UTC","Etc/Universal","Etc/Zulu","Europe/Amsterdam","Europe/Andorra","Europe/Astrakhan","Europe/Athens","Europe/Belfast","Europe/Belgrade","Europe/Berlin","Europe/Bratislava","Europe/Brussels","Europe/Bucharest","Europe/Budapest","Europe/Busingen","Europe/Chisinau","Europe/Copenhagen","Europe/Dublin","Europe/Gibraltar","Europe/Guernsey","Europe/Helsinki","Europe/Isle_of_Man","Europe/Istanbul","Europe/Jersey","Europe/Kaliningrad","Europe/Kiev","Europe/Kirov","Europe/Lisbon","Europe/Ljubljana","Europe/London","Europe/Luxembourg","Europe/Madrid","Europe/Malta","Europe/Mariehamn","Europe/Minsk","Europe/Monaco","Europe/Moscow","Europe/Nicosia","Europe/Oslo","Europe/Paris","Europe/Podgorica","Europe/Prague","Europe/Riga","Europe/Rome","Europe/Samara","Europe/San_Marino","Europe/Sarajevo","Europe/Saratov","Europe/Simferopol","Europe/Skopje","Europe/Sofia","Europe/Stockholm","Europe/Tallinn","Europe/Tirane","Europe/Tiraspol","Europe/Ulyanovsk","Europe/Uzhgorod","Europe/Vaduz","Europe/Vatican","Europe/Vienna","Europe/Vilnius","Europe/Volgograd","Europe/Warsaw","Europe/Zagreb","Europe/Zaporozhye","Europe/Zurich","GB","GB-Eire","GMT","GMT+0","GMT-0","GMT0","Greenwich","HST","Hongkong","Iceland","Indian/Antananarivo","Indian/Chagos","Indian/Christmas","Indian/Cocos","Indian/Comoro","Indian/Kerguelen","Indian/Mahe","Indian/Maldives","Indian/Mauritius","Indian/Mayotte","Indian/Reunion","Iran","Israel","Jamaica","Japan","Kwajalein","Libya","MET","MST","MST7MDT","Mexico/BajaNorte","Mexico/BajaSur","Mexico/General","NZ","NZ-CHAT","Navajo","PRC","PST","PDT","PST8PDT","Pacific/Apia","Pacific/Auckland","Pacific/Bougainville","Pacific/Chatham","Pacific/Chuuk","Pacific/Easter","Pacific/Efate","Pacific/Enderbury","Pacific/Fakaofo","Pacific/Fiji","Pacific/Funafuti","Pacific/Galapagos","Pacific/Gambier","Pacific/Guadalcanal","Pacific/Guam","Pacific/Honolulu","Pacific/Johnston","Pacific/Kiritimati","Pacific/Kosrae","Pacific/Kwajalein","Pacific/Majuro","Pacific/Marquesas","Pacific/Midway","Pacific/Nauru","Pacific/Niue","Pacific/Norfolk","Pacific/Noumea","Pacific/Pago_Pago","Pacific/Palau","Pacific/Pitcairn","Pacific/Pohnpei","Pacific/Ponape","Pacific/Port_Moresby","Pacific/Rarotonga","Pacific/Saipan","Pacific/Samoa","Pacific/Tahiti","Pacific/Tarawa","Pacific/Tongatapu","Pacific/Truk","Pacific/Wake","Pacific/Wallis","Pacific/Yap","Poland","Portugal","ROC","ROK","Singapore","Turkey","UCT","US/Alaska","US/Aleutian","US/Arizona","US/Central","US/East-Indiana","US/Eastern","US/Hawaii","US/Indiana-Starke","US/Michigan","US/Mountain","US/Pacific","US/Samoa","UTC","Universal","W-SU","WET","Zulu"]');
function WorkingHours($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { value = void 0, id = "timezones" } = $$props;
    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday"
    ];
    const time = "form-input w-full min-w-0 max-sm:[&::-webkit-calendar-picker-indicator]:hidden rounded-md px-1 text-sm sm:px-3 sm:text-base border-transparent bg-gray-100 text-center shadow-sm focus:border-2 focus:border-blurple focus:bg-white focus:ring-0 dark:bg-slate-800";
    $$renderer2.push(`<label class="font-medium">Timezone `);
    Required($$renderer2);
    $$renderer2.push(`<!----> <input type="text"${attr("list", id)} class="input form-input" required=""${attr("value", value[0])}/> <datalist${attr("id", id)}><!--[-->`);
    const each_array = ensure_array_like(zones);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let zone = each_array[$$index];
      $$renderer2.option({ value: zone }, ($$renderer3) => {
      });
    }
    $$renderer2.push(`<!--]--></datalist> <span class="text-sm font-normal text-gray-500 dark:text-slate-400">Start typing your nearest big city, for example London.</span></label> <div class="grid grid-cols-1 gap-2"><!--[-->`);
    const each_array_1 = ensure_array_like(days);
    for (let index = 0, $$length = each_array_1.length; index < $$length; index++) {
      let day = each_array_1[index];
      $$renderer2.push(`<div class="grid grid-cols-[5.5rem,minmax(0,1fr),auto,minmax(0,1fr)] items-center gap-2"><span class="font-medium">${escape_html(day)}</span> <input type="time"${attr("aria-label", `${stringify(day)} start`)}${attr_class(clsx(time))}${attr("value", value[index + 1][0])}/> <i class="fa-solid fa-arrow-right-long text-gray-400"></i> <input type="time"${attr("aria-label", `${stringify(day)} end`)}${attr_class(clsx(time))}${attr("value", value[index + 1][1])}/></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
    bind_props($$props, { value });
  });
}

export { BUTTON_STYLES as B, Check as C, Field as F, LOG_EVENTS as L, NORMAL_NOTICES as N, RoleSelect as R, SectionNav as S, UnsavedChanges as U, WorkingHours as W, creatorRolesToForm as a, automationsToForm as b, closedChannelToForm as c, durationToInput as d, SaveBar as e, CREATOR_ROLE_EVENTS as f, buttonRolesToForm as g, buttonsToForm as h, WEBHOOK_SECRET_MASK as i, CUSTOM_BUTTONS as j, normaliseHolidays as n, override as o, trackChanges as t, workingHoursToForm as w };
//# sourceMappingURL=WorkingHours.js-DrB_3esP.js.map
