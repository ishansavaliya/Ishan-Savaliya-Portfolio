import { ProjectIcon } from "@/components/shared/PortfolioIcons";
import styles from "./Portfolio.module.css";

export function ProjectPreview({ id }: { id: string }) {
  if (id === "selfheal" || id === "interviewready") {
    return (
      <div aria-hidden="true" className={styles.art} data-art={id}>
        <span className={styles.clientIcon}><ProjectIcon id={id} /></span>
        <svg viewBox="0 0 540 180" fill="none" stroke="currentColor" strokeWidth="2">
          {id === "selfheal" ? (
            <g>
              {[24, 57, 90, 123, 156].map((y) => (
                <path key={y} d={`M0 ${y} H105 C200 ${y} 175 90 260 90 H540`} />
              ))}
              {[54, 104, 266, 360, 465].map((x, i) => (
                <circle key={x} cx={x} cy={i === 0 ? 24 : i === 1 ? 123 : 90}
                  r={i === 2 ? 17 : 7} fill={i === 2 ? "#ed7137" : "#f9f0dc"} />
              ))}
              <path d="M265 90 C348 90 316 29 399 29 S461 90 540 90" strokeDasharray="5 5" />
            </g>
          ) : (
            <g strokeWidth="5" strokeLinecap="round">
              {[4,8,6,19,32,16,42,65,45,30,51,20,9,4,11,7,22,40,59,38,70,58,26,16,35,63,50,29,13,6,3,8,5,14,25,14,42,30,17,8,4].map((height, i) => (
                <path key={i} stroke={i === 20 ? "#fda673" : undefined}
                  d={`M${10 + i * 13} ${90 - height} v${height * 2}`} />
              ))}
            </g>
          )}
        </svg>
      </div>
    );
  }

  return (
    <span aria-hidden="true" className={styles.clientIcon}>
      <ProjectIcon id={id} />
    </span>
  );
}
