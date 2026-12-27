/** Brand ornaments are decorative, independent of salary chart data. */
export function Pathway() {
  return (
    <svg viewBox="0 0 520 180" className="pathway" fill="none" aria-hidden>
      <path d="M0 175 116 102H193L283 49H360L438 10H520" stroke="currentColor" strokeWidth="1.3" />
      <path
        className="pathway-signal"
        d="M0 175 116 102H193L283 49H360L438 10H520"
        pathLength="100"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="11 110"
      />
      <path
        d="M0 159 108 91H184L272 39H355L433 0M67 180 191 108H316L447 33H520"
        stroke="currentColor"
        opacity=".4"
      />
      {[
        [116, 102],
        [193, 102],
        [283, 49],
        [360, 49],
        [438, 10],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="9" fill="currentColor" opacity=".2" />
          <circle cx={x} cy={y} r="4" fill="white" stroke="currentColor" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}

export function NorthStar() {
  return (
    <svg aria-hidden viewBox="0 0 22 26" width="18" height="22">
      <path d="M11 0Q12 12 22 13Q12 14 11 26Q10 14 0 13Q10 12 11 0" fill="currentColor" />
    </svg>
  );
}
