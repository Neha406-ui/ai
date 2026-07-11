'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User, ArrowRight, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { ContentRenderer } from '@/components/game/ContentRenderer';
import { QuestionType } from '@prisma/client';
import { toast } from 'sonner';

type Question = {
    id: string;
    type: QuestionType | string;
    contentUrl?: string;
    contentText?: string;
    category?: string;
};

type Result = {
    correct: boolean;
    correctAnswer: 'HUMAN' | 'AI';
    explanation: string;
    pointsEarned: number;
};

export default function PlayGame() {
    const [question, setQuestion] = useState<Question | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<Result | null>(null);
    const [score, setScore] = useState(0);
    const [streak, setStreak] = useState(0);

    const fetchQuestion = useCallback(async () => {
        setLoading(true);
        setResult(null);
        try {
            const res = await fetch('/api/questions/random');
            if (!res.ok) {
                if (res.status === 404) {
                    toast.error("No more questions available!");
                } else {
                    toast.error("Failed to load question");
                }
                return;
            }
            const data = await res.json();
            setQuestion(data.question);
        } catch (error) {
            toast.error("Error connecting to server");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchQuestion();
    }, [fetchQuestion]);

    const handleGuess = async (guess: 'HUMAN' | 'AI') => {
        if (!question || submitting || result) return;

        setSubmitting(true);
        try {
            const res = await fetch('/api/answers/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ questionId: question.id, guess })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setResult(data);

            if (data.correct) {
                setScore(prev => prev + data.pointsEarned);
                setStreak(prev => prev + 1);
                toast.success(`Correct! earned ${data.pointsEarned} pts`);
            } else {
                setStreak(0);
                toast.error("Incorrect!");
            }

        } catch (err) {
            toast.error("Error submitting answer");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading && !question) {
        return (
            <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white selection:bg-blue-500/30 overflow-hidden relative font-sans">

            {/* Background decorations */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 blur-[120px] rounded-full mix-blend-screen pointer-events-none" />

            <main className="container mx-auto px-4 py-8 max-w-4xl relative z-10 flex flex-col min-h-screen">

                {/* Header (Score / Streak) */}
                <header className="flex justify-between items-center mb-8 bg-white/5 p-4 py-3 rounded-2xl border border-white/10 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-tr from-blue-500 to-cyan-400 w-10 h-10 rounded-full flex items-center justify-center text-black shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                            <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">Total Score</p>
                            <p className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">{score}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white/60">Streak:</span>
                        <span className="text-lg font-bold text-orange-400 bg-orange-400/10 px-3 py-1 rounded-full border border-orange-400/20 shadow-[0_0_10px_rgba(251,146,60,0.2)]">🔥 {streak}</span>
                    </div>
                </header>

                {/* Play Area */}
                <div className="flex-1 flex flex-col items-center justify-center w-full">
                    {question ? (
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={question.id}
                                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                                transition={{ duration: 0.4, type: 'spring' }}
                                className="w-full"
                            >
                                {/* Content Renderer */}
                                <div className="mb-8 w-full flex justify-center perspective-[1000px]">
                                    <ContentRenderer
                                        type={question.type}
                                        contentUrl={question.contentUrl}
                                        contentText={question.contentText}
                                    />
                                </div>

                                {/* Guess Buttons (Hidden if result exists) */}
                                {!result ? (
                                    <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-2xl mx-auto">
                                        <button
                                            onClick={() => handleGuess('HUMAN')}
                                            disabled={submitting}
                                            className="flex-1 group relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-500/10 to-green-600/5 hover:from-green-500/20 hover:to-green-600/10 border border-green-500/30 p-6 flex flex-col items-center gap-3 transition-all duration-300 hover:shadow-[0_0_30px_rgba(34,197,94,0.2)] hover:-translate-y-1 active:translate-y-0"
                                        >
                                            <User className="w-8 h-8 text-green-400 group-hover:scale-110 transition-transform duration-300" />
                                            <span className="text-xl font-bold tracking-wide text-green-100">HUMAN</span>
                                        </button>

                                        <div className="hidden sm:flex items-center justify-center font-bold text-white/20 px-2 italic">OR</div>

                                        <button
                                            onClick={() => handleGuess('AI')}
                                            disabled={submitting}
                                            className="flex-1 group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-600/5 hover:from-blue-500/20 hover:to-purple-600/10 border border-blue-500/30 p-6 flex flex-col items-center gap-3 transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.2)] hover:-translate-y-1 active:translate-y-0"
                                        >
                                            <Bot className="w-8 h-8 text-blue-400 group-hover:scale-110 transition-transform duration-300" />
                                            <span className="text-xl font-bold tracking-wide text-blue-100">AI</span>
                                        </button>
                                    </div>
                                ) : (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="w-full max-w-2xl mx-auto bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-md text-center"
                                    >
                                        <div className="mb-6 flex justify-center">
                                            {result.correct ? (
                                                <div className="bg-green-500/20 text-green-400 border border-green-500/30 px-6 py-2 rounded-full font-bold tracking-widest text-lg flex items-center gap-2">
                                                    CORRECT <Sparkles className="w-5 h-5" />
                                                </div>
                                            ) : (
                                                <div className="bg-red-500/20 text-red-400 border border-red-500/30 px-6 py-2 rounded-full font-bold tracking-widest text-lg flex items-center gap-2">
                                                    INCORRECT <AlertCircle className="w-5 h-5" />
                                                </div>
                                            )}
                                        </div>

                                        <h3 className="text-3xl font-black mb-2 uppercase text-white/90">
                                            IT WAS A <span className={result.correctAnswer === 'HUMAN' ? 'text-green-400' : 'text-blue-400'}>{result.correctAnswer}</span>
                                        </h3>

                                        <p className="text-white/60 text-lg leading-relaxed mb-8 max-w-lg mx-auto">
                                            {result.explanation || "No explanation provided for this question."}
                                        </p>

                                        <button
                                            onClick={fetchQuestion}
                                            className="group bg-white text-black hover:bg-white/90 font-bold px-8 py-4 rounded-xl inline-flex items-center gap-3 transition-all duration-300 hover:scale-105 active:scale-95"
                                        >
                                            Next Question
                                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </motion.div>
                                )}

                            </motion.div>
                        </AnimatePresence>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-12 text-center max-w-lg mx-auto border border-white/10 bg-white/5 rounded-3xl backdrop-blur-md">
                            <AlertCircle className="w-16 h-16 text-white/30 mb-6" />
                            <h2 className="text-2xl font-bold mb-4">No Content Found</h2>
                            <p className="text-white/50 mb-8">It seems we have run out of content for you to evaluate right now.</p>
                            <button onClick={fetchQuestion} className="text-blue-400 hover:text-blue-300 underline font-medium underline-offset-4">Try Again</button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
