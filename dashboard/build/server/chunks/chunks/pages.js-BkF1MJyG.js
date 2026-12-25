import { c as can } from './permissions.js-Dc2ITe55.js';

const PAGES = [
  {
    id: "general",
    label: "General",
    icon: "fa-solid fa-gears",
    description: "Closing, reminders, working hours, logs and language"
  },
  {
    id: "categories",
    label: "Categories",
    icon: "fa-solid fa-list",
    description: "The kinds of ticket members can open, and who answers them"
  },
  {
    id: "panels",
    label: "Panels",
    icon: "fa-solid fa-sliders",
    description: "The message members click to open a ticket"
  },
  {
    id: "tags",
    label: "Tags",
    icon: "fa-solid fa-tags",
    description: "Saved answers staff can send, or the bot can send for you"
  },
  {
    id: "polls",
    label: "Polls",
    icon: "fa-solid fa-square-poll-horizontal",
    description: "Ask your server a question, and see the results"
  },
  {
    id: "statistics",
    label: "Statistics",
    icon: "fa-solid fa-chart-column",
    description: "How many tickets you get, how fast they are answered, and ratings"
  },
  {
    id: "history",
    label: "History",
    icon: "fa-solid fa-clock-rotate-left",
    description: "Who changed what in this dashboard"
  },
  {
    id: "help",
    label: "Help",
    icon: "fa-solid fa-circle-question",
    description: "What every setting does, in plain words"
  }
];
function canOpen(guild, id) {
  if (id === "help") return true;
  if (id === "statistics") return !guild.viaDashboardRole;
  return can(guild, id);
}
function settingsPages(guild) {
  return PAGES.filter((page) => canOpen(guild, page.id)).map((page) => ({
    ...page,
    href: `/settings/${guild.id}/${page.id}`
  }));
}
function setupSteps(guild, panelSent) {
  const hasCategory = (guild.stats?.categories?.length ?? 0) > 0;
  const hasPanel = panelSent || (guild.stats?.tickets ?? 0) > 0;
  return { hasCategory, hasPanel: hasCategory && hasPanel, done: hasCategory && hasPanel };
}

export { setupSteps as a, canOpen as c, settingsPages as s };
//# sourceMappingURL=pages.js-BkF1MJyG.js.map
