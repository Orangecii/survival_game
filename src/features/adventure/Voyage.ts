import { Config } from "../../config/game.config";
import type { Game } from "../../core/Game";
import type { ItemAmounts } from "../../data/items";
import type { Point } from "../../utils/math";
import { islands, resident, treasures, vault } from "../../world/Islands";
import { tileCenter } from "../../world/Tile";

export interface Action extends Point {
  label: string;
  run: () => void;
}
export interface Net extends Point {
  ready: number;
}
function reward(g: Game, loot: ItemAmounts, text: string, cost: ItemAmounts = {}) {
  if (!g.player.inventory.exchange(cost, loot)) {
    g.say("Kiểm tra nguyên liệu và chỗ trống trong túi.");
    return false;
  }
  g.skills.gain(g, 8);
  g.say(text, "#a6f1db");
  g.sound.emit("catch");
  return true;
}
export function nearby(game: Game, point: Point, range = 48) {
  const p = game.player;
  return (
    Math.hypot(p.x - tileCenter(point.x), p.y - tileCenter(point.y)) < range &&
    game.world.canReach(p, point.x, point.y, p.sailing)
  );
}

export class Voyage {
  nets: Net[] = [];
  cast: Net | null = null;
  fragments: number[] = [];
  found: number[] = [];
  opened = false;
  ending = false;
  toggle(g: Game) {
    const p = g.player;
    if (g.dead || g.paused || g.building.mode || g.world.cave) return;
    if (p.sailing && g.world.blocked(p.x, p.y, Config.playerHalfSize))
      return g.say("Lên hẳn bờ rồi cất bè.");
    if (p.sailing) {
      if (!p.inventory.exchange({}, { raft: 1 })) return g.say("Cần một ô trống để cất bè.");
    } else if (!p.inventory.exchange({ raft: 1 }, {})) return g.say("Nhấn C để chế bè gỗ trước.");
    p.sailing = !p.sailing;
    g.say(p.sailing ? "Bè đã sẵn sàng · Đi xuống nước · V để cất" : "Đã cất bè vào túi.");
  }
  update(g: Game) {
    if (this.cast) {
      if (g.world.cave || !nearby(g, this.cast, 68) || g.player.inventory.held?.id !== "rod")
        this.cast = null;
      else if (g.clock > this.cast.ready + 2.5) {
        this.cast = null;
        g.say("Cá tuột mất! E để thử lại.");
      }
    }
  }
  water(g: Game, x: number, y: number): Action | null {
    const held = g.player.inventory.held?.id;
    if (held === "net")
      return {
        x,
        y,
        label: "Thả lưới · 4 giờ",
        run: () => {
          if (this.nets.some((n) => n.x === x && n.y === y)) return;
          if (g.player.inventory.exchange({ net: 1 }, {})) {
            this.nets.push({ x, y, ready: g.time + 4 });
            g.say("Đã thả lưới. Quay lại sau 4 giờ.");
          }
        },
      };
    if (held === "rod")
      return {
        x,
        y,
        label: "Thả câu",
        run: () => {
          this.cast = { x, y, ready: g.clock + 1.4 + Math.random() * 1.6 };
          g.say("Chờ phao giật rồi nhấn E!");
        },
      };
    return null;
  }
  target(g: Game): Action | null {
    const p = g.player;
    if (g.world.cave) {
      if (!nearby(g, vault) || this.opened) return null;
      return {
        ...vault,
        label: `Cửa đá · ${this.fragments.length}/3 mảnh`,
        run: () => {
          if (this.fragments.length < 3)
            return g.say("Tìm ba mảnh bản đồ ở ba phế tích ngoài khơi.");
          this.opened = true;
          g.skills.gain(g, 25);
          g.say("Đã mở kho bí mật · Học công thức la bàn cổ!", "#ffdf87");
        },
      };
    }
    const cast = this.cast;
    if (cast) {
      const bite = g.clock >= cast.ready;
      return {
        ...cast,
        label: bite ? "Cá cắn! Kéo ngay!" : "Đợi phao giật…",
        run: () => {
          if (!bite || g.clock > cast.ready + 2.5 || p.inventory.held?.id !== "rod") return;
          if (reward(g, { fish: 1 }, "+1 cá biển")) {
            if (g.skills.shouldWear() && p.inventory.wearTool()) g.say("+1 cá · Cần câu đã hỏng");
            this.cast = null;
          }
        },
      };
    }
    const net =
      this.nets.find((n) => nearby(g, n) && n.ready <= g.time) ??
      this.nets.find((n) => nearby(g, n) && p.inventory.held?.id !== "rod");
    if (net) {
      const ready = g.time >= net.ready;
      return {
        ...net,
        label: ready
          ? "Thu lưới · 3 cá"
          : `Lưới · còn ${Math.ceil((net.ready - g.time) * 60)} phút`,
        run: () => {
          if (ready && reward(g, { net: 1, fish: 3 }, "Đã thu lưới và 3 cá biển."))
            this.nets.splice(this.nets.indexOf(net), 1);
        },
      };
    }
    for (const [id, t] of treasures.entries()) {
      if (!this.found.includes(id) && nearby(g, t))
        return {
          ...t,
          label: "Lặn lấy ngọc",
          run: () => {
            if (!p.sailing) return g.say("Cần bè để lặn.");
            if (reward(g, { pearl: 2, iron: 1 }, "Kho báu · +2 ngọc trai · +1 sắt"))
              this.found.push(id);
          },
        };
    }
    for (const [id, i] of islands.entries()) {
      if (!this.fragments.includes(id) && nearby(g, i))
        return {
          ...i,
          label: "Đọc nhật ký · " + i.name,
          run: () => {
            this.fragments.push(id);
            g.skills.gain(g, 20);
            g.say(`Mảnh bản đồ ${this.fragments.length}/3 · H → Hải trình để đọc nhật ký.`);
          },
        };
      const npc = resident(i);
      if (nearby(g, npc)) {
        const trades = [
          { cost: { fish: 2 }, loot: { iron: 1 }, label: "2 cá → 1 sắt" },
          { cost: { hide: 1 }, loot: { rope: 2 }, label: "1 da → 2 dây" },
          { cost: { crystal: 1 }, loot: { pearl: 1 }, label: "1 tinh thể → 1 ngọc" },
        ];
        const trade = trades[id];
        return {
          ...npc,
          label: i.resident + " · " + trade.label,
          run: () => {
            reward(g, trade.loot, "Đã đổi " + trade.label, trade.cost);
          },
        };
      }
    }
    return null;
  }
}
