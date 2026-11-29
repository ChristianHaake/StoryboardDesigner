import { useTranslation } from 'react-i18next';
import A4Page from '../../shared/ui/A4Page';
import { isPresetVisible } from '../../domain/customFields';
import {
  resolveFormatSpec,
  getSceneDetailVisibility,
  getEffectiveProductType,
} from '../../domain/formatConfig';
import type { Scene, StoryboardProject } from '../../domain/types';

interface StoryboardDocumentProps {
  project: StoryboardProject;
  imageUrls: Record<string, string>;
  includeComments?: boolean;
  id?: string;
  headingLevel?: 1 | 2;
}

function formatDate(value: string, language: string): string {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!parts) return value;
  const date = new Date(Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])));
  if (Number.isNaN(date.getTime())) return value;
  if (date.toISOString().slice(0, 10) !== value) return value;
  return new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

function Field({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null;
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-slate-600">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-800 [overflow-wrap:anywhere]">
        {value}
      </dd>
    </div>
  );
}

export default function StoryboardDocument({
  project,
  imageUrls,
  includeComments = false,
  id = 'storyboard-document',
  headingLevel = 1,
}: StoryboardDocumentProps) {
  const { t, i18n } = useTranslation();
  const { metaData, prePlanning, scenes, fieldDefinitions = [] } = project;
  const spec = resolveFormatSpec(metaData.productType, metaData.customMedium);
  const visible = getSceneDetailVisibility(
    metaData.productType,
    metaData.complexity,
    metaData.customMedium,
  );
  const Heading = headingLevel === 1 ? 'h1' : 'h2';

  return (
    <A4Page id={id}>
      <header className="mb-8 border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Heading className="min-w-0 text-2xl font-bold text-slate-900 [overflow-wrap:anywhere]">
            {metaData.projectName.trim() || t('editor.docUntitled')}
          </Heading>
          <span className="text-sm text-slate-600">{t(`format.${metaData.productType}`)}</span>
        </div>
        <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-700">
          <Field label={t('editor.docTopic')} value={metaData.topic} />
          <Field label={t('editor.docSubject')} value={metaData.subject} />
          <Field label={t('editor.docGroup')} value={metaData.groupMembers.join(', ')} />
          <Field
            label={t('editor.date')}
            value={formatDate(metaData.date, i18n.resolvedLanguage ?? i18n.language)}
          />
        </dl>
      </header>

      {Object.values(prePlanning).some((value) => value.trim()) && (
        <section aria-label={t('editor.planning')}>
          <h2 className="text-base font-semibold text-slate-700">{t('editor.planning')}</h2>
          <dl className="print-planning-fields mt-4 grid grid-cols-2 gap-x-6 gap-y-4 max-sm:grid-cols-1">
            <Field label={t('editor.logline')} value={prePlanning.logline} />
            <Field label={t('editor.objective')} value={prePlanning.objective} />
            <Field label={t('editor.roles')} value={prePlanning.roles} />
            <Field label={t('editor.resources')} value={prePlanning.resources} />
          </dl>
        </section>
      )}

      <section className="mt-8" aria-label={t('editor.storyboard')}>
        <h2 className="mb-4 text-base font-semibold text-slate-700">{t('editor.storyboard')}</h2>
        <div className="space-y-3">
          {scenes.map((scene, index) => (
            <SceneDocument
              key={scene.id}
              scene={scene}
              number={index + 1}
              imageUrl={imageUrls[scene.id]}
              project={project}
              spec={spec}
              visible={visible}
              fieldDefinitions={fieldDefinitions}
              includeComments={includeComments}
            />
          ))}
        </div>
      </section>
    </A4Page>
  );
}

type SceneDocumentProps = {
  scene: Scene;
  number: number;
  imageUrl?: string;
  project: StoryboardProject;
  spec: ReturnType<typeof resolveFormatSpec>;
  visible: ReturnType<typeof getSceneDetailVisibility>;
  fieldDefinitions: NonNullable<StoryboardProject['fieldDefinitions']>;
  includeComments: boolean;
};

function SceneDocument({
  scene,
  number,
  imageUrl,
  project,
  spec,
  visible,
  fieldDefinitions,
  includeComments,
}: SceneDocumentProps) {
  const { t } = useTranslation();
  const { productType, complexity, customMedium } = project.metaData;
  const customFields = fieldDefinitions.filter(
    (field) =>
      isPresetVisible(field.key, productType, complexity, customMedium) &&
      scene.customFields?.[field.key]?.trim(),
  );

  return (
    <article className="break-inside-avoid rounded-xl border border-slate-300 bg-white p-4 print:rounded-none print:p-3">
      <h3 className="mb-3 text-sm font-semibold text-slate-800">
        {number}.{' '}
        {scene.title.trim() ||
          t(
            getEffectiveProductType(productType, customMedium) === 'podcast'
              ? 'scene.titlePodcast'
              : 'scene.title',
            { n: number },
          )}
      </h3>
      <div className="document-scene-layout flex gap-5 max-sm:flex-col">
        {spec.hasImage && imageUrl && (
          <img
            src={imageUrl}
            alt={scene.altText?.trim() || t('scene.imageAlt', { n: number })}
            className="document-scene-image aspect-video w-72 shrink-0 rounded-lg bg-white object-contain max-sm:w-full print:rounded-none"
          />
        )}
        <dl className="document-scene-fields grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-3 max-sm:grid-cols-1">
          <Field label={t(`scene.${spec.actionLabel}`)} value={scene.action} />
          <Field label={t(`scene.${spec.textLabel}`)} value={scene.text} />
          {visible.soundEffects && (
            <Field label={t('scene.soundLabel')} value={scene.audio.soundEffects} />
          )}
          {visible.location && <Field label={t('scene.locationLabel')} value={scene.location} />}
          {visible.materials && (
            <Field
              label={t(`scene.${spec.materialsLabel ?? 'materialsLabel'}`)}
              value={scene.materials.join(', ')}
            />
          )}
          {customFields.map((field) => (
            <Field
              key={field.key}
              label={field.label}
              value={scene.customFields?.[field.key] ?? ''}
            />
          ))}
        </dl>
      </div>
      {includeComments && scene.comments && scene.comments.length > 0 && (
        <section
          className="mt-4 border-t border-slate-200 pt-3"
          aria-label={t('feedback.sceneHeading', { n: number })}
        >
          <h4 className="text-sm font-semibold text-slate-700">{t('feedback.heading')}</h4>
          <ul className="mt-2 space-y-2 text-sm text-slate-700">
            {scene.comments.map((comment) => (
              <li key={comment.id} className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                <span className="mr-2 font-semibold">
                  {comment.done ? t('wizard.complete') : t('feedback.openCount', { count: 1 })}:
                </span>
                {comment.text}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
