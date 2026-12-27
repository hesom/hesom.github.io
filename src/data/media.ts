import type { ImageMetadata } from 'astro';
import type { Language } from './studies';
import type { FigureId, StudyId } from './publications';

import dragon00 from '../assets/papers/dragon-00.jpg';
import dragon05 from '../assets/papers/dragon-05.jpg';
import dragon10 from '../assets/papers/dragon-10.jpg';
import dragon20 from '../assets/papers/dragon-20.jpg';
import flowInput from '../assets/papers/flow-input.png';
import flowRestored from '../assets/papers/flow-reconstruction.png';
import uniform from '../assets/papers/sensor-uniform.png';
import learned from '../assets/papers/sensor-learned.png';
import curvilinear from '../assets/papers/sensor-curvilinear.png';
import pipeline from '../assets/papers/sensor-pipeline.png';
import tableColorEWA from '../assets/papers/table-color-ewa.jpg';
import tableColorBuffer from '../assets/papers/table-color-a-buffer.jpg';
import tableErrorEWA from '../assets/papers/table-error-ewa.jpg';
import tableErrorBuffer from '../assets/papers/table-error-a-buffer.jpg';
import colorEWA from '../assets/papers/memorial-color-ewa.png';
import colorBuffer from '../assets/papers/memorial-color-a-buffer.png';
import depthEWA from '../assets/papers/memorial-depth-ewa.png';
import depthBuffer from '../assets/papers/memorial-depth-a-buffer.png';
import memorialScale from '../assets/papers/memorial-scale.png';
import backbone from '../assets/papers/depth-backbone.png';
import refined from '../assets/papers/depth-refined.png';
import errorScale from '../assets/papers/depth-scale.png';
import deblurringPlot from '../assets/papers/energy-deblurring.png';

type Localized = Record<Language, string>;
type Frame = { file: ImageMetadata; label: Localized; alt: Localized };
type Pair = {
  source: FigureId;
  title: Localized;
  frames: [Frame, Frame];
  scale?: { file: ImageMetadata; caption: Localized };
};
export type ComparisonId = Exclude<FigureId, 'energy' | 'pipeline'> | 'memorialDepth' | 'tableError';

const words = (en: string, de: string = en): Localized => ({ en, de });
const frame = (file: ImageMetadata, label: Localized, alt: Localized): Frame => ({ file, label, alt });

// Four discrete renders in source order. The divider only changes the crop.
export const thresholds = [
  frame(dragon00, words('T = 0.0', 'T = 0,0'), words('Outliers hide almost the entire dragon.', 'Die Punktwolke ist so verrauscht, dass der Drache kaum zu erkennen ist.')),
  frame(dragon05, words('T = 0.5', 'T = 0,5'), words('The dragon is visible through a dense cloud of outliers.', 'Zwischen den Ausreißern ist der Drache zu erkennen.')),
  frame(dragon10, words('T = 1.0', 'T = 1,0'), words('Isolated specks remain around the dragon.', 'Einzelne Punkte bleiben um den Drachen sichtbar.')),
  frame(dragon20, words('T = 2.0', 'T = 2,0'), words('The dragon stands out clearly against the black background.', 'Der Drache hebt sich deutlich vom schwarzen Hintergrund ab.')),
] as const;

export const energyPlot = frame(deblurringPlot, words('Deblurring'), words(
  'PSNR over 500 iterations. The blue conv curve peaks first. The orange prox curve overtakes it and peaks higher. Gradient descent approaches a plateau.',
  'PSNR über 500 Iterationen. Die blaue Kurve (conv) erreicht zuerst ihr Maximum. Die orange Kurve (prox) steigt später höher. Die grüne Kurve des Gradientenverfahrens flacht allmählich ab.',
));

export const sensorPipeline = frame(pipeline, words('Sensor simulation and resampling', 'Sensorsimulation und Resampling'), words(
  'The simulated sensor samples a bird on a nonuniform grid. The network output is mapped back to the reference grid. Green arrows show the forward pass and orange arrows carry gradients back to the network and pixel layout.',
  'Der simulierte Sensor tastet einen Vogel auf einem ungleichmäßigen Raster ab. Die Ausgabe des Netzes wird auf das Referenzraster abgebildet. Grüne Pfeile zeigen den Forward-Pass, orange Pfeile den Weg der Gradienten zu Netz und Sensorlayout.',
));

export const comparisons: Record<ComparisonId, Pair> = {
  dragon: {
    source: 'dragon',
    title: words('Stanford Dragon'),
    frames: [thresholds[1], thresholds[3]],
  },
  flow: {
    source: 'flow',
    title: words('4× super-resolution on AFHQ-Cat', '4× Super-Resolution auf AFHQ-Cat'),
    frames: [
      frame(flowInput, words('Degraded input', 'Eingabebild'), words('Pixelated, noisy image of a cat facing the camera.', 'Verpixeltes, verrauschtes Bild einer Katze, die in die Kamera blickt.')),
      frame(flowRestored, words('FlowADMM'), words('FlowADMM reconstruction of the same cat, with smoother fur and defined eye contours.', 'Dieselbe Katze nach der Rekonstruktion mit FlowADMM. Die Augen sind klarer zu erkennen.')),
    ],
  },
  sensors: {
    source: 'sensors',
    title: words('PSPNet on Cityscapes', 'PSPNet auf Cityscapes'),
    frames: [
      frame(uniform, words('Uniform grid', 'Gleichmäßiges Raster'), words('Street segmentation with a continuous dark blue region to the right of center.', 'Rechts der Bildmitte ist die dunkelblaue Fläche durchgehend.')),
      frame(learned, words('Learned grid', 'Gelerntes Raster'), words('The green box highlights a red silhouette within that same dark blue region.', 'Der grüne Rahmen markiert eine rote Silhouette in derselben dunkelblauen Fläche.')),
    ],
  },
  tableScene: {
    source: 'tableScene',
    title: words('Table scene in color', 'Farbbild der Szene „Table“'),
    frames: [
      frame(tableColorEWA, words('EWA splatting', 'EWA-Splatting'), words(
        'Lamp, magazine and bowl of fruit on a table. Speckles obscure the lettering and the rim of the bowl in the inset.',
        'Eine Lampe, eine Zeitschrift und eine Obstschale auf einem Tisch. Störpunkte verdecken den Schriftzug und den Rand der Schale im Ausschnitt.',
      )),
      frame(tableColorBuffer, words('Binned A-buffer'), words(
        'The magazine lettering is legible and the inset shows a sharper edge along the bowl.',
        'Der Schriftzug auf der Zeitschrift ist lesbar. Im Ausschnitt ist der Rand der Schale schärfer.',
      )),
    ],
  },
  tableError: {
    source: 'tableScene',
    title: words('Table scene · absolute depth error', 'Szene „Table“ · absoluter Tiefenfehler'),
    frames: [
      frame(tableErrorEWA, words('EWA splatting', 'EWA-Splatting'), words(
        'Bright patches of depth error cover the magazine and trace the fruit bowl.',
        'Helle Bereiche markieren große Tiefenfehler auf der Zeitschrift und an der Obstschale.',
      )),
      frame(tableErrorBuffer, words('Binned A-buffer'), words(
        'The error is smaller over the magazine, with a bright line of larger errors at the front of the table.',
        'Auf der Zeitschrift ist der Fehler kleiner. An der vorderen Tischkante zeigt eine helle Linie größere Fehler.',
      )),
    ],
  },
  rendering: {
    source: 'rendering',
    title: words('Memorial in color', 'Memorial in Farbe'),
    frames: [
      frame(colorEWA, words('EWA splatting', 'EWA-Splatting'), words('The arch on the monument viewed with EWA splatting.', 'Der Steinbogen des Denkmals mit EWA-Splatting.')),
      frame(colorBuffer, words('Binned A-buffer'), words('The binned A-buffer resolves more of the arched relief in the same scene.', 'Mit dem A-Buffer sind mehr Details im Relief des Bogens erkennbar.')),
    ],
  },
  memorialDepth: {
    source: 'rendering',
    title: words('Memorial depth map', 'Tiefenbild von Memorial'),
    frames: [
      frame(depthEWA, words('EWA splatting', 'EWA-Splatting'), words('False-color depth map of the Memorial scene using EWA splatting.', 'Tiefenbild der Szene Memorial mit EWA-Splatting.')),
      frame(depthBuffer, words('Binned A-buffer'), words('False-color depth map of the same relief using the binned A-buffer.', 'Tiefenbild desselben Reliefs mit dem A-Buffer.')),
    ],
    scale: {
      file: memorialScale,
      caption: words(
        'The depth scale is marked every 0.2, from 1.2 in purple to 2.2 in yellow.',
        'Die Tiefenskala reicht von 1,2 (violett) bis 2,2 (gelb). Der Abstand zwischen zwei Markierungen beträgt 0,2.',
      ),
    },
  },
  depth: {
    source: 'depth',
    title: words('Depth-only super-resolution on NYU Depth v2', 'Super-Resolution ohne RGB-Bild auf NYU Depth v2'),
    frames: [
      frame(backbone, words('DLapSRN'), words('A depth map of a desk. The inset shows a bright curved band of error.', 'Tiefenbild eines Schreibtischs. Im vergrößerten Fehlerbild verläuft ein heller, gebogener Streifen.')),
      frame(refined, words('DLapSRN + refinement', 'DLapSRN + Refinement'), words('The same depth map after refinement, with a narrower band of error in the inset.', 'Nach dem Refinement ist der helle Streifen im Fehlerbild schmaler.')),
    ],
    scale: {
      file: errorScale,
      caption: words(
        'The insets show absolute error. The scale is marked every 0.2, from 0.0 in purple to 1.0 in yellow.',
        'Die Ausschnitte zeigen den absoluten Fehler. Die Skala reicht in Schritten von 0,2 von 0,0 (violett) bis 1,0 (gelb).',
      ),
    },
  },
};

export const workImages: Record<StudyId, Frame[]> = {
  flow: comparisons.flow.frames,
  sensors: [frame(curvilinear, words('Curvilinear', 'Gekrümmte Pixel'), words(
    'The boundaries between pixels curve inward, with smaller pixels near the center.',
    'Die Pixelgrenzen biegen sich nach innen. In der Mitte liegen die Pixel dichter.',
  ))],
  rendering: [comparisons.rendering.frames[1], comparisons.memorialDepth.frames[1]],
  depth: comparisons.depth.frames,
  energy: [energyPlot],
};
