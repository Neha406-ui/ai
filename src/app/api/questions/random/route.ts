import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function GET(request: Request) {
    try {
        const session = await auth();
        const userId = session?.user?.id;

        let whereClause = {};

        if (userId) {
            // Find IDs of questions the user has already answered
            const answeredQuestions = await prisma.answer.findMany({
                where: { userId },
                select: { questionId: true },
            });

            const answeredIds = answeredQuestions.map((a) => a.questionId);

            whereClause = {
                id: { notIn: answeredIds }
            };
        }

        const count = await prisma.question.count({ where: whereClause });

        if (count === 0) {
            return NextResponse.json(
                { error: 'No more questions available.' },
                { status: 404 }
            );
        }

        const randomSkip = Math.floor(Math.random() * count);

        const randomQuestion = await prisma.question.findFirst({
            where: whereClause,
            skip: randomSkip,
            select: {
                id: true,
                type: true,
                contentUrl: true,
                contentText: true,
                category: true,
                difficulty: true
                // Important: we omit `answer` and `explanation` so the client can't cheat
            }
        });

        if (!randomQuestion) {
            return NextResponse.json(
                { error: 'Failed to fetch question.' },
                { status: 500 }
            );
        }

        return NextResponse.json({ question: randomQuestion });
    } catch (error) {
        console.error('Error fetching random question:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
