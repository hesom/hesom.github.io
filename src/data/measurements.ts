/**
 * Values are from the cited papers. Formatting (decimal separators, %, units)
 * belongs to the figure, so both language versions share the measurements.
 */
export const tasks = {
  denoise: { en: 'Denoising', de: 'Denoising' },
  deblur: { en: 'Deblurring', de: 'Deblurring' },
  upscale: { en: 'Super-resolution', de: 'Super-Resolution' },
  random: { en: 'Random inpainting', de: 'Random Inpainting' },
  box: { en: 'Box inpainting', de: 'Box Inpainting' },
} as const;

// FlowADMM v1, Tables 1 and 2. Each pair is the score for FlowADMM followed
// by the highest score among the other methods. Derive all counts from these rows.
// The strongest alternative can vary by metric. Keep ties at the printed precision.
const flower = { psnr: ['Flower5-OT'], ssim: ['Flower5-OT'] };
const pnp = { psnr: ['PnP-Flow5'], ssim: ['PnP-Flow5'] };
const gs = { psnr: ['PnP-GS'], ssim: ['PnP-GS'] };
export const flowScores = [
  { dataset: 'CelebA',   task: 'denoise', psnr: [33.19, 33.14], ssim: [0.918, 0.926], other: flower },
  { dataset: 'CelebA',   task: 'deblur',  psnr: [35.53, 35.67], ssim: [0.950, 0.954], other: flower },
  { dataset: 'CelebA',   task: 'upscale', psnr: [33.94, 33.09], ssim: [0.940, 0.932], other: flower },
  { dataset: 'CelebA',   task: 'random',  psnr: [35.23, 33.98], ssim: [0.965, 0.953],
    other: { psnr: ['PnP-Flow5'], ssim: ['PnP-Flow5', 'Flower5-OT'] } },
  { dataset: 'CelebA',   task: 'box',     psnr: [31.72, 31.87], ssim: [0.949, 0.952], other: flower },
  { dataset: 'AFHQ-Cat', task: 'denoise', psnr: [32.90, 32.58], ssim: [0.890, 0.894], other: gs },
  { dataset: 'AFHQ-Cat', task: 'deblur',  psnr: [28.96, 28.97], ssim: [0.792, 0.784], other: flower },
  { dataset: 'AFHQ-Cat', task: 'upscale', psnr: [28.12, 27.37], ssim: [0.808, 0.774], other: pnp },
  { dataset: 'AFHQ-Cat', task: 'random',  psnr: [34.82, 33.75], ssim: [0.938, 0.929], other: pnp },
  { dataset: 'AFHQ-Cat', task: 'box',     psnr: [27.39, 26.88], ssim: [0.903, 0.922], other: flower },
] as const;

export function flowBest(metric: 'psnr' | 'ssim', rows: ReadonlyArray<typeof flowScores[number]> = flowScores) {
  return rows.filter(row => row[metric][0] >= row[metric][1]).length;
}

// Dissertation, Table 3.3, p. 65. Cityscapes with PSPNet, mIoU in percent.
export const sensorScores = [
  { size: '128 × 64',  uniform: 37.11, curvilinear: 37.56, rectangular: 39.44 },
  { size: '256 × 128', uniform: 50.76, curvilinear: 52.39, rectangular: 54.08 },
  { size: '512 × 256', uniform: 63.98, curvilinear: 64.65, rectangular: 64.74 },
] as const;

// The Visual Computer 40, p. 1834, Table 2. Color PSNR in dB.
// The paper calls the opaque baseline "Basic" here and "Opaque" in Table 1.
export const renderingColor = [
  { scene: 'Livingroom1', basic: 22.89, ewa: 26.73, binned: 27.74 },
  { scene: 'Office1',    basic: 23.57, ewa: 27.15, binned: 28.24 },
  { scene: 'Table',      basic: 25.05, ewa: 25.99, binned: 27.73 },
] as const;

// Table 1. Fireplace Room, in cm. Each pair is [MAE, RMSE] at noise level k.
export const renderingDepth = [
  { k: 0.2, opaque: [0.78, 1.74], ewa: [0.47, 1.61], binned: [0.17, 0.91] },
  { k: 0.5, opaque: [1.13, 1.96], ewa: [0.59, 1.76], binned: [0.27, 1.02] },
  { k: 1.0, opaque: [1.80, 2.55], ewa: [1.29, 2.31], binned: [0.61, 1.24] },
  { k: 2.0, opaque: [3.20, 4.01], ewa: [2.86, 3.82], binned: [1.20, 1.86] },
] as const;

// Section 5, performance experiment (Table 4). This setup is specific to Memorial.
export const memorial = {
  scene: 'Memorial',
  points: 654083,
  resolution: '1024 × 848',
  gpu: 'GeForce GTX 1080 Ti',
};

// Journal of Imaging, Table 2. Mean RMSE in cm across the NYU v2 test subset.
// Neural backbones only. Bilinear interpolation is outside this comparison.
export const depthScores = [
  { network: 'DnCNN', task: 'denoise', initial: 4.07, refined: 3.81 },
  { network: 'ADNet', task: 'denoise', initial: 3.64, refined: 3.55 },
  { network: 'ResNet', task: 'deblur', initial: 3.14, refined: 2.97 },
  { network: 'DLapSRN', task: 'upscale', initial: 2.85, refined: 2.26 },
  { network: 'DKN', task: 'upscale', initial: 1.68, refined: 1.59 },
] as const;

// Energy Dissipation with Plug-and-Play Priors, Tables 1 and 2.
// House column only. The two rows use the same prox variant at different
// stopping thresholds. PSNR in dB. See also dissertation Tables 5.1 and 5.2.
export const houseScores = [
  { beta: 1, deblur: 32.17, upscale: 28.57 },
  { beta: 0.9, deblur: 34.21, upscale: 28.78 },
] as const;
