const PERMISSIONS = [
  {
    id: "general",
    label: "General settings",
    hint: "Everything on this page, except what only Manage Server can change"
  },
  {
    id: "categories",
    label: "Categories",
    hint: "Create, edit and delete ticket categories and their questions"
  },
  { id: "panels", label: "Panels", hint: "Send and update the panels members open tickets from" },
  { id: "tags", label: "Tags", hint: "Create, edit and delete saved replies" },
  { id: "polls", label: "Polls", hint: "Post, close and delete polls, and see their results" },
  { id: "history", label: "History", hint: "See who changed which setting (view only)" }
];
const LEGACY_PERMISSIONS = ["general", "categories", "panels", "tags", "history"];
function can(guild, permission) {
  return guild?.dashboardPermissions?.includes(permission) ?? true;
}
function dashboardRolesToForm(roles) {
  return (roles ?? []).map(
    (role) => typeof role === "string" ? { id: role, permissions: [...LEGACY_PERMISSIONS] } : { id: role.id, permissions: [...role.permissions] }
  );
}

export { PERMISSIONS as P, can as c, dashboardRolesToForm as d };
//# sourceMappingURL=permissions.js-Dc2ITe55.js.map
