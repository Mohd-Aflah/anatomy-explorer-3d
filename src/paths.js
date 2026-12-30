// Guided ways through the body. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
// Each step is [part, text]. Where the model lacks something on the way, the text says so.
export const PATHS = [
  {
    id: 'blood',
    name: 'The way of the blood',
    about: 'Round the body once: to the lungs, back to the heart and out to the organs.',
    steps: [
      [
        'veins',
        'Blood that is low in oxygen comes back from the body in the veins. They join into two large veins that enter the right side of the heart.',
      ],
      ['heart', 'The right side of the heart takes this blood in and pumps it towards the lungs.'],
      [
        'lung-arteries',
        'The lung arteries lead the blood away from the heart and into both lungs, where they branch again and again.',
      ],
      [
        'airways',
        'The airways end in tiny air sacs. There the blood takes up oxygen and gives off carbon dioxide. The air sacs are not in this model.',
      ],
      [
        'heart',
        'The lung veins, which are also missing here, bring the blood back to the left side of the heart. This is the stronger side, because it pumps to the whole body.',
      ],
      ['aorta', 'The blood leaves the heart through the aorta, which arches over and runs down in front of the spine.'],
      ['coronary', 'The first branches of the aorta feed the heart muscle itself.'],
      [
        'arteries',
        'Further branches lead to the head, the arms, the organs and the legs. In the smallest vessels oxygen passes into the tissue, and the blood starts its way back through the veins.',
      ],
    ],
  },
  {
    id: 'food',
    name: 'The way of food',
    about: 'From the mouth to the end of the large intestine, with the organs that help.',
    steps: [
      ['tongue', 'The tongue moves food between the teeth and pushes it back to start swallowing.'],
      ['salivary', 'Saliva makes the food soft and slippery. It also begins to break down starch.'],
      ['gullet', 'Waves of muscle squeeze each swallow down the gullet, behind the windpipe and the heart.'],
      ['stomach', 'The stomach mixes the food with acid and enzymes, and lets it out a little at a time.'],
      ['duodenum', 'In the first part of the small intestine, juices from the liver and the pancreas join the food.'],
      ['liver', 'The liver makes bile, which helps to digest fat.'],
      ['gallbladder', 'The gallbladder stores bile and squeezes it out when fatty food arrives.'],
      ['pancreas', 'The pancreas sends enzymes into the duodenum. They break down starch, protein and fat.'],
      ['small-bowel', 'Most nutrients pass through the wall of the small intestine into the blood.'],
      ['large-bowel', 'The large intestine takes back water and salts. What is left becomes stool.'],
      ['rectum', 'Stool is held here until it leaves the body.'],
    ],
  },
  {
    id: 'air',
    name: 'The way of air',
    about: 'One breath in and out.',
    steps: [
      [
        'diaphragm',
        'Breathing in begins with this muscle. It tightens and flattens, the chest gets larger, and air flows in.',
      ],
      [
        'ribs',
        'Muscles between the ribs lift them up and out, which makes more room. Those muscles are not in this model.',
      ],
      [
        'windpipe',
        'Air comes through the nose or mouth and past the voice box, which are missing here, into the windpipe. Rings of cartilage hold it open.',
      ],
      [
        'airways',
        'The windpipe splits into two main branches, one for each lung. They go on branching until they end in tiny air sacs.',
      ],
      [
        'lung-arteries',
        'The lung arteries bring blood to the air sacs. It gives off carbon dioxide and takes up oxygen.',
      ],
      [
        'diaphragm',
        'At rest, breathing out needs no effort. The diaphragm relaxes and rises, the stretched lungs shrink back, and the air flows out.',
      ],
    ],
  },
  {
    id: 'urine',
    name: 'The way of urine',
    about: 'How the body gets rid of waste and extra water.',
    steps: [
      ['aorta', 'On its way down, the aorta gives off a branch to each kidney.'],
      [
        'kidneys',
        'The kidneys filter the blood. Most of the water and the useful substances go back into it. Waste and extra water become urine.',
      ],
      ['ureters', 'Small waves of muscle push the urine down the two ureters.'],
      ['bladder', 'The bladder stretches as it fills, and stores the urine until you go to the toilet.'],
      [
        'prostate',
        'Urine leaves the bladder through the urethra, a tube that is not in this model. In male bodies its first part runs through the prostate.',
      ],
    ],
  },
  {
    id: 'sight',
    name: 'From the eye to the brain',
    about: 'How light becomes something you recognise.',
    steps: [
      ['eyes', 'The cornea and the lens focus light on the back of each eye, where it is turned into nerve signals.'],
      [
        'occipital',
        'The optic nerves, which are not in this model, carry the signals towards the back of the brain. The outer layer of the occipital lobes is the first part of it to work on what you see.',
      ],
      [
        'temporal',
        'From there one stream of signals leads to the temporal lobes, which help to recognise faces and objects.',
      ],
      ['parietal', 'Another stream leads to the parietal lobes, which help to judge where things are.'],
    ],
  },
  {
    id: 'movement',
    name: 'From a plan to a movement',
    about: 'How the brain moves a hand.',
    steps: [
      ['frontal', 'A strip at the back of the frontal lobes sends out the signals for movements you choose to make.'],
      [
        'brainstem',
        'The signals run down through the brainstem. Most of the nerve fibres cross to the other side there, so each half of the brain moves the opposite side of the body.',
      ],
      [
        'neck-spine',
        'The spinal cord, which is not in this model, leads on inside the spine. Nerves for the arms leave it at the neck.',
      ],
      [
        'hand',
        'The nerves reach the muscles, the muscles pull on the bones, and the hand moves. Most muscles are missing from this model.',
      ],
      ['cerebellum', 'The cerebellum compares the movement with the plan and keeps it smooth.'],
    ],
  },
  {
    id: 'weight',
    name: 'The way of the weight',
    about: 'How bones carry the upper body when you stand.',
    steps: [
      ['low-spine', 'The lower spine carries the weight of the head, arms and trunk.'],
      ['sacrum', 'It passes the weight to the sacrum, which sits like a wedge between the hip bones.'],
      ['pelvis', 'The hip bones pass it on to the sockets of the two hip joints.'],
      ['femur', 'The thigh bones lead it down to the knees.'],
      ['tibia', 'Below the knee, the shin bones carry most of it. The thin fibula beside them carries little.'],
      ['foot', 'The arches of the feet spread the weight between the heel and the front of the foot.'],
    ],
  },
];
