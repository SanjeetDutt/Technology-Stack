export interface MicroAppDefinition {
  id: string;
  title: string;
  icon: string;
  route: string;
  defaultPinned: boolean;
}

/**
 * Modular micro-app registry.
 * New micro-apps can be registered here and mounted via React Router.
 */
export const MICRO_APPS: readonly MicroAppDefinition[] = [
  {
    id: 'webwatch',
    title: 'WebWatch',
    icon: 'monitoring',
    route: '/apps/webwatch',
    defaultPinned: true,
  },
];
