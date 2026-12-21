import { getPayload } from 'payload'
import config from '../src/payload.config'
import type { Post } from '../payload-types'

const posts = [
  ['cross-border-pilot', 'Test a new market before committing to it', 'A small pilot can tell you more than a long expansion plan.', 'Choose one customer segment and one offer. Interview potential buyers about how they solve the problem today, then test whether they will pay for your alternative.', 'Set a decision date before the pilot starts. Compare conversion, delivery costs, and customer feedback against targets you agreed on upfront. Use those results to decide whether to expand, adjust, or stop.'],
  ['internship-portfolio', 'Turn an internship project into a portfolio piece', 'Show how you made decisions, not just what you delivered.', 'Start with the original brief and explain your role. Pick one decision you made, describe the alternatives you considered, and explain what changed as a result.', 'Ask your supervisor before sharing internal material. If the work is confidential, illustrate your process with anonymised examples or a recreated mockup.'],
  ['partner-conversations', 'What to ask a potential overseas partner', 'A useful first conversation gets specific about customers and responsibilities.', 'Ask which customer segments they know best and how they typically reach them. Request an example of a past collaboration and ask how both teams measured progress.', 'Before committing to a long agreement, define a small joint test. Write down who owns each task, what success looks like, and when you will review the results together.'],
  ['internship-interview', 'Prepare for an internship interview without memorising a script', 'Bring three examples that show how you learn, work with others, and handle setbacks.', 'Use a class project, volunteer role, or part-time job to explain a real challenge. Describe what you did yourself and what you would do differently now.', 'Prepare questions about the first assignment, how feedback works, and what a successful intern can accomplish by the end of the placement.'],
  ['first-week-internship', 'Make the most of your first week as an intern', 'Use your first week to agree on a clear assignment and a rhythm for feedback.', 'Ask your supervisor what a useful first deliverable looks like and who will use it. Write down the deadline, where to find the right material, and who can unblock you if something is unclear.', 'At the end of the week, send a short recap with what you finished, what you learned, and what you plan to do next. Invite your supervisor to correct any assumptions early.'],
] as const

function content(paragraphs: string[]): NonNullable<Post['content']> {
  return { root: { type: 'root', version: 1, direction: null, format: '', indent: 0, children: paragraphs.map((text) => ({
    type: 'paragraph', version: 1, direction: null, format: '', indent: 0, textFormat: 0, textStyle: '',
    children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }],
  })) } }
}

async function main() {
  if (process.env.NODE_ENV !== 'development' || process.env.DATABASE_URL) throw new Error('Run this seed against the default local development database only.')
  const payload = await getPayload({ config })
  try {
    for (const [slug, title, description, ...body] of posts) {
      const { totalDocs } = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, limit: 1 })
      if (totalDocs) continue
      await payload.create({ collection: 'posts', data: { slug, generateSlug: false, title, _status: 'published', content: content([description, ...body]), meta: { title, description } } })
      console.log(`Created /posts/${slug}`)
    }
  } finally {
    await payload.destroy()
  }
}

void main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1) })
