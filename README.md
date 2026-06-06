# ⚡ CommandKit

**A lightweight, flexible command registration framework for Minecraft Bedrock Script API.**

No JSON boilerplate. No repetitive registration. Just clean, chainable command definitions that make sense.

---

## 🎯 What It Does

```js
import { cmd } from "./CommandKit.js";

cmd.register("heal")
  .permission("admin")
  .run((player) => {
    player.setHealth(20);
    player.sendMessage("§aHealed!");
  });
```

That's it. No `registerCommand` wrappers. No manual argument parsing. No permission checks scattered across your code.

---

## ✨ Features

| Feature | What It Gives You |
|---------|-------------------|
| **Chainable API** | `.permission().arg().run()` — feels like a native language feature |
| **Permission System** | `"admin"` or `"everyone"` — one line, done |
| **Argument Parsing** | `int`, `float`, `bool`, `string` — auto-validated |
| **Subcommands** | Nested commands without nested spaghetti |
| **Middleware** | Run functions before command execution (cooldowns, checks, etc.) |
| **Prefix Options** | `ck:heal`, `br:heal`, or `/heal` — your choice |
| **Enum Support** | Type-safe dropdowns for command arguments |

---

## 📦 Installation

1. Download `CommandKit.js`
2. Place it in your behavior pack's `scripts/` folder
3. Import it:

```js
import { cmd } from "./CommandKit.js";
```

---

## 🚀 Usage Examples

### Basic Command

```js
cmd.register("ping")
  .run((player) => {
    player.sendMessage("§aPong!");
  });
```

### With Arguments & Permission

```js
cmd.register("giveitem")
  .permission("admin")
  .arg("string", "item")
  .arg("int", "amount")
  .run((player, { item, amount }) => {
    const itemStack = new ItemStack(item, amount);
    player.getInventory().addItem(itemStack);
    player.sendMessage(`§aGave ${amount} of ${item}`);
  });
```

### Subcommands

```js
cmd.register("team")
  .sub("add", (player, args) => {
    // /team add @p
  })
  .sub("remove", (player, args) => {
    // /team remove @p
  });
```

### Middleware (Cooldown Example)

```js
const cooldowns = new Map();

cmd.register("fly")
  .middleware((player) => {
    if (cooldowns.has(player.id)) {
      player.sendMessage("§cOn cooldown!");
      return false;
    }
    cooldowns.set(player.id, Date.now());
    setTimeout(() => cooldowns.delete(player.id), 5000);
    return true;
  })
  .run((player) => {
    player.setAbility("may_fly", true);
  });
```

### Prefixes

```js
cmd.register("stats")
  .prefixes({ ck: true, custom: "brisk", none: true })
  .run((player) => {
    // /ck:stats, /br:stats, OR /stats
  });
```

---

## 🔧 API Reference

### `cmd.register(name)`

Creates a new command builder.

**Chainable methods:**

| Method | Arguments | Description |
|--------|-----------|-------------|
| `.permission(level)` | `"admin"` or `"everyone"` | Sets who can run the command |
| `.arg(type, name, defaultValue?)` | `type`: `"int"`, `"float"`, `"bool"`, `"string"` | Defines a command argument |
| `.middleware(fn)` | `(player, args) => boolean` | Runs before command execution |
| `.sub(name, fn)` | `(player, args) => void` | Adds a subcommand |
| `.prefixes(config)` | `{ ck?, custom?, none? }` | Sets available command prefixes |
| `.run(fn)` | `(player, parsedArgs, rawArgs) => void` | Main command logic |

### `enumType(name, values)`

Defines an enum for argument autocomplete.

```js
import { cmd, enumType } from "./CommandKit.js";

const GameMode = enumType("gamemode", ["survival", "creative", "adventure"]);

cmd.register("setmode")
  .arg(GameMode, "mode")
  .run((player, { mode }) => {
    player.setGameMode(mode);
  });
```

---

## ⚠️ Notes

- Commands with `permission: "admin"` require the player to be OP
- The `ck:` prefix is **always disabled by default** — enable it in `.prefixes()`
- Argument parsing is positional — order matters

---

## 📜 License

**MIT** — Use it, modify it, sell it, forget it. Just keep the credits.

---

## 💯 Credits

Created by **WhoisTheAxl** — because vanilla command registration is pain.

*"I don't write JSON. I write code."*

---

## 🔗 Links

- [GitHub Repository](https://github.com/WhoIsTheAxl/CommandKit)
- [Report Issue](https://github.com/WhoIsTheAxl/CommandKit/issues)

---

## 🤝 Contributing

Found a bug? Want a feature? Fork it, fix it, PR it. Or don't. I'm not your boss.