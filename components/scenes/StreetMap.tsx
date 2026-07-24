import MAP from '@/lib/map.json';
import { CONTENT } from '@/lib/content';

/**
 * The neighbourhood, printed as a plate. Geometry is real OpenStreetMap data
 * (© OSM contributors, ODbL) traced once at build time into lib/map.json —
 * no tiles, no runtime fetch, nothing to load.
 *
 * Coordinates are metres from the pub's own OSM building centroid, so 1 SVG
 * unit = 1 metre and the marker sits on the actual doorway rather than near
 * it. North is up. Two inks only, like every other scene: weight and opacity
 * carry the road hierarchy where a colour map would use hue.
 */
export function StreetMap() {
  const { half, pub, hoxton, roads } = MAP;
  const span = half * 2;

  return (
    <figure className="fu-map fu-item">
      <svg
        viewBox={`${-half} ${-half} ${span} ${span}`}
        role="img"
        aria-label={`Street map of ${CONTENT.address.street}, ${CONTENT.address.postcode}, marked on Hoxton Street between Falkirk Street and Nuttall Street.`}
      >
        {/* Registration crosshairs — the plate's corner marks. */}
        <g className="map-reg" aria-hidden="true">
          {[
            [-half + 16, -half + 16],
            [half - 16, -half + 16],
            [-half + 16, half - 16],
            [half - 16, half - 16],
          ].map(([x, y]) => (
            <g key={`${x}:${y}`}>
              <line x1={x - 9} y1={y} x2={x + 9} y2={y} />
              <line x1={x} y1={y - 9} x2={x} y2={y + 9} />
            </g>
          ))}
        </g>

        {/* Road hierarchy, lightest first. */}
        <g className="map-roads" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g className="r-path">
            {roads.path.map((d, i) => <path key={i} d={d} />)}
          </g>
          <g className="r-minor">
            {roads.minor.map((d, i) => <path key={i} d={d} />)}
          </g>
          <g className="r-mid">
            {roads.mid.map((d, i) => <path key={i} d={d} />)}
          </g>
          <g className="r-major">
            {roads.major.map((d, i) => <path key={i} d={d} />)}
          </g>

          {/* Hoxton Street, printed twice: the second pull sits off-register,
              the way a two-pass screen kisses out of alignment. */}
          <g className="r-hox-kiss" transform="translate(3.5 -2.5)">
            {hoxton.map((d, i) => <path key={i} d={d} />)}
          </g>
          <g className="r-hox">
            {hoxton.map((d, i) => <path key={i} d={d} />)}
          </g>
        </g>

        {/* The pub: building footprint, then a stamped ring around it. */}
        <g className="map-pub">
          {pub.outline && <path className="pub-plot" d={pub.outline} />}
          <circle className="pub-ring" cx={pub.x} cy={pub.y} r={19} />
          <circle className="pub-dot" cx={pub.x} cy={pub.y} r={5} />
          <text className="pub-num" x={pub.x + 29} y={pub.y + 5}>
            178
          </text>
        </g>

        <g className="map-label" aria-hidden="true">
          <text transform={`translate(-31 132) rotate(-90)`}>HOXTON STREET</text>
          <text transform={`translate(172 148) rotate(-90)`}>KINGSLAND ROAD</text>
        </g>

        {/* North arrow and a 100 m bar — it is a map, it should say so. */}
        <g className="map-rose" aria-hidden="true">
          <line x1={-half + 34} y1={half - 96} x2={-half + 34} y2={half - 56} />
          <path d={`M${-half + 34} ${half - 102}l5.5 11h-11z`} />
          <text x={-half + 34} y={half - 40}>N</text>
        </g>
        <g className="map-scale" aria-hidden="true">
          <line x1={half - 130} y1={half - 34} x2={half - 30} y2={half - 34} />
          <line x1={half - 130} y1={half - 40} x2={half - 130} y2={half - 28} />
          <line x1={half - 30} y1={half - 40} x2={half - 30} y2={half - 28} />
          <text x={half - 80} y={half - 46}>100m</text>
        </g>
      </svg>
      <figcaption>
        <span>178 HOXTON STREET · N1 5LH</span>
        <a href={CONTENT.mapsUrl} target="_blank" rel="noopener noreferrer">
          Open in Maps ↗
        </a>
        {/* ODbL requires the credit to be visible, not just in the source. */}
        <small>
          Map data ©{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            OpenStreetMap
          </a>{' '}
          contributors
        </small>
      </figcaption>
    </figure>
  );
}
