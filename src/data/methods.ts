import { publications, references, type StudyId } from './publications.ts';
import type { Language } from './studies';

type Localized<T> = Record<Language, T>;
type Step = { title: string; body: string; note: string };
type Method = {
  source: string;
  section: string;
  heading: Localized<string>;
  intro: Localized<string>;
  steps: (Localized<Step> & { equation: string })[];
};

// Both translations explain the same equations. Dollar signs delimit inline TeX.
const tex = String.raw;
export const methods: Record<StudyId, Method> = {
  flow: {
    source: references.flowMethod,
    section: '3',
    heading: { en: 'One iteration of FlowADMM', de: 'Eine Iteration von FlowADMM' },
    intro: {
      en: 'Many high-resolution images agree with the same samples. We use the alternating direction method of multipliers (ADMM) to reconcile two estimates. One fits the measurements. The other uses a pretrained model to fill in missing structure.',
      de: 'Zu denselben Messwerten passen viele hochaufgelöste Bilder. Wir arbeiten mit zwei Schätzungen. Die eine passen wir an die Messdaten an, die andere ergänzt fehlende Strukturen mithilfe eines vortrainierten Modells. Die Alternating Direction Method of Multipliers (ADMM) führt beide Schätzungen zusammen.',
    },
    steps: [
      {
        equation: tex`\begin{aligned}
          &F(s)=\tfrac12\|As-y\|^2,\quad v=z-u\\
          &x\gets\arg\min_s\big[\tau F(s)+\tfrac12\|s-v\|^2\big]
        \end{aligned}`,
        en: {
          title: 'Fit the measured pixels',
          body: 'The operator $A$ picks one pixel per block from a candidate image $s$. The loss $F$ measures how well those pixels match the noisy samples $y$. We minimize that loss while keeping $x$ close to the previous model estimate $z$ adjusted by a running correction $u$.',
          note: tex`At a measured pixel, the solution is a weighted average of $v$ and the measurement, with weights 1 and $\tau$. At a missing pixel, the solution is simply $v$.`,
        },
        de: {
          title: 'Messwerte berücksichtigen',
          body: 'Der Operator $A$ wählt pro Block im Bild $s$ ein Pixel aus. Der Term $F$ misst die Abweichung dieser Pixel von den verrauschten Messwerten $y$. Wir suchen ein Bild $x$ mit kleiner Abweichung, das nahe an der um $u$ korrigierten Modellschätzung $z$ bleibt.',
          note: tex`An gemessenen Pixeln ergibt sich ein gewichtetes Mittel aus $v$ und dem Messwert mit den Gewichten 1 und $\tau$. An fehlenden Pixeln bleibt der Wert aus $v$ erhalten.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          q_i &= t(x+u)+(1-t)\varepsilon_i\\
          D_t(q_i) &= q_i+(1-t)v_\theta(q_i,t)
        \end{aligned}`,
        en: {
          title: 'Generate several denoised estimates',
          body: tex`The flow model was trained on mixtures of images and Gaussian noise. We form $N$ such mixtures $q_i$ from the same corrected image $x+u$, each with an independent noise sample $\varepsilon_i$.`,
          note: tex`The model predicts a velocity $v_\theta$. Moving along it for the remaining time $1-t$ gives a clean-image estimate $D_t(q_i)$. As $t$ approaches 1, less noise enters the mixture.`,
        },
        de: {
          title: 'Mehrere entrauschte Bilder schätzen',
          body: tex`Das Flow-Modell wurde mit Mischungen aus Bildern und Gaußrauschen trainiert. Wir mischen dasselbe korrigierte Bild $x+u$ mit $N$ unabhängigen Rauschmustern $\varepsilon_i$. So entstehen die Eingaben $q_i$.`,
          note: tex`Das Modell schätzt eine Geschwindigkeit $v_\theta$. Ein Schritt in diese Richtung über die Restzeit $1-t$ liefert das entrauschte Bild $D_t(q_i)$. Je näher $t$ an 1 liegt, desto weniger Rauschen mischen wir bei.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          z &\gets \frac{1}{N}\sum_{i=1}^{N} D_t(q_i)\\
          u &\gets u+x-z
        \end{aligned}`,
        en: {
          title: 'Average within the iteration',
          body: 'The mean of the denoised images becomes the next $z$. We add the difference between the two estimates to $u$. In the next iteration this correction shifts the inputs to the two steps in opposite directions.',
          note: 'If $x$ is consistently brighter than $z$ at one pixel, $u$ grows there. This pulls the measurement estimate down and pushes the model input up.',
        },
        de: {
          title: 'Innerhalb der Iteration mitteln',
          body: 'Der Mittelwert der entrauschten Bilder ergibt das neue $z$. Die Differenz der Schätzungen addieren wir zu $u$. In der nächsten Iteration verschiebt diese Korrektur die Eingaben der beiden Schritte in entgegengesetzte Richtungen.',
          note: 'Ist ein Pixel in $x$ wiederholt heller als in $z$, wächst dort $u$. Der nächste Datenschritt startet mit einem dunkleren Wert und das Modell erhält einen helleren.',
        },
      },
    ],
  },
  sensors: {
    source: references.sensorMethod,
    section: '3–4',
    heading: { en: 'Training a sensor and a segmentation network together', de: 'Sensor und Segmentierungsnetz gemeinsam trainieren' },
    intro: {
      en: 'A camera layout has to work across many scenes. We learn one grid for the whole dataset. The key to training it is computing how much a pixel’s value changes when we move its boundary.',
      de: 'Ein Sensor muss für viele Szenen funktionieren. Deshalb lernen wir ein gemeinsames Raster für den gesamten Datensatz. Dazu müssen wir berechnen, wie sich der Messwert eines Pixels ändert, wenn wir seine Grenze verschieben.',
    },
    steps: [
      {
        equation: tex`I_k(\theta)=\frac{1}{|A_k(\theta)|}
          \int_{A_k(\theta)} L(p)\,\mathrm{d}p`,
        en: {
          title: 'Average light over each pixel',
          body: tex`The layout parameters $\theta$ deform a uniform grid. Each pixel still covers a distinct region $A_k$. We sample the high-resolution image $L$ at positions $p$ inside that region and average the samples for each color channel.`,
          note: 'Dividing by area keeps brightness consistent. A larger pixel looking at a uniform patch collects more light but returns the same average intensity.',
        },
        de: {
          title: 'Über die Pixelfläche mitteln',
          body: tex`Die Parameter $\theta$ verformen ein gleichmäßiges Raster. Jedes Pixel behält eine eigene Fläche $A_k$. Wir tasten das hochaufgelöste Bild $L$ an Positionen $p$ innerhalb dieser Fläche ab und mitteln die Werte pro Farbkanal.`,
          note: 'Die Division durch die Fläche gleicht Größenunterschiede aus. Ein größeres Pixel sammelt auf einer gleichmäßig beleuchteten Fläche mehr Licht, liefert aber denselben Mittelwert.',
        },
      },
      {
        equation: tex`\frac{\mathrm{d}I}{\mathrm{d}b}
          =\frac{L(b)-I}{b-a}`,
        en: {
          title: 'Differentiate a moving boundary',
          body: 'Consider a one-dimensional pixel that averages intensities over the interval $[a,b]$. Moving the right edge outward adds a thin strip of light and increases the width we divide by. The derivative accounts for both changes.',
          note: 'If the new strip is brighter than the current mean $I$, the mean rises. In two dimensions the backward pass samples the moving edges of the pixel to compute this effect.',
        },
        de: {
          title: 'Die Ableitung an der Grenze berechnen',
          body: 'Ein eindimensionales Pixel mittelt die Intensität im Intervall $[a,b]$. Verschieben wir den rechten Rand nach außen, kommt ein schmaler Streifen hinzu. Gleichzeitig wächst die Breite, durch die wir teilen. Beides geht in die Ableitung ein.',
          note: 'Ist der neue Streifen heller als der bisherige Mittelwert $I$, steigt dieser an. In zwei Dimensionen tastet der Backward-Pass dafür die beweglichen Ränder des Pixels ab.',
        },
      },
      {
        equation: tex`\frac{\partial\mathcal L}{\partial\theta}
          =\sum_k\frac{\partial\mathcal L}{\partial I_k}
          \frac{\partial I_k}{\partial\theta}`,
        en: {
          title: 'Use segmentation error to adjust the grid',
          body: tex`PSPNet predicts a class for each location in the simulated image. We map the predictions back to the annotation grid before computing the loss $\mathcal L$. This keeps the labels aligned as pixel boundaries move.`,
          note: 'The network supplies the sensitivity of the loss to each pixel. Our simulator supplies the sensitivity of that pixel to the layout. Their product gives the contribution of that pixel to the layout gradient.',
        },
        de: {
          title: 'Das Raster mit dem Segmentierungsfehler optimieren',
          body: tex`PSPNet sagt für jede Position im simulierten Bild eine Klasse vorher. Vor der Berechnung des Fehlers $\mathcal L$ bilden wir die Vorhersage auf das Raster der Annotation zurück. So bleiben die Positionen auch bei verschobenen Pixelgrenzen vergleichbar.`,
          note: 'Das Netz liefert die Ableitung des Fehlers nach dem Pixelwert, der Simulator die Ableitung des Pixelwerts nach den Layoutparametern. Das Produkt ist der Beitrag dieses Pixels zum Gradienten.',
        },
      },
    ],
  },
  depth: {
    source: publications.depth.url,
    section: '3.1–3.2',
    heading: { en: 'From depth to local planes and back', de: 'Vom Tiefenbild zu lokalen Ebenen und zurück' },
    intro: {
      en: 'On a sloping surface, adjacent pixels have different depths even when both estimates are correct. A local plane lets us predict how depth should change between them. The refinement network learns when to trust that geometric prediction.',
      de: 'Auf einer geneigten Fläche sind benachbarte Tiefenwerte verschieden, selbst wenn beide stimmen. Mit einer lokalen Ebene können wir vorhersagen, wie sich die Tiefe ändern sollte. Das Netz lernt, wann es dieser Vorhersage vertrauen kann.',
    },
    steps: [
      {
        equation: tex`|z_j-z_i| < 0.05\,z_i`,
        en: {
          title: 'Estimate the surface orientation',
          body: 'We use the camera calibration to turn the initial depth map into 3D points. In a $9\\times9$ window around pixel $i$, we fit a plane by least squares. Its normal is a vector perpendicular to the plane.',
          note: 'We keep neighbors $j$ within 5% of the center depth. At a depth of two meters, this excludes points ten centimeters or more away in depth. A small convolutional network refines the normals using the initial depths.',
        },
        de: {
          title: 'Die Flächenausrichtung schätzen',
          body: 'Mit den Kalibrierungsdaten der Kamera rechnen wir das erste Tiefenbild in 3D-Punkte um. In einem Fenster von $9\\times9$ Pixeln um $i$ passen wir eine Ebene nach der Methode der kleinsten Quadrate an. Ihre Normale steht senkrecht auf der Fläche.',
          note: 'Wir berücksichtigen nur Nachbarn $j$ mit weniger als 5 % Tiefenabweichung. Bei zwei Metern Tiefe liegt die Grenze bei zehn Zentimetern. Ein Faltungsnetz korrigiert die Normalen mithilfe des ursprünglichen Tiefenbildes.',
        },
      },
      {
        equation: tex`\hat z_{j\to i}=\frac{n_j^\top P_j}{n_j^\top r_i}`,
        en: {
          title: 'Predict the center depth from each neighbor',
          body: 'A neighboring 3D point $P_j$ and its refined normal $n_j$ define a plane. We intersect it with the viewing ray $r_i$ through the center pixel. The ray is scaled so its third component is one.',
          note: tex`The intersection gives the depth that neighbor $j$ predicts at $i$. We average these predictions with weights $n_j^\top n_i$, keeping only pairs whose normals have a dot product above 0.95.`,
        },
        de: {
          title: 'Die Tiefe aus den Nachbarpunkten vorhersagen',
          body: 'Ein Nachbarpunkt $P_j$ und seine korrigierte Normale $n_j$ definieren eine Ebene. Wir schneiden sie mit dem Sichtstrahl $r_i$ durch das mittlere Pixel. Die dritte Komponente des Strahls ist auf eins normiert.',
          note: tex`Der Schnittpunkt liefert die von $j$ vorhergesagte Tiefe an Position $i$. Wir gewichten jede Vorhersage mit dem Skalarprodukt $n_j^\top n_i$ und mitteln nur über Werte oberhalb von 0,95.`,
        },
      },
      {
        equation: tex`z_{\rm out}=z_0+F(z_{\rm geom},n,z_0)`,
        en: {
          title: 'Learn a correction to the original depth',
          body: tex`A final convolutional network $F$ receives the geometric estimate $z_{\rm geom}$, the refined normals $n$ and the original prediction $z_0$. It predicts how much to add to each depth value.`,
          note: 'A correction of zero passes the original depth through unchanged. The refinement stage needs neither the original camera image nor reference normals at inference time.',
        },
        de: {
          title: 'Eine Korrektur für die Ausgangstiefe lernen',
          body: tex`Das letzte Faltungsnetz $F$ erhält die geometrische Schätzung $z_{\rm geom}$, die korrigierten Normalen $n$ und die ursprüngliche Tiefe $z_0$. Es lernt für jedes Pixel einen Korrekturwert.`,
          note: 'Bei einer Korrektur von null bleibt die ursprüngliche Tiefe erhalten. Für die Anwendung benötigt das Modul weder das Kamerabild noch Referenznormalen.',
        },
      },
    ],
  },
  rendering: {
    source: publications.rendering.url,
    section: '4',
    heading: { en: 'Surface selection in three GPU passes', de: 'Oberflächenauswahl in drei GPU-Pässen' },
    intro: {
      en: 'Each point projects onto a small patch of pixels called a splat. Several splats can cover the same pixel at different depths. We keep separate sums for different depth intervals so that we can reject an isolated point and still draw the surface behind it.',
      de: 'Beim Rendern überdeckt jeder Punkt eine kleine Fläche im Bild, einen sogenannten Splat. Mehrere Splats können dasselbe Pixel in unterschiedlicher Tiefe treffen. Wir sammeln ihre Beiträge getrennt nach Tiefenbereichen. So können wir einzelne Punkte vor einer Oberfläche ausblenden.',
    },
    steps: [
      {
        equation: tex`b_i=\left\lfloor\frac{t_i-t_{\min}}{\Delta}\right\rfloor`,
        en: {
          title: 'Find the nearest splat',
          body: tex`The first pass finds the nearest intersection $t_{\min}$ along each viewing ray. This sets the origin for the next pass, which assigns each intersection at distance $t_i$ to a bin of width $\Delta$.`,
          note: 'For example, with 5 cm bins and a first hit at 2 m, a hit at 2.03 m belongs to bin 0 and a hit at 2.12 m to bin 2.',
        },
        de: {
          title: 'Den nächsten Splat finden',
          body: tex`Der erste Pass bestimmt für jeden Sichtstrahl die Entfernung $t_{\min}$ zum ersten Treffer. Dort beginnt die Einteilung in Intervalle der Breite $\Delta$. Der nächste Pass ordnet jeden Treffer bei $t_i$ einem solchen Intervall zu.`,
          note: 'Beispiel mit 5 cm breiten Intervallen und dem ersten Treffer bei 2 m. Ein Treffer bei 2,03 m fällt in Intervall 0, ein Treffer bei 2,12 m in Intervall 2.',
        },
      },
      {
        equation: tex`W_b=\sum_{i:\,b_i=b}w_i,\qquad
          C_b=\sum_{i:\,b_i=b}w_i c_i`,
        en: {
          title: 'Accumulate weights and colors',
          body: 'The fragment shader gives each splat a weight $w_i$ that falls toward its edge. Atomic additions accumulate the total weight $W_b$ and weighted color $C_b$ in a hash table for each pixel.',
          note: 'A bin can only gain weight. As soon as its weight exceeds the threshold $T$, the GPU can record its index using minimum blending. This tracks the closest qualifying bin without sorting the fragments.',
        },
        de: {
          title: 'Gewichte und Farben aufsummieren',
          body: 'Der Fragment-Shader berechnet für jeden Splat ein zum Rand hin abnehmendes Gewicht $w_i$. Mit atomaren Additionen sammelt er das Gesamtgewicht $W_b$ und die gewichtete Farbsumme $C_b$ in einer Hashtabelle pro Pixel.',
          note: 'Das Gewicht kann nur steigen. Sobald es die Schwelle $T$ überschreitet, berücksichtigt die GPU den Index beim Minimum-Blending. So findet sie das vorderste gültige Intervall, ohne die Fragmente zu sortieren.',
        },
      },
      {
        equation: tex`b^*=\min\{b:W_b>T\},\qquad c=\frac{C_{b^*}}{W_{b^*}}`,
        en: {
          title: 'Resolve the visible surface',
          body: 'The last pass reads the selected bin and divides its weighted color by its total weight. With $T=1$, a foreground bin of weight 0.4 is skipped. A bin behind it with weight 1.8 can supply the pixel color.',
          note: 'If no bin passes the test, the pixel stays empty. This explains why a high threshold can remove both outliers and thin, sparsely sampled surfaces.',
        },
        de: {
          title: 'Die sichtbare Farbe bestimmen',
          body: 'Der letzte Pass teilt die Farbsumme des gewählten Intervalls durch sein Gesamtgewicht. Bei $T=1$ scheidet ein vorderes Intervall mit Gewicht 0,4 aus. Ein dahinterliegendes Intervall mit Gewicht 1,8 kann dann die Farbe liefern.',
          note: 'Erreicht kein Intervall das nötige Gewicht, bleibt das Pixel leer. Bei hoher Schwelle können deshalb neben Ausreißern auch dünne, schwach abgetastete Flächen verschwinden.',
        },
      },
    ],
  },
  energy: {
    source: publications.energy.url,
    section: '2',
    heading: { en: 'A descent test for a learned update', de: 'Ein Abstiegstest für den Vorschlag des Netzes' },
    intro: {
      en: 'A network trained to remove Gaussian noise can also help undo blur. Repeated denoising can make an iteration diverge, though. We let the network propose an update and use an explicit energy to decide which directions are safe to follow.',
      de: 'Ein Netz, das Gaußrauschen entfernt, kann auch bei der Rekonstruktion unscharfer Bilder helfen. Wiederholtes Entrauschen kann allerdings zur Divergenz führen. Das Netz schlägt deshalb eine Änderung vor und eine Energiefunktion legt fest, welche Richtungen zulässig sind.',
    },
    steps: [
      {
        equation: tex`\begin{aligned}
          H(u)&=\tfrac12\|Au-f\|^2\\
          E(u)&=H(u)+R(u)
        \end{aligned}`,
        en: {
          title: 'Define a measurable objective',
          body: 'We blur or downsample the current image $u$ with the known operator $A$. The data term $H$ measures how far the result is from the observed image $f$.',
          note: 'The regularizer $R$ penalizes local intensity changes using Huber-smoothed total variation. Both terms can be evaluated without the original clean image.',
        },
        de: {
          title: 'Eine berechenbare Zielfunktion festlegen',
          body: 'Der bekannte Operator $A$ simuliert Unschärfe oder reduziert die Auflösung der aktuellen Schätzung $u$. Der Datenterm $H$ misst die Abweichung vom beobachteten Bild $f$.',
          note: 'Der Regularisierungsterm $R$ bestraft lokale Helligkeitsänderungen mit Huber-geglätteter totaler Variation. Beide Terme lassen sich ohne das saubere Originalbild berechnen.',
        },
      },
      {
        equation: tex`d_0=u-G\big(u-\tau\nabla H(u)\big)`,
        en: {
          title: 'Let the denoiser propose a step',
          body: tex`In the prox variant, we first take a gradient step of size $\tau$ on the data term. We then pass that image through the pretrained DnCNN denoiser $G$.`,
          note: 'We define $d_0$ as the current image minus the proposal. Subtracting $d_0$ in full would take us directly to the network output.',
        },
        de: {
          title: 'Einen Schritt mit dem Denoiser vorschlagen',
          body: tex`In der Variante prox machen wir zuerst einen Gradientenschritt der Länge $\tau$ für den Datenterm. Anschließend entrauscht das vortrainierte DnCNN-Netz $G$ dieses Zwischenergebnis.`,
          note: 'Wir ziehen den Vorschlag von der aktuellen Schätzung ab und erhalten $d_0$. Würden wir $d_0$ vollständig von $u$ abziehen, kämen wir direkt beim Netzausgang an.',
        },
      },
      {
        equation: tex`\begin{aligned}
          \langle d,\nabla E(u)\rangle &\ge \gamma\|\nabla E(u)\|\\
          u &\gets u-t\,d
        \end{aligned}`,
        en: {
          title: 'Correct the direction and choose a step size',
          body: tex`We keep $d_0$ if it meets the inequality. Otherwise we project it onto the nearest direction $d$ that does. This changes only the component parallel to the energy gradient.`,
          note: tex`Since we subtract $d$, a positive margin $\gamma$ gives descent wherever the gradient is nonzero. A backtracking line search reduces $t$ until the energy decreases sufficiently.`,
        },
        de: {
          title: 'Richtung korrigieren und Schrittweite wählen',
          body: 'Erfüllt $d_0$ die Ungleichung, behalten wir die Richtung bei. Andernfalls projizieren wir sie auf die nächstgelegene zulässige Richtung $d$. Nur die Komponente parallel zum Energiegradienten ändert sich.',
          note: tex`Da wir $d$ abziehen, sichert ein positives $\gamma$ den Abstieg bei nicht verschwindendem Gradienten. Eine Rückwärtssuche verkleinert die Schrittweite $t$, bis die Energie ausreichend sinkt.`,
        },
      },
      {
        equation: tex`H(u)\leq\beta\,\widehat H_{\rm noise}`,
        en: {
          title: 'Stop at the estimated noise level',
          body: 'Even the clean image would leave a residual because the measurement contains noise. We estimate the corresponding value of the data term and stop the first time the mismatch falls to the chosen threshold.',
          note: tex`$\beta$ scales the estimated noise contribution. A smaller value requires a closer fit to the data, which can eventually include fitting the noise itself.`,
        },
        de: {
          title: 'An der geschätzten Rauschgrenze stoppen',
          body: 'Wegen des Messrauschens bliebe selbst beim sauberen Bild ein Restfehler. Wir schätzen den zugehörigen Wert des Datenterms und stoppen, sobald die Abweichung die gewählte Schwelle erreicht oder unterschreitet.',
          note: tex`$\beta$ skaliert den geschätzten Rauschbeitrag. Ein kleinerer Wert verlangt eine genauere Anpassung an die Daten. Dabei kann das Verfahren auch das Rauschen rekonstruieren.`,
        },
      },
    ],
  },
};
