import random

MAX_STAT = 100


class Player:
    def __init__(self):
        self.hp = 100
        self.hunger = 100   # 0 = đói chết
        self.thirst = 100   # 0 = khát chết
        self.energy = 100
        self.inventory = {"food": 1, "water": 1, "wood": 0}

    def clamp(self):
        for s in ("hp", "hunger", "thirst", "energy"):
            setattr(self, s, max(0, min(MAX_STAT, getattr(self, s))))

    def is_alive(self):
        return self.hp > 0


class Game:
    def __init__(self):
        self.p = Player()
        self.day = 1
        self.hour = 6          # 0-23
        self.is_night = False

    # ---- Các hành động ----
    def forage(self):
        """Đi kiếm đồ: tốn năng lượng, nhận ngẫu nhiên tài nguyên."""
        self.p.energy -= 15
        found = random.choice(["food", "water", "wood", None])
        if found:
            self.p.inventory[found] += random.randint(1, 2)
            print(f"Bạn tìm được {found}.")
        else:
            print("Không tìm được gì.")
        self.advance_time(2)

    def eat(self):
        if self.p.inventory["food"] > 0:
            self.p.inventory["food"] -= 1
            self.p.hunger += 30
            print("Bạn ăn một chút. Đỡ đói hơn.")
        else:
            print("Hết thức ăn!")

    def drink(self):
        if self.p.inventory["water"] > 0:
            self.p.inventory["water"] -= 1
            self.p.thirst += 30
            print("Bạn uống nước.")
        else:
            print("Hết nước!")

    def rest(self):
        """Nghỉ: hồi năng lượng, nhưng ban đêm cần lửa (1 gỗ) để không bị lạnh."""
        if self.is_night:
            if self.p.inventory["wood"] > 0:
                self.p.inventory["wood"] -= 1
                print("Bạn đốt lửa và ngủ ấm.")
            else:
                self.p.hp -= 15
                print("Không có lửa, bạn bị lạnh! -15 HP")
        self.p.energy += 40
        self.advance_time(6)

    # ---- Vòng lặp thời gian ----
    def advance_time(self, hours):
        for _ in range(hours):
            self.hour += 1
            if self.hour >= 24:
                self.hour = 0
                self.day += 1
            self.is_night = self.hour >= 20 or self.hour < 6
            self.tick()
            if not self.p.is_alive():
                return

    def tick(self):
        """Mỗi giờ trôi qua: chỉ số giảm, kiểm tra hậu quả, sự kiện ngẫu nhiên."""
        p = self.p
        p.hunger -= 3
        p.thirst -= 4
        p.energy -= 1

        # Đói / khát / kiệt sức thì mất máu
        if p.hunger <= 0:
            p.hp -= 5
        if p.thirst <= 0:
            p.hp -= 8
        if p.energy <= 0:
            p.hp -= 3

        # Sự kiện ngẫu nhiên
        if self.is_night and random.random() < 0.08:
            print("Thú dữ tấn công! -20 HP")
            p.hp -= 20

        # Đủ no nước thì hồi máu từ từ
        if p.hunger > 50 and p.thirst > 50:
            p.hp += 1

        p.clamp()

    # ---- Hiển thị & vòng lặp chính ----
    def status(self):
        p = self.p
        t = "Đêm" if self.is_night else "Ngày"
        print(f"\n=== Ngày {self.day}, {self.hour:02d}:00 ({t}) ===")
        print(f"HP {p.hp} | Đói {p.hunger} | Khát {p.thirst} | Năng lượng {p.energy}")
        print(f"Túi đồ: {p.inventory}")

    def run(self):
        actions = {"1": self.forage, "2": self.eat, "3": self.drink, "4": self.rest}
        while self.p.is_alive():
            self.status()
            choice = input("1) Kiếm đồ  2) Ăn  3) Uống  4) Nghỉ  q) Thoát > ").strip()
            if choice == "q":
                break
            action = actions.get(choice)
            if action:
                action()
            else:
                print("Lựa chọn không hợp lệ.")
        if not self.p.is_alive():
            print(f"\nBạn đã chết sau {self.day} ngày. GAME OVER.")


if __name__ == "__main__":
    Game().run()
