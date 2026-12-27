import type { StudyId } from './publications';
import { flowBest, flowScores, houseScores, memorial, sensorScores } from './measurements.ts';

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
  method: Section;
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

const sensor = sensorScores[1];
const gain = (sensor.rectangular - sensor.uniform).toFixed(2);
const [early, late] = houseScores;

export const studies: Study[] = [
  {
    id: 'flow',
    slug: 'image-restoration',
    tools: 'Python · PyTorch · FlowADMM',
    en: {
      title: 'Image restoration with FlowADMM',
      teaser: 'I implemented FlowADMM in PyTorch to restore images with a pretrained flow model. Here it estimates the shape of a cat’s ear from one pixel in sixteen.',
      contribution: 'I implemented FlowADMM in PyTorch and wrote the experiment scripts for CelebA and AFHQ-Cat.',
      outcome: `Across five tasks on each dataset, FlowADMM achieved the highest PSNR in ${flowBest('psnr')} of ${flowScores.length} comparisons and the highest SSIM in ${flowBest('ssim')} of ${flowScores.length}.`,
      lead: 'We kept one pixel out of every sixteen and added noise. How much of the original image can we recover from those samples?',
      figure: {
        heading: 'One sample per 4 × 4 block',
        paragraphs: [
          'We took an image from AFHQ-Cat, kept every fourth pixel along each axis and added Gaussian noise. The input on the left has been enlarged so the two images line up.',
          'Move the divider across the ear on the right. The reconstruction traces a fine bright edge where the input shows a staircase of pixels. Several contours would fit those measurements. The pretrained flow model helps select one, but we cannot tell from the samples alone exactly where that edge was.',
        ],
      },
      method: {
        heading: 'Averaging inside the ADMM loop',
        paragraphs: [
          'We use the alternating direction method of multipliers (ADMM) to bring two estimates of the image into agreement. The first has to explain the measurement. For super-resolution, we sample the estimate on the same sparse grid. For deblurring, we apply the blur kernel.',
          'The second estimate comes from a network trained to predict how a mixture of noise and image should change as it approaches the clean image. We use that prediction as a denoiser.',
          'ADMM keeps a running sum of the differences between the two estimates. We add this correction to the first estimate, then mix the image with several independent samples of Gaussian noise. We denoise each mixture and use the mean of the outputs as our second estimate.',
          'Flower5-OT averages five complete reconstructions. With the same number of flow evaluations, FlowADMM solves the measurement step once per iteration. We tested a schedule that spends more of those evaluations in the last iterations, when sampling noise can obscure small details.',
        ],
      },
      results: 'Five tasks on two datasets',
      discussion: {
        heading: 'Scattered gaps and missing squares',
        paragraphs: [
          'With random inpainting, about 70% of the pixels are missing but the remaining measurements are spread across the image. With box inpainting, an entire square is missing. FlowADMM leads on both PSNR and SSIM for the random masks on both datasets. It loses that lead on both metrics for the square masks on CelebA.',
          'We tuned the parameters for PSNR. The perceptual metric LPIPS often favors another method. Our convergence analysis also concerns the mean denoising operator, while the implementation estimates that mean from a finite number of samples.',
        ],
      },
    },
    de: {
      title: 'Bildrekonstruktion mit FlowADMM',
      teaser: 'Ich habe FlowADMM in PyTorch implementiert. Ein vortrainiertes Flow-Modell hilft dabei, die Kontur des Katzenohrs aus nur einem von 16 Pixeln zu schätzen.',
      contribution: 'Ich habe FlowADMM in PyTorch implementiert und die Skripte für die Experimente mit CelebA und AFHQ-Cat geschrieben.',
      outcome: `Bei fünf Aufgaben pro Datensatz erreichte FlowADMM in ${flowBest('psnr')} von ${flowScores.length} Vergleichen den höchsten PSNR-Wert und in ${flowBest('ssim')} von ${flowScores.length} den höchsten SSIM-Wert.`,
      lead: 'Für dieses Experiment haben wir von je 16 Pixeln eines behalten und Rauschen hinzugefügt. Wie viel vom ursprünglichen Bild lässt sich daraus noch rekonstruieren?',
      figure: {
        heading: 'Ein Messwert pro 4 × 4 Pixel',
        paragraphs: [
          'Das Foto stammt aus AFHQ-Cat. Wir haben in jeder vierten Zeile jedes vierte Pixel abgetastet und die Messwerte mit gaußschem Rauschen überlagert. Links ist das Eingabebild zum Vergleich vergrößert.',
          'Am Ohr rechts im Bild wird aus den Treppenstufen der Eingabe eine feine helle Kontur. Zu den Messwerten würden mehrere Konturen passen. Das vortrainierte Flow-Modell hilft bei der Auswahl. Wo die Kante im Original genau lag, lässt sich aus den Messungen allein nicht ablesen.',
        ],
      },
      method: {
        heading: 'Mittelung in jeder ADMM-Iteration',
        paragraphs: [
          'Mit der Alternating Direction Method of Multipliers (ADMM) bringen wir zwei Schätzungen des Bildes zur Übereinstimmung. Die erste soll die Messung erklären. Bei Super-Resolution tasten wir dazu das geschätzte Bild wieder auf dem groben Raster ab. Bei Deblurring wenden wir den Unschärfefilter an.',
          'Die zweite Schätzung liefert das Flow-Modell. Es hat gelernt, in welche Richtung sich eine Mischung aus Bild und Rauschen auf dem Weg zum sauberen Bild verändert. Daraus lässt sich ein Denoiser ableiten.',
          'ADMM summiert die Differenzen zwischen den beiden Schätzungen über die Iterationen auf. Wir addieren diese Korrektur zur ersten Schätzung und mischen das Bild mehrmals mit unabhängig gezogenem gaußschem Rauschen. Wir entrauschen jede Variante und nehmen den Mittelwert als zweite Schätzung.',
          'Flower5-OT mittelt fünf vollständige Rekonstruktionen. Bei gleicher Zahl an Auswertungen des Flow-Modells lösen wir den Schritt für die Messdaten nur einmal pro Iteration. Wir haben unter anderem getestet, was passiert, wenn wir für die letzten Iterationen mehr Stichproben einplanen. Dann können kleine Details besonders leicht im Rauschen untergehen.',
        ],
      },
      results: 'Fünf Aufgaben, zwei Datensätze',
      discussion: {
        heading: 'Wie die fehlenden Pixel verteilt sind',
        paragraphs: [
          'Beim zufälligen Inpainting fehlen etwa 70 % der Pixel. Die übrigen Messwerte verteilen sich über das ganze Bild. In diesem Fall erreicht FlowADMM auf beiden Datensätzen die höchsten PSNR- und SSIM-Werte. Fehlt stattdessen ein zusammenhängendes Quadrat, liegt auf CelebA bei beiden Maßen ein anderes Verfahren vorn.',
          'Wir haben die Parameter auf den PSNR-Wert abgestimmt. Beim Wahrnehmungsmaß LPIPS schneiden andere Verfahren häufig besser ab. Auch der Konvergenzbeweis hat eine Einschränkung. Er gilt für den Erwartungswert des Denoisers, den wir im Code mit endlich vielen Stichproben schätzen.',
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
      contribution: 'I wrote a PyTorch layer with custom forward and backward passes to train the sensor layout and segmentation network together.',
      outcome: `On Cityscapes at ${sensor.size} pixels, the learned rectangular grid improved PSPNet’s mIoU by ${gain} percentage points over a uniform grid.`,
      lead: 'A distant pedestrian can be just a few pixels tall. Can a network learn where to place those pixels without increasing their number?',
      figure: {
        heading: 'Why the bird looks bigger',
        paragraphs: [
          'The simulated sensor packs smaller pixels around the bird. Each pixel becomes one entry in the image array, so the bird fills more of the second image. Mapping those entries back to the original grid restores its proportions.',
          'In this diagram the network passes its input through unchanged. In the driving scenes, PSPNet predicts a class at each location. The orange arrows show how the prediction error feeds back into both the network and the pixel layout.',
        ],
      },
      method: {
        heading: 'Differentiating a pixel boundary',
        paragraphs: [
          'Each pixel averages the incoming light over its footprint. We approximate that integral by sampling a high-resolution image.',
          'Moving a boundary changes which light falls inside a pixel. It also changes the area we divide by. The backward pass accounts for both effects, including an integral along the moving boundary. That lets the segmentation loss update the sensor parameters alongside the PSPNet weights.',
        ],
      },
      results: 'PSPNet on Cityscapes',
      discussion: {
        heading: 'Where the extra samples go',
        paragraphs: [
          'We trained PSPNet with a ResNet-50 backbone for 200 epochs. For the first ten, we held the grid uniform. Then we let the spacing of the rows and columns change. In the curvilinear layout, the boundaries could also bend. Both layouts put more rows near the horizon.',
          'Each layout stays fixed across street scenes. We mapped all predictions back to the 2048 × 1024 annotation grid for scoring. The rectangular layout gained the most over the uniform grid at 256 × 128. At 512 × 256 the two learned layouts were less than a tenth of a percentage point apart.',
        ],
      },
      further: {
        heading: 'A small object in the distance',
        paragraphs: [
          'Both predictions use the same street scene at 256 × 128 pixels. Move the divider across the green box. With the uniform layout, the blue region is continuous. The learned rectangular layout separates a small red silhouette from it.',
          'The first row of Figure 3.6 shows the camera image and the annotation alongside these two predictions.',
        ],
      },
    },
    de: {
      title: 'Sensorlayouts für die semantische Segmentierung',
      teaser: 'Ich habe einen differenzierbaren Kamerasimulator entwickelt. Beim gemeinsamen Training mit dem Segmentierungsnetz lernte der Sensor, mehr Pixel am Horizont zu platzieren.',
      contribution: 'Ich habe einen PyTorch-Layer mit eigenem Forward- und Backward-Pass geschrieben. Damit lassen sich Sensorlayout und Netz gemeinsam trainieren.',
      outcome: `Auf Cityscapes erzielte PSPNet bei ${sensor.size} Pixeln mit dem gelernten rechteckigen Raster eine um ${gain.replace('.', ',')} Prozentpunkte höhere mIoU als mit dem gleichmäßigen Raster.`,
      lead: 'Ein Fußgänger am Horizont ist oft nur wenige Pixel hoch. Kann ein Netz lernen, die vorhandenen Pixel besser zu verteilen?',
      figure: {
        heading: 'Warum der Vogel größer erscheint',
        paragraphs: [
          'Rund um den Vogel liegen die Pixel des simulierten Sensors dichter. Im zweiten Bild nimmt der Vogel deshalb mehr Zeilen und Spalten ein. Beim Resampling auf das ursprüngliche Raster erhält er seine Proportionen zurück.',
          'In der Abbildung reicht das Netz die Eingabe unverändert durch. Bei den Straßenszenen sagt PSPNet für jede Position eine Klasse vorher. Die orangen Pfeile zeigen, wie sich der Fehler auf die Gewichte des Netzes und auf das Pixellayout auswirkt.',
        ],
      },
      method: {
        heading: 'Was passiert, wenn sich eine Pixelgrenze verschiebt?',
        paragraphs: [
          'Jeder Pixelwert entspricht der mittleren Lichtintensität auf der Pixelfläche. Das Integral darüber nähern wir mit Stichproben aus einem hochaufgelösten Bild an.',
          'Verschiebt sich eine Grenze, ändern sich die Lichtmenge und die Fläche, durch die wir teilen. Im Backward-Pass berücksichtigen wir beides. Dazu integrieren wir auch entlang der Pixelgrenze. So können wir mit demselben Loss die Sensorparameter und die Gewichte von PSPNet optimieren.',
        ],
      },
      results: 'PSPNet auf Cityscapes',
      discussion: {
        heading: 'Mehr Pixel am Horizont',
        paragraphs: [
          'Wir haben PSPNet mit einem ResNet-50-Backbone über 200 Epochen trainiert. In den ersten zehn blieb das Raster gleichmäßig. Danach konnten sich die Abstände zwischen Zeilen und Spalten ändern. Beim gekrümmten Layout durften sich zusätzlich die Pixelgrenzen biegen. In beiden Fällen liegen die Zeilen am Horizont dichter.',
          'Jedes gelernte Layout bleibt für alle Straßenszenen gleich. Für den Vergleich haben wir alle Vorhersagen auf das Raster der Annotationen mit 2048 × 1024 Pixeln abgebildet. Den größten Vorteil gegenüber dem gleichmäßigen Raster hatte das rechteckige Layout bei 256 × 128 Pixeln. Bei 512 × 256 liegen die beiden gelernten Layouts weniger als 0,1 Prozentpunkte auseinander.',
        ],
      },
      further: {
        heading: 'Ein kleines Objekt in der Ferne',
        paragraphs: [
          'Beide Bilder zeigen die Segmentierung derselben Straßenszene bei 256 × 128 Pixeln. Beim gleichmäßigen Raster sieht man im grünen Rahmen eine durchgehend blaue Fläche. Mit dem gelernten rechteckigen Layout hebt sich dort eine kleine rote Silhouette ab.',
          'Die erste Zeile von Abbildung 3.6 zeigt neben diesen beiden Vorhersagen auch das Kamerabild und die Annotation.',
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
      lead: 'A few centimetres of error at the edge of a desk can turn a sharp step in depth into a slope. A surface normal tells us which way the tabletop faces, giving us another way to estimate where it ends.',
      figure: {
        heading: 'A desk in NYU Depth v2',
        paragraphs: [
          'We used bilinear filtering to reduce the resolution of a reference depth map by a factor of four along each axis. DLapSRN reconstructed the full-size image from depth alone.',
          'The green box marks a detail on the desk. The inset shows the absolute difference from the reference depth. Move the divider across the bright, curved band in the inset. With refinement, the band becomes narrower.',
        ],
      },
      method: {
        heading: 'From depth to normals and back',
        paragraphs: [
          'We start with a local plane fit to neighboring 3D points. Its normal gives a rough estimate of the surface orientation. Near edges, points from two surfaces can fall into the same neighborhood and tilt that estimate.',
          'A neural network corrects the normals using the initial depth map. Each neighboring point and its corrected normal now define a plane. We use those planes to predict the depth at the center pixel. Neighbors whose normals align with the center normal get more weight.',
          'A final convolutional network takes the initial depth, the geometric estimate and the refined normals. It predicts a correction to add to the original depth. The reference normals are only needed during training.',
        ],
      },
      results: 'Depth error on NYU Depth v2',
      discussion: {
        heading: 'Keeping the backbone fixed',
        paragraphs: [
          'We trained each backbone first and froze its weights. That way, both columns start with the same depth estimate. The refinement stage sees only this estimate, so it can also work with a backbone that used an RGB image.',
          'In the denoising experiments, the initial depth maps still contained enough noise to make the plane fits unreliable. This may help explain why the improvement was smaller there than for depth-only super-resolution.',
        ],
      },
    },
    de: {
      title: 'Tiefenbilder mit Oberflächennormalen verbessern',
      teaser: 'Ich habe ein Netz trainiert, das Tiefenbilder anhand der Oberflächenorientierung korrigiert. Auf NYU Depth v2 sank der mittlere Tiefenfehler (RMSE) je nach Backbone um rund 3 % bis 20 %.',
      contribution: 'Ich habe das Netz zur Korrektur der Tiefenwerte entwickelt und trainiert. Die Gewichte des ursprünglichen Netzes blieben dabei fest.',
      outcome: `Auf 654 Testbildern aus NYU Depth v2 sank der mittlere Tiefenfehler (RMSE) laut Studie je nach Backbone um rund 3 % bis 20 %.`,
      lead: 'An einer Tischkante springt die Tiefe abrupt. Schon wenige Zentimeter Fehler können daraus im Tiefenbild eine Schräge machen. Die Normale der Tischplatte verrät uns, wie die Fläche im Raum liegt.',
      figure: {
        heading: 'Ein Schreibtisch im Tiefenbild',
        paragraphs: [
          'Mit einem bilinearen Filter haben wir die Auflösung eines Referenzbildes in beiden Richtungen auf ein Viertel reduziert. DLapSRN rekonstruiert daraus das Tiefenbild in voller Größe, ohne zusätzliches Farbbild.',
          'Der grüne Rahmen markiert ein Detail auf dem Schreibtisch. Im vergrößerten Ausschnitt sieht man die absolute Abweichung von der Referenztiefe. Der helle, gebogene Streifen ist nach dem Refinement schmaler.',
        ],
      },
      method: {
        heading: 'Vom Tiefenbild zu Normalen und zurück',
        paragraphs: [
          'Zunächst passen wir eine Ebene an benachbarte 3D-Punkte an. Ihre Normale liefert eine erste Schätzung der Orientierung. An Kanten liegen in der Nachbarschaft oft Punkte von zwei verschiedenen Flächen. Dadurch kann die geschätzte Ebene kippen.',
          'Ein neuronales Netz korrigiert die Normalen mithilfe des ursprünglichen Tiefenbilds. Jeder Nachbarpunkt und seine korrigierte Normale definieren nun eine Ebene. Mit jeder Ebene sagen wir die Tiefe am mittleren Pixel vorher. Je ähnlicher sich die Normalen dort und am Nachbarpunkt sind, desto stärker gewichten wir diese Vorhersage.',
          'Ein letztes CNN erhält die ursprüngliche Tiefe, die geometrische Schätzung und die korrigierten Normalen. Seine Ausgabe addieren wir zur ursprünglichen Tiefe. Referenznormalen brauchen wir nur beim Training.',
        ],
      },
      results: 'Tiefenfehler auf NYU Depth v2',
      discussion: {
        heading: 'Vergleich mit demselben Backbone',
        paragraphs: [
          'Wir haben zunächst jeden Backbone trainiert und anschließend seine Gewichte eingefroren. So vergleichen wir jeweils dieselbe Tiefenschätzung vor und nach der Korrektur. Das Refinement bekommt nur das Tiefenbild, auch wenn der Backbone zusätzlich ein RGB-Bild verwendet hat.',
          'Bei den Denoising-Experimenten blieb in der ersten Schätzung noch viel Rauschen übrig. Das erschwert es, die Ebenen zuverlässig anzupassen. Möglicherweise fiel die Verbesserung deshalb geringer aus als bei Super-Resolution ohne RGB-Bild.',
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
      lead: 'A depth buffer normally keeps the closest sample. In a noisy scan, that sample might be floating in front of the object. Once it wins the depth test, the renderer can lose the surface we wanted to see.',
      figure: {
        heading: 'The magazine in the Table scene',
        paragraphs: [
          'Slide the divider across the magazine between the lamp and the fruit bowl. With EWA splatting, stray points obscure the lettering on the dark cover. The binned A-buffer makes it legible again.',
          'We simulated four RGB-D views with a time-of-flight camera model and combined them into a point cloud of about 300,000 points. Because we know the geometry of the scene, we can compare the rendered depth with the original mesh.',
          'The inset shows the rim of the bowl. Switch to the absolute depth error to see where the method struggles. Along the bright line at the front of the table, too few points support the edge. The renderer sometimes selects the background instead.',
        ],
      },
      method: {
        heading: 'How the renderer chooses a surface',
        paragraphs: [
          'EWA splatting averages contributions near the closest depth. Our A-buffer collects them at several depths along the same ray. If the first group carries too little weight, a surface farther back can still be drawn.',
          'The first pass finds the nearest depth at each pixel. This gives each ray its own starting point for the depth intervals, or bins.',
          'In the second pass, the fragment shader accumulates weights and surface attributes in those bins. Each contribution has positive weight, so a bin that crosses the threshold stays above it. We can track the nearest qualifying bin as the fragments arrive.',
          'The final pass divides the accumulated attributes by the weight of the chosen bin. This removes outliers during rendering. Separate CUDA kernels computed the evaluation metrics.',
        ],
      },
      results: 'Reconstruction quality',
      discussion: {
        heading: 'How much memory does a ray need?',
        paragraphs: [
          'A dense array would reserve space for empty intervals between surfaces. Instead, we hash the bin index into a fixed-size table per pixel. If two indices map to the same slot, we check the next slot until we find a match or a free one.',
          'The allocation is independent of the depth range of the scene. The limit is how many bins a ray actually hits. Too small a table can overflow and leave visible artifacts.',
        ],
      },
      memorial: {
        heading: 'The stone arch in Memorial',
        paragraphs: [
          'We combined ten Kinect v2 frames of this monument. The camera was outdoors in daylight, which made the depth measurements particularly noisy. Look at the outline of the arch in the color image, then switch to depth to see the points in front of the stone.',
          'For Memorial we used 5 cm bins and a weight threshold of 1. We set the surface thickness for EWA to the same 5 cm.',
          `The point cloud contains ${memorial.points.toLocaleString('en')} points. On a ${memorial.gpu}, the renderer displayed it in real time at ${memorial.resolution} pixels.`,
        ],
      },
      further: {
        heading: 'Stanford Dragon at four thresholds',
        paragraphs: [
          'For this experiment we added 125,000 randomly sampled outliers around the Stanford Dragon. All four images come from a single run with a bin width of 1 cm. Only the threshold T used to select the output bin changes.',
          'At T = 0, even isolated points in front of the dragon are visible. At T = 2, most of them disappear because the points in each depth interval need more combined weight to be visible. The useful threshold depends on the density of the surface samples and the amount of noise.',
        ],
      },
    },
    de: {
      title: 'Punktwolken in Echtzeit rendern',
      teaser: 'Ein einzelner Messfehler kann die Oberfläche dahinter verdecken. Mein OpenGL-Renderer hält deshalb pro Pixel mehrere Tiefenbereiche fest.',
      contribution: 'Ich habe den Renderer und die Shader in C++, OpenGL und GLSL selbst geschrieben und die Renderpässe mit RenderDoc optimiert.',
      outcome: `Auf einer ${memorial.gpu} stellte der Renderer die ${memorial.points.toLocaleString('de')} Punkte der Szene Memorial bei ${memorial.resolution} Pixeln in Echtzeit dar.`,
      lead: 'Der Tiefentest entscheidet normalerweise zugunsten des vordersten Punkts. Bei verrauschten Scans kann genau dieser Punkt ein Ausreißer sein. Die eigentliche Oberfläche dahinter geht beim Rendern verloren.',
      figure: {
        heading: 'Die Zeitschrift in der Szene „Table“',
        paragraphs: [
          'Zwischen Lampe und Obstschale liegt eine Zeitschrift. Auf dem dunklen Titelbild rauschen die Tiefenwerte besonders stark. Beim EWA-Splatting verdecken Ausreißer den Schriftzug. Mit dem A-Buffer ist er wieder lesbar.',
          'Mit einem Modell einer Time-of-Flight-Kamera haben wir vier RGB-D-Aufnahmen simuliert und zu einer Punktwolke mit rund 300.000 Punkten zusammengeführt. Wir kennen die Geometrie der Szene und können die gerenderten Tiefenwerte mit dem ursprünglichen Mesh vergleichen.',
          'Der vergrößerte Ausschnitt zeigt den Rand der Obstschale. Im Bild des absoluten Tiefenfehlers fällt eine helle Linie an der vorderen Tischkante auf. Dort tragen zu wenige Punkte zur Kante bei. Dann wählt der Renderer stellenweise den Hintergrund aus.',
        ],
      },
      method: {
        heading: 'Outlier Removal in drei Renderpässen',
        paragraphs: [
          'EWA-Splatting fasst Punkte in der Nähe des vordersten Tiefenwerts zusammen. Unser A-Buffer sammelt Beiträge in mehreren Tiefenbereichen entlang desselben Sichtstrahls. Reicht das Gewicht im ersten Bereich nicht aus, kann der Renderer noch die Fläche dahinter darstellen.',
          'Im ersten Pass bestimmen wir für jedes Pixel die kleinste Tiefe. Dort beginnt die Einteilung des Sichtstrahls in Tiefenintervalle, die Bins.',
          'Im zweiten Pass summiert der Fragment Shader die Gewichte und Oberflächenattribute pro Bin. Da alle Gewichte positiv sind, bleibt ein Bin oberhalb der Schwelle, sobald er sie überschritten hat. Wir können uns also schon während des Renderns den vordersten gültigen Bin merken.',
          'Im letzten Pass teilen wir die aufsummierten Attribute durch das Gewicht dieses Bins. Die Ausreißer müssen wir vor dem Rendern also nicht eigens entfernen. Separate CUDA-Kernel berechneten die Metriken für die Auswertung.',
        ],
      },
      results: 'Qualität der Rekonstruktion',
      discussion: {
        heading: 'Wie viel Speicher braucht ein Sichtstrahl?',
        paragraphs: [
          'Ein großes Array würde auch für den leeren Raum zwischen zwei Flächen Speicher reservieren. Stattdessen greifen wir über den Bin-Index auf eine Hashtabelle fester Größe pro Pixel zu. Bei einer Kollision prüfen wir der Reihe nach die nächsten Einträge.',
          'Damit ist der Speicherbedarf unabhängig von der Tiefe der Szene. Entscheidend ist, wie viele Bins ein einzelner Strahl tatsächlich belegt. Ist die Tabelle zu klein, läuft sie über und es entstehen Bildfehler.',
        ],
      },
      memorial: {
        heading: 'Der Steinbogen in der Szene „Memorial“',
        paragraphs: [
          'Für die Punktwolke haben wir zehn Aufnahmen einer Kinect v2 zusammengeführt. Bei Tageslicht rauschen die Tiefenmessungen besonders stark. Am Rand des Bogens sieht man im Farbbild, wie sich das Rauschen auswirkt. Im Tiefenbild erkennt man, welche Messpunkte vor dem Stein liegen.',
          'Für Memorial haben wir 5 cm breite Bins und eine Gewichtsschwelle von 1 verwendet. Die Schichtdicke beim EWA-Splatting betrug ebenfalls 5 cm.',
          `Auf einer ${memorial.gpu} konnte der Renderer die ${memorial.points.toLocaleString('de')} Punkte bei einer Auflösung von ${memorial.resolution} Pixeln in Echtzeit darstellen.`,
        ],
      },
      further: {
        heading: 'Stanford Dragon mit vier Schwellenwerten',
        paragraphs: [
          'Für diesen Versuch haben wir der Punktwolke des Stanford Dragon 125.000 zufällig verteilte Ausreißer hinzugefügt. Die vier Bilder stammen aus demselben Durchlauf mit 1 cm breiten Bins. Nur die Schwelle T für die Auswahl des Bins ändert sich.',
          'Bei T = 0 sieht man auch einzelne Punkte vor dem Drachen. Bei T = 2 verschwinden die meisten davon, weil die Punkte im selben Tiefenintervall zusammen mehr Gewicht erreichen müssen. Welche Schwelle sinnvoll ist, hängt von der Punktdichte auf der Oberfläche und vom Rauschen ab.',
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
      contribution: 'We tested when to stop a reconstruction using the estimated noise level, without access to the clean image.',
      outcome: `For deblurring the House image, lowering the stopping threshold β from ${early.beta} to ${late.beta} raised PSNR from ${early.deblur} to ${late.deblur} dB.`,
      lead: 'In this deblurring experiment, the best image appears well before the last iteration. The optimization is still making progress when the reconstruction starts to get worse.',
      figure: {
        heading: 'The peak before convergence',
        paragraphs: [
          'The plot tracks image quality over 500 iterations. Higher PSNR means the reconstruction is closer to the clean reference. The blue curve peaks first. The orange curve overtakes it, reaches a higher peak and then slowly falls.',
          'Both methods use the same pretrained DnCNN denoiser. In the orange curve (prox), we take a step toward matching the measurement and then denoise the result. The blue curve (conv) allows a weighted average of the two steps. The green curve shows gradient descent.',
          'When we tuned the weights for conv, the best weight for the data step was zero. That left the denoiser alone to propose a direction. The measurement still entered the check we applied to every proposal.',
        ],
      },
      method: {
        heading: 'Checking the proposed update',
        paragraphs: [
          'A denoiser trained to remove Gaussian noise can also help undo blur or reconstruct a higher-resolution image. The difficulty is that repeatedly applying it can make the iteration diverge.',
          'We check each proposed update against an energy with two terms. The first is the squared difference between the predicted and actual measurements. The second penalizes local changes in intensity using Huber-smoothed total variation.',
          'If the direction fails the descent condition, we project it onto the nearest direction that satisfies the condition. A backtracking line search then determines how far to go. This lets us use the same denoiser for deblurring and 4× super-resolution.',
        ],
      },
      results: 'The House test image',
      discussion: {
        heading: 'Stopping without the original image',
        paragraphs: [
          'PSNR requires the clean reference. At reconstruction time we only have the measurement and an estimate of its noise level. We stop when the discrepancy between the measurement and our predicted observation drops below a threshold based on that estimate.',
          'For both tests on House we added Gaussian noise with a standard deviation of 0.02 to the degraded image. We kept the network and update rule fixed and varied the stopping threshold. The effect is particularly visible in the deblurring results.',
        ],
      },
    },
    de: {
      title: 'Wann sollte man die Rekonstruktion stoppen?',
      teaser: 'Wir haben mit einem vortrainierten Denoiser unscharfe Bilder rekonstruiert. Die Bildqualität nahm schon wieder ab, während die Optimierung noch Fortschritte machte.',
      contribution: 'Wir haben untersucht, wie sich der Abbruchzeitpunkt ohne Referenzbild aus der geschätzten Rauschstärke bestimmen lässt.',
      outcome: `Beim Deblurring des Testbilds House stieg der PSNR-Wert von ${early.deblur.toLocaleString('de')} auf ${late.deblur.toLocaleString('de')} dB, als wir die Schwelle β von ${early.beta} auf ${late.beta.toLocaleString('de')} senkten.`,
      lead: 'Im Deblurring-Experiment ist das beste Bild schon lange vor der letzten Iteration erreicht. Die Optimierung macht danach noch Fortschritte, die Bildqualität nimmt aber wieder ab.',
      figure: {
        heading: 'Zwei Verfahren, zwei Maxima',
        paragraphs: [
          'Die Grafik zeigt die Bildqualität über 500 Iterationen. Je höher der PSNR-Wert, desto näher liegt die Rekonstruktion am Referenzbild. Die blaue Kurve erreicht ihr Maximum zuerst. Die orange Kurve überholt sie, steigt höher und fällt dann langsam wieder ab.',
          'Beide Verfahren nutzen denselben vortrainierten DnCNN-Denoiser. Bei der orangen Kurve (prox) passen wir das Bild zunächst an die Messdaten an und entrauschen dann das Ergebnis. Die blaue Variante (conv) erlaubt ein gewichtetes Mittel aus beiden Schritten. Die grüne Kurve zeigt das Gradientenverfahren.',
          'Bei der Parametersuche für conv war das beste Gewicht für den Datenschritt null. Damit schlug allein der Denoiser die Richtung vor. Die Messdaten gingen weiterhin in die Prüfung jedes Vorschlags ein.',
        ],
      },
      method: {
        heading: 'Wie wir die Richtung prüfen',
        paragraphs: [
          'Ein Netz, das gaußsches Rauschen entfernen kann, lässt sich auch für Deblurring oder Super-Resolution einsetzen. Wendet man es immer wieder an, kann das Verfahren allerdings divergieren.',
          'Wir prüfen jeden Schritt anhand einer Energiefunktion mit zwei Termen. Der erste misst die quadratische Abweichung zwischen vorhergesagten und tatsächlichen Messwerten. Der zweite bestraft lokale Helligkeitsunterschiede mit einer durch die Huber-Funktion geglätteten Total Variation.',
          'Erfüllt der Vorschlag die Abstiegsbedingung nicht, projizieren wir ihn auf die nächstgelegene zulässige Richtung. Eine Backtracking Line Search bestimmt die Schrittweite. So konnten wir dasselbe Netz für Deblurring und vierfache Super-Resolution verwenden.',
        ],
      },
      results: 'Das Testbild House',
      discussion: {
        heading: 'Abbrechen ohne Referenzbild',
        paragraphs: [
          'Um den PSNR-Wert zu berechnen, bräuchten wir das Originalbild. Bei der Rekonstruktion kennen wir aber nur die Messung und können das Rauschen abschätzen. Deshalb brechen wir ab, sobald die Abweichung zwischen vorhergesagter und tatsächlicher Messung unter eine vom Rauschen abhängige Schwelle fällt.',
          'Bei beiden Versuchen mit dem Testbild House haben wir nach dem Weichzeichnen bzw. Verkleinern gaußsches Rauschen mit einer Standardabweichung von 0,02 addiert. Netz und Update-Regel blieben gleich. Wie stark sich die Wahl der Schwelle auswirkt, sieht man besonders beim Deblurring.',
        ],
      },
    },
  },
];
