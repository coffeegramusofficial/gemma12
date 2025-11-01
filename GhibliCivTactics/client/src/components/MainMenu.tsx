import { useStrategyGame } from "@/lib/stores/useStrategyGame";
import { Button } from "@/components/ui/button";

export function MainMenu() {
  const { initGame } = useStrategyGame();

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-amber-100 via-green-100 to-sky-100 flex items-center justify-center">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 max-w-2xl w-full shadow-2xl border-4 border-emerald-300">
        <h1 className="text-5xl font-bold text-center mb-4 text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-blue-600">
          Realm Strategy
        </h1>
        
        <p className="text-center text-gray-700 mb-8 text-lg">
          A Turn-Based Civilization Game
        </p>

        <div className="bg-gradient-to-r from-amber-50 to-green-50 rounded-lg p-6 mb-8 border-2 border-emerald-200">
          <h2 className="text-xl font-bold text-gray-800 mb-4">How to Play</h2>
          
          <div className="space-y-3 text-sm text-gray-700">
            <p>🏰 <strong>Manage Cities:</strong> Control cities to generate resources every turn</p>
            <p>💰 <strong>Resources:</strong> Collect Money, Science, Culture, Diplomacy, and Religion</p>
            <p>🎴 <strong>Cards:</strong> Play 2 random cards each turn to build improvements</p>
            <p>🏪 <strong>Buildings:</strong> Construct theaters, libraries, temples, and more</p>
            <p>⚔️ <strong>Military:</strong> Recruit warriors to build your army (max 5 units)</p>
            <p>🗺️ <strong>Conquest:</strong> Declare war and capture enemy cities</p>
            <p>🏘️ <strong>Villages:</strong> Use "Villagers Joining" card to claim neutral villages</p>
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 mb-8 border-2 border-blue-200">
          <h3 className="font-bold text-gray-800 mb-2">The World</h3>
          <p className="text-sm text-gray-700">
            7 cities await: Your capital, 2 independent city-states, an empire with 2 cities, and 2 neutral villages ready to join your cause.
          </p>
        </div>

        <Button
          onClick={initGame}
          className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white text-xl py-6"
        >
          Start New Game
        </Button>
      </div>
    </div>
  );
}
