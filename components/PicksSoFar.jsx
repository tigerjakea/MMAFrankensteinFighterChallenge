export default function PicksSoFar({ picks }) {
  if (picks.length === 0) return null;

  return (
    <div className="picks-so-far">
      <h2 className="section-heading">Picks So Far</h2>
      <ul className="picks-list">
        {picks.map((pick, i) => (
          <li key={i} className="pick-item">
            <span className="pick-attr">{pick.attr}</span>
            <span className="pick-name">{pick.name}</span>
            <span className="pick-division">{pick.division}</span>
            <span className="pick-value mono">{pick.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
