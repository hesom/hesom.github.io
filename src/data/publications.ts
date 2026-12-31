/**
 * One entry per work in Hendrik's Scholar export. Use the paper's title page
 * for spelling and the degree type. The two theses have their own records.
 */
const arxiv = { en: 'arXiv preprint', de: 'arXiv-Preprint' };
const name = (text: string) => ({ en: text, de: text });
export const dissertationPDF = 'https://dspace.ub.uni-siegen.de/bitstreams/9c5e56c1-e65e-4d3c-8efe-d9d036a9c356/download';

export const publications = {
  flow: {
    title: 'FlowADMM: Plug-and-play ADMM with Flow-based Renoise-Denoise Priors',
    authors: 'Hendrik Sommerhoff, Michael Moeller',
    venue: arxiv,
    year: 2026,
    url: 'https://arxiv.org/abs/2605.08640',
  },
  dissertation: {
    title: 'Improving Imaging Pipelines by Sensor Optimization and Low-Level Image Enhancement',
    authors: 'Hendrik Sommerhoff',
    venue: { en: 'Doctoral dissertation, University of Siegen', de: 'Dissertation, Universität Siegen' },
    year: 2026,
    url: 'https://doi.org/10.25819/ubsi/11046',
  },
  cmos: {
    title: 'Curvilinear Layout for CMOS Image Sensors Task-Specific Imaging',
    authors: 'Qiushuang Zhang, Hendrik Sommerhoff, Michael Möller, Andreas Kolb, Bhaskar Choubey',
    venue: name('IEEE ICECS'),
    year: 2025,
    url: 'https://doi.org/10.1109/ICECS66544.2025.11270529',
  },
  sensors: {
    shortTitle: 'Task Driven Sensor Layouts',
    title: 'Task Driven Sensor Layouts - Joint Optimization of Pixel Layout and Network Parameters',
    authors: 'Hendrik Sommerhoff, Shashank Agnihotri, Mohamed Saleh, Michael Moeller, Margret Keuper, Bhaskar Choubey, Andreas Kolb',
    venue: name('IEEE ICCP'),
    year: 2024,
    url: 'https://doi.org/10.1109/ICCP61108.2024.10644474',
  },
  rendering: {
    shortTitle: 'Hashed, binned A-buffer for noisy point clouds',
    title: 'Hashed, binned A-buffer for real-time outlier removal and rendering of noisy point clouds',
    authors: 'Hendrik Sommerhoff, Andreas Kolb',
    venue: name('The Visual Computer'),
    year: 2024,
    url: 'https://doi.org/10.1007/s00371-023-02888-w',
  },
  variable: {
    title: 'Variable layout CMOS pixels for end-to-end learning in task specific Image Sensors',
    authors: 'Bhaskar Choubey, Hendrik Sommerhoff, Michael Moeller, Andreas Kolb',
    venue: name('IEEE AICAS'),
    year: 2024,
    url: 'https://doi.org/10.1109/AICAS59952.2024.10595862',
  },
  downsampling: {
    title: 'Roll the dice: Monte Carlo Downsampling as a low-cost Adversarial Defence',
    authors: 'Shashank Agnihotri, Shashank Priyadarshi, Hendrik Sommerhoff, Julia Grabinski, Andreas Kolb, Margret Keuper',
    venue: name('OpenReview'),
    year: 2024,
    url: 'https://openreview.net/forum?id=KoQkr9eIUG',
  },
  depth: {
    title: 'A Generic Framework for Depth Reconstruction Enhancement',
    authors: 'Hendrik Sommerhoff, Andreas Kolb',
    venue: name('Journal of Imaging'),
    year: 2022,
    url: 'https://doi.org/10.3390/jimaging8050138',
  },
  volume: {
    title: 'Neural Volume Super-Resolution',
    authors: 'Yuval Bahat, Yuxuan Zhang, Hendrik Sommerhoff, Andreas Kolb, Felix Heide',
    venue: arxiv,
    year: 2022,
    url: 'https://arxiv.org/abs/2212.04666',
  },
  lightField: {
    title: 'Light Field Implicit Representation for Flexible Resolution Reconstruction',
    authors: 'Paramanand Chandramouli, Hendrik Sommerhoff, Andreas Kolb',
    venue: arxiv,
    year: 2021,
    url: 'https://arxiv.org/abs/2112.00185',
  },
  energy: {
    title: 'Energy Dissipation with Plug-and-Play Priors',
    authors: 'Hendrik Sommerhoff, Andreas Kolb, Michael Moeller',
    venue: name('NeurIPS Workshop on Solving Inverse Problems with Deep Networks'),
    shortVenue: name('NeurIPS Workshop'),
    year: 2019,
    url: 'https://openreview.net/forum?id=SJxRjQncLH',
  },
  motion: {
    title: 'Fast motion estimation for field sequential imaging: Survey and benchmark',
    authors: 'Holger Steiner, Hendrik Sommerhoff, David Bulczak, Norbert Jung, Martin Lambers, Andreas Kolb',
    venue: name('Image and Vision Computing'),
    year: 2019,
    url: 'https://doi.org/10.1016/j.imavis.2019.07.001',
  },
  masters: {
    title: 'Training of Lipschitz Continuous Deep Neural Networks',
    authors: 'Hendrik Sommerhoff',
    venue: { en: 'Master’s thesis, University of Siegen', de: 'Masterarbeit, Universität Siegen' },
    year: 2019,
    // Use the university catalogue. The thesis PDF also contains a student ID.
    url: 'https://www.uni-siegen.de/department-elektrotechnik-und-informatik/lehrstuhl-fuer-computergraphik-und-multimediasysteme/publications#:~:text=Training%20of%20Lipschitz%20Continuous%20Deep%20Neural%20Networks',
  },
  distortion: {
    title: 'Realistic Lens Distortion Rendering',
    authors: 'Martin Lambers, Hendrik Sommerhoff, Andreas Kolb',
    venue: name('WSCG'),
    year: 2018,
    // The title registered for the DOI points to a different work.
    url: 'https://dspace.zcu.cz/bitstream/11025/34634/1/Lambers.pdf',
  },
} as const;

export type Paper = keyof typeof publications;
export type StudyId = Extract<Paper, 'flow' | 'sensors' | 'rendering' | 'depth' | 'energy'>;
export function studyLabel(id: StudyId) {
  const paper = publications[id];
  return 'shortTitle' in paper ? paper.shortTitle : paper.title;
}

export function studyVenue(id: StudyId) {
  const paper = publications[id];
  return 'shortVenue' in paper ? paper.shortVenue : paper.venue;
}

export const linkedin = 'https://www.linkedin.com/in/sommerhoff/';
export const github = 'https://github.com/hesom';
export const scholar = 'https://scholar.google.com/citations?user=1EsFebAAAAAJ&hl=en';
export const code: Partial<Record<StudyId, string>> = {
  flow: github + '/FlowADMM',
  sensors: github + '/task_driven_sensors',
};
export const references = {
  flowMethod: 'https://arxiv.org/html/2605.08640v1#S3',
  sensorMethod: 'https://arxiv.org/pdf/2304.14736#page=3',
  flowTables: 'https://arxiv.org/html/2605.08640v1#S5.T1',
  sensorPipeline: dissertationPDF + '#page=68',
  sensorFigure: dissertationPDF + '#page=78',
  sensorTable: dissertationPDF + '#page=81',
  energyTables: dissertationPDF + '#page=102',
  tableSceneFigure: dissertationPDF + '#page=136',
  dragonFigure: dissertationPDF + '#page=139',
  energyFigure: dissertationPDF + '#page=101',
  flowFigure: 'https://arxiv.org/html/2605.08640v1#S5.F2',
  memorialFigure: 'https://media.springernature.com/full/springer-static/image/art%3A10.1007%2Fs00371-023-02888-w/MediaObjects/371_2023_2888_Fig7_HTML.png',
  depthFigure: 'https://www.mdpi.com/2313-433X/8/5/138#jimaging-08-00138-f004',
};

// Link each panel to the exact figure in the article or dissertation.
export const figureSources = {
  dragon: { number: '7.8', url: references.dragonFigure },
  flow: { number: '2', url: references.flowFigure },
  sensors: { number: '3.6', url: references.sensorFigure },
  pipeline: { number: '3.2', url: references.sensorPipeline },
  tableScene: { number: '7.5', url: references.tableSceneFigure },
  rendering: { number: '7', url: references.memorialFigure },
  depth: { number: '4', url: references.depthFigure },
  energy: { number: '5.2a', url: references.energyFigure },
};
export type FigureId = keyof typeof figureSources;
