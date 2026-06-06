import { system, CommandPermissionLevel } from "@minecraft/server";

/* =========================================================
   STORAGE
========================================================= */

const commands = new Map();
const enums = new Map();
const prefixes = new Map(); // 👈 NEW

/* =========================================================
   ARG PARSER
========================================================= */

function parseValue(type, value, def) {
  if (value === undefined) return def;

  switch (type) {
    case "int": return parseInt(value);
    case "float": return parseFloat(value);
    case "bool": return value === "true" || value === "1";
    default: return value;
  }
}

function parseArgs(defs, raw) {
  const out = {};

  for (let i = 0; i < defs.length; i++) {
    const d = defs[i];
    out[d.name] = parseValue(d.type, raw[i], d.default);
  }

  return out;
}

/* =========================================================
   PERMISSION SYSTEM
========================================================= */

function hasPerm(player, level) {
  if (level === "everyone") return true;
  if (level === "admin") return player.isOp?.() ?? false;
  return true;
}

/* =========================================================
   CORE API
========================================================= */

export const cmd = {
  register(name) {
    const data = {
      name,
      permission: "everyone",
      args: [],
      sub: new Map(),
      middleware: [],
      aliases: []
    };

    const builder = {

      permission(level) {
        data.permission = level;
        return this;
      },

      arg(type, name, def = undefined) {
        data.args.push({ type, name, default: def });
        return this;
      },

      middleware(fn) {
        data.middleware.push(fn);
        return this;
      },

      sub(name, fn) {
        data.sub.set(name, fn);
        return this;
      },

      prefixes(config) {
        prefixes.set(name, {
          ck: config.ck ?? false,
          custom: config.custom ?? null,
          none: config.none ?? false
        });
        return this;
      },

      run(fn) {
        data.fn = fn;
        commands.set(name, data);
        return this;
      }

    };

    return builder;
  }
};

/* =========================================================
   ENUMS
========================================================= */

export function enumType(name, values) {
  enums.set(name, values);
  return name;
}

/* =========================================================
   HANDLER BUILDER
========================================================= */

function buildHandler(name) {
  return async (source, ...rawArgs) => {
    const c = commands.get(name);
    const player = source;

    if (!hasPerm(player, c.permission)) {
      player.sendMessage("§cNo permission.");
      return;
    }

    // middleware
    for (const mw of c.middleware) {
      const ok = mw(player, rawArgs);
      if (ok === false) return;
    }

    // subcommands
    const sub = rawArgs[0];
    if (sub && c.sub.has(sub)) {
      return c.sub.get(sub)(player, rawArgs.slice(1));
    }

    const parsed = parseArgs(c.args, rawArgs);

    try {
      return await c.fn(player, parsed, rawArgs);
    } catch (e) {
      player.sendMessage("§cCommand error.");
      console.error("[CommandKit]", e);
    }
  };
}

/* =========================================================
   REGISTRATION ENGINE
========================================================= */

function registerCommandVariants(init, name, c) {
  const p = prefixes.get(name) || {};
  const handler = buildHandler(name);

  // 🔹 CK PREFIX
  if (p.ck) {
    init.customCommandRegistry.registerCommand(
      {
        name: "ck:" + name,
        description: "CommandKit v4.1",
        permissionLevel:
          c.permission === "admin"
            ? CommandPermissionLevel.GameDirectors
            : CommandPermissionLevel.Any,
        mandatoryParameters: c.args,
        optionalParameters: []
      },
      handler
    );
  }

  // 🔹 CUSTOM PREFIX
  if (typeof p.custom === "string") {
    init.customCommandRegistry.registerCommand(
      {
        name: p.custom + ":" + name,
        description: "CommandKit v4.1",
        permissionLevel:
          c.permission === "admin"
            ? CommandPermissionLevel.GameDirectors
            : CommandPermissionLevel.Any,
        mandatoryParameters: c.args,
        optionalParameters: []
      },
      handler
    );
  }

  // 🔹 NO PREFIX (VANILLA STYLE)
  if (p.none) {
    init.customCommandRegistry.registerCommand(
      {
        name: name,
        description: "CommandKit v4.1 (no prefix)",
        permissionLevel:
          c.permission === "admin"
            ? CommandPermissionLevel.GameDirectors
            : CommandPermissionLevel.Any,
        mandatoryParameters: c.args,
        optionalParameters: []
      },
      handler
    );
  }
}

/* =========================================================
   BOOTSTRAP
========================================================= */

system.beforeEvents.startup.subscribe((init) => {

  // register enums
  for (const [name, values] of enums) {
    init.customCommandRegistry.registerEnum("ck:" + name, values);
  }

  // register commands
  for (const [name, c] of commands) {
    registerCommandVariants(init, name, c);
  }

});
