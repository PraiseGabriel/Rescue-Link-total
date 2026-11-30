import { EmergencyCategory } from '../types/emergency';

export interface FirstAidGuide {
  id: string;
  category: 'medical' | 'fire' | 'security';
  title: string;
  urgency: string;
  steps: string[];
  warning: string;
}

export const FIRST_AID_GUIDES: FirstAidGuide[] = [
  {
    id: 'med-cpr',
    category: 'medical',
    title: 'Unconscious & Not Breathing (CPR)',
    urgency: 'Act within seconds',
    steps: [
      'Check responsiveness: Tap shoulders firmly and shout "Are you okay?"',
      'Call a nearby Uyo hospital from your Stations list on speakerphone immediately or send someone for help.',
      'Lay the person flat on their back on a firm surface and tilt head back slightly to open the airway.',
      'Place the heel of one hand on the center of the chest, lock your other hand on top, and push hard and fast (100–120 compressions per minute, about 5 cm deep).',
      'Let the chest rise completely between pushes. Do not stop until breathing returns or medics arrive.',
    ],
    warning: 'Do not give water, food, or oral medication to an unconscious person.',
  },
  {
    id: 'med-bleeding',
    category: 'medical',
    title: 'Severe Bleeding Control',
    urgency: 'Stop blood loss fast',
    steps: [
      'Press firmly and directly onto the wound using a clean cloth, gauze, or clothing.',
      'Maintain continuous steady pressure for at least 10 minutes without lifting the cloth to peek.',
      'If blood soaks through, place another clean cloth directly on top of the first one.',
      'If the wound is on an arm or leg and bleeding is life-threatening and will not stop, tie a wide cloth strip 5–7 cm above the wound (never on a joint) tightly enough to stop bleeding.',
      'Keep the injured person warm and lying flat while waiting for medical help.',
    ],
    warning: 'Never remove an impaled object—pack dressings firmly around it instead.',
  },
  {
    id: 'med-choking',
    category: 'medical',
    title: 'Choking (Adult & Older Child)',
    urgency: 'Airway blocked',
    steps: [
      'Ask "Are you choking?" If they cannot speak, cough forcefully, or breathe, act immediately.',
      'Stand slightly behind and to the side, support their chest with one hand, and lean them forward.',
      'Deliver up to 5 firm back blows between the shoulder blades using the heel of your hand.',
      'If still choking, stand behind them, place a fist just above the navel, grasp it with your other hand, and pull sharply inward and upward up to 5 times.',
      'Alternate 5 back blows and 5 abdominal thrusts until the object clears or help arrives.',
    ],
    warning: 'For pregnant individuals or infants under 1 year, use chest thrusts instead of abdominal thrusts.',
  },
  {
    id: 'med-recovery',
    category: 'medical',
    title: 'Recovery Position (Breathing, Unconscious)',
    urgency: 'Protect the airway',
    steps: [
      'Confirm the person is breathing normally before moving them.',
      'Kneel beside them and place the arm nearest to you at a right angle to their body.',
      'Bring their far hand across their chest so the back of the hand rests against their near cheek.',
      'Bend their far knee up, hold it, and gently roll the person toward you onto their side.',
      'Tilt the chin slightly up to keep the airway open and monitor breathing continuously.',
    ],
    warning: 'Avoid twisting the neck or spine if a fall, road crash, or spinal injury is suspected.',
  },
  {
    id: 'med-burns',
    category: 'medical',
    title: 'Burns & Scalds',
    urgency: 'Cool immediately',
    steps: [
      'Move the person away from the heat source safely.',
      'Hold the burned area under cool (not ice-cold) running water for at least 20 minutes.',
      'Gently remove rings, watches, or tight clothing near the burn before swelling starts, unless stuck to skin.',
      'Cover the burn loosely with clean cling film or a sterile non-fluffy cloth.',
    ],
    warning: 'Never apply toothpaste, palm oil, butter, eggs, or ice directly onto a burn.',
  },
  {
    id: 'fire-evacuate',
    category: 'fire',
    title: 'Building Fire Evacuation',
    urgency: 'Leave immediately',
    steps: [
      'Shout "Fire!" to alert everyone nearby and trigger any building alarm.',
      'Before opening a closed door, feel the door and handle with the back of your hand. If hot, do not open it—use another exit.',
      'Use stairs only. Never use an elevator during a fire.',
      'Close doors behind you as you leave to slow fire and smoke spread.',
      'Move well away from the building to an open assembly area and call the nearest Uyo fire station.',
    ],
    warning: 'Never go back inside a burning building for phones, money, or belongings.',
  },
  {
    id: 'fire-smoke',
    category: 'fire',
    title: 'Stay Low Under Smoke',
    urgency: 'Toxic air rises',
    steps: [
      'Drop immediately to your hands and knees—cleaner, cooler air stays within 30–60 cm of the floor.',
      'Cover your nose and mouth with a damp cloth or shirt if available.',
      'Crawl along a wall to locate the nearest exit door or window.',
      'If trapped in a room, seal door gaps with wet towels or clothes and signal rescuers from a window.',
    ],
    warning: 'Do not stand upright in heavy smoke; just two breaths of toxic smoke can cause collapse.',
  },
  {
    id: 'fire-stop-drop-roll',
    category: 'fire',
    title: 'Stop, Drop & Roll (Clothes on Fire)',
    urgency: 'Smother flames',
    steps: [
      'STOP immediately—do not run, as running feeds oxygen to the flames.',
      'DROP flat to the ground and cover your face and eyes with your hands.',
      'ROLL over back and forth continuously until the flames are completely smothered.',
      'Cool burned skin with cool clean water for 20 minutes once flames are out.',
    ],
    warning: 'If helping someone else, smother flames with a heavy blanket, coat, or rug—never synthetic nylon.',
  },
  {
    id: 'fire-extinguisher',
    category: 'fire',
    title: 'When & How to Use an Extinguisher (PASS)',
    urgency: 'Small contained fires only',
    steps: [
      'Only fight a fire if everyone else is evacuating, the fire station has been alerted, the fire is small (trash-bin size), and your back is to a clear exit.',
      'P — PULL the safety pin at the top of the extinguisher.',
      'A — AIM the nozzle low at the base of the flames, standing 2–3 meters back.',
      'S — SQUEEZE the handle firmly and evenly.',
      'S — SWEEP from side to side across the base of the fire until out.',
    ],
    warning: 'Never pour water on cooking oil, petrol, diesel, or live electrical fires.',
  },
  {
    id: 'sec-escape',
    category: 'security',
    title: 'Get to Safety & Break Contact',
    urgency: 'Distance saves lives',
    steps: [
      'Leave the danger zone immediately if there is a safe path away from the threat.',
      'Leave bags and heavy items behind—your speed and mobility matter most.',
      'Put solid cover (concrete walls, brick buildings, engine blocks) between yourself and any gunfire or threat.',
      'Keep hands visible when approaching responding security forces.',
    ],
    warning: 'Do not stop to film active armed threats; prioritize getting behind solid cover first.',
  },
  {
    id: 'sec-hide',
    category: 'security',
    title: 'Hide, Lock & Silence Devices',
    urgency: 'Stay undetected',
    steps: [
      'Enter a secure room with a solid door and lock or barricade it with heavy furniture.',
      'Turn off all room lights, close curtains/blinds, and stay low away from windows and doors.',
      'Switch your phone to silent mode and disable vibration and screen lock-sound.',
      'Lower screen brightness completely and stay quiet until verified responders clear the area.',
    ],
    warning: 'Do not unlock the door for unverified voices; verify official responder identity first.',
  },
  {
    id: 'sec-deescalate',
    category: 'security',
    title: 'Do Not Confront Armed Threats',
    urgency: 'Protect life over property',
    steps: [
      'Avoid arguing, sudden movements, or physical confrontation if cornered.',
      'Keep your hands open and clearly visible, maintain calm breathing, and avoid staring challengingly.',
      'Hand over phones, cash, or vehicle keys without resistance if demanded.',
      'Trigger SOS silently once out of immediate line of sight.',
    ],
    warning: 'Never chase fleeing armed suspects or attempt citizen arrest alone.',
  },
  {
    id: 'sec-details',
    category: 'security',
    title: 'Key Details to Note for Police Responders',
    urgency: 'Observe safely',
    steps: [
      'Exact location: Street name, junction, estate, or Uyo landmark (e.g., Ibom Plaza, Oron Road, Shelter Afrique).',
      'Number of suspects, approximate height/build, clothing colors, and any visible weapons.',
      'Vehicle details: Plate number, make/model, color, and direction of travel.',
      'Number of injured people needing ambulance support.',
    ],
    warning: 'Share observations only once you are in a safe location.',
  },
];

export interface ContextualGuidance {
  sectionTitle: string;
  waitMessage: string;
  recommendedGuide: FirstAidGuide;
  categoryGuides: FirstAidGuide[];
}

export function matchFirstAidForReport(
  emergencyType: EmergencyCategory,
  description: string,
  silentMode = false
): ContextualGuidance {
  const text = description.toLowerCase();

  const findById = (id: string) =>
    FIRST_AID_GUIDES.find((g) => g.id === id) || FIRST_AID_GUIDES[0];

  if (emergencyType === 'medical') {
    const categoryGuides = FIRST_AID_GUIDES.filter((g) => g.category === 'medical');
    let matchedId = 'med-cpr';

    if (/bleed|blood|cut|wound|stab|slash|gash|injury/.test(text)) {
      matchedId = 'med-bleeding';
    } else if (/chok|swallow|throat|food stuck|airway/.test(text)) {
      matchedId = 'med-choking';
    } else if (/burn|scald|boiling|hot water|acid|steam/.test(text)) {
      matchedId = 'med-burns';
    } else if (/seizure|fit|convuls|vomit|drunk|side|breathing/.test(text)) {
      matchedId = 'med-recovery';
    } else if (/faint|collapse|unconscious|heart|cpr|not breathing|pulse/.test(text)) {
      matchedId = 'med-cpr';
    }

    return {
      sectionTitle: 'Immediate First Aid Treatment',
      waitMessage:
        'Medical responders have been alerted. Stay with the person, keep calm, and wait for help while following these steps:',
      recommendedGuide: findById(matchedId),
      categoryGuides,
    };
  }

  if (emergencyType === 'fire') {
    const categoryGuides = FIRST_AID_GUIDES.filter((g) => g.category === 'fire');
    let matchedId = 'fire-evacuate';

    if (/cloth|shirt|dress|hair|person on fire|body/.test(text)) {
      matchedId = 'fire-stop-drop-roll';
    } else if (/smoke|inhale|cough|suffocat|trap|window/.test(text)) {
      matchedId = 'fire-smoke';
    } else if (/extinguisher|small fire|kitchen|gas|cooker|stove|spark/.test(text)) {
      matchedId = 'fire-extinguisher';
    }

    return {
      sectionTitle: 'Immediate Fire Safety Action',
      waitMessage:
        'Fire responders have been alerted. Get to a safe open area outside, do not re-enter, and wait for fire crews:',
      recommendedGuide: findById(matchedId),
      categoryGuides,
    };
  }

  if (emergencyType === 'security') {
    const categoryGuides = FIRST_AID_GUIDES.filter((g) => g.category === 'security');
    let matchedId = silentMode ? 'sec-hide' : 'sec-escape';

    if (/hide|lock|room|door|inside|house|compound|intruder|burglar|break/.test(text)) {
      matchedId = 'sec-hide';
    } else if (/gun|armed|robber|cult|knife|machete|weapon|confront|demand/.test(text)) {
      matchedId = 'sec-deescalate';
    } else if (/car|plate|suspect|saw|flee|direction|description/.test(text)) {
      matchedId = 'sec-details';
    }

    return {
      sectionTitle: 'Immediate Security Protocol',
      waitMessage:
        'Security responders have been alerted. Stay hidden or in a secure location, keep quiet, and wait for verified responders:',
      recommendedGuide: findById(matchedId),
      categoryGuides,
    };
  }

  // General emergency: inspect description for medical/fire/security clues, otherwise show general safety & medical/fire/security quick access
  let matchedId = silentMode ? 'sec-hide' : 'med-cpr';
  if (/bleed|blood|wound|cut/.test(text)) matchedId = 'med-bleeding';
  else if (/chok/.test(text)) matchedId = 'med-choking';
  else if (/burn|scald/.test(text)) matchedId = 'med-burns';
  else if (/smoke|fire|flame|burn/.test(text)) matchedId = 'fire-evacuate';
  else if (/gun|rob|attack|threat|intruder|hide|kidnap/.test(text)) matchedId = 'sec-hide';

  return {
    sectionTitle: 'Immediate Safety & First Aid',
    waitMessage:
      'Emergency responders have been alerted. Please stay in a safe spot and wait for assistance while reviewing these steps:',
    recommendedGuide: findById(matchedId),
    categoryGuides: [
      findById('med-cpr'),
      findById('med-bleeding'),
      findById('fire-evacuate'),
      findById('sec-hide'),
    ],
  };
}
