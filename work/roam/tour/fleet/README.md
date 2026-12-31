# RAAH Delhi Grand Tour motorcycle catalogue

Open outputs/RideIndia/Ride-India.html in a WebGL browser. In Bike garage, choose a motorcycle and open the 360° viewer. Stop rotation and use the left and right arrow keys to compare motorcycles at the same angle and zoom. The arrows follow the current garage filter. Escape returns to the garage. Selecting a preview does not spend credits.

## Modelling references

The first four garage positions use these references. IDs remain compatible with saved games.

| ID | Reference | Design choices in the game |
| --- | --- | --- |
| 9 | [KTM 390 Adventure India brochure](https://www.ktmindia.com/-/media/images/ktm/ktm-bikes/travel/2025-ktm-390-adv-x/broucher/ktm-390-adventure-brochure.pdf) | Narrow angular shrouds, exposed orange trellis, tall front tower, underslung exhaust |
| 0 | [Royal Enfield Himalayan 450](https://www.royalenfield.com/content/dam/open-pdf/royal-enfield-himalayan-450-technical-specifications-english-2026.pdf) | Rounded tank, tubular side rails, tall front wheel, single-cylinder engine and touring cases |
| 18 | [Royal Enfield Himalayan 750](https://www.royalenfield.com/in/en/motorcycles/himalayan-750/) | Longer front fairing, smaller front wheel, finned twin, twin headers and top box |
| 35 | [BMW R 1300 GS Adventure](https://www.press.bmwgroup.com/south-africa/article/detail/T0443595EN/the-new-bmw-r-1300-gs-adventure) | Wide shoulders, horizontal cylinder heads, shaft housing, lower crash bars and broad cases |

These are original game interpretations. Dimensions, bodywork and mechanical details are approximate. Some fittings, control hardware, running gear, luggage and the rider share meshes. Model names identify catalogue entries. The game embeds no manufacturer photographs or factory CAD.

## Source and builds

- designs.js defines each entry in millimetres. Prices, handling and ownership stay in the game data.
- structure.js, faces.js, panels.js and identity.js generate the individual shapes. assemble.js fits shared parts to the hard points. bike.js attaches the articulation nodes, lettering and lights.
- prepare.cjs partitions the common parts from the original Expedition assets. Run it again if those parts are rebaked.
- core.cjs validates all three detail levels. The game builds them as needed. You can run node work/roam/tour/fleet/core.cjs from the repository root to check the catalogue.
