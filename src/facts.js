// What each structure is and does. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
export const SYSTEMS = [
  ['brain', 'Brain and eyes'],
  ['heart', 'Heart and vessels'],
  ['breathing', 'Breathing'],
  ['digestion', 'Digestion'],
  ['urinary', 'Urinary'],
  ['glands', 'Glands and immune'],
  ['bones', 'Bones'],
  ['skin', 'Skin'],
];
export const FACTS = {
  skin: [
    'Skin',
    '#d9a184',
    'The largest organ. It keeps water in and germs out, helps control temperature, and senses touch, heat and pain.',
  ],
  skull: [
    'Skull',
    '#ece3cf',
    'Bones joined at seams that barely move. They protect the brain and hold the eyes, nose and upper teeth in place.',
  ],
  jaw: [
    'Jaw bone',
    '#e6dabf',
    'The mandible. It is the only skull bone that moves freely, hinging just in front of each ear.',
  ],
  hyoid: [
    'Hyoid bone',
    '#e6dabf',
    'A small horseshoe-shaped bone under the tongue. It touches no other bone and is held up by muscles and ligaments.',
  ],
  'neck-spine': [
    'Neck spine',
    '#ebe0c8',
    'Seven cervical vertebrae. The top two, the atlas and axis, let you nod and turn your head.',
  ],
  'chest-spine': ['Chest spine', '#e6d9bd', 'Twelve thoracic vertebrae. The ribs join them at the back.'],
  'low-spine': [
    'Lower spine',
    '#ebe0c8',
    'Five lumbar vertebrae, the largest in the spine. They carry most of the weight of the upper body.',
  ],
  sacrum: [
    'Sacrum',
    '#e0d2b3',
    'Five vertebrae that fuse into one bone by adulthood. It passes weight from the spine to the hips.',
  ],
  ribs: [
    'Ribs',
    '#ece3cf',
    'Twelve pairs. They guard the heart and lungs, and swing up and out as you breathe in. Springy cartilage joins most of them to the breastbone.',
  ],
  breastbone: ['Breastbone', '#e0d2b3', 'The sternum, made of three parts. It protects the heart from the front.'],
  collarbones: [
    'Collarbones',
    '#e6dabf',
    'The clavicles. They hold the shoulders out to the side, and are among the bones broken most often.',
  ],
  'shoulder-blades': [
    'Shoulder blades',
    '#e6dabf',
    'The scapulae. They slide over the back of the ribs and form the shallow sockets of the shoulders.',
  ],
  humerus: [
    'Upper arm bones',
    '#ebe0c8',
    'The humerus. The "funny bone" feeling comes from a nerve that runs behind it at the elbow, not from the bone.',
  ],
  radius: [
    'Radius',
    '#ece3cf',
    'The forearm bone on the thumb side. It rolls around the ulna when you turn your palm.',
  ],
  ulna: ['Ulna', '#e0d2b3', 'The forearm bone on the little finger side. Its upper end is the point of the elbow.'],
  hand: [
    'Hand bones',
    '#ebe0c8',
    'Each hand has 27 bones: 8 in the wrist, 5 in the palm and 14 in the fingers and thumb.',
  ],
  pelvis: [
    'Hip bones',
    '#e6dabf',
    'Two large curved bones. With the sacrum they form the pelvis, which holds the bladder and bowel and takes the weight of the body.',
  ],
  femur: ['Thigh bones', '#ebe0c8', 'The femur is the longest and strongest bone in the body.'],
  kneecap: [
    'Kneecaps',
    '#e0d2b3',
    'The patella sits inside a tendon and gives the thigh muscles more leverage to straighten the knee.',
  ],
  tibia: ['Shin bones', '#ece3cf', 'The tibia carries most of the weight of the lower leg.'],
  fibula: ['Fibula', '#e0d2b3', 'The thin outer bone of the lower leg. It bears little weight but steadies the ankle.'],
  foot: [
    'Foot bones',
    '#ebe0c8',
    'Each foot has 26 bones, set in arches that spread the load and spring back with each step.',
  ],
  heart: [
    'Heart',
    '#b8323a',
    'A muscle with four chambers. The right side pumps blood to the lungs and the left side pumps it to the rest of the body, about 100,000 beats a day.',
  ],
  coronary: [
    "Heart's own vessels",
    '#e8a13c',
    'The coronary arteries feed the heart muscle itself, and cardiac veins drain it. A blocked coronary artery causes a heart attack.',
  ],
  aorta: [
    'Aorta',
    '#d1353d',
    'The largest artery. It rises from the heart, arches over and runs down in front of the spine.',
  ],
  arteries: [
    'Arteries',
    '#d4474c',
    'They carry blood away from the heart under pressure. Most of them bring oxygen to the organs and limbs.',
  ],
  veins: [
    'Veins',
    '#4a66b5',
    'They bring blood back to the heart at low pressure. Many limb veins have valves that stop it flowing backwards.',
  ],
  'lung-arteries': [
    'Lung arteries',
    '#6d78c4',
    'They carry blood low in oxygen from the heart to the lungs. They are arteries because they lead away from the heart.',
  ],
  windpipe: [
    'Windpipe',
    '#7fb8b0',
    'The trachea. C-shaped rings of cartilage keep it open while the soft back lets the gullet bulge as you swallow.',
  ],
  airways: [
    'Airways of the lungs',
    '#8fcabf',
    'The windpipe splits into bronchi that branch again and again, ending in tiny air sacs. The spongy lung tissue around them is not in this model.',
  ],
  diaphragm: [
    'Diaphragm',
    '#c0705f',
    'The main breathing muscle. It flattens as you breathe in, which draws air into the lungs. Hiccups are its sudden spasms.',
  ],
  tongue: [
    'Tongue',
    '#d9797c',
    'A bundle of muscles covered in taste buds. It moves food, starts swallowing and shapes speech.',
  ],
  gullet: [
    'Gullet',
    '#d79a7d',
    'The oesophagus. Waves of muscle squeeze food down to the stomach in several seconds, even if you are lying down.',
  ],
  stomach: [
    'Stomach',
    '#de9a86',
    'It churns food with acid and enzymes. A layer of mucus keeps it from digesting itself.',
  ],
  liver: [
    'Liver',
    '#8a3f33',
    'The largest organ inside the body. It processes nutrients, breaks down alcohol and many medicines, and makes bile. It can regrow after part is lost.',
  ],
  gallbladder: [
    'Gallbladder',
    '#6f9a45',
    'It stores bile from the liver and squeezes it out to help digest fat. People can live well without it.',
  ],
  pancreas: [
    'Pancreas',
    '#e2b35f',
    'It makes digestive juices, and hormones such as insulin that control blood sugar.',
  ],
  duodenum: [
    'Duodenum',
    '#d98c5f',
    'The first part of the small intestine, about 25 cm long. Bile and pancreatic juice enter here.',
  ],
  'small-bowel': [
    'Small intestine',
    '#e3a98f',
    'Several metres of coiled tube where most nutrients are absorbed. Tiny folds give it a very large surface.',
  ],
  'large-bowel': [
    'Large intestine',
    '#c98d74',
    'The colon. It takes back water and salts, and is home to trillions of bacteria.',
  ],
  appendix: [
    'Appendix',
    '#b5594a',
    'A narrow pouch at the start of the large intestine. It holds immune tissue, and may shelter helpful gut bacteria.',
  ],
  rectum: ['Rectum', '#b9765f', 'The last part of the large intestine, which holds stool until you go to the toilet.'],
  kidneys: [
    'Kidneys',
    '#9c4038',
    'They filter all of your blood many times a day, removing waste and balancing water and salts. The right one usually sits a little lower.',
  ],
  ureters: [
    'Ureters',
    '#e0b860',
    'Two thin tubes that push urine from the kidneys to the bladder with small waves of muscle.',
  ],
  bladder: [
    'Bladder',
    '#e6c56c',
    'A stretchy muscular bag that stores urine. Most adults feel the need to go at about 200 to 350 ml.',
  ],
  prostate: [
    'Prostate',
    '#c9886b',
    'A gland about the size of a walnut, found in male bodies. It adds fluid to semen and surrounds the start of the urethra.',
  ],
  adrenals: [
    'Adrenal glands',
    '#e39a3b',
    'One sits on each kidney. They make adrenaline, cortisol and other hormones.',
  ],
  spleen: ['Spleen', '#7d3150', 'It filters blood, removes worn-out red cells and helps fight infection.'],
  thymus: [
    'Thymus',
    '#d5a5b0',
    'Where T cells, a key part of the immune system, mature. It is largest in childhood and shrinks after puberty.',
  ],
  salivary: [
    'Salivary glands',
    '#e0b7a0',
    'These are the submandibular glands, under the jaw. They make most of the saliva you have at rest.',
  ],
  pituitary: [
    'Pituitary gland',
    '#e08a3a',
    'A pea-sized gland under the brain. Its hormones control growth and tell other glands what to do.',
  ],
  frontal: [
    'Frontal lobes',
    '#e3a3a8',
    'Planning, decisions, personality and speech. The strip at the back sends out movement signals.',
  ],
  parietal: ['Parietal lobes', '#e8c08e', 'Touch, body position and sense of space.'],
  temporal: ['Temporal lobes', '#a9c49a', 'Hearing, understanding language and recognising faces and objects.'],
  occipital: [
    'Occipital lobes',
    '#9db4d8',
    'Vision. Signals from the eyes are first processed here, at the very back of the head.',
  ],
  insula: [
    'Insula',
    '#c79ac2',
    'Folded deep inside each side of the brain. It is linked to taste, pain and awareness of the body.',
  ],
  cingulate: [
    'Cingulate gyrus',
    '#d3b0cf',
    'A curved fold near the middle of the brain, involved in emotion, attention and pain.',
  ],
  hippocampus: [
    'Hippocampus',
    '#e0803c',
    "It turns new experiences into lasting memories and helps you find your way. Alzheimer's disease affects it early.",
  ],
  ventricles: [
    'Brain ventricles',
    '#6fb1cf',
    'Connected spaces that make and hold the clear fluid that cushions the brain and spinal cord.',
  ],
  cerebellum: [
    'Cerebellum',
    '#c98f7a',
    "It keeps movement smooth and balanced. It holds more than half of the brain's nerve cells.",
  ],
  brainstem: [
    'Brainstem',
    '#d7ab7c',
    'The midbrain, pons and medulla. It controls breathing, heartbeat and sleep, and links the brain to the spinal cord.',
  ],
  eyes: [
    'Eyes',
    '#f1f2f4',
    'The cornea and lens focus light on the back of the eye, which turns it into nerve signals.',
  ],
};
