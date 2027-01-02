import { create } from "zustand";
import { NPC_COUNT } from "@constants/dialogues";

// Only things the UI needs to re-render on live here. Per-frame state (player
// position, camera yaw) deliberately does not — see lib/3d/playerState.js.

export const useVillage = create((set, get) => ({
  ready: false,
  quality: "high",
  muted: true,
  showHelp: false,
  /** True while the player is aboard the mail plane — the HUD and the mobile
   *  controls change shape, everything per-frame reads lib/3d/playerState. */
  flying: false,

  /** Whatever panel is currently covering the world, or null. */
  overlay: null,
  /** Nearest thing the player could interact with right now, or null. */
  nearest: null,

  visited: {},
  /** Places out in the country you have walked to, and the latest of them for
   *  the HUD to announce. */
  found: {},
  lastFound: null,
  crossedBridge: false,
  celebrated: false,

  tourStop: -1,

  setReady: (ready) => set({ ready }),
  setFlying: (flying) => set({ flying }),
  setQuality: (quality) => set({ quality }),
  toggleMuted: () => set((s) => ({ muted: !s.muted })),
  setNearest: (nearest) => {
    const current = get().nearest;
    if (current?.id === nearest?.id) return;
    set({ nearest });
  },

  openDialogue: (npcId) => {
    const visited = { ...get().visited, [npcId]: true };
    const done = Object.keys(visited).length >= NPC_COUNT;
    set({
      overlay: { type: "dialogue", npcId, nodeId: null },
      visited,
      celebrated: get().celebrated || done,
    });
  },
  setDialogueNode: (nodeId) =>
    set((s) =>
      s.overlay?.type === "dialogue"
        ? { overlay: { ...s.overlay, nodeId } }
        : {}
    ),
  openPanel: (type, id = null) => set({ overlay: { type, id } }),
  closeOverlay: () => set({ overlay: null }),

  markFound: (place) =>
    set((s) =>
      s.found[place.id]
        ? {}
        : { found: { ...s.found, [place.id]: true }, lastFound: place }
    ),

  markBridgeCrossed: () =>
    set((s) =>
      s.crossedBridge
        ? {}
        : { crossedBridge: true, overlay: s.overlay ?? { type: "story" } }
    ),

  startTour: () => set({ tourStop: 0, overlay: null }),
  advanceTour: (index) => set({ tourStop: index }),
  endTour: () => set({ tourStop: -1 }),
}));

export const visitedCount = (visited) => Object.keys(visited).length;
