# How far can the sizes of a simplified body model be trusted? Checks on 62 parts of an open anatomy dataset in a web page

Mohammed Aflah, 2026. Technical report, not peer reviewed.

## Abstract

Anatomy pages show shapes, but rarely say how large they are or whether a size can be trusted. This report describes a body of 62 parts and 320,569 triangles, made from the open dataset BodyParts3D for use in a web page, and checks its measured sizes in two ways. First, the body height was estimated from 12 long bones with published formulas. 10 of 12 estimates lie within the error stated for the formula, and their average is 171.2 cm, against 171.9 cm in the model. Second, four organs were compared with the volumes of a reference man. The kidney, spleen and adrenal gland differ from it by 21 to 46 percent. The program refuses to give a volume for 31 of the 62 parts, because their surfaces are open or overlap. Lengths of bones in the model are therefore plausible, while its organ volumes describe one body and nobody else. The methods are known; the value is a public model that states what it does not know.

## Introduction

A 3D body in a web page looks exact. Its reader cannot see that parts were merged, that surfaces have holes, and that thousands of triangles were removed so that the page loads quickly. If such a page then prints "volume 113 ml", the number looks as sure as the picture.

This project takes the opposite way: it measures what can be measured, leaves a dash where it cannot, and checks the rest against published figures. The questions are:

- Do the bones of the simplified model still have believable lengths?
- How close are its organ volumes to those of a reference man?

## Data

BodyParts3D is an open set of body part shapes [1]. It was built on a voxel model called TARO, made from MRI images of a male volunteer at steps of 2 mm. The files used here are version 4.0. They were merged into 62 parts in eight systems, simplified, and stored in one file of 2.9 MB. The dataset files do not include lung tissue, the thyroid, nerves and most muscles as complete parts, so these are missing.

## Method

**Simplifying.** Triangles are removed with the meshoptimizer library until each part reaches its target. Points are stored with 16 bits over 1,800 mm, which is a step of 0.03 mm.

**Size.** The program gives the width, height and depth of a box along the directions of the body, and the volume enclosed by the surface. A volume is given only when every edge joins exactly two triangles that run along it in opposite directions, and when no two pieces share space. Otherwise the space would be counted twice or not be defined.

**Length of a bone.** For this report, the length is the longest straight line between any two points of the bone on one side.

## Experiments

1. Trotter and Gleser published formulas that estimate body height from the length of one long bone [2]. Their 1958 formulas for white American servicemen, separate for left and right, were applied to six bones. The coefficients were taken from a printed table [3].
2. The volumes of four organs were compared with the masses of the adult reference man of ICRP Publication 89 [4], as printed in an open article [5]. A density of 1.05 g/ml was assumed for all. Only organs with a volume in the model and a clear value in that table were used.

## Results

**Height from bones.** The skin of the model is 171.9 cm high.

| Bone | Side | Longest line, cm | Estimated height, cm | Away from the model, cm | Error stated for the formula, cm |
|---|---|---|---|---|---|
| Humerus | Left | 31.0 | 167.0 | −4.9 | 4.54 |
| Humerus | Right | 31.0 | 166.9 | −5.0 | 4.61 |
| Radius | Left | 23.9 | 169.6 | −2.3 | 4.59 |
| Radius | Right | 23.8 | 169.0 | −2.9 | 4.66 |
| Ulna | Left | 25.5 | 169.1 | −2.8 | 4.57 |
| Ulna | Right | 25.5 | 168.6 | −3.3 | 4.71 |
| Femur | Left | 46.7 | 173.3 | +1.4 | 3.97 |
| Femur | Right | 46.8 | 173.6 | +1.7 | 4.04 |
| Tibia | Left | 38.2 | 173.8 | +1.9 | 3.95 |
| Tibia | Right | 38.2 | 173.9 | +2.0 | 3.97 |
| Fibula | Left | 38.4 | 174.9 | +3.0 | 3.83 |
| Fibula | Right | 38.5 | 175.0 | +3.1 | 3.86 |

The leg bones give 173.3 to 175.0 cm and the arm bones 166.9 to 169.6 cm. The largest difference is −5.0 cm, from the right humerus. Left and right bones differ by at most 0.1 cm.

**Organ volumes.**

| Organ | Model, ml | Reference man, ml | Model as a share |
|---|---|---|---|
| Kidney, left | 103.3 | 145.7 | 71% |
| Spleen | 112.7 | 142.9 | 79% |
| Adrenal gland, left | 9.7 | 6.7 | 146% |
| Pituitary gland | 0.6 | 0.6 | 105% |

**What has no volume.** 31 parts passed the test for closed surfaces. 31 did not, among them the liver, the pancreas and the heart.

## Discussion

The bone lengths survive the simplifying. The arms point to a slightly shorter body than the legs, but the formulas come from another population, so this may say more about the formulas than about the model.

The organs show why the site does not call its volumes normal values. One healthy body can have a much smaller spleen than another. The pituitary gland agrees well, but at 0.6 ml and one shown decimal that comparison is coarse.

The most useful result may be the dashes. A simple formula would have printed a volume for every part, also for the 31 whose surface does not enclose a space.

## Limits

- The model was not compared with the unsimplified files, so the error made by simplifying alone is not known.
- The formulas of 1958 were made from white American servicemen. The volunteer behind the dataset is from Japan, and people differ in their proportions.
- The formulas were made for bones measured on a board, not for a longest line between points of a surface.
- One density for all organs is a rough choice, and it is not known how the organs of the volunteer were outlined.
- Four organs and one body cannot support a general claim about the dataset.
- The texts of the site were not reviewed by a doctor.

## Ethics and safe use

The site is for learning. It must not be used for diagnosis, treatment or planning. The data come from an open dataset under CC BY 4.0.

## Reproducing this work

With Node.js 22 and no other software:

1. `node tools/measure.mjs` measures all parts and writes `model/sizes.json`.
2. `node research/check.mjs` does both checks in under a second and writes `research/results.json`.
3. `npm test` measures the parts again and compares them with the stored sizes.

Building the model from the original files is described in [DOCUMENTATION.md](DOCUMENTATION.md).

## References

1. N. Mitsuhashi, K. Fujieda, T. Tamura, S. Kawamoto, T. Takagi, K. Okubo. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Research, 2009. https://pmc.ncbi.nlm.nih.gov/articles/PMC2686534/
2. M. Trotter, G. C. Gleser. A re-evaluation of estimation of stature based on measurements of stature taken during life and of long bones after death. American Journal of Physical Anthropology 16(1), 79-123, 1958.
3. Estimation of stature. Wikipedia, version of 3 September 2026. https://en.wikipedia.org/wiki/Estimation_of_stature
4. ICRP. Basic Anatomical and Physiological Data for Use in Radiological Protection: Reference Values. Publication 89, 2002.
5. J. Zhang, Y. H. Na, P. F. Caracappa, X. G. Xu. RPI-AM and RPI-AF, a pair of mesh-based, size-adjustable adult male and female computational phantoms using ICRP-89 parameters. Physics in Medicine and Biology 54, 5885-5908, 2009. https://pmc.ncbi.nlm.nih.gov/articles/PMC2849139/
