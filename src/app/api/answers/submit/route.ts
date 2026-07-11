import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { AnswerType } from '@prisma/client';

export async function POST(request: Request) {
    try {
        const session = await auth();
        const userId = session?.user?.id;

        // For now, allow guests to play without saving answer history
        if (!userId) {
            // We'll still return correctness, but won't save to DB
        }

        const body = await request.json();
        const { questionId, guess, responseTime = 0 } = body;

        if (!questionId || !guess) {
            return NextResponse.json({ error: 'Missing questionId or guess' }, { status: 400 });
        }

        const question = await prisma.question.findUnique({
            where: { id: questionId },
        });

        if (!question) {
            return NextResponse.json({ error: 'Question not found' }, { status: 404 });
        }

        const isCorrect = question.answer === (guess as AnswerType);
        const pointsEarned = isCorrect ? (100 * question.difficulty) : 0;

        // If user is authenticated, save the answer and update their stats
        if (userId) {
            // Prevent duplicate answers to the same question for score padding
            const existingAnswer = await prisma.answer.findFirst({
                where: { userId, questionId }
            });

            if (!existingAnswer) {
                await prisma.$transaction([
                    prisma.answer.create({
                        data: {
                            userId,
                            questionId,
                            guess,
                            correct: isCorrect,
                            pointsEarned,
                            responseTime
                        }
                    }),
                    prisma.user.update({
                        where: { id: userId },
                        data: {
                            totalScore: { increment: pointsEarned },
                            gamesPlayed: { increment: 1 },
                            correctAnswers: isCorrect ? { increment: 1 } : undefined
                        }
                    })
                ]);
            }
        }

        // Return the result and the real answer / explanation
        return NextResponse.json({
            correct: isCorrect,
            correctAnswer: question.answer,
            explanation: question.explanation,
            pointsEarned
        });

    } catch (error) {
        console.error('Error submitting answer:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
