module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],

    // Plugins globales (se aplican a todo, incluyendo node_modules)
    plugins: [
      // Necesario para paquetes ESM (supabase, netinfo)
      '@babel/plugin-transform-export-namespace-from',

      // Alias @ → src/
      [
        'module-resolver',
        {
          root: ['./'],
          alias: { '@': './src' },
        },
      ],
    ],

    // overrides: decorators y class-properties SOLO en nuestro código fuente.
    // NO en node_modules → evita el error "declare fields must first be
    // transformed by @babel/plugin-transform-typescript" de expo-file-system.
    overrides: [
      {
        exclude: /node_modules/,
        plugins: [
          // ORDEN CRÍTICO para WatermelonDB:
          // 1) decorators PRIMERO con legacy:true
          ['@babel/plugin-proposal-decorators', { legacy: true }],
          // 2) class-properties DESPUÉS con loose:true
          ['@babel/plugin-proposal-class-properties', { loose: true }],
        ],
      },
    ],
  };
};
