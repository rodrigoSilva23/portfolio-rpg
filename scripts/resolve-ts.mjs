import { registerHooks } from "node:module";

// Os arquivos de src/game importam sem extensão, como o Next espera; aqui o Node aprende a achá-los.
registerHooks({
  resolve: (specifier, context, next) => next(/^\.\.?\/.*\/?[\w-]+$/.test(specifier) && !/\.\w+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
