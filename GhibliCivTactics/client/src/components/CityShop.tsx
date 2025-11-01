import { useStrategyGame } from "@/lib/stores/useStrategyGame";
import { Button } from "@/components/ui/button";

const AVAILABLE_BUILDINGS = [
  {
    id: "theater",
    name: "Theater",
    description: "+5 Culture per turn",
    cost: { money: 50, culture: 20 },
    effect: { culture: 5 },
    icon: "🎭",
  },
  {
    id: "library",
    name: "Library",
    description: "+7 Science per turn",
    cost: { money: 60, science: 15 },
    effect: { science: 7 },
    icon: "📚",
  },
  {
    id: "temple",
    name: "Temple",
    description: "+6 Religion per turn",
    cost: { money: 40, religion: 10 },
    effect: { religion: 6 },
    icon: "⛩️",
  },
  {
    id: "marketplace",
    name: "Marketplace",
    description: "+8 Money per turn",
    cost: { money: 30 },
    effect: { money: 8 },
    icon: "🏪",
  },
  {
    id: "embassy",
    name: "Embassy",
    description: "+5 Diplomacy per turn",
    cost: { money: 50, diplomacy: 10 },
    effect: { diplomacy: 5 },
    icon: "🏛️",
  },
];

export function CityShop({ cityId }: { cityId: string }) {
  const { cities, purchaseBuilding, purchaseUnit } = useStrategyGame();
  const city = cities.find((c) => c.id === cityId);

  if (!city || city.owner !== "player") {
    return null;
  }

  const canAffordBuilding = (buildingId: string) => {
    const building = AVAILABLE_BUILDINGS.find((b) => b.id === buildingId);
    if (!building) return false;

    return Object.entries(building.cost).every(([resource, cost]) => {
      return city.resources[resource as keyof typeof city.resources] >= (cost || 0);
    });
  };

  const canAffordUnit = city.resources.money >= 50;

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg border-2 border-amber-200">
      <h3 className="text-lg font-bold text-gray-800 mb-3">City Shop</h3>

      <div className="mb-4">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Buildings</h4>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {AVAILABLE_BUILDINGS.map((building) => {
            const affordable = canAffordBuilding(building.id);

            return (
              <div
                key={building.id}
                className={`p-2 rounded border-2 ${
                  affordable
                    ? "border-green-300 bg-green-50"
                    : "border-gray-300 bg-gray-100 opacity-60"
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-2xl">{building.icon}</span>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-gray-800">
                      {building.name}
                    </p>
                    <p className="text-xs text-gray-600">{building.description}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {Object.entries(building.cost).map(([resource, cost]) => (
                        <span
                          key={resource}
                          className="text-xs px-1 py-0.5 bg-amber-100 text-amber-800 rounded"
                        >
                          {resource}: {cost}
                        </span>
                      ))}
                    </div>
                    <Button
                      onClick={() => purchaseBuilding(cityId, building.id)}
                      disabled={!affordable}
                      className="mt-2 w-full h-7 text-xs bg-green-600 hover:bg-green-700 disabled:bg-gray-300"
                    >
                      Build
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Military</h4>
        <div
          className={`p-3 rounded border-2 ${
            canAffordUnit
              ? "border-red-300 bg-red-50"
              : "border-gray-300 bg-gray-100 opacity-60"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-bold text-gray-800">⚔️ Warrior</p>
              <p className="text-xs text-gray-600">ATK: 10-14, DEF: 8-12</p>
            </div>
            <span className="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded">
              💰 50
            </span>
          </div>
          <Button
            onClick={() => purchaseUnit(cityId)}
            disabled={!canAffordUnit}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-300"
            size="sm"
          >
            Recruit
          </Button>
        </div>
      </div>
    </div>
  );
}
