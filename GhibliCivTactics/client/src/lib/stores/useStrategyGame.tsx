import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type ResourceType = "money" | "science" | "culture" | "diplomacy" | "religion";

export interface Resources {
  money: number;
  science: number;
  culture: number;
  diplomacy: number;
  religion: number;
}

export type CityOwner = "player" | "independent1" | "independent2" | "empire" | "neutral";

export interface City {
  id: string;
  name: string;
  owner: CityOwner;
  position: { x: number; y: number };
  resources: Resources;
  improvements: Improvement[];
  baseProduction: Resources;
  isVillage: boolean;
}

export interface Improvement {
  id: string;
  name: string;
  description: string;
  bonusPerTurn: Partial<Resources>;
  icon: string;
}

export interface Card {
  id: string;
  name: string;
  description: string;
  type: "building" | "unit" | "special";
  cost: Partial<Resources>;
  effect: Partial<Resources> | "villagers_joining";
  icon: string;
}

export interface MilitaryUnit {
  id: string;
  name: string;
  attack: number;
  defense: number;
  owner: CityOwner;
}

export interface ArmyDeck {
  owner: CityOwner;
  units: MilitaryUnit[];
  totalAttack: number;
  totalDefense: number;
}

export type GamePhase = "menu" | "playing" | "diplomatic" | "combat" | "victory";

export interface DiplomaticAction {
  from: CityOwner;
  to: CityOwner;
  type: "declare_war" | "peace";
}

interface StrategyGameState {
  phase: GamePhase;
  turn: number;
  cities: City[];
  playerCards: Map<CityOwner, Card[]>;
  deckRemaining: Card[];
  playerArmyDeck: MilitaryUnit[];
  aiArmyDecks: Map<CityOwner, MilitaryUnit[]>;
  warStatus: Map<string, boolean>;
  selectedCity: City | null;
  diplomaticTarget: CityOwner | null;
  combatAttacker: CityOwner | null;
  combatDefender: City | null;
  
  initGame: () => void;
  nextTurn: () => void;
  selectCity: (city: City | null) => void;
  purchaseBuilding: (cityId: string, buildingId: string) => boolean;
  purchaseUnit: (cityId: string) => boolean;
  declareWar: (from: CityOwner, to: CityOwner) => void;
  attackCity: (attacker: CityOwner, targetCity: City) => void;
  endCombat: (attackerWon: boolean) => void;
  setPhase: (phase: GamePhase) => void;
  performAIActions: () => void;
}

const INITIAL_CITY_PRODUCTION: Resources = {
  money: 10,
  science: 5,
  culture: 3,
  diplomacy: 2,
  religion: 2,
};

const VILLAGE_PRODUCTION: Resources = {
  money: 5,
  science: 2,
  culture: 1,
  diplomacy: 1,
  religion: 1,
};

const CARD_LIBRARY: Card[] = [
  {
    id: "theater",
    name: "Theater",
    description: "+5 Culture per turn",
    type: "building",
    cost: { money: 50, culture: 20 },
    effect: { culture: 5 },
    icon: "🎭",
  },
  {
    id: "library",
    name: "Library",
    description: "+7 Science per turn",
    type: "building",
    cost: { money: 60, science: 15 },
    effect: { science: 7 },
    icon: "📚",
  },
  {
    id: "temple",
    name: "Temple",
    description: "+6 Religion per turn",
    type: "building",
    cost: { money: 40, religion: 10 },
    effect: { religion: 6 },
    icon: "⛩️",
  },
  {
    id: "marketplace",
    name: "Marketplace",
    description: "+8 Money per turn",
    type: "building",
    cost: { money: 30 },
    effect: { money: 8 },
    icon: "🏪",
  },
  {
    id: "embassy",
    name: "Embassy",
    description: "+5 Diplomacy per turn",
    type: "building",
    cost: { money: 50, diplomacy: 10 },
    effect: { diplomacy: 5 },
    icon: "🏛️",
  },
  {
    id: "university",
    name: "University",
    description: "+10 Science, +3 Culture per turn",
    type: "building",
    cost: { money: 100, science: 50, culture: 30 },
    effect: { science: 10, culture: 3 },
    icon: "🎓",
  },
  {
    id: "monument",
    name: "Monument",
    description: "+4 Culture, +3 Diplomacy per turn",
    type: "building",
    cost: { money: 40, culture: 15 },
    effect: { culture: 4, diplomacy: 3 },
    icon: "🗿",
  },
  {
    id: "bank",
    name: "Bank",
    description: "+12 Money per turn",
    type: "building",
    cost: { money: 80, science: 20 },
    effect: { money: 12 },
    icon: "🏦",
  },
  {
    id: "villagers_joining",
    name: "Villagers Joining",
    description: "Capture a neutral village",
    type: "special",
    cost: { diplomacy: 30, culture: 20 },
    effect: "villagers_joining",
    icon: "👥",
  },
  {
    id: "cathedral",
    name: "Cathedral",
    description: "+8 Religion, +4 Culture per turn",
    type: "building",
    cost: { money: 90, religion: 40, culture: 25 },
    effect: { religion: 8, culture: 4 },
    icon: "⛪",
  },
];

const createInitialCities = (): City[] => {
  return [
    {
      id: "city_player",
      name: "Your Capital",
      owner: "player",
      position: { x: 200, y: 300 },
      resources: { money: 100, science: 50, culture: 30, diplomacy: 20, religion: 20 },
      improvements: [],
      baseProduction: { ...INITIAL_CITY_PRODUCTION },
      isVillage: false,
    },
    {
      id: "city_ind1",
      name: "Free City of Aria",
      owner: "independent1",
      position: { x: 500, y: 150 },
      resources: { money: 80, science: 40, culture: 25, diplomacy: 15, religion: 15 },
      improvements: [],
      baseProduction: { ...INITIAL_CITY_PRODUCTION },
      isVillage: false,
    },
    {
      id: "city_ind2",
      name: "Republic of Luna",
      owner: "independent2",
      position: { x: 700, y: 400 },
      resources: { money: 80, science: 40, culture: 25, diplomacy: 15, religion: 15 },
      improvements: [],
      baseProduction: { ...INITIAL_CITY_PRODUCTION },
      isVillage: false,
    },
    {
      id: "city_empire1",
      name: "Imperial City Prime",
      owner: "empire",
      position: { x: 900, y: 200 },
      resources: { money: 90, science: 45, culture: 30, diplomacy: 20, religion: 20 },
      improvements: [],
      baseProduction: { ...INITIAL_CITY_PRODUCTION },
      isVillage: false,
    },
    {
      id: "city_empire2",
      name: "Imperial City Beta",
      owner: "empire",
      position: { x: 1050, y: 350 },
      resources: { money: 90, science: 45, culture: 30, diplomacy: 20, religion: 20 },
      improvements: [],
      baseProduction: { ...INITIAL_CITY_PRODUCTION },
      isVillage: false,
    },
    {
      id: "village1",
      name: "Riverside Village",
      owner: "neutral",
      position: { x: 350, y: 500 },
      resources: { money: 30, science: 10, culture: 5, diplomacy: 5, religion: 5 },
      improvements: [],
      baseProduction: { ...VILLAGE_PRODUCTION },
      isVillage: true,
    },
    {
      id: "village2",
      name: "Mountain Village",
      owner: "neutral",
      position: { x: 650, y: 250 },
      resources: { money: 30, science: 10, culture: 5, diplomacy: 5, religion: 5 },
      improvements: [],
      baseProduction: { ...VILLAGE_PRODUCTION },
      isVillage: true,
    },
  ];
};

const shuffleDeck = (cards: Card[]): Card[] => {
  return [...cards].sort(() => Math.random() - 0.5);
};

const drawCardsFromDeck = (deck: Card[], count: number): { drawn: Card[]; remaining: Card[] } => {
  const drawn = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { drawn, remaining };
};

export const useStrategyGame = create<StrategyGameState>()(
  subscribeWithSelector((set, get) => ({
    phase: "menu",
    turn: 1,
    cities: [],
    playerCards: new Map(),
    deckRemaining: [],
    playerArmyDeck: [],
    aiArmyDecks: new Map(),
    warStatus: new Map(),
    selectedCity: null,
    diplomaticTarget: null,
    combatAttacker: null,
    combatDefender: null,

    initGame: () => {
      const cities = createInitialCities();
      const playerCards = new Map<CityOwner, Card[]>();
      let deck = shuffleDeck([...CARD_LIBRARY]);
      
      const allOwners: CityOwner[] = ["player", "independent1", "independent2", "empire"];
      allOwners.forEach(owner => {
        const { drawn, remaining } = drawCardsFromDeck(deck, 2);
        playerCards.set(owner, drawn);
        deck = remaining;
      });
      
      set({
        phase: "playing",
        turn: 1,
        cities,
        playerCards,
        deckRemaining: deck,
        playerArmyDeck: [],
        aiArmyDecks: new Map(),
        warStatus: new Map(),
        selectedCity: null,
      });
    },

    nextTurn: () => {
      const { cities, turn, deckRemaining } = get();
      
      const updatedCities = cities.map((city) => {
        const totalProduction = { ...city.baseProduction };
        
        city.improvements.forEach((improvement) => {
          Object.entries(improvement.bonusPerTurn).forEach(([resource, value]) => {
            totalProduction[resource as ResourceType] += value || 0;
          });
        });
        
        return {
          ...city,
          resources: {
            money: city.resources.money + totalProduction.money,
            science: city.resources.science + totalProduction.science,
            culture: city.resources.culture + totalProduction.culture,
            diplomacy: city.resources.diplomacy + totalProduction.diplomacy,
            religion: city.resources.religion + totalProduction.religion,
          },
        };
      });
      
      let deck = deckRemaining.length < 8 ? shuffleDeck([...CARD_LIBRARY]) : deckRemaining;
      
      const newPlayerCards = new Map<CityOwner, Card[]>();
      const allOwners: CityOwner[] = ["player", "independent1", "independent2", "empire"];
      allOwners.forEach(owner => {
        const { drawn, remaining } = drawCardsFromDeck(deck, 2);
        newPlayerCards.set(owner, drawn);
        deck = remaining;
      });
      
      set({
        cities: updatedCities,
        turn: turn + 1,
        playerCards: newPlayerCards,
        deckRemaining: deck,
      });
      
      setTimeout(() => {
        get().performAIActions();
      }, 500);
    },

    selectCity: (city) => set({ selectedCity: city }),

    purchaseBuilding: (cityId, buildingId) => {
      const { cities } = get();
      const city = cities.find((c) => c.id === cityId);
      
      if (!city || city.owner !== "player") return false;
      
      const building = CARD_LIBRARY.find((c) => c.id === buildingId && c.type === "building");
      if (!building) return false;
      
      const canAfford = Object.entries(building.cost).every(([resource, cost]) => {
        return city.resources[resource as ResourceType] >= (cost || 0);
      });
      
      if (!canAfford) return false;
      
      const improvement: Improvement = {
        id: building.id + "_" + Date.now(),
        name: building.name,
        description: building.description,
        bonusPerTurn: building.effect as Partial<Resources>,
        icon: building.icon,
      };
      
      const updatedCities = cities.map((c) => {
        if (c.id === cityId) {
          const newResources = { ...c.resources };
          Object.entries(building.cost).forEach(([resource, cost]) => {
            newResources[resource as ResourceType] -= cost || 0;
          });
          return {
            ...c,
            improvements: [...c.improvements, improvement],
            resources: newResources,
          };
        }
        return c;
      });
      
      set({ cities: updatedCities });
      return true;
    },

    purchaseUnit: (cityId) => {
      const { cities, playerArmyDeck } = get();
      const city = cities.find((c) => c.id === cityId);
      
      if (!city || city.owner !== "player") return false;
      if (playerArmyDeck.length >= 5) return false;
      
      const unitCost = 50;
      if (city.resources.money < unitCost) return false;
      
      const newUnit: MilitaryUnit = {
        id: "unit_" + Date.now() + Math.random(),
        name: "Warrior",
        attack: 10 + Math.floor(Math.random() * 5),
        defense: 8 + Math.floor(Math.random() * 5),
        owner: city.owner,
      };
      
      const updatedCities = cities.map((c) => {
        if (c.id === cityId) {
          return {
            ...c,
            resources: {
              ...c.resources,
              money: c.resources.money - unitCost,
            },
          };
        }
        return c;
      });
      
      set({
        cities: updatedCities,
        playerArmyDeck: [...playerArmyDeck, newUnit],
      });
      return true;
    },

    declareWar: (from, to) => {
      const { warStatus } = get();
      const warKey = `${from}_vs_${to}`;
      warStatus.set(warKey, true);
      set({ warStatus: new Map(warStatus) });
    },

    attackCity: (attacker, targetCity) => {
      set({
        phase: "combat",
        combatAttacker: attacker,
        combatDefender: targetCity,
      });
    },

    endCombat: (attackerWon) => {
      const { combatAttacker, combatDefender, cities } = get();
      
      if (attackerWon && combatDefender && combatAttacker) {
        const updatedCities = cities.map((c) => {
          if (c.id === combatDefender.id) {
            return { ...c, owner: combatAttacker };
          }
          return c;
        });
        
        set({
          cities: updatedCities,
          phase: "playing",
          combatAttacker: null,
          combatDefender: null,
        });
      } else {
        set({
          phase: "playing",
          combatAttacker: null,
          combatDefender: null,
        });
      }
    },

    setPhase: (phase) => set({ phase }),

    performAIActions: () => {
      const { cities, aiArmyDecks } = get();
      
      const aiOwners: CityOwner[] = ["independent1", "independent2", "empire"];
      
      aiOwners.forEach((owner) => {
        const ownerCities = cities.filter((c) => c.owner === owner);
        if (ownerCities.length === 0) return;
        
        const totalResources = ownerCities.reduce(
          (acc, city) => ({
            money: acc.money + city.resources.money,
            science: acc.science + city.resources.science,
            culture: acc.culture + city.resources.culture,
            diplomacy: acc.diplomacy + city.resources.diplomacy,
            religion: acc.religion + city.resources.religion,
          }),
          { money: 0, science: 0, culture: 0, diplomacy: 0, religion: 0 }
        );
        
        const aiUnits = aiArmyDecks.get(owner) || [];
        
        if (totalResources.money >= 50 && aiUnits.length < 5 && Math.random() > 0.6) {
          const newUnit: MilitaryUnit = {
            id: "ai_unit_" + Date.now() + Math.random(),
            name: "AI Warrior",
            attack: 10 + Math.floor(Math.random() * 5),
            defense: 8 + Math.floor(Math.random() * 5),
            owner,
          };
          
          const updatedArmyDecks = new Map(aiArmyDecks);
          updatedArmyDecks.set(owner, [...aiUnits, newUnit]);
          
          const updatedCities = cities.map((city) => {
            if (city.owner === owner && city.resources.money >= 50) {
              return {
                ...city,
                resources: {
                  ...city.resources,
                  money: city.resources.money - 50,
                },
              };
            }
            return city;
          });
          
          set({ aiArmyDecks: updatedArmyDecks, cities: updatedCities });
        }
        
        ownerCities.forEach((city) => {
          const affordableBuildings = CARD_LIBRARY.filter((card) => {
            if (card.type !== "building") return false;
            
            return Object.entries(card.cost).every(([resource, cost]) => {
              return city.resources[resource as ResourceType] >= (cost || 0);
            });
          });
          
          if (affordableBuildings.length > 0 && Math.random() > 0.7) {
            const chosenBuilding = affordableBuildings[Math.floor(Math.random() * affordableBuildings.length)];
            
            const improvement: Improvement = {
              id: chosenBuilding.id + "_ai_" + Date.now(),
              name: chosenBuilding.name,
              description: chosenBuilding.description,
              bonusPerTurn: chosenBuilding.effect as Partial<Resources>,
              icon: chosenBuilding.icon,
            };
            
            const updatedCities = cities.map((c) => {
              if (c.id === city.id) {
                const newResources = { ...c.resources };
                Object.entries(chosenBuilding.cost).forEach(([resource, cost]) => {
                  newResources[resource as ResourceType] -= cost || 0;
                });
                return {
                  ...c,
                  improvements: [...c.improvements, improvement],
                  resources: newResources,
                };
              }
              return c;
            });
            
            set({ cities: updatedCities });
          }
        });
      });
    },
  }))
);
