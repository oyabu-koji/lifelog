export const ROUTES = Object.freeze({
  HOME: 'HomeScreen',
  ADD_ENTRY: 'AddEntryScreen',
  ENTRY_DETAIL: 'EntryDetailScreen',
  MAP: 'MapScreen',
});

export function createMainRoutes() {
  return [ROUTES.HOME, ROUTES.ADD_ENTRY, ROUTES.ENTRY_DETAIL, ROUTES.MAP];
}
