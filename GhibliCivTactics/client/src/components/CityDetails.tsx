import { useStrategyGame } from "@/lib/stores/useStrategyGame";
import { Button } from "@/components/ui/button";
import { CityShop } from "./CityShop";

const resourceIcons: Record<string, string> = {
  money: "💰",
  science: "🔬",
  culture: "🎨",
  diplomacy: "🤝",
  religion: "✨",
};

export function CityDetails() {
  const { selectedCity, declareWar, attackCity } = useStrategyGame();

  if (!selectedCity) {
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg border-2 border-purple-200 flex items-center justify-center h-full min-h-[200px]">
        <p className="text-gray-500 text-sm text-center">
          Click on a city to view details
        </p>
      </div>
    );
  }

  const isPlayerCity = selectedCity.owner === "player";
  const isNeutral = selectedCity.owner === "neutral";

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg border-2 border-purple-200">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-800">{selectedCity.name}</h2>
        <p className="text-sm text-gray-600">
          {selectedCity.isVillage ? "Village" : "City"} •{" "}
          {isPlayerCity ? "Your Territory" : isNeutral ? "Neutral" : "Foreign Power"}
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Resources</h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(selectedCity.resources).map(([resource, amount]) => (
              <div
                key={resource}
                className="flex items-center gap-2 bg-gradient-to-r from-amber-50 to-transparent p-2 rounded"
              >
                <span className="text-lg">{resourceIcons[resource]}</span>
                <div className="flex-1">
                  <p className="text-xs text-gray-600 capitalize">{resource}</p>
                  <p className="text-sm font-bold text-gray-800">
                    {Math.floor(amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Production per Turn
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(selectedCity.baseProduction).map(([resource, amount]) => {
              const bonuses = selectedCity.improvements.reduce((sum, imp) => {
                return sum + (imp.bonusPerTurn[resource as keyof typeof imp.bonusPerTurn] || 0);
              }, 0);
              
              return (
                <div
                  key={resource}
                  className="flex items-center gap-2 bg-green-50 p-2 rounded"
                >
                  <span className="text-lg">{resourceIcons[resource]}</span>
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 capitalize">{resource}</p>
                    <p className="text-sm font-bold text-green-700">
                      +{amount + bonuses}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {selectedCity.improvements.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              Improvements ({selectedCity.improvements.length})
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {selectedCity.improvements.map((improvement) => (
                <div
                  key={improvement.id}
                  className="flex items-start gap-2 bg-blue-50 p-2 rounded"
                >
                  <span className="text-xl">{improvement.icon}</span>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-800">
                      {improvement.name}
                    </p>
                    <p className="text-xs text-gray-600">{improvement.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isPlayerCity && !isNeutral && (
          <div className="pt-3 border-t border-gray-200">
            <Button
              onClick={() => {
                declareWar("player", selectedCity.owner);
                attackCity("player", selectedCity);
              }}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              ⚔️ Declare War & Attack
            </Button>
          </div>
        )}

        {isPlayerCity && (
          <div className="mt-4 pt-3 border-t border-gray-200">
            <CityShop cityId={selectedCity.id} />
          </div>
        )}
      </div>
    </div>
  );
}
