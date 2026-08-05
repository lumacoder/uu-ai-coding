import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  ignore: [
    'src/components/ui/**',
    'src/routeTree.gen.ts',
    'src/types/**/*.d.ts',
    'src/integrations/supabase/database.types.ts',
    'supabase/.temp/**',
  ],
  ignoreDependencies: ['tailwindcss', 'tw-animate-css'],
};

export default config;
