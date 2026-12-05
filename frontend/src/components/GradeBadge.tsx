import type { Grade } from '../api';

const GRADE_LABEL: Record<Grade, string> = {
  A: 'A — Like new',
  B: 'B — Light wear',
  C: 'C — Visible wear',
  Parts: 'Parts',
};

const GRADE_SHORT: Record<Grade, string> = {
  A: 'Grade A',
  B: 'Grade B',
  C: 'Grade C',
  Parts: 'Parts',
};

interface GradeBadgeProps {
  grade: Grade;
  long?: boolean;
}

export function GradeBadge({ grade, long }: GradeBadgeProps) {
  return (
    <span className={`grade-badge grade-badge--${grade}`}>
      {long ? GRADE_LABEL[grade] : GRADE_SHORT[grade]}
    </span>
  );
}
