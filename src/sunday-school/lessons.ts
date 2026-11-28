export type Question = {
  id: string
  prompt: string
  options: string[]
  correct: number
  explanation: string
}

export type Lesson = {
  id: string
  title: string
  scripture: string
  summary: string
  introduction: string
  reflection: string
  questions: Question[]
}

export const lessons: Lesson[] = [
  {
    id: 'walking-in-faith',
    title: 'Walking in faith',
    scripture: 'Hebrews 11:1',
    summary: 'Explore what it means to trust God in the everyday moments of life.',
    introduction: 'Faith invites us to trust God even when we cannot see the whole journey ahead. We grow as we listen to His word, pray and encourage one another.',
    reflection: 'Where might God be inviting you to take a step of trust this week?',
    questions: [
      { id: 'faith', prompt: 'What does this lesson encourage us to do when we cannot see the whole journey?', options: ['Trust God', 'Give up', 'Avoid asking for help'], correct: 0, explanation: 'Faith means trusting God even when the path ahead is not fully visible.' },
      { id: 'growth', prompt: 'Which of these can help us grow in faith?', options: ['Praying and listening to God’s word', 'Keeping every concern to ourselves', 'Avoiding community'], correct: 0, explanation: 'Prayer, Scripture and encouragement from others can help us grow.' },
    ],
  },
  {
    id: 'loving-our-neighbours',
    title: 'Loving our neighbours',
    scripture: 'Mark 12:31',
    summary: 'Consider how love can become a practical part of our life together.',
    introduction: 'Jesus calls us to love our neighbours as ourselves. Love can be expressed through kindness, hospitality and choosing to serve the people around us.',
    reflection: 'What is one practical way you could show love to someone this week?',
    questions: [
      { id: 'love', prompt: 'How does the lesson describe loving our neighbours?', options: ['Through practical kindness and service', 'Only through words', 'By ignoring their needs'], correct: 0, explanation: 'Kindness, hospitality and service are practical ways to express love.' },
      { id: 'neighbour', prompt: 'What does the lesson invite us to consider?', options: ['How to care for people around us', 'How to avoid our community', 'How to impress other people'], correct: 0, explanation: 'The reflection encourages us to put love into practice for others.' },
    ],
  },
]

export function gradeQuiz(questions: Question[], answers: Record<string, number>): number | null {
  if (questions.some((question) => !Number.isInteger(answers[question.id]) || answers[question.id] < 0 || answers[question.id] >= question.options.length)) return null
  return questions.filter((question) => answers[question.id] === question.correct).length
}
