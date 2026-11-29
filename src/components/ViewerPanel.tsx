import { useEffect, useMemo, useRef, useState } from 'react';
import type { MeshData } from '../geometry/mesh';
import { translate, type Language } from '../i18n';
import { describeAssembly } from '../solver/assembly';
import {
  SceneController,
  WebGLUnavailableError,
  type Projection,
  type ViewPreset,
  type Visibility,
} from '../viewer/scene';
import type { ResultMessage } from '../workers/protocol';

interface Props {
  result: ResultMessage | null;
  stale: boolean;
  language: Language;
  selectedModule: number | null;
  onSelectModule: (index: number | null) => void;
  /** Reported so the page can show the text summary when 3D is unavailable. */
  onUnavailable: (reason: string | null) => void;
}

/** Returns a reason string if WebGL cannot be used, else null. */
function probeWebGL(): string | null {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return gl ? null : 'WebGL is not available';
  } catch (e) {
    return e instanceof Error ? e.message : 'WebGL probe failed';
  }
}

const VIEWS: ViewPreset[] = ['iso', 'top', 'front', 'side'];

export function ViewerPanel({
  result,
  stale,
  language,
  selectedModule,
  onSelectModule,
  onUnavailable,
}: Props) {
  const t = (key: Parameters<typeof translate>[1], params?: Record<string, string | number>) =>
    translate(language, key, params);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneController | null>(null);
  // WebGL support is probed once, before any scene is created.
  const [probeProblem] = useState<string | null>(() => probeWebGL());
  const [runtimeProblem, setProblem] = useState<string | null>(null);
  const error = probeProblem ?? runtimeProblem;
  const [contextLost, setContextLost] = useState(false);
  const [visibility, setVisibility] = useState<Visibility>({
    modules: true,
    fans: true,
    magnets: true,
    radiator: true,
    obstructions: true,
  });
  const [projection, setProjection] = useState<Projection>('perspective');
  const [explode, setExplode] = useState(0);
  const [section, setSection] = useState(false);
  const selectRef = useRef(onSelectModule);
  useEffect(() => {
    selectRef.current = onSelectModule;
  }, [onSelectModule]);

  const content = useMemo(() => {
    if (!result) return null;
    const assembly = describeAssembly(result.solution);
    if (!assembly) return null;
    const moduleMeshes = new Map<string, MeshData>();
    for (const part of result.parts)
      if (part.kind === 'module') moduleMeshes.set(part.id, part.mesh);
    return { moduleMeshes, assembly };
  }, [result]);

  useEffect(() => {
    onUnavailable(error);
  }, [error, onUnavailable]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || probeProblem) return;
    try {
      sceneRef.current = new SceneController(container, {
        onModuleSelected: (index) => selectRef.current(index),
        onContextLost: () => setContextLost(true),
        onContextRestored: () => setContextLost(false),
      });
    } catch (e) {
      const reason = e instanceof WebGLUnavailableError ? e.message : String(e);
      // Reported asynchronously: the failure is surfaced to the user, never swallowed.
      setTimeout(() => setProblem(reason), 0);
    }
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [probeProblem]);

  useEffect(() => sceneRef.current?.setContent(content), [content]);
  useEffect(() => sceneRef.current?.setStale(stale), [stale, content]);
  useEffect(() => sceneRef.current?.setVisibility(visibility), [visibility, content]);
  useEffect(() => sceneRef.current?.setExplode(explode), [explode, content]);
  useEffect(() => sceneRef.current?.setSection(section), [section, content]);
  useEffect(() => sceneRef.current?.selectModule(selectedModule), [selectedModule, content]);
  useEffect(() => sceneRef.current?.setProjection(projection), [projection]);

  const toggle = (key: keyof Visibility) => (
    <label className="check">
      <input
        type="checkbox"
        checked={visibility[key]}
        onChange={(e) => setVisibility((v) => ({ ...v, [key]: e.target.checked }))}
      />
      <span>{t(`viewer.show.${key}` as const)}</span>
    </label>
  );

  return (
    <div className="viewer">
      {error ? (
        <p className="notice" role="status">
          {t('viewer.unavailable', { reason: error })}
        </p>
      ) : (
        <>
          <div className="viewer-toolbar" role="toolbar" aria-label={t('section.preview')}>
            <button type="button" onClick={() => sceneRef.current?.fit()}>
              {t('viewer.fit')}
            </button>
            <button type="button" onClick={() => sceneRef.current?.resetCamera()}>
              {t('viewer.reset')}
            </button>
            {VIEWS.map((v) => (
              <button type="button" key={v} onClick={() => sceneRef.current?.setView(v)}>
                {t(`viewer.view.${v}` as const)}
              </button>
            ))}
            <label className="inline">
              {t('viewer.projection')}{' '}
              <select
                value={projection}
                onChange={(e) => setProjection(e.target.value as Projection)}
              >
                <option value="perspective">{t('viewer.perspective')}</option>
                <option value="orthographic">{t('viewer.orthographic')}</option>
              </select>
            </label>
          </div>
          <div
            className={`viewer-canvas${stale ? ' is-stale' : ''}`}
            ref={containerRef}
            role="group"
            aria-label={t('viewer.label')}
          />
          {contextLost ? (
            <p className="notice" role="status">
              {t('viewer.contextLost')}
            </p>
          ) : null}
          <div className="viewer-options">
            {toggle('modules')}
            {toggle('fans')}
            {toggle('magnets')}
            {toggle('radiator')}
            {content && content.assembly.obstructions.length > 0 ? toggle('obstructions') : null}
            <label className="check">
              <input
                type="checkbox"
                checked={section}
                onChange={(e) => setSection(e.target.checked)}
              />
              <span>{t('viewer.section')}</span>
            </label>
            <label className="inline">
              {t('viewer.explode')}{' '}
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
              />
            </label>
          </div>
          <p className="hint">{t('viewer.legend')}</p>
        </>
      )}
    </div>
  );
}
