import type { StoryboardProject } from '../../domain/types';
import { resolveFormatSpec } from '../../domain/formatConfig';
import garden1 from '../../assets/examples/garden-1.png';
import garden2 from '../../assets/examples/garden-2.png';
import garden3 from '../../assets/examples/garden-3.png';

const illustrations = [garden1, garden2, garden3];

/** Bundled original sketches; load completely before replacing existing work. */
export async function loadStarterImages(project: StoryboardProject): Promise<Record<string, Blob>> {
  const spec = resolveFormatSpec(project.metaData.productType, project.metaData.customMedium);
  if (!spec.hasImage || spec.requiresImage === false) return {};
  const images = await Promise.all(
    project.scenes.map(async (scene, index) => {
      const response = await fetch(illustrations[index % illustrations.length]);
      if (!response.ok) throw new Error('Example illustration unavailable');
      return [scene.id, await response.blob()] as const;
    }),
  );
  return Object.fromEntries(images);
}
