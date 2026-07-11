import 'dotenv/config'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

// Prisma v7 requires datasource URL to be passed via adapter (not schema.prisma)
// The running prisma dev proxy exposes a plain postgres:// URL at port 51214
const PLAIN_PG_URL = "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable"

const pool = new Pool({ connectionString: PLAIN_PG_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
    console.log('Clearing old data...')
    await prisma.answer.deleteMany()
    await prisma.gamePlayer.deleteMany()
    await prisma.game.deleteMany()
    await prisma.question.deleteMany()
    await prisma.user.deleteMany()

    console.log('Generating dummy questions...')

    const questions: any[] = []

    // 50 Text questions
    for (let i = 1; i <= 50; i++) {
        const isHuman = i % 2 !== 0
        questions.push({
            type: 'TEXT',
            contentText: isHuman
                ? `We went to the store yesterday and bought ${i} apples. It was raining heavily so we had to run back home.`
                : `As an AI language model, I would suggest purchasing ${i} apples to meet your daily nutritional requirements. The precipitation was significant, necessitating a rapid return to shelter.`,
            answer: isHuman ? 'HUMAN' : 'AI',
            explanation: isHuman ? 'Casual, conversational tone typical of human writing.' : 'Overly formal language and classic LLM disclaimer-style framing.',
            difficulty: 1,
            category: 'Creative Writing'
        })
    }

    // 50 Code questions
    for (let i = 1; i <= 50; i++) {
        const isHuman = i % 2 === 0
        questions.push({
            type: 'CODE',
            contentText: isHuman
                ? `// hacky fix for issue #${i}\nfunction getItems() {\n  return [1,2,3].map(x => x + ${i}) // idk why but it works\n}`
                : `/**\n * Calculates the item offset.\n * @returns {number[]} Array of values.\n */\nfunction getItems() {\n  const OFFSET = ${i};\n  return [1, 2, 3].map((x) => x + OFFSET);\n}`,
            answer: isHuman ? 'HUMAN' : 'AI',
            explanation: isHuman ? 'Casual comments and inconsistent spacing — organic human code.' : 'Perfect JSDoc and consistent formatting — classic AI-generated code.',
            difficulty: 2,
            category: 'JavaScript'
        })
    }

    // Extra realistic examples
    const extras = [
        { text: "Honestly I just winged the whole presentation and it went... okay? Like people laughed at my jokes at least.", answer: 'HUMAN', exp: 'Informal tone and natural hesitation markers.', cat: 'Social Media' },
        { text: "my cat knocked over my coffee this morning and i'm still not over it. 10/10 would not recommend Mondays.", answer: 'HUMAN', exp: 'Casual lowercase style typical of human social media.', cat: 'Social Media' },
        { text: "idk man the movie was fine but like the ending just felt off to me? hard to explain", answer: 'HUMAN', exp: 'Vague emotional response with informal abbreviations.', cat: 'Social Media' },
        { text: "ok so i finally tried that new ramen place and it slapped. definitely going back on friday", answer: 'HUMAN', exp: 'Slang usage and excited informal tone.', cat: 'Social Media' },
        { text: "the gym was so crowded today ugh, had to wait like 20 mins for the bench press", answer: 'HUMAN', exp: 'Frustration expressed naturally with informal abbreviation.', cat: 'Social Media' },
        { text: "I hope this message finds you well. I am writing to provide a comprehensive overview of the situation.", answer: 'AI', exp: '"I hope this message finds you well" is a classic AI filler phrase.', cat: 'Social Media' },
        { text: "Based on my analysis, there are several key factors to consider when evaluating this matter.", answer: 'AI', exp: 'Overly structured formal language without any personal voice.', cat: 'Social Media' },
        { text: "As an AI language model, I can provide information on this topic. It is important to note that my knowledge has a cutoff date.", answer: 'AI', exp: '"As an AI language model" is a dead giveaway.', cat: 'Social Media' },
        { text: "Thank you for your inquiry. I would be happy to assist. Here is a structured breakdown of the relevant considerations.", answer: 'AI', exp: 'Over-polite and structured — typical AI customer service tone.', cat: 'Social Media' },
        { text: "In conclusion, a multifaceted approach would be most beneficial in addressing this complex challenge holistically.", answer: 'AI', exp: 'Buzzword-heavy conclusion-style phrasing with no concrete information.', cat: 'Social Media' },
    ]

    extras.forEach(({ text, answer, exp, cat }) => {
        questions.push({ type: 'TEXT', contentText: text, answer, explanation: exp, difficulty: 1, category: cat })
    })

    console.log(`Inserting ${questions.length} questions...`)
    await prisma.question.createMany({ data: questions })
    console.log(`✅ Seed completed: ${questions.length} questions inserted!`)
}

main()
    .catch((e) => { console.error(e); process.exit(1) })
    .finally(() => pool.end())
