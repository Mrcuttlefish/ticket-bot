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
  { id: "history", label: "History", hint: "See who changed which setting (view only)" }
];
function can(guild, permission) {
  return guild?.dashboardPermissions?.includes(permission) ?? true;
}
function dashboardRolesToForm(roles) {
  return (roles ?? []).map(
    (role) => typeof role === "string" ? { id: role, permissions: PERMISSIONS.map(({ id }) => id) } : { id: role.id, permissions: [...role.permissions] }
  );
}

export { PERMISSIONS as P, can as c, dashboardRolesToForm as d };
//# sourceMappingURL=permissions.js-CL8kT5SO.js.map
