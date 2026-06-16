/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Symptom } from "../types";

export const BEHAVIOR_DATABASE: Symptom[] = [
  // --- DOG BEHAVIORS & SYMPTOMS ---
  {
    id: "dog_slow_tail",
    label: "Relaxed tail wag, soft eyes",
    level: "healthy",
    category: "body_language",
    description: "A loose, wide tail wag aligning with a relaxed, loose body posture.",
    species: ["dog"]
  },
  {
    id: "dog_play_bow",
    label: "Play bow (chest low, rear high)",
    level: "healthy",
    category: "body_language",
    description: "Inviting interaction or play. Signifies comfort and joyful anticipation.",
    species: ["dog"]
  },
  {
    id: "dog_belly_expose",
    label: "Exposing belly with loose limbs",
    level: "healthy",
    category: "body_language",
    description: "A secure state showing complete trust, safety, and lack of defensiveness.",
    species: ["dog"]
  },
  {
    id: "dog_hiding_trembling",
    label: "Hiding, trembling, or low tail",
    level: "alert",
    category: "body_language",
    description: "Indicates fear, high stress, or sensory overload.",
    species: ["dog"]
  },
  {
    id: "dog_panting_red_gums",
    label: "Heavy panting + bright red/blue gums",
    level: "emergency",
    category: "lethargy",
    description: "CRITICAL warning for heatstroke, oxygen deprivation, or respiratory failure.",
    species: ["dog"]
  },
  {
    id: "dog_bloat_attempt_vomit",
    label: "Swollen/tense stomach + dry heaving",
    level: "emergency",
    category: "other",
    description: "CRITICAL hazard: Suspected Gastric Dilatation-Volvulus (GDV/Bloat). True clinical emergency.",
    species: ["dog"]
  },
  {
    id: "dog_paw_licking",
    label: "Obsessive paw licking or chewing",
    level: "alert",
    category: "other",
    description: "Commonly triggered by contact dermatitis, seasonal allergies, or localized anxiety.",
    species: ["dog"]
  },

  // --- CAT BEHAVIORS & SYMPTOMS ---
  {
    id: "cat_slow_blink",
    label: "Slow blinking + soft purring",
    level: "healthy",
    category: "body_language",
    description: "The feline sign of trust and affection, feeling fully secure in the space.",
    species: ["cat"]
  },
  {
    id: "cat_scratching",
    label: "Scratching vertical furniture posts",
    level: "healthy",
    category: "other",
    description: "Healthy natural instinct to stretch muscle groups and leave scent markers.",
    species: ["cat"]
  },
  {
    id: "cat_bunt",
    label: "Head bunting / rubbing face on things",
    level: "healthy",
    category: "body_language",
    description: "Depositing comforting facial pheromones to claim a safe territory.",
    species: ["cat"]
  },
  {
    id: "cat_litter_strain",
    label: "Straining in litter box (producing little/no urine)",
    level: "emergency",
    category: "elimination",
    description: "LIFETHREATENING. Potential urethral obstruction (FLUTD). Highly fatal within 24-48 hours.",
    species: ["cat"]
  },
  {
    id: "cat_hiding_purring",
    label: "Hiding in dark spots while purring continuously",
    level: "alert",
    category: "lethargy",
    description: "Cats purr to self-soothe in times of extreme physical pain or bone fracture.",
    species: ["cat"]
  },
  {
    id: "cat_open_mouth_breathing",
    label: "Open mouth breathing or gasping",
    level: "emergency",
    category: "body_language",
    description: "CRITICAL emergency. Cats breathe through their mouths only under deep respiratory stress.",
    species: ["cat"]
  },
  {
    id: "cat_drag_hind_legs",
    label: "Hind leg weakness or dragging legs",
    level: "emergency",
    category: "body_language",
    description: "CRITICAL: Suspected Saddle Thrombus (arterial clot). Causes severe pain and lack of blood flow.",
    species: ["cat"]
  },

  // --- RABBIT BEHAVIORS & SYMPTOMS ---
  {
    id: "rabbit_binky",
    label: "Binky (jumping, twisting in mid-air)",
    level: "healthy",
    category: "body_language",
    description: "An expression of pure joy, extreme energy, and safety in rabbits.",
    species: ["rabbit"]
  },
  {
    id: "rabbit_chinning",
    label: "Chinning (rubbing chin on items)",
    level: "healthy",
    category: "other",
    description: "Scent-marking territory with scent glands located under their chins.",
    species: ["rabbit"]
  },
  {
    id: "rabbit_not_eating_pooping",
    label: "Not eating or pooping for 12+ hours",
    level: "emergency",
    category: "eating_drinking",
    description: "CRITICAL: GI Stasis in rabbits is a rapid and highly fatal medical emergency.",
    species: ["rabbit"]
  },
  {
    id: "rabbit_head_tilt",
    label: "Severe head tilt / loss of balance",
    level: "alert",
    category: "body_language",
    description: "Indicates inner ear infection (otitis media) or Encephalitozoon cuniculi (E. cuniculi).",
    species: ["rabbit"]
  },

  // --- BIRD BEHAVIORS & SYMPTOMS ---
  {
    id: "bird_singing",
    label: "Singing, chatting, or preening feathers",
    level: "healthy",
    category: "vocalization",
    description: "Signals a comfortable, active environment and high mental wellbeing.",
    species: ["bird"]
  },
  {
    id: "bird_puffed_bottom",
    label: "Sitting puffed up on the cage bottom",
    level: "emergency",
    category: "lethargy",
    description: "CRITICAL: Birds mask illness until near death; sitting on the floor means severe fatigue.",
    species: ["bird"]
  },
  {
    id: "bird_tail_bobbing",
    label: "Heavy breathing with rhythmic tail bobbing",
    level: "emergency",
    category: "body_language",
    description: "CRITICAL: Indicates extreme respiratory distress or abdominal pressure.",
    species: ["bird"]
  },

  // --- GENERAL/ALL BEHAVIORS & SYMPTOMS ---
  {
    id: "all_appetite_loss",
    label: "Complete loss of appetite / refusing water",
    level: "alert",
    category: "eating_drinking",
    description: "Fever, nausea, system pain, or underlying systemic disease.",
    species: ["dog", "cat", "rabbit", "bird", "other"]
  },
  {
    id: "all_extreme_lethargy",
    label: "Extreme lethargy (unresponsive/flat)",
    level: "emergency",
    category: "lethargy",
    description: "CRITICAL: Severe systemic shock, poisoning, or internal hemorrhaging.",
    species: ["dog", "cat", "rabbit", "bird", "other"]
  },
  {
    id: "all_screaming",
    label: "Crying out / vocalizing in distress",
    level: "alert",
    category: "vocalization",
    description: "Obvious pain when moving, pressure in abdomen, or neurological panics.",
    species: ["dog", "cat", "rabbit", "bird", "other"]
  }
];
