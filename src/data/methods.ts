import { publications, references, type StudyId } from './publications.ts';
import type { Language } from './studies';

type Localized<T> = Record<Language, T>;
type Step = { title: string; body: string; note: string };
type Method = {
  source: string;
  section: string;
  heading: Localized<string>;
  intro: Localized<string>;
  steps: (Localized<Step> & { equation: string; illustration?: 'projection' })[];
};

// Both translations explain the same equations. Dollar signs delimit inline TeX.
const tex = String.raw;
export const methods: Record<StudyId, Method> = {
  flow: {
    source: references.flowMethod,
    section: '3',
    heading: { en: 'One reconstruction algorithm for different measurements', de: 'Ein Rekonstruktionsverfahren für verschiedene Messungen' },
    intro: {
      en: 'FlowADMM separates what we know about the measurement from what a pretrained flow model has learned about images. We can change the measurement model for each task and reuse the same network.',
      de: 'FlowADMM trennt das Wissen über den Messvorgang von dem, was ein vortrainiertes Flow-Modell über Bilder gelernt hat. Wir passen das Messmodell an die jeweilige Aufgabe an und können dasselbe Netz weiterverwenden.',
    },
    steps: [
      {
        equation: tex`\begin{aligned}
          y&=Ax+\nu,\quad \nu\sim\mathcal N(0,\sigma_y^2 I_n)\\
          F_y(x)&=\tfrac12\|Ax-y\|_2^2
        \end{aligned}`,
        en: {
          title: 'Model the measurement',
          body: tex`The operator $A$ maps a clean image $x$ to the measurements we expect before noise $\nu$ is added. For denoising, $A$ is the identity. For deblurring it applies a blur kernel, for inpainting a mask, and for super-resolution it samples a coarser grid.`,
          note: tex`The data term $F_y$ compares a simulated measurement with the observation $y$. Here we use the quadratic form from Appendix C for Gaussian noise with standard deviation $\sigma_y$.`,
        },
        de: {
          title: 'Den Messvorgang modellieren',
          body: tex`Der Operator $A$ bildet ein sauberes Bild $x$ auf die erwartete Messung ab, bevor das Rauschen $\nu$ hinzukommt. Beim Entrauschen ist $A$ die Identität. Beim Deblurring modelliert $A$ die Unschärfe, beim Inpainting eine Maske und bei der Super-Resolution die Abtastung auf einem gröberen Raster.`,
          note: tex`Der Datenterm $F_y$ vergleicht die simulierte Messung mit der Beobachtung $y$. Für Gaußrauschen mit Standardabweichung $\sigma_y$ verwenden wir hier den quadratischen Term aus Anhang C.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          &x_{k+1}=\operatorname{prox}_{\tau F_y}(z_k-u_k)\\[3pt]
          &\operatorname{prox}_{\tau F_y}(v)\allowbreak
            =\arg\min_x\big[\tfrac12\|x-v\|_2^2+\tau F_y(x)\big]
        \end{aligned}`,
        en: {
          title: 'Update the image from the data',
          body: tex`The alternating direction method of multipliers (ADMM) maintains two image estimates, $x_k$ and $z_k$, and a running correction $u_k$. The first update looks for an image close to $z_k-u_k$ that also fits the measurement. The parameter $\tau$ controls that tradeoff.`,
          note: 'This is where the physics enters the iteration. For a mask, each observed pixel can be updated independently. For a blur, neighboring pixels jointly determine a measurement.',
        },
        de: {
          title: 'Die Schätzung an die Messdaten anpassen',
          body: tex`Die Alternating Direction Method of Multipliers (ADMM) führt zwei Bildschätzungen $x_k$ und $z_k$ sowie eine fortlaufende Korrektur $u_k$. Der erste Schritt sucht ein Bild, das nahe an $z_k-u_k$ bleibt und zugleich zu den Messwerten passt. $\tau$ gewichtet den Datenterm.`,
          note: 'Hier wirkt sich der Messvorgang auf die Berechnung aus. Bei einer Maske lässt sich jedes beobachtete Pixel einzeln aktualisieren. Bei Unschärfe tragen mehrere benachbarte Pixel zu einem Messwert bei.',
        },
      },
      {
        equation: tex`\begin{aligned}
          D_t&=I+(1-t)v_t^\theta\\
          \bar S_t(x)&=\mathbb E_\epsilon\big[D_t(tx+(1-t)\epsilon)\big]\\
          z_{k+1}&=\bar S_{t_k}(x_{k+1}+u_k)
        \end{aligned}`,
        en: {
          title: 'Use the flow model as the image prior',
          body: tex`The flow model predicts a velocity $v_t^\theta$ along a path from noise to images. Adding the predicted displacement for the remaining time $1-t$ gives the denoiser $D_t$. We mix the input with fresh Gaussian noise $\epsilon\sim\mathcal N(0,I)$ to match the mixtures seen in training.`,
          note: tex`The mean over these denoised mixtures defines $\bar S_t$. In the second ADMM update, it takes the place of the proximal operator of an explicit regularizer. As $t_k$ approaches 1, each mixture retains more of the input image.`,
        },
        de: {
          title: 'Das Flow-Modell als Bildprior einsetzen',
          body: tex`Das Flow-Modell schätzt eine Geschwindigkeit $v_t^\theta$ auf dem Weg vom Rauschen zum Bild. Addieren wir die vorhergesagte Verschiebung für die Restzeit $1-t$, erhalten wir den Denoiser $D_t$. Wie im Training mischen wir die Eingabe mit frischem Gaußrauschen $\epsilon\sim\mathcal N(0,I)$.`,
          note: tex`Der Erwartungswert der entrauschten Mischungen definiert $\bar S_t$. Im zweiten ADMM-Schritt ersetzt er den Proximaloperator eines expliziten Regularisierungsterms. Je näher $t_k$ an 1 liegt, desto mehr bleibt vom Eingabebild erhalten.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          &\hat S_t^{(N)}(x)\allowbreak
            =\frac1N\sum_{i=1}^{N}D_t(tx+(1-t)\epsilon_i)\\[3pt]
          &z_{k+1}=\hat S_{t_k}^{(N_k)}(x_{k+1}+u_k)\\
          &u_{k+1}=u_k+x_{k+1}-z_{k+1}
        \end{aligned}`,
        en: {
          title: 'Estimate the mean and carry the difference forward',
          body: tex`Evaluating the expectation exactly is impractical. We draw $N_k$ independent noise samples at iteration $k$ and average the denoised outputs. For a fixed number of network evaluations, we can allocate more samples to the final iterations, where small corrections are sensitive to sampling noise.`,
          note: tex`The scaled dual variable $u_k$ accumulates the disagreement between the two estimates. It enters the data step with a minus sign and the prior step with a plus sign. Both steps respond to any persistent mismatch.`,
        },
        de: {
          title: 'Den Mittelwert schätzen und die Differenz fortschreiben',
          body: tex`Den Erwartungswert nähern wir in Iteration $k$ mit $N_k$ unabhängigen Rauschmustern an und mitteln die entrauschten Bilder. Bei gleicher Gesamtzahl an Netzauswertungen können wir mehr Stichproben für die letzten Iterationen einplanen, in denen kleine Korrekturen besonders empfindlich auf Zufallsschwankungen reagieren.`,
          note: tex`Die skalierte Dualvariable $u_k$ summiert die Differenzen der beiden Schätzungen auf. Sie geht mit negativem Vorzeichen in den Datenschritt und mit positivem Vorzeichen in den Modellschritt ein. So reagieren beide auf anhaltende Abweichungen.`,
        },
      },
    ],
  },
  sensors: {
    source: references.sensorMethod,
    section: '3–4',
    heading: { en: 'Differentiating a two-dimensional pixel layout', de: 'Ableitung eines zweidimensionalen Pixellayouts' },
    intro: {
      en: 'Training changes the shapes of the pixels that collect the light. The key step is a boundary integral. It tells us how the measurement changes as a pixel gains or loses area, using only samples of the incoming light and the geometry of the moving edge.',
      de: 'Beim Training ändern sich die Formen der lichtempfindlichen Pixelflächen. Entscheidend ist ein Randintegral. Es beschreibt, wie sich der Messwert ändert, wenn ein Pixel Fläche gewinnt oder verliert. Dafür genügen Lichtwerte am Rand und die Geometrie der Randbewegung.',
    },
    steps: [
      {
        equation: tex`\begin{aligned}
          A_k(\theta)&=\phi(U_k,\theta)\\
          f(\theta)&=\int_{A_k(\theta)} W_k(p,\theta)L_i(p)\,dp\\
          g(\theta)&=\operatorname{vol}(A_k(\theta))\\
          I_k(\theta)&=\frac{f(\theta)}{g(\theta)}
        \end{aligned}`,
        en: {
          title: 'Integrate over the deformed pixel',
          body: tex`A deformation $\phi$ maps the original grid cell $U_k$ to a region $A_k(\theta)$ on the sensor. Adjacent pixels still share a boundary, even when it curves. We integrate incoming radiance $L_i$ at positions $p$ with the pixel sensitivity $W_k$ and divide by the pixel area.`,
          note: tex`Consider one channel and one parameter $\theta$. In 1D, moving the right endpoint $b$ of a uniformly sensitive pixel $[a,b]$ gives $\partial_b I_k=(L_i(b)-I_k)/(b-a)$. In 2D every moving part of the perimeter contributes.`,
        },
        de: {
          title: 'Über die verformte Pixelfläche integrieren',
          body: tex`Die Verformung $\phi$ bildet die ursprüngliche Rasterzelle $U_k$ auf die Sensorfläche $A_k(\theta)$ ab. Benachbarte Pixel teilen sich auch bei gekrümmten Rändern eine Grenze. Wir gewichten die einfallende Strahldichte $L_i$ am Ort $p$ mit der Empfindlichkeit $W_k$, integrieren und teilen durch die Pixelfläche.`,
          note: tex`Wir betrachten einen Farbkanal und einen Parameter $\theta$. In 1D ergibt sich für den rechten Rand $b$ eines gleichmäßig empfindlichen Pixels $[a,b]$ die Ableitung $\partial_b I_k=(L_i(b)-I_k)/(b-a)$. In 2D trägt jeder bewegte Randabschnitt dazu bei.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          r(t,\theta)&=\phi(\gamma(t),\theta)\\
          ds&=\|\dot r\|_2\,dt\\
          \hat n&=\frac{1}{\|\dot r\|_2}
            \begin{pmatrix}\dot r_2\\-\dot r_1\end{pmatrix}
        \end{aligned}`,
        en: {
          title: 'Measure how the boundary moves',
          body: tex`Trace the original pixel counterclockwise along $\gamma(t)$. Its deformed boundary is $r(t,\theta)$. The tangent $\dot r$ follows that curve. Rotating the tangent clockwise and normalizing it gives the outward unit normal $\hat n$.`,
          note: tex`The component $\langle\partial_\theta r,\hat n\rangle$ measures motion across the edge. Multiplied by the arc length $ds$, it gives the signed area swept out per unit change in $\theta$. Motion along the edge contributes zero.`,
        },
        de: {
          title: 'Die Randbewegung bestimmen',
          body: tex`Die Kurve $\gamma(t)$ folgt dem ursprünglichen Pixelrand gegen den Uhrzeigersinn. Nach der Verformung beschreibt $r(t,\theta)$ den neuen Rand. Drehen wir den Tangentenvektor $\dot r$ um 90 Grad im Uhrzeigersinn und normieren ihn, erhalten wir die äußere Einheitsnormale $\hat n$.`,
          note: tex`Das Skalarprodukt $\langle\partial_\theta r,\hat n\rangle$ misst die Bewegung senkrecht zum Rand. Multipliziert mit dem Bogenelement $ds$ ergibt sich die vorzeichenbehaftete Flächenänderung pro Änderung von $\theta$. Eine Bewegung entlang des Randes trägt nichts bei.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          &\frac{\partial f}{\partial\theta}
            =Q_{\mathrm{int}}(\theta)+Q_{\mathrm{bound}}(\theta)\\[4pt]
          &Q_{\mathrm{int}}(\theta)=
            \int_{A_k(\theta)}\partial_\theta W_k(p,\theta)L_i(p)\,dp\\[4pt]
          &Q_{\mathrm{bound}}(\theta)\allowbreak
            =\oint_{\partial A_k(\theta)}\!
            W_k(r,\theta)L_i(r)
            \langle\partial_\theta r,\hat n\rangle\,ds
        \end{aligned}`,
        en: {
          title: 'Separate changes inside the pixel from changes at its edge',
          body: tex`Reynolds’ transport theorem splits the derivative into two terms (Eq. 15). $Q_{\mathrm{int}}$ accounts for changing sensitivity at a fixed location. $Q_{\mathrm{bound}}$ sums the light in the thin strips that enter or leave the pixel along its entire perimeter.`,
          note: tex`An outward motion adds light and an inward motion removes it. Two adjacent pixels have opposite normals along their shared edge. With equal sensitivity we can sample that edge once and use opposite signs for its two contributions.`,
        },
        de: {
          title: 'Änderungen im Inneren und am Rand trennen',
          body: tex`Der Reynolds-Transportsatz zerlegt die Ableitung in zwei Terme (Gl. 15). $Q_{\mathrm{int}}$ erfasst die Änderung der Empfindlichkeit an einem festen Ort. $Q_{\mathrm{bound}}$ summiert entlang des gesamten Randes das Licht in den schmalen Streifen, die hinzukommen oder wegfallen.`,
          note: tex`Bei einer Bewegung nach außen kommt Licht hinzu, bei einer Bewegung nach innen fällt es weg. Die Normalen benachbarter Pixel zeigen am gemeinsamen Rand in entgegengesetzte Richtungen. Bei gleicher Empfindlichkeit genügt eine Abtastung für beide Beiträge mit umgekehrtem Vorzeichen.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          &\partial_\theta g=\oint_{\partial A_k(\theta)}\!
            \langle\partial_\theta r,\hat n\rangle\,ds\\[4pt]
          &\frac{\partial I_k}{\partial\theta}
            =\frac{\partial_\theta f-I_k\,\partial_\theta g}{g}\\[4pt]
          &\left.\frac{\partial I_k}{\partial\theta}\right|_{W_k=1}\allowbreak
            =\frac{1}{g}\oint_{\partial A_k(\theta)}\!
            (L_i(r)-I_k)
            \langle\partial_\theta r,\hat n\rangle\,ds
        \end{aligned}`,
        en: {
          title: 'Account for the change in area',
          body: tex`The quotient rule also requires the area derivative. We get it by integrating normal motion alone, with no radiance weighting. For uniform sensitivity $W_k=1$, the interior term vanishes and the two boundary integrals combine into a single contrast term.`,
          note: tex`If a pixel expands into a brighter region, $L_i(r)>I_k$ and that part of the edge raises the mean. On a uniformly lit patch the derivative is zero. The simulator samples radiance directly and never needs its spatial gradient.`,
        },
        de: {
          title: 'Die Flächenänderung berücksichtigen',
          body: tex`Für die Quotientenregel brauchen wir auch die Ableitung der Fläche. Dafür integrieren wir dieselbe Normalbewegung mit dem Gewicht eins. Bei konstanter Empfindlichkeit $W_k=1$ entfällt der innere Term. Die beiden Randintegrale lassen sich dann zusammenfassen.`,
          note: tex`Wächst das Pixel in einen helleren Bereich hinein, gilt dort $L_i(r)>I_k$ und der Mittelwert steigt durch diesen Randbeitrag. Bei gleichmäßiger Beleuchtung verschwindet die Ableitung. Der Simulator benötigt nur die Strahldichte selbst und keinen räumlichen Gradienten davon.`,
        },
      },
      {
        equation: tex`\frac{\partial\mathcal L}{\partial\theta_j}
          =\sum_k\frac{\partial\mathcal L}{\partial I_k}
          \frac{\partial I_k}{\partial\theta_j}`,
        en: {
          title: 'Train one layout across all scenes',
          body: tex`We pass the simulated image to PSPNet and resample its predictions on the annotation grid. Backpropagation tells us how the segmentation loss $\mathcal L$ depends on each pixel value. The boundary calculation tells us how that value depends on each layout parameter $\theta_j$.`,
          note: 'The chain rule combines the two derivatives. Training updates the shared sensor parameters alongside the network weights. At inference, the same grid is used for every street scene.',
        },
        de: {
          title: 'Ein gemeinsames Layout für alle Szenen lernen',
          body: tex`PSPNet verarbeitet das simulierte Bild. Wir bilden seine Vorhersagen auf das Annotationsraster zurück. Die Rückpropagation liefert die Ableitung des Segmentierungsfehlers $\mathcal L$ nach jedem Pixelwert. Über das Randintegral berechnen wir, wie dieser Wert von jedem Layoutparameter $\theta_j$ abhängt.`,
          note: 'Die Kettenregel verknüpft beide Ableitungen. Beim Training aktualisieren wir die Sensorparameter gemeinsam mit den Netzgewichten. Nach dem Training gilt dasselbe Raster für jede Straßenszene.',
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
        equation: tex`|z_j-z_i|<\gamma z_i,\qquad \gamma=0.05`,
        en: {
          title: 'Estimate the surface orientation',
          body: tex`We use the camera calibration to turn the initial depth map into 3D points. In a $9\times9$ window around pixel $i$, we fit a plane by least squares. Its normal is a vector perpendicular to the plane.`,
          note: 'We keep neighbors $j$ within 5% of the center depth. At a depth of two meters, this excludes points ten centimeters or more away in depth. A small convolutional network refines the normals using the initial depths.',
        },
        de: {
          title: 'Die Flächenausrichtung schätzen',
          body: tex`Mit den Kalibrierungsdaten der Kamera rechnen wir das erste Tiefenbild in 3D-Punkte um. In einem Fenster von $9\times9$ Pixeln um $i$ passen wir eine Ebene nach der Methode der kleinsten Quadrate an. Ihre Normale steht senkrecht auf der Fläche.`,
          note: 'Wir berücksichtigen nur Nachbarn $j$ mit weniger als 5 % Tiefenabweichung. Bei zwei Metern Tiefe liegt die Grenze bei zehn Zentimetern. Ein Faltungsnetz korrigiert die Normalen mithilfe des ursprünglichen Tiefenbildes.',
        },
      },
      {
        equation: tex`z'_{ji}=
          \frac{n_{jx}x_j+n_{jy}y_j+n_{jz}z_j}
          {\tfrac{u_i-c_x}{f_x}n_{jx}+\tfrac{v_i-c_y}{f_y}n_{jy}+n_{jz}}`,
        en: {
          title: 'Predict the center depth from each neighbor',
          body: 'The point $(x_j,y_j,z_j)$ and its refined normal $n_j$ define a plane. Intersecting it with the viewing ray through pixel $(u_i,v_i)$ gives the depth predicted by neighbor $j$. The focal lengths and principal point come from camera calibration.',
          note: tex`We average the predictions $z'_{ji}$ with weights $n_j^\top n_i$. Only neighbors with $n_j^\top n_i>\alpha$ contribute. We used $\alpha=0.95$.`,
        },
        de: {
          title: 'Die Tiefe aus den Nachbarpunkten vorhersagen',
          body: 'Der Punkt $(x_j,y_j,z_j)$ und seine korrigierte Normale $n_j$ definieren eine Ebene. Ihr Schnitt mit dem Sichtstrahl durch das Pixel $(u_i,v_i)$ liefert die von Nachbar $j$ vorhergesagte Tiefe. Brennweiten und Hauptpunkt stammen aus der Kamerakalibrierung.',
          note: tex`Wir mitteln die Vorhersagen $z'_{ji}$ mit den Gewichten $n_j^\top n_i$. Nur Nachbarn mit $n_j^\top n_i>\alpha$ tragen dazu bei. Wir haben $\alpha=0{,}95$ verwendet.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          &z^{final}=z^{initial}\allowbreak
            +\mathcal N_3(z^{normal}\circ n^{final}\circ z^{initial})
        \end{aligned}`,
        en: {
          title: 'Learn a correction to the original depth',
          body: tex`A final convolutional network $\mathcal N_3$ receives the geometric estimate $z^{normal}$, the refined normals $n^{final}$ and the initial prediction $z^{initial}$ concatenated across channels ($\circ$). It predicts how much to add to each depth value.`,
          note: 'A correction of zero passes the original depth through unchanged. The refinement stage needs neither the original camera image nor reference normals at inference time.',
        },
        de: {
          title: 'Eine Korrektur für die Ausgangstiefe lernen',
          body: tex`Das letzte Faltungsnetz $\mathcal N_3$ erhält die geometrische Schätzung $z^{normal}$, die korrigierten Normalen $n^{final}$ und die ursprüngliche Tiefe $z^{initial}$ als gemeinsame Eingabe. Das Symbol $\circ$ steht für das Aneinanderfügen der Kanäle. Es lernt für jedes Pixel einen Korrekturwert.`,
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
        equation: tex`b(u,v,t_i)=\left\lfloor\frac{t_i-t_{\min}(u,v)}{\Delta}\right\rfloor`,
        en: {
          title: 'Find the nearest splat',
          body: tex`For each pixel $(u,v)$, the first pass finds the distance $t_{\min}(u,v)$ to the nearest splat along the viewing ray. This sets the origin for the next pass, which assigns each intersection at distance $t_i$ to a bin of width $\Delta$.`,
          note: 'For example, with 5 cm bins and a first hit at 2 m, a hit at 2.03 m belongs to bin 0 and a hit at 2.12 m to bin 2.',
        },
        de: {
          title: 'Den nächsten Splat finden',
          body: tex`Der erste Pass bestimmt für jeden Sichtstrahl die Entfernung $t_{\min}(u,v)$ am Pixel $(u,v)$ zum ersten Treffer. Dort beginnt die Einteilung in Intervalle der Breite $\Delta$. Der nächste Pass ordnet jeden Treffer bei $t_i$ einem solchen Intervall zu.`,
          note: 'Beispiel mit 5 cm breiten Intervallen und dem ersten Treffer bei 2 m. Ein Treffer bei 2,03 m fällt in Intervall 0, ein Treffer bei 2,12 m in Intervall 2.',
        },
      },
      {
        equation: tex`\begin{aligned}
          &\mathcal I(u,v,b)=\{i\mid b(u,v,t_i)=b\}\\
          &a(u,v,b)=\frac{\sum_{i\in\mathcal I(u,v,b)}w_i a_i}
                         {\sum_{i\in\mathcal I(u,v,b)}w_i}
        \end{aligned}`,
        en: {
          title: 'Accumulate weights and colors',
          body: tex`The set $\mathcal I(u,v,b)$ contains all splats in the bin. For a color attribute $a_i$, the shader accumulates the numerator and denominator separately with atomic additions in a per-pixel hash table. We write $w_i$ for the weight $w_i(\|q_i(u,v)-p_i\|)$, which decreases toward the splat edge.`,
          note: 'A bin can only gain weight. As soon as its weight exceeds the threshold $T$, the GPU can record its index using minimum blending. This tracks the closest qualifying bin without sorting the fragments.',
        },
        de: {
          title: 'Gewichte und Farben aufsummieren',
          body: tex`Die Menge $\mathcal I(u,v,b)$ enthält alle Splats im Intervall. Für ein Farbattribut $a_i$ summiert der Shader Zähler und Nenner getrennt durch atomare Additionen in einer Hashtabelle pro Pixel. Wir kürzen das zum Rand hin abnehmende Gewicht $w_i(\|q_i(u,v)-p_i\|)$ mit $w_i$ ab.`,
          note: 'Das Gewicht kann nur steigen. Sobald es die Schwelle $T$ überschreitet, berücksichtigt die GPU den Index beim Minimum-Blending. So findet sie das vorderste gültige Intervall, ohne die Fragmente zu sortieren.',
        },
      },
      {
        equation: tex`\hat b(u,v)=\min\left\{b\;\middle|\!
          \sum_{i\in\mathcal I(u,v,b)} w_i>T\right\}`,
        en: {
          title: 'Resolve the visible surface',
          body: tex`The final pass divides the two sums in the nearest qualifying bin to obtain $a(u,v,\hat b)$. With $T=1$, a foreground bin of weight 0.4 is skipped. A bin behind it with weight 1.8 can supply the pixel color.`,
          note: 'If no bin passes the test, the pixel stays empty. This explains why a high threshold can remove both outliers and thin, sparsely sampled surfaces.',
        },
        de: {
          title: 'Die sichtbare Farbe bestimmen',
          body: tex`Der letzte Pass dividiert die beiden Summen im vordersten gültigen Intervall und erhält so $a(u,v,\hat b)$. Bei $T=1$ scheidet ein vorderes Intervall mit Gewicht 0,4 aus. Ein dahinterliegendes Intervall mit Gewicht 1,8 kann dann die Farbe liefern.`,
          note: 'Erreicht kein Intervall das nötige Gewicht, bleibt das Pixel leer. Bei hoher Schwelle können deshalb neben Ausreißern auch dünne, schwach abgetastete Flächen verschwinden.',
        },
      },
    ],
  },
  energy: {
    source: publications.energy.url,
    section: '2',
    heading: { en: 'Projecting the denoiser’s proposal', de: 'Projektion des Denoiser-Vorschlags' },
    intro: {
      en: 'The denoiser suggests a change to the image. We keep as much of that suggestion as possible while ensuring that a sufficiently small step reduces the energy. The projection acts on the proposed direction before we choose the step size.',
      de: 'Der Denoiser schlägt eine Änderung des Bildes vor. Wir übernehmen davon so viel wie möglich und stellen sicher, dass ein hinreichend kleiner Schritt die Energie senkt. Die Projektion korrigiert die Richtung, bevor wir die Schrittweite wählen.',
    },
    steps: [
      {
        equation: tex`\begin{aligned}
          H_f(u)&=\tfrac12\|Au-f\|^2\\
          E(u)&=H_f(u)+R(u)\\
          \rho(u_k;\tau)&=u_k-\tau\nabla H_f(u_k)
        \end{aligned}`,
        en: {
          title: 'Form the proposed direction',
          body: tex`The data term $H_f$ compares the predicted measurement $Au$ with the observation $f$. The regularizer $R$ penalizes local intensity changes using Huber-smoothed total variation. In the prox variant, we take a data step $\rho$ and apply the denoiser $G$ to the result.`,
          note: tex`Call the proposed direction $d=u_k-G(\rho(u_k;\tau))$. The sign matters. We subtract $d$ from $u_k$, so taking a full step without projection would give exactly the denoised image.`,
        },
        de: {
          title: 'Die vorgeschlagene Richtung bestimmen',
          body: tex`Der Datenterm $H_f$ vergleicht die simulierte Messung $Au$ mit der Beobachtung $f$. Der Term $R$ bestraft lokale Helligkeitsänderungen mit Huber-geglätteter totaler Variation. Bei der Variante prox wenden wir nach dem Datenschritt $\rho$ den Denoiser $G$ an.`,
          note: tex`Die vorgeschlagene Richtung ist $d=u_k-G(\rho(u_k;\tau))$. Das Vorzeichen ergibt sich aus dem Update. Wir ziehen $d$ von $u_k$ ab. Ein voller Schritt ohne Projektion ergäbe genau das entrauschte Bild.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          &C(\gamma,\nabla E(u_k))=\big\{d:\,\allowbreak
            \langle d,\nabla E(u_k)\rangle
            \geq\gamma\|\nabla E(u_k)\|\big\}\\[4pt]
          &d=u_k-G(\rho(u_k;\tau))\\
          &d_k=\operatorname{proj}_{C(\gamma,\nabla E(u_k))}(d)
        \end{aligned}`,
        en: {
          title: 'Identify the allowed half-space',
          body: tex`Along the actual step $-d$, the initial rate of change of the energy is $-\langle d,\nabla E(u_k)\rangle$. For a nonzero gradient we want this to be negative. Equation (7) requires a margin $\gamma>0$ along the gradient direction.`,
          note: tex`The allowed directions form a half-space $C$. The Euclidean projection selects the point $d_k$ in that half-space closest to the proposal. Both variants use this same test, even when the conv proposal comes entirely from the denoiser.`,
        },
        de: {
          title: 'Den zulässigen Halbraum bestimmen',
          body: tex`In der tatsächlichen Schrittrichtung $-d$ ist die Richtungsableitung der Energie gleich $-\langle d,\nabla E(u_k)\rangle$. Bei einem Gradienten ungleich null soll dieser Wert negativ sein. Gleichung (7) verlangt dafür eine Mindestkomponente $\gamma>0$ in Gradientenrichtung.`,
          note: tex`Die zulässigen Richtungen bilden einen Halbraum $C$. Die euklidische Projektion liefert den Punkt $d_k$ in diesem Halbraum, der dem Vorschlag am nächsten liegt. Diese Bedingung gilt auch dann, wenn bei conv allein der Denoiser die Richtung vorschlägt.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          \hat g&=\frac{\nabla E(u_k)}{\|\nabla E(u_k)\|}\\
          d_k&=d+\max\{0,\gamma-\langle d,\hat g\rangle\}\,\hat g
        \end{aligned}`,
        illustration: 'projection',
        en: {
          title: 'Add only the missing component',
          body: tex`To evaluate the projection, write $\hat g$ for the unit gradient. If $\langle d,\hat g\rangle$ already reaches $\gamma$, the correction is zero. Otherwise we move along $\hat g$ just far enough to reach the boundary. The perpendicular component stays unchanged.`,
          note: tex`This formula expands the projection in Eq. (7) for a nonzero gradient. If the gradient vanishes, the inequality holds for every $d$ and no normalization is needed.`,
        },
        de: {
          title: 'Nur die fehlende Komponente ergänzen',
          body: tex`Für die Berechnung kürzen wir den normierten Gradienten mit $\hat g$ ab. Erreicht $\langle d,\hat g\rangle$ bereits den Wert $\gamma$, ist die Korrektur null. Sonst verschieben wir den Vorschlag entlang von $\hat g$ bis zur Grenze. Die senkrechte Komponente bleibt unverändert.`,
          note: tex`Die Formel wertet die Projektion aus Gl. (7) für einen Gradienten ungleich null aus. Verschwindet der Gradient, erfüllt jedes $d$ die Ungleichung und die Normierung entfällt.`,
        },
      },
      {
        equation: tex`\begin{aligned}
          u_{k+1}&=u_k-t_k d_k\\[3pt]
          H_f(u_k)&\leq\beta H_f(\hat u)
        \end{aligned}`,
        en: {
          title: 'Choose a step size and test when to stop',
          body: tex`Backtracking reduces the step size $t_k$ until the energy decreases sufficiently. For stopping we track the data term alone. Even the clean image $\hat u$ would leave a mismatch because the measurement contains noise.`,
          note: tex`We estimate $H_f(\hat u)$ from the noise level and stop at the first iterate satisfying the inequality. A smaller $\beta$ demands a closer fit to the data and can eventually lead to fitting the noise.`,
        },
        de: {
          title: 'Schrittweite wählen und Abbruch prüfen',
          body: tex`Eine Rückwärtssuche verkleinert die Schrittweite $t_k$, bis die Energie ausreichend sinkt. Für den Abbruch betrachten wir nur den Datenterm. Selbst beim sauberen Bild $\hat u$ bliebe wegen des Messrauschens eine Abweichung.`,
          note: tex`Wir schätzen $H_f(\hat u)$ aus der Rauschstärke und stoppen, sobald die Ungleichung erstmals erfüllt ist. Ein kleineres $\beta$ verlangt eine genauere Anpassung an die Daten. Dabei kann das Verfahren auch das Rauschen rekonstruieren.`,
        },
      },
    ],
  },
};
