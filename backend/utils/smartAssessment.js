
const PRIORITY_SCORES = {
  high: 40,
  medium: 25,
  low: 10
};

const DIFFICULTY_SCORES = {
  hard: 20,
  medium: 15,
  easy: 10
};

function calculateDeadlineScore(dueDate) {
  if (!dueDate) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const deadline = new Date(dueDate);
  deadline.setHours(0, 0, 0, 0);

  const daysLeft = Math.ceil(
    (deadline - today) / (1000 * 60 * 60 * 24)
  );

  if (daysLeft < 0) return 40;
  if (daysLeft === 0) return 40;
  if (daysLeft <= 2) return 35;
  if (daysLeft <= 7) return 25;
  if (daysLeft <= 14) return 15;

  return 5;
}

export function calculateAssessment(task) {
      if (task.completed) {
    return {
      score: 0,
      priorityScore: 0,
      difficultyScore: 0,
      deadlineScore: 0,
      recommendation: 'Already Completed'
    };
  }
  const priorityScore =
    PRIORITY_SCORES[task.priority?.toLowerCase()] || 10;

  const difficultyScore =
    DIFFICULTY_SCORES[task.difficulty?.toLowerCase()] || 10;

  const deadlineScore =
    calculateDeadlineScore(task.dueDate);

  const totalScore =
    priorityScore + difficultyScore + deadlineScore;

  let recommendation;

  if (totalScore >= 75) {
    recommendation = 'Complete Immediately';
  } else if (totalScore >= 55) {
    recommendation = 'Complete Soon';
  } else if (totalScore >= 35) {
    recommendation = 'Plan This Task';
  } else {
    recommendation = 'Can Wait';
  }

  return {
    score: totalScore,
    priorityScore,
    difficultyScore,
    deadlineScore,
    recommendation
  };
}

export function sortTasksByAssessment(tasks) {
  return [...tasks].sort((a, b) => {
    return (
      calculateAssessment(b).score -
      calculateAssessment(a).score
    );
  });
}

