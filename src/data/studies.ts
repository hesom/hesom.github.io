import type { StudyId } from './publications';
import { depthScores, flowBest, flowScores, houseScores, memorial, renderingColor, renderingDepth, sensorScores } from './measurements.ts';

export const languages = ['en', 'de'] as const;
export type Language = (typeof languages)[number];
export type Section = { heading: string; paragraphs: string[] };
export type StudyCopy = {
  title: string;
  teaser: string;
  contribution: string;
  outcome: string;
  lead: string;
  figure: Section;
  discussion: Section;
  results: string;
  memorial?: Section;
  further?: Section;
};

export type Study = {
  id: StudyId;
  slug: string;
  tools: string;
  en: StudyCopy;
  de: StudyCopy;
};

// The static checker runs in Node, where routes are relative to the output directory.
export function sitePath(path: string) {
  return (import.meta.env?.BASE_URL ?? '/') + path.replace(/^\//, '');
}

export function home(lang: Language) {
  return sitePath(lang === 'de' ? '/de/' : '/');
}

export function urlFor(lang: Language, study?: Study) {
  return study ? home(lang) + 'work/' + study.slug + '/' : home(lang);
}

// Keep the worked comparisons in sync with the interactive tables.
const catSR = flowScores.find(row => row.dataset === 'AFHQ-Cat' && row.task === 'upscale')!;
const catBlur = flowScores.find(row => row.dataset === 'AFHQ-Cat' && row.task === 'deblur')!;
const lap = depthScores.find(row => row.network === 'DLapSRN')!;
const dkn = depthScores.find(row => row.network === 'DKN')!;
const table = renderingColor.find(row => row.scene === 'Table')!;
const fireplace = renderingDepth.find(row => row.k === 1)!;
const sensor = sensorScores[1];
const gain = (sensor.rectangular - sensor.uniform).toFixed(2);
const [early, late] = houseScores;
const en = (value: number) => value.toFixed(2);
const de = (value: number) => en(value).replace('.', ',');

export const studies: Study[] = [
  {
    id: 'flow',
    slug: 'image-restoration',
    tools: 'Python · PyTorch · FlowADMM',
    en: {
      title: 'Image restoration with FlowADMM',
      teaser: 'I implemented FlowADMM in PyTorch and tested how well a pretrained flow model restores noisy, blurred, incomplete and low-resolution images.',
      contribution: 'I implemented FlowADMM in PyTorch and wrote the experiment scripts for CelebA and AFHQ-Cat.',
      outcome: `Across five tasks on each dataset, FlowADMM achieved the highest PSNR in ${flowBest('psnr')} of ${flowScores.length} comparisons and the highest SSIM in ${flowBest('ssim')} of ${flowScores.length}.`,
      lead: 'FlowADMM alternates between fitting an image to the measurements and refining it with a pretrained flow model.',
      figure: {
        heading: 'Example application · 4× super-resolution',
        paragraphs: [
          'We kept every fourth pixel along each axis of an AFHQ-Cat image, then added Gaussian noise. That leaves one noisy measurement per 4 × 4 block. The input is enlarged here to match the output size.',
          'At the tip of the ear, the reconstruction places a smooth contour between the measured pixels. Several contours would fit those samples. The flow model supplies the information about likely edge shapes that the measurements alone cannot provide.',
        ],
      },
      results: 'Five tasks on two datasets',
      discussion: {
        heading: 'Where the averaging matters',
        paragraphs: [
          'Flower5-OT averages five complete reconstructions. With the same budget of flow model evaluations, FlowADMM solves the measurement problem once per iteration and averages only the denoised proposals. We can spend more evaluations on later iterations, when sampling noise would otherwise obscure small corrections.',
          `On AFHQ-Cat, FlowADMM reached ${en(catSR.psnr[0])} dB for 4× super-resolution compared with ${en(catSR.psnr[1])} dB for PnP-Flow5. For deblurring on the same dataset, Flower5-OT led by ${en(catBlur.psnr[1] - catBlur.psnr[0])} dB. The ranking depends on the task and metric.`,
          'We tuned for PSNR. Other methods often scored better on LPIPS, a measure of perceptual similarity. The convergence analysis applies to the expected denoiser output under assumptions on the flow model. The implementation approximates that expectation with a finite sample.',
        ],
      },
    },
    de: {
      title: 'Bildrekonstruktion mit FlowADMM',
      teaser: 'Ich habe FlowADMM in PyTorch implementiert und getestet, wie gut ein vortrainiertes Flow-Modell verrauschte, unscharfe, unvollständige und niedrig aufgelöste Bilder rekonstruiert.',
      contribution: 'Ich habe FlowADMM in PyTorch implementiert und die Skripte für die Experimente mit CelebA und AFHQ-Cat geschrieben.',
      outcome: `Bei fünf Aufgaben pro Datensatz erreichte FlowADMM in ${flowBest('psnr')} von ${flowScores.length} Vergleichen den höchsten PSNR-Wert und in ${flowBest('ssim')} von ${flowScores.length} den höchsten SSIM-Wert.`,
      lead: 'FlowADMM passt das Bild abwechselnd an die Messdaten an und verfeinert es mit einem vortrainierten Flow-Modell.',
      figure: {
        heading: 'Anwendungsbeispiel · Vierfache Auflösung',
        paragraphs: [
          'Aus einem Bild von AFHQ-Cat haben wir entlang beider Achsen jedes vierte Pixel übernommen und Gaußrauschen addiert. Pro 4 × 4-Block bleibt ein verrauschter Messwert. Für den Vergleich ist die Eingabe auf die Größe der Ausgabe skaliert.',
          'An der Ohrspitze verläuft die rekonstruierte Kontur zwischen den gemessenen Pixeln. Mehrere Konturen wären mit den Messwerten vereinbar. Das Flow-Modell liefert zusätzliche Informationen darüber, welche Kantenverläufe in solchen Bildern wahrscheinlich sind.',
        ],
      },
      results: 'Fünf Aufgaben, zwei Datensätze',
      discussion: {
        heading: 'Wo die Mittelung ansetzt',
        paragraphs: [
          'Flower5-OT mittelt fünf vollständige Rekonstruktionen. Bei gleicher Anzahl an Aufrufen des Flow-Modells löst FlowADMM den Datenschritt nur einmal pro Iteration und mittelt die entrauschten Vorschläge. In späten Iterationen können wir mehr Stichproben einsetzen, damit das Stichprobenrauschen kleine Korrekturen weniger stark überlagert.',
          `Bei vierfacher Super-Resolution auf AFHQ-Cat erreichte FlowADMM ${de(catSR.psnr[0])} dB gegenüber ${de(catSR.psnr[1])} dB für PnP-Flow5. Beim Deblurring auf demselben Datensatz lag Flower5-OT um ${de(catBlur.psnr[1] - catBlur.psnr[0])} dB vorn. Die Rangfolge hängt von Aufgabe und Metrik ab.`,
          'Wir haben die Parameter auf den PSNR-Wert abgestimmt. Beim Wahrnehmungsmaß LPIPS schnitten andere Methoden häufig besser ab. Die Konvergenzanalyse gilt unter bestimmten Annahmen an das Flow-Modell für den Erwartungswert der Denoiser-Ausgabe. Wir nähern diesen Wert mit endlich vielen Stichproben an.',
        ],
      },
    },
  },
  {
    id: 'sensors',
    slug: 'sensor-design',
    tools: 'Python · PyTorch · PSPNet',
    en: {
      title: 'Learning a camera’s pixel layout',
      teaser: 'I built a differentiable camera simulator. Trained with a segmentation network, the sensor learned to place more pixels near the horizon.',
      contribution: 'I implemented the sensor as a PyTorch layer. Its backward pass uses a boundary integral to compute how moving a pixel edge changes the measured light.',
      outcome: `On Cityscapes at ${sensor.size} pixels, the learned rectangular grid improved PSPNet’s mIoU by ${gain} percentage points over a uniform grid.`,
      lead: 'We optimized pixel placement for street scene segmentation while keeping the total number of pixels fixed.',
      figure: {
        heading: 'From sensor coordinates to image coordinates',
        paragraphs: [
          'The green arrows follow the image through the simulator. Smaller pixels around the bird produce more samples of the bird. Each sample occupies one entry in the network input, so the bird appears larger there.',
          'In this diagram the network passes its input through unchanged. Resampling restores the original proportions. For street scenes, PSPNet takes the network’s place and we resample its class predictions. The orange arrows trace the training signal back to the network and sensor.',
        ],
      },
      results: 'PSPNet on Cityscapes',
      discussion: {
        heading: 'The largest gain at 256 × 128 pixels',
        paragraphs: [
          'We trained PSPNet with a ResNet-50 backbone for 200 epochs, keeping the grid uniform for the first ten. The rectangular layout can change row and column spacing. The curvilinear layout can also bend pixel boundaries. Both learned to sample the horizon more densely.',
          `At 256 × 128 pixels, the rectangular grid improved mean intersection over union from ${en(sensor.uniform)}% to ${en(sensor.rectangular)}%. At 512 × 256, the gain fell below one percentage point. More flexibility in the grid did not translate into better segmentation on these scenes.`,
          'All predictions were evaluated on the 2048 × 1024 annotation grid. The scores describe simulated sensors using existing images. Physical sensor performance remains an open question.',
        ],
      },
      further: {
        heading: 'A fixed pixel budget on Cityscapes',
        paragraphs: [
          'Both networks receive a 256 × 128 image of the same street. A uniform grid allocates as many rows to a strip of sky as to an equally wide strip along the horizon. The learned grid puts more rows near the horizon, where distant objects occupy very little space.',
          'The green box marks a region that the uniform model labels entirely in blue. The model trained with a rectangular layout separates a small red silhouette. Both predictions are displayed in the original image coordinates.',
        ],
      },
    },
    de: {
      title: 'Sensorlayouts für die semantische Segmentierung',
      teaser: 'Ich habe einen differenzierbaren Kamerasimulator entwickelt. Beim gemeinsamen Training mit dem Segmentierungsnetz lernte der Sensor, mehr Pixel am Horizont zu platzieren.',
      contribution: 'Ich habe den Sensor als PyTorch-Layer implementiert. Im Backward-Pass berechne ich mit einem Randintegral, wie sich der Messwert ändert, wenn sich eine Pixelgrenze verschiebt.',
      outcome: `Auf Cityscapes erzielte PSPNet bei ${sensor.size} Pixeln mit dem gelernten rechteckigen Raster eine um ${gain.replace('.', ',')} Prozentpunkte höhere mIoU als mit dem gleichmäßigen Raster.`,
      lead: 'Wir haben die Pixelanordnung für die Segmentierung von Straßenszenen optimiert, ohne die Pixelzahl zu erhöhen.',
      figure: {
        heading: 'Vom Sensorraster zurück zu den Bildkoordinaten',
        paragraphs: [
          'Die grünen Pfeile zeigen den Weg des Bildes durch den Simulator. Kleinere Pixel im Bereich des Vogels liefern mehr Messwerte für den Vogel. Jeder Messwert belegt einen Eintrag in der Netzeingabe. Darin erscheint der Vogel deshalb größer.',
          'In der Abbildung reicht das Netz seine Eingabe unverändert durch. Das Resampling stellt die ursprünglichen Proportionen wieder her. Bei Straßenszenen übernimmt PSPNet die Segmentierung. Wir bilden seine Klassenvorhersagen zurück auf das Bildraster. Die orangen Pfeile zeigen den Rückweg der Gradienten zu Netz und Sensor.',
        ],
      },
      results: 'PSPNet auf Cityscapes',
      discussion: {
        heading: 'Größter Zugewinn bei 256 × 128 Pixeln',
        paragraphs: [
          'Wir haben PSPNet mit einem ResNet-50-Backbone über 200 Epochen trainiert. In den ersten zehn blieb das Raster gleichmäßig. Beim rechteckigen Raster variieren die Abstände der Zeilen und Spalten. Beim gekrümmten Raster können sich zusätzlich die Pixelgrenzen biegen. Beide Varianten tasteten den Horizont dichter ab.',
          `Bei 256 × 128 Pixeln stieg die mittlere Intersection over Union mit dem rechteckigen Raster von ${de(sensor.uniform)} % auf ${de(sensor.rectangular)} %. Bei 512 × 256 Pixeln blieb der Zugewinn unter einem Prozentpunkt. Die zusätzliche Freiheit des gekrümmten Rasters brachte hier keinen weiteren Vorteil.`,
          'Wir haben alle Vorhersagen auf dem Annotationsraster mit 2048 × 1024 Pixeln ausgewertet. Die Messwerte beruhen auf einer Simulation mit vorhandenen Bildern. Wie gut ein gefertigter Sensor abschneiden würde, lässt sich daraus allein nicht ableiten.',
        ],
      },
      further: {
        heading: 'Gleiche Pixelzahl, andere Verteilung',
        paragraphs: [
          'Beide Netze erhalten ein Bild derselben Straßenszene mit 256 × 128 Pixeln. Ein gleichmäßiges Raster verwendet für einen Streifen Himmel genauso viele Zeilen wie für einen gleich breiten Streifen am Horizont. Das gelernte Raster verdichtet die Zeilen am Horizont, wo entfernte Objekte nur wenig Platz einnehmen.',
          'Im grünen Rahmen markiert das Netz mit gleichmäßigem Raster den gesamten Bereich blau. Mit dem gelernten rechteckigen Raster grenzt das Netz eine kleine rote Silhouette ab. Beide Vorhersagen sind in den Koordinaten des ursprünglichen Bildes dargestellt.',
        ],
      },
    },
  },
  {
    id: 'depth',
    slug: 'depth-reconstruction',
    tools: 'CNN · DLapSRN · NYU Depth v2',
    en: {
      title: 'Refining depth maps with surface normals',
      teaser: 'I trained a network to correct depth maps using surface orientation. On NYU Depth v2, mean depth RMSE fell by about 3% to 20% across five backbones.',
      contribution: 'I developed and trained the refinement network to correct depth estimates while keeping the original network’s weights fixed.',
      outcome: `On 654 NYU Depth v2 test images, the study reported a drop in mean depth RMSE of about 3% to 20%, depending on the backbone.`,
      lead: 'The network estimates surface orientation directly from the depth map and uses it to correct depth errors.',
      figure: {
        heading: 'Depth errors after 4× upsampling',
        paragraphs: [
          'We reduced each dimension of a reference depth map from NYU Depth v2 by a factor of four using bilinear filtering. DLapSRN estimated the original resolution from depth alone. Both sides start from that same estimate.',
          'The main image shows depth. The inset shows absolute error relative to the reference. The bright band around the curved contour is narrower after refinement, which means fewer pixels along that edge have large depth errors.',
        ],
      },
      results: 'Depth error on NYU Depth v2',
      discussion: {
        heading: 'The effect of refinement on five networks',
        paragraphs: [
          'We froze the weights of each original network before training the refinement stages. This isolates the improvement from the added stages. During training we supervised the normals, the geometric depth estimate and the final depth map.',
          `The largest absolute improvement came from DLapSRN. Mean depth RMSE fell from ${en(lap.initial)} to ${en(lap.refined)} cm. DKN already used an RGB image alongside depth and started with a smaller error. Refinement reduced it from ${en(dkn.initial)} to ${en(dkn.refined)} cm.`,
          'Both denoising models improved less than DLapSRN. One possible reason is that residual noise affects the initial plane fit and therefore every subsequent geometric estimate.',
        ],
      },
    },
    de: {
      title: 'Tiefenbilder mit Oberflächennormalen verbessern',
      teaser: 'Ich habe ein Netz trainiert, das Tiefenbilder anhand der Oberflächenorientierung korrigiert. Auf NYU Depth v2 sank der mittlere Tiefenfehler (RMSE) je nach Backbone um rund 3 % bis 20 %.',
      contribution: 'Ich habe das Netz zur Korrektur der Tiefenwerte entwickelt und trainiert. Die Gewichte des ursprünglichen Netzes blieben dabei fest.',
      outcome: `Auf 654 Testbildern aus NYU Depth v2 sank der mittlere Tiefenfehler (RMSE) laut Studie je nach Backbone um rund 3 % bis 20 %.`,
      lead: 'Das Netz schätzt die Ausrichtung der Oberflächen direkt aus dem Tiefenbild und korrigiert damit die Tiefenwerte.',
      figure: {
        heading: 'Tiefenfehler nach vierfacher Vergrößerung',
        paragraphs: [
          'Wir haben ein Referenztiefenbild aus NYU Depth v2 mit bilinearer Filterung auf ein Viertel der Breite und Höhe verkleinert. DLapSRN hat daraus allein anhand der Tiefenwerte die ursprüngliche Auflösung rekonstruiert. Beide Seiten gehen von dieser Schätzung aus.',
          'Das große Bild zeigt die Tiefe, der Ausschnitt den absoluten Fehler gegenüber der Referenz. Nach der Korrektur ist der helle Streifen an der gebogenen Kontur schmaler. Entlang der Kante weichen weniger Pixel stark von der Referenztiefe ab.',
        ],
      },
      results: 'Tiefenfehler auf NYU Depth v2',
      discussion: {
        heading: 'Der Effekt der Korrektur bei fünf Netzen',
        paragraphs: [
          'Wir haben die Gewichte jedes Ausgangsnetzes vor dem Training der Korrekturmodule fixiert. Damit lässt sich deren Beitrag getrennt messen. Beim Training haben wir die Normalen, die geometrische Tiefenschätzung und das endgültige Tiefenbild mit Referenzwerten verglichen.',
          `Die größte absolute Verbesserung zeigte sich bei DLapSRN. Der mittlere RMSE sank von ${de(lap.initial)} auf ${de(lap.refined)} cm. DKN nutzte zusätzlich ein RGB-Bild und hatte schon zuvor einen kleineren Fehler. Die Korrektur senkte ihn von ${de(dkn.initial)} auf ${de(dkn.refined)} cm.`,
          'Bei beiden Netzen zur Rauschunterdrückung war der Gewinn geringer als bei DLapSRN. Eine mögliche Erklärung ist, dass Restrauschen schon die erste Ebenenschätzung stört und damit auch die folgenden geometrischen Berechnungen.',
        ],
      },
    },
  },
  {
    id: 'rendering',
    slug: 'point-cloud-rendering',
    tools: 'C++ · OpenGL · GLSL · CUDA',
    en: {
      title: 'Rendering noisy point clouds in real time',
      teaser: 'A stray point can hide the surface behind it. I built an OpenGL renderer that keeps several candidate depths per pixel.',
      contribution: 'I wrote the renderer and shaders from scratch in C++, OpenGL and GLSL and optimized the rendering passes with RenderDoc.',
      outcome: `On a ${memorial.gpu}, the renderer displayed all ${memorial.points.toLocaleString('en')} points of the Memorial scan in real time at ${memorial.resolution} pixels.`,
      lead: 'The GPU filters outliers during rendering by grouping points into depth intervals at each pixel.',
      figure: {
        heading: 'Foreground noise and missing edges',
        paragraphs: [
          'Four simulated RGB-D views of the Table scene give us about 300,000 points and a known reference surface. The two renderings differ in how they decide which points belong to the visible surface.',
          'Elliptically weighted average (EWA) splatting blends samples close to the nearest hit. A stray point can move that depth window in front of the magazine, obscuring the lettering. The binned A-buffer keeps the samples behind it available.',
          'The depth error view shows the tradeoff. Error drops over the magazine, but the bright line at the front of the table marks places where too few points support the edge and the renderer selects the background.',
        ],
      },
      results: 'Reconstruction quality',
      discussion: {
        heading: 'Reconstruction quality and memory use',
        paragraphs: [
          `On the Table scene, color PSNR rose from ${en(table.ewa)} dB with EWA to ${en(table.binned)} dB with the binned A-buffer. The depth test uses a different scene. In Fireplace Room at noise level k = 1, the mean absolute error fell from ${en(fireplace.ewa[0])} cm to ${en(fireplace.binned[0])} cm.`,
          'Keeping several depth intervals per pixel costs memory. In a dense array, halving the bin width doubles the number of entries needed to cover the same distance. Most of those entries can be empty.',
          'We hash each bin index into a fixed number of slots per pixel. If a slot holds another index, the shader probes the next slot. This makes capacity depend on the number of occupied bins along a ray. Too many occupied bins can still cause overflow and visible artifacts.',
        ],
      },
      memorial: {
        heading: 'Outdoor depth measurements',
        paragraphs: [
          'We combined ten Kinect v2 frames of the Memorial scene. Daylight introduced substantial noise into the depth measurements. The color view shows the effect on the stone relief. The depth view shows where points in front of the arch obscure its shape.',
          'We used a bin width of 5 cm and a weight threshold of 1. For the EWA comparison we set the surface thickness to the same 5 cm.',
          `The renderer displayed all ${memorial.points.toLocaleString('en')} points in real time at ${memorial.resolution} pixels on a ${memorial.gpu}.`,
        ],
      },
      further: {
        heading: 'Changing the threshold on Stanford Dragon',
        paragraphs: [
          'We added 125,000 random outliers to the scan and fixed the bin width at 1 cm. The four images use the same accumulated weights. Only the threshold for selecting the visible surface changes.',
          'At T = 0, any positive contribution qualifies. At T = 2, most isolated points disappear while the densely sampled dragon remains visible. The same threshold can suppress real surfaces in a sparser scan.',
        ],
      },
    },
    de: {
      title: 'Punktwolken in Echtzeit rendern',
      teaser: 'Ein einzelner Messfehler kann die Oberfläche dahinter verdecken. Mein OpenGL-Renderer hält deshalb pro Pixel mehrere Tiefenbereiche fest.',
      contribution: 'Ich habe den Renderer und die Shader in C++, OpenGL und GLSL selbst geschrieben und die Renderpässe mit RenderDoc optimiert.',
      outcome: `Auf einer ${memorial.gpu} stellte der Renderer die ${memorial.points.toLocaleString('de')} Punkte der Szene Memorial bei ${memorial.resolution} Pixeln in Echtzeit dar.`,
      lead: 'Die GPU filtert Ausreißer beim Rendern, indem sie die Punkte pro Pixel in Tiefenintervalle einteilt.',
      figure: {
        heading: 'Ausreißer im Vordergrund und fehlende Kanten',
        paragraphs: [
          'Vier simulierte RGB-D-Aufnahmen der Szene „Table“ liefern rund 300.000 Punkte. Weil wir das ursprüngliche 3D-Modell kennen, können wir für beide Verfahren die Tiefe mit der Referenz vergleichen.',
          'Beim EWA-Splatting werden Messwerte nahe am ersten Treffer gemittelt. Ein Ausreißer kann diesen Tiefenbereich vor die Zeitschrift verschieben und die Schrift verdecken. Der A-Buffer hält auch die dahinterliegenden Messwerte für die Auswahl bereit.',
          'Das Fehlerbild zeigt den Zielkonflikt. Auf der Zeitschrift sinkt der Tiefenfehler. Die helle Linie an der vorderen Tischkante markiert Stellen, an denen zu wenige Punkte die Kante stützen und der Renderer den Hintergrund wählt.',
        ],
      },
      results: 'Qualität der Rekonstruktion',
      discussion: {
        heading: 'Rekonstruktionsqualität und Speicherbedarf',
        paragraphs: [
          `In der Szene „Table“ stieg der PSNR-Wert des Farbbilds von ${de(table.ewa)} dB mit EWA auf ${de(table.binned)} dB mit dem A-Buffer. Den Tiefenfehler haben wir in einer anderen Szene gemessen. In „Fireplace Room“ sank der mittlere absolute Fehler bei Rauschstärke k = 1 von ${de(fireplace.ewa[0])} cm auf ${de(fireplace.binned[0])} cm.`,
          'Mehrere Tiefenintervalle pro Pixel kosten Speicher. Bei einem dichten Array verdoppelt sich die Zahl der Einträge für denselben Tiefenbereich, wenn wir die Intervallbreite halbieren. Viele dieser Einträge bleiben leer.',
          'Eine Hashfunktion ordnet jedem Intervall einen Platz in einer Tabelle fester Größe pro Pixel zu. Bei einer Kollision prüft der Shader den nächsten Platz. Entscheidend ist damit die Zahl belegter Intervalle pro Strahl. Übersteigt sie die Kapazität der Tabelle, können Bildfehler entstehen.',
        ],
      },
      memorial: {
        heading: 'Tiefenmessungen im Freien',
        paragraphs: [
          'Wir haben zehn Aufnahmen der Szene „Memorial“ mit einer Kinect v2 zusammengeführt. Bei Tageslicht rauschten die Tiefenmessungen stark. Im Farbbild sieht man die Auswirkungen auf das Steinrelief. Das Tiefenbild zeigt, wo Punkte vor dem Bogen seine Form verdecken.',
          'Die Intervallbreite betrug 5 cm, die Gewichtsschwelle lag bei 1. Für den Vergleich mit EWA haben wir die Schichtdicke ebenfalls auf 5 cm gesetzt.',
          `Auf einer ${memorial.gpu} stellte der Renderer alle ${memorial.points.toLocaleString('de')} Punkte bei ${memorial.resolution} Pixeln in Echtzeit dar.`,
        ],
      },
      further: {
        heading: 'Die Gewichtsschwelle am Stanford Dragon',
        paragraphs: [
          'Wir haben dem Scan 125.000 zufällige Ausreißer hinzugefügt und die Intervallbreite auf 1 cm gesetzt. Alle vier Bilder beruhen auf denselben aufsummierten Gewichten. Nur die Schwelle für die Auswahl der sichtbaren Oberfläche ändert sich.',
          'Bei T = 0 genügt jeder positive Beitrag. Bei T = 2 verschwinden die meisten einzelnen Ausreißer, während der dicht abgetastete Drache sichtbar bleibt. Bei geringerer Punktdichte kann dieselbe Schwelle auch echte Oberflächen ausblenden.',
        ],
      },
    },
  },
  {
    id: 'energy',
    slug: 'plug-and-play-priors',
    tools: 'DnCNN · Plug-and-play · PSNR',
    en: {
      title: 'When to stop an iterative reconstruction',
      teaser: 'We used a pretrained denoiser to undo blur. The image started getting worse while the optimizer was still making progress.',
      contribution: 'We checked each proposed update against an energy function and used the estimated noise level to stop the iteration.',
      outcome: `For deblurring the House image, lowering the stopping threshold β from ${early.beta} to ${late.beta} raised PSNR from ${early.deblur} to ${late.deblur} dB.`,
      lead: 'In our deblurring experiment, the reconstruction error began to rise while the objective function continued to decrease.',
      figure: {
        heading: 'Image quality over 500 iterations',
        paragraphs: [
          'The plot compares each reconstruction with the clean image. A higher peak signal-to-noise ratio (PSNR) means less pixel error. We can make this comparison in a benchmark. With a real measurement, the clean image is unknown.',
          'The blue curve (conv) mixes a data step with a denoised estimate. In this experiment the best weight for the data step was zero. The orange curve (prox) takes the data step first and denoises the result. Both use the same DnCNN network. The green curve uses gradient descent on the energy alone.',
          'The orange curve peaks later and higher than the blue one. Continuing past that peak reduces image quality even as the energy falls. Even a stable update needs a separate stopping rule.',
        ],
      },
      results: 'The House test image',
      discussion: {
        heading: 'How the stopping threshold affects House',
        paragraphs: [
          'We blurred the House image in one experiment and reduced its resolution by a factor of four in the other. We added Gaussian noise with a standard deviation of 0.02 to both measurements. In each experiment we kept the prox update fixed and changed only the stopping threshold.',
          `With β = 0.9 the data term must fall 10% below the estimated noise contribution. The extra iterations improved deblurring by ${en(late.deblur - early.deblur)} dB. For super-resolution the gain was ${en(late.upscale - early.upscale)} dB.`,
          'Both comparisons use the same test image. The best threshold for a different image or noise level may change.',
        ],
      },
    },
    de: {
      title: 'Wann sollte man die Rekonstruktion stoppen?',
      teaser: 'Wir haben mit einem vortrainierten Denoiser unscharfe Bilder rekonstruiert. Die Bildqualität nahm schon wieder ab, während die Optimierung noch Fortschritte machte.',
      contribution: 'Wir haben jeden Schritt anhand einer Energiefunktion geprüft und das Abbruchkriterium aus der geschätzten Rauschstärke abgeleitet.',
      outcome: `Beim Deblurring des Testbilds House stieg der PSNR-Wert von ${early.deblur.toLocaleString('de')} auf ${late.deblur.toLocaleString('de')} dB, als wir die Schwelle β von ${early.beta} auf ${late.beta.toLocaleString('de')} senkten.`,
      lead: 'Beim Deblurring nahm der Rekonstruktionsfehler wieder zu, obwohl der Wert der Zielfunktion weiter sank.',
      figure: {
        heading: 'Bildqualität über 500 Iterationen',
        paragraphs: [
          'Die Kurven vergleichen jede Rekonstruktion mit dem sauberen Bild. Ein höherer PSNR-Wert bedeutet einen kleineren Pixelfehler. Im Experiment kennen wir das Original. Bei einer realen Messung fehlt diese Referenz.',
          'Die blaue Variante (conv) mischt den Datenschritt mit einem entrauschten Bild. In diesem Versuch lag das beste Gewicht für den Datenschritt bei null. Die orange Variante (prox) führt zuerst den Datenschritt aus und entrauscht anschließend das Ergebnis. Beide verwenden dasselbe DnCNN-Netz. Die grüne Kurve zeigt den reinen Gradientenabstieg auf der Energie.',
          'Die orange Kurve erreicht ihr Maximum später als die blaue und steigt höher. Danach sinkt die Bildqualität, obwohl die Energie weiter abnimmt. Neben einer stabilen Richtung für jeden Schritt brauchen wir deshalb ein eigenes Abbruchkriterium.',
        ],
      },
      results: 'Das Testbild House',
      discussion: {
        heading: 'Einfluss der Abbruchschwelle auf House',
        paragraphs: [
          'Im ersten Versuch haben wir das Testbild House weichgezeichnet, im zweiten die Auflösung um den Faktor vier reduziert. In beiden Fällen kam Gaußrauschen mit einer Standardabweichung von 0,02 hinzu. Pro Aufgabe haben wir die Variante prox beibehalten und nur die Abbruchschwelle verändert.',
          `Bei β = 0,9 muss der Datenterm den geschätzten Rauschbeitrag um mindestens 10 % unterschreiten. Die zusätzlichen Iterationen verbesserten den PSNR-Wert beim Deblurring um ${de(late.deblur - early.deblur)} dB. Bei der Super-Resolution betrug der Gewinn ${de(late.upscale - early.upscale)} dB.`,
          'Die beiden Versuche zeigen, wie empfindlich die Rekonstruktion auf die Abbruchschwelle reagiert. Aus einem einzigen Testbild lässt sich kein optimaler Wert für andere Bilder oder Rauschstärken ableiten.',
        ],
      },
    },
  },
];
