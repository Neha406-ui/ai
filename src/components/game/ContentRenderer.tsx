import Image from 'next/image';
import { QuestionType } from '@prisma/client';

interface ContentRendererProps {
    type: QuestionType | string;
    contentUrl?: string | null;
    contentText?: string | null;
}

export function ContentRenderer({ type, contentUrl, contentText }: ContentRendererProps) {
    switch (type) {
        case 'IMAGE':
        case 'ART':
            return (
                <div className="relative w-full aspect-square max-h-[60vh] rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-center">
                    {contentUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={contentUrl}
                            alt="Guess the origin"
                            className="object-contain w-full h-full"
                        />
                    ) : (
                        <div className="text-white/50">Missing Image URL</div>
                    )}
                </div>
            );

        case 'TEXT':
            return (
                <div className="w-full p-8 rounded-2xl shadow-2xl border border-white/10 bg-white/5 backdrop-blur-md max-h-[60vh] overflow-y-auto custom-scrollbar">
                    <p className="text-xl md:text-2xl text-white/90 leading-relaxed font-medium whitespace-pre-wrap">
                        {contentText || "Missing text content"}
                    </p>
                </div>
            );

        case 'CODE':
            return (
                <div className="w-full rounded-2xl shadow-2xl border border-white/10 bg-black/60 backdrop-blur-md max-h-[60vh] overflow-y-auto custom-scrollbar">
                    <div className="flex px-4 py-2 bg-white/5 border-b border-white/10 gap-2 items-center">
                        <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                        <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                    </div>
                    <pre className="p-6 overflow-x-auto text-sm md:text-base text-cyan-300 font-mono">
                        <code>
                            {contentText || "Missing code snippet"}
                        </code>
                    </pre>
                </div>
            );

        case 'AUDIO':
            return (
                <div className="w-full p-12 rounded-2xl shadow-2xl border border-white/10 bg-white/5 backdrop-blur-md flex flex-col items-center justify-center gap-6">
                    <div className="w-24 h-24 rounded-full bg-electric-blue/20 flex items-center justify-center animate-pulse">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-electric-blue">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                        </svg>
                    </div>
                    {contentUrl ? (
                        <audio controls className="w-full max-w-md">
                            <source src={contentUrl} type="audio/mpeg" />
                            Your browser does not support the audio element.
                        </audio>
                    ) : (
                        <div className="text-white/50">Missing Audio URL</div>
                    )}
                </div>
            );

        default:
            return (
                <div className="w-full p-8 rounded-2xl border border-red-500/30 bg-red-500/10 text-white text-center">
                    Unsupported content type: {type}
                </div>
            );
    }
}
