import { useId } from 'react';
import { translate, type Language, type MessageKey } from '../i18n';

/**
 * Technical illustrations. Axis colors match the 3D viewer: X red, Y green, Z blue.
 * Schematic, not to scale; every figure has a text title and description for assistive
 * technology, and no information is conveyed by color alone (all dimensions are labelled).
 */
const C = {
  x: '#c0392b',
  y: '#1e8449',
  z: '#1f5fa8',
  panel: '#6b7684',
  panelFill: '#d5dbe2',
  module: '#4f7cac',
  fan: '#9aa5b1',
  magnet: '#2b2f36',
  cover: '#e9edf2',
  text: '#1b2430',
} as const;

function Figure(props: {
  titleKey: MessageKey;
  descKey: MessageKey;
  language: Language;
  viewBox: string;
  children: React.ReactNode;
}) {
  const id = useId();
  const t = (k: MessageKey) => translate(props.language, k);
  return (
    <figure className="diagram">
      <svg
        viewBox={props.viewBox}
        role="img"
        aria-labelledby={`${id}-t ${id}-d`}
        xmlns="http://www.w3.org/2000/svg"
        fontFamily="system-ui, sans-serif"
        fontSize="11"
      >
        <title id={`${id}-t`}>{t(props.titleKey)}</title>
        <desc id={`${id}-d`}>{t(props.descKey)}</desc>
        {props.children}
      </svg>
      <figcaption>{t(props.titleKey)}</figcaption>
    </figure>
  );
}

function Arrow(props: { x1: number; y1: number; x2: number; y2: number; color: string }) {
  const { x1, y1, x2, y2, color } = props;
  const id = `a${x1}${y1}${x2}${y2}`.replace(/\./g, '_');
  return (
    <>
      <defs>
        <marker
          id={id}
          viewBox="0 0 8 8"
          refX="4"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0,0 L8,4 L0,8 z" fill={color} />
        </marker>
      </defs>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth="2"
        markerStart={`url(#${id})`}
        markerEnd={`url(#${id})`}
      />
    </>
  );
}

export function MeasurementDiagrams({ language }: { language: Language }) {
  const t = (k: MessageKey) => translate(language, k);
  return (
    <div className="diagrams">
      <p className="hint">{t('diagram.intro')}</p>

      <Figure
        titleKey="diagram.cross.title"
        descKey="diagram.cross.desc"
        language={language}
        viewBox="0 0 360 268"
      >
        {/* panels */}
        <rect
          x="30"
          y="20"
          width="50"
          height="190"
          fill={C.panelFill}
          stroke={C.panel}
          strokeWidth="2"
        />
        <rect
          x="280"
          y="20"
          width="50"
          height="190"
          fill={C.panelFill}
          stroke={C.panel}
          strokeWidth="2"
        />
        <text x="55" y="118" textAnchor="middle" fill={C.text} transform="rotate(-90 55 118)">
          {t('diagram.panel')}
        </text>
        <text x="305" y="118" textAnchor="middle" fill={C.text} transform="rotate(-90 305 118)">
          {t('diagram.panel')}
        </text>
        {/* module: plate on top, fan below, magnets at both sides */}
        <rect x="84" y="60" width="192" height="10" fill={C.module} stroke={C.text} />
        <rect
          x="100"
          y="70"
          width="160"
          height="100"
          fill={C.fan}
          fillOpacity="0.45"
          stroke={C.panel}
          strokeDasharray="4 3"
        />
        <text x="180" y="125" textAnchor="middle" fill={C.text}>
          {t('diagram.fan')}
        </text>
        <text x="180" y="56" textAnchor="middle" fill={C.text}>
          {t('diagram.plate')}
        </text>
        <rect x="84" y="40" width="26" height="30" fill={C.module} stroke={C.text} />
        <rect x="250" y="40" width="26" height="30" fill={C.module} stroke={C.text} />
        <circle cx="84" cy="55" r="5" fill={C.magnet} />
        <circle cx="276" cy="55" r="5" fill={C.magnet} />
        <text x="86" y="34" textAnchor="start" fill={C.text} fontSize="10">
          {t('diagram.magnet')}
        </text>
        {/* opening depth (Y) */}
        <Arrow x1={80} y1={200} x2={280} y2={200} color={C.y} />
        <text x="180" y="194" textAnchor="middle" fill={C.y} fontWeight="700">
          {t('diagram.opening')}
        </text>
        <text x="180" y="222" textAnchor="middle" fill={C.text} fontSize="10">
          {t('diagram.narrowest')}
        </text>
        {/* available height (Z) */}
        <Arrow x1={296} y1={20} x2={296} y2={210} color={C.z} />
        <text x="296" y="14" textAnchor="middle" fill={C.z} fontWeight="700">
          {t('diagram.height')}
        </text>
        {/* outside depth hint */}
        <line x1="30" y1="244" x2="330" y2="244" stroke="#a3261c" strokeDasharray="5 4" />
        <text x="180" y="260" fill="#a3261c" fontSize="10" textAnchor="middle">
          ✗ {t('diagram.outside')}
        </text>
        {/* axes */}
        <text x="4" y="12" fill={C.y}>
          Y →
        </text>
        <text x="4" y="26" fill={C.z}>
          Z ↑
        </text>
      </Figure>

      <Figure
        titleKey="diagram.side.title"
        descKey="diagram.side.desc"
        language={language}
        viewBox="0 0 360 110"
      >
        <rect
          x="15"
          y="25"
          width="330"
          height="40"
          fill={C.panelFill}
          stroke={C.panel}
          strokeWidth="2"
        />
        <text x="180" y="50" textAnchor="middle" fill={C.text} fillOpacity="0.7">
          {t('diagram.radiatorLength')}
        </text>
        <rect
          x="95"
          y="25"
          width="170"
          height="40"
          fill={C.module}
          fillOpacity="0.35"
          stroke={C.module}
          strokeWidth="2"
        />
        <Arrow x1={95} y1={85} x2={265} y2={85} color={C.x} />
        <text x="180" y="102" textAnchor="middle" fill={C.x} fontWeight="700">
          {t('diagram.coverage')}
        </text>
        <text x="8" y="14" fill={C.x}>
          X →
        </text>
      </Figure>

      <Figure
        titleKey="diagram.pocket.title"
        descKey="diagram.pocket.desc"
        language={language}
        viewBox="0 0 360 170"
      >
        {/* radiator metal */}
        <rect
          x="20"
          y="20"
          width="26"
          height="110"
          fill={C.panelFill}
          stroke={C.panel}
          strokeWidth="2"
        />
        <text x="33" y="148" textAnchor="middle" fill={C.text} fontSize="10">
          {t('diagram.pocket.metal')}
        </text>
        {/* gap */}
        <text x="52" y="16" fill={C.text} fontSize="10">
          {t('diagram.pocket.gap')}
        </text>
        {/* body with recess and pocket */}
        <path d="M58 20 H330 V130 H58 V105 H66 V45 H58 Z" fill={C.module} stroke={C.text} />
        {/* cover disc */}
        <rect x="58" y="45" width="8" height="60" fill={C.cover} stroke={C.text} />
        {/* magnet */}
        <rect x="66" y="52" width="38" height="46" fill={C.magnet} stroke={C.text} />
        <text x="85" y="79" textAnchor="middle" fill="#fff" fontSize="10">
          {t('diagram.pocket.magnet')}
        </text>
        {/* labels */}
        <text x="62" y="38" fill={C.text} fontSize="10" textAnchor="start">
          {t('diagram.pocket.cover')}
        </text>
        <text x="200" y="88" fill="#fff" fontSize="10" textAnchor="middle">
          {t('diagram.pocket.backing')}
        </text>
        <text x="62" y="120" fill="#fff" fontSize="10">
          {t('diagram.pocket.ledge')}
        </text>
        <text x="8" y="12" fill={C.y}>
          Y →
        </text>
      </Figure>
    </div>
  );
}
