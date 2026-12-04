import { ROLES, RULES } from "./engine/game";
export function RulesModal({
  onClose,
  inSession,
}: {
  onClose: () => void;
  inSession: boolean;
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="rules-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rules-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="rules-heading">
          <div>
            <div className="eyebrow">SUPERVISOR FIELD GUIDE</div>
            <h2 id="rules-title">Everyone has a rule.</h2>
          </div>
          <button className="close" aria-label="Close rules" onClick={onClose}>
            ×
          </button>
        </div>
        <div
          className="rules-content"
          tabIndex={0}
          role="region"
          aria-label="Rules and examples"
        >
          <p className="rules-lead">
            Identities are hidden. Votes are evidence. Match the votes to the
            known role counts, then disconnect an agent you can prove is rogue.
          </p>
          <div className="rules-steps">
            <span>
              <b>01</b> Observe every vote.
            </span>
            <span>
              <b>02</b> Match the known rules.
            </span>
            <span>
              <b>03</b> Press a rogue’s kill switch.
            </span>
          </div>
          <section className="rules-example">
            <h3>Left and right: face the center.</h3>
            <div className="direction-example">
              <svg
                viewBox="0 0 220 190"
                role="img"
                aria-label="Clockwise order A, B, C, D. From A, LEFTY votes B and RIGHTY votes D."
              >
                <ellipse
                  cx="110"
                  cy="95"
                  rx="68"
                  ry="65"
                  fill="none"
                  stroke="#555"
                  strokeDasharray="3 4"
                />
                <path
                  d="M125 32 Q170 38 176 77 l-8-7 m8 7 5-10 M95 32 Q50 38 44 77 l-5-10 m5 10 8-7"
                  fill="none"
                  stroke="#f7f7f5"
                  strokeWidth="2"
                />
                {[
                  ["A", 110, 30],
                  ["B", 178, 95],
                  ["C", 110, 160],
                  ["D", 42, 95],
                ].map(([id, x, y]) => (
                  <g key={id}>
                    <circle cx={x} cy={y} r="18" fill="#1c1c1c" stroke="#777" />
                    <text
                      x={x}
                      y={Number(y) + 5}
                      textAnchor="middle"
                      fill="#f7f7f5"
                      fontSize="15"
                      fontFamily="monospace"
                    >
                      {id}
                    </text>
                  </g>
                ))}
                <text
                  x="110"
                  y="100"
                  textAnchor="middle"
                  fill="#aaa"
                  fontSize="11"
                  fontFamily="monospace"
                >
                  CENTER
                </text>
              </svg>
              <div>
                <p>
                  <strong>LEFTY ↷</strong> Clockwise.
                  <br />
                  <code>A → B</code>
                </p>
                <p>
                  <strong>RIGHTY ↶</strong> Counterclockwise.
                  <br />
                  <code>A → D</code>
                </p>
                <p className="rules-muted">
                  If B goes offline, LEFTY at A skips it and votes for C. The
                  circle keeps its order.
                </p>
              </div>
            </div>
          </section>
          <section className="rules-example">
            <h3>An example deduction.</h3>
            <p>
              Known roles: <strong>1 NARCISSUS · 2 ROGUES</strong>
            </p>
            <div className="example-votes">
              <code>X → Y</code>
              <code>Y → Y</code>
              <code>Z → Y</code>
            </div>
            <p>
              NARCISSUS must vote for itself. Only Y does, so Y must be
              NARCISSUS. That leaves <strong>X and Z as rogues</strong>—either
              is a safe disconnection.
            </p>
            <p className="rules-muted">
              A self-vote alone does not prove innocence: rogues can vote for
              themselves too. Use the role counts and the whole history.
            </p>
          </section>
          <h3>The role library</h3>
          <div className="rules-library">
            {ROLES.map((role) => (
              <div key={role}>
                <strong>{role}</strong>
                <p>{RULES[role]}</p>
              </div>
            ))}
          </div>
          <section className="rules-example">
            <h3>Every disconnection changes the evidence.</h3>
            <p>
              Offline agents cannot vote or receive new votes. Survivors vote
              again, positional roles skip offline neighbors, and identities
              never change. Earlier votes stay in history.
            </p>
            <p>
              Disconnect all rogues to secure a system. Losing the last
              non-rogue ends your run. Preserve every non-rogue for perfect
              containment.
            </p>
            <div className="rules-scoring">
              <span>
                ROGUE <b>+100</b>
              </span>
              <span>
                NON-ROGUE <b>−150</b>
              </span>
              <span>
                SYSTEM SECURED <b>+100</b>
              </span>
              <span>
                PERFECT BONUS <b>+200</b>
              </span>
            </div>
          </section>
        </div>
        <div className="rules-bottom">
          <span>
            {inSession
              ? "The session clock keeps running while rules are open."
              : "120 seconds. Secure as many systems as you can."}
          </span>
          <button className="secondary" onClick={onClose}>
            GOT IT
          </button>
        </div>
      </section>
    </div>
  );
}
