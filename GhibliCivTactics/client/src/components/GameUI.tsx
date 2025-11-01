import { useStrategyGame } from "@/lib/stores/useStrategyGame";
import { GameMap } from "./GameMap";
import { ResourcePanel } from "./ResourcePanel";
import { AllPlayersCards } from "./AllPlayersCards";
import { CityDetails } from "./CityDetails";
import { MilitaryPanel } from "./MilitaryPanel";
import { CombatScreen } from "./CombatScreen";
import { Button } from "@/components/ui/button";

export function GameUI() {
  const { phase, nextTurn } = useStrategyGame();

  if (phase === "combat") {
    return <CombatScreen />;
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex-1 grid grid-cols-12 gap-4 p-4">
        <div className="col-span-8 bg-white/50 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-200 overflow-hidden">
          <GameMap />
        </div>

        <div className="col-span-4 space-y-4 overflow-y-auto max-h-screen pb-4">
          <ResourcePanel />
          <AllPlayersCards />
          <MilitaryPanel />
          <CityDetails />
        </div>
      </div>

      <div className="bg-gradient-to-r from-emerald-600 to-blue-600 p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="text-white">
            <p className="text-sm opacity-90">Build your civilization</p>
            <p className="text-xs opacity-75">
              Manage resources, build improvements, and expand your realm
            </p>
          </div>
          <Button
            onClick={nextTurn}
            className="bg-white text-emerald-700 hover:bg-emerald-50 font-bold px-8 py-3 text-lg shadow-lg"
          >
            End Turn →
          </Button>
        </div>
      </div>
    </div>
  );
}
