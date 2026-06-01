import React, { useState, useMemo } from "react";
import { useGetTopics, useGenerateQuiz, getGetTopicsQueryKey } from "@workspace/api-client-react";
import type { QuizResult, QuizQuestion } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { BookOpen, ArrowRight, ArrowLeft, CheckCircle2, XCircle, RotateCcw, PenTool, Sparkles, BookMarked, Book } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Phase = "setup" | "generating" | "quiz" | "results";

export default function Home() {
  const { toast } = useToast();
  const { data: topicsData, isLoading: isLoadingTopics } = useGetTopics();
  const generateQuiz = useGenerateQuiz();

  const [phase, setPhase] = useState<Phase>("setup");
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState<number>(5);
  
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  
  // Map of question ID -> selected option string
  const [selectedOptions, setSelectedOptions] = useState<Record<number, string>>({});
  // Set of question IDs whose answers have been revealed
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());

  const handleGenerate = () => {
    if (!topic.trim()) {
      toast({
        title: "Topic required",
        description: "Please enter a topic or select one from the suggestions.",
        variant: "destructive",
      });
      return;
    }
    
    setPhase("generating");
    generateQuiz.mutate({ data: { topic: topic.trim(), count } }, {
      onSuccess: (data) => {
        setQuizResult(data);
        setCurrentQuestionIdx(0);
        setSelectedOptions({});
        setRevealedAnswers(new Set());
        setPhase("quiz");
      },
      onError: (err) => {
        toast({
          title: "Failed to generate quiz",
          description: err.error || "An unexpected error occurred.",
          variant: "destructive",
        });
        setPhase("setup");
      }
    });
  };

  const currentQuestion = quizResult?.questions[currentQuestionIdx];
  const isRevealed = currentQuestion ? revealedAnswers.has(currentQuestion.id) : false;
  const currentSelectedOption = currentQuestion ? selectedOptions[currentQuestion.id] : undefined;

  const handleOptionSelect = (option: string) => {
    if (isRevealed || !currentQuestion) return;
    setSelectedOptions((prev) => ({ ...prev, [currentQuestion.id]: option }));
  };

  const handleReveal = () => {
    if (!currentQuestion || !currentSelectedOption) return;
    setRevealedAnswers((prev) => {
      const newSet = new Set(prev);
      newSet.add(currentQuestion.id);
      return newSet;
    });
  };

  const handleNext = () => {
    if (!quizResult) return;
    if (currentQuestionIdx < quizResult.questions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
    } else {
      setPhase("results");
    }
  };

  const handleBack = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx((prev) => prev - 1);
    }
  };

  const handleRestart = () => {
    setPhase("setup");
    setQuizResult(null);
    setTopic("");
    setCount(5);
  };

  const score = useMemo(() => {
    if (!quizResult) return 0;
    let correct = 0;
    quizResult.questions.forEach((q) => {
      if (selectedOptions[q.id] === q.answer) correct++;
    });
    return correct;
  }, [quizResult, selectedOptions]);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      <main className="container max-w-3xl mx-auto py-12 px-4 md:px-6 min-h-[100dvh] flex flex-col">
        {/* Header */}
        <header className="mb-12 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-2 shadow-sm border border-primary/20">
            <BookOpen size={32} strokeWidth={1.5} />
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-medium tracking-tight text-primary">
            Literary Theory
          </h1>
          <p className="text-muted-foreground text-lg max-w-lg mx-auto leading-relaxed">
            Test your knowledge of critical frameworks, movements, and scholarly discourse.
          </p>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 flex flex-col justify-center">
          {phase === "setup" && (
            <Card className="border-border/50 shadow-lg bg-card/50 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader className="text-center pb-2">
                <CardTitle className="font-serif text-2xl">Configure Your Examination</CardTitle>
                <CardDescription className="text-base">
                  Select a topic from the archives or define your own area of study.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8 pt-4">
                <div className="space-y-3">
                  <label htmlFor="topic" className="text-sm font-medium uppercase tracking-widest text-primary/80">Subject of Inquiry</label>
                  <Input
                    id="topic"
                    placeholder="e.g. Postcolonialism, Marxist Literary Criticism..."
                    className="text-lg py-6 px-4 bg-background border-primary/20 focus-visible:ring-primary/30"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />
                  
                  <div className="pt-2">
                    <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">Suggested Topics</p>
                    {isLoadingTopics ? (
                      <div className="flex gap-2 flex-wrap">
                        {[1, 2, 3, 4].map(i => (
                          <div key={i} className="h-8 w-24 bg-muted animate-pulse rounded-md" />
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {topicsData?.topics?.map((t) => (
                          <Badge 
                            key={t} 
                            variant="secondary" 
                            className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors py-1.5 px-3 font-normal text-sm"
                            onClick={() => setTopic(t)}
                          >
                            {t}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-medium uppercase tracking-widest text-primary/80">Length of Examination</label>
                  <Select value={count.toString()} onValueChange={(v) => setCount(parseInt(v))}>
                    <SelectTrigger className="w-full text-base py-6 bg-background border-primary/20">
                      <SelectValue placeholder="Select question count" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 Questions (Brief)</SelectItem>
                      <SelectItem value="10">10 Questions (Standard)</SelectItem>
                      <SelectItem value="15">15 Questions (Comprehensive)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
              <CardFooter className="pt-2 pb-8 px-6">
                <Button 
                  className="w-full py-6 text-lg font-serif tracking-wide shadow-md hover:shadow-lg transition-all" 
                  onClick={handleGenerate}
                  disabled={!topic.trim()}
                >
                  <PenTool className="mr-2 h-5 w-5" />
                  Commission Quiz
                </Button>
              </CardFooter>
            </Card>
          )}

          {phase === "generating" && (
            <div className="flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500 py-12">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
                <BookMarked className="h-16 w-16 text-primary animate-bounce relative z-10" strokeWidth={1} />
              </div>
              <div className="text-center space-y-2">
                <h3 className="font-serif text-2xl text-foreground">Consulting the Archives...</h3>
                <p className="text-muted-foreground">Drafting {count} questions on <span className="font-medium text-primary">"{topic}"</span></p>
              </div>
              <div className="w-64">
                <Progress value={undefined} className="h-1 bg-primary/10" />
              </div>
            </div>
          )}

          {phase === "quiz" && quizResult && currentQuestion && (
            <div className="space-y-8 animate-in slide-in-from-right-8 duration-300 flex-1 flex flex-col">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-mono text-xs tracking-widest uppercase border-primary/20 text-primary">
                    Question {currentQuestionIdx + 1} / {quizResult.questions.length}
                  </Badge>
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">{quizResult.topic}</span>
                </div>
                <Progress value={((currentQuestionIdx) / quizResult.questions.length) * 100} className="h-1.5" />
              </div>

              <Card className="border-border/50 shadow-md bg-card/80 backdrop-blur-sm flex-1 flex flex-col">
                <CardHeader className="pb-4 pt-8 px-6 md:px-10">
                  <h2 className="text-2xl md:text-3xl font-serif leading-relaxed text-foreground">
                    {currentQuestion.question}
                  </h2>
                </CardHeader>
                <CardContent className="space-y-3 px-6 md:px-10 flex-1">
                  <div className="grid gap-3">
                    {currentQuestion.options.map((opt, i) => {
                      const isSelected = currentSelectedOption === opt;
                      const isCorrectAnswer = isRevealed && opt === currentQuestion.answer;
                      const isWrongSelection = isRevealed && isSelected && opt !== currentQuestion.answer;
                      
                      let btnVariant: "outline" | "default" | "secondary" | "destructive" = "outline";
                      let className = "justify-start h-auto min-h-14 py-4 px-6 text-left whitespace-normal font-sans text-base transition-all";
                      
                      if (isRevealed) {
                        if (isCorrectAnswer) {
                          btnVariant = "default";
                          className += " bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-700 shadow-md";
                        } else if (isWrongSelection) {
                          btnVariant = "destructive";
                          className += " opacity-90";
                        } else {
                          className += " opacity-50";
                        }
                      } else {
                        if (isSelected) {
                          btnVariant = "secondary";
                          className += " border-primary/50 shadow-sm";
                        } else {
                          className += " hover:border-primary/30 hover:bg-primary/5 border-border/60";
                        }
                      }

                      return (
                        <Button
                          key={i}
                          variant={btnVariant}
                          className={className}
                          onClick={() => handleOptionSelect(opt)}
                          disabled={isRevealed}
                        >
                          <div className="flex items-start w-full">
                            <span className="mr-4 font-serif text-muted-foreground/70 font-bold mt-0.5 select-none">
                              {String.fromCharCode(65 + i)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {isRevealed && isCorrectAnswer && <CheckCircle2 className="ml-2 h-5 w-5 shrink-0" />}
                            {isRevealed && isWrongSelection && <XCircle className="ml-2 h-5 w-5 shrink-0" />}
                          </div>
                        </Button>
                      );
                    })}
                  </div>

                  {isRevealed && (
                    <div className="mt-8 p-6 bg-primary/5 border border-primary/10 rounded-lg animate-in fade-in slide-in-from-top-4">
                      <h4 className="font-serif font-bold text-primary mb-2 flex items-center">
                        <Sparkles className="h-4 w-4 mr-2" />
                        Scholarly Insight
                      </h4>
                      <p className="text-muted-foreground leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                  )}
                </CardContent>
                <CardFooter className="flex justify-between items-center px-6 md:px-10 pb-8 pt-4 border-t border-border/30 bg-muted/20">
                  <Button 
                    variant="ghost" 
                    onClick={handleBack} 
                    disabled={currentQuestionIdx === 0}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  
                  {!isRevealed ? (
                    <Button 
                      onClick={handleReveal}
                      disabled={!currentSelectedOption}
                      className="font-serif tracking-wide px-8"
                    >
                      Reveal Answer
                    </Button>
                  ) : (
                    <Button 
                      onClick={handleNext}
                      className="font-serif tracking-wide px-8 shadow-sm"
                    >
                      {currentQuestionIdx < quizResult.questions.length - 1 ? 'Next Question' : 'View Assessment'}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </CardFooter>
              </Card>
            </div>
          )}

          {phase === "results" && quizResult && (
            <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
              <Card className="border-border/50 shadow-xl bg-card/80 backdrop-blur-sm text-center py-12">
                <CardHeader>
                  <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4 border border-primary/20">
                    <Book className="h-10 w-10" />
                  </div>
                  <CardTitle className="font-serif text-3xl md:text-4xl">Assessment Complete</CardTitle>
                  <CardDescription className="text-lg uppercase tracking-widest mt-2 text-primary/80">
                    {quizResult.topic}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 pb-10">
                  <div className="inline-flex flex-col items-center justify-center p-8 bg-background border border-border/60 rounded-full w-48 h-48 shadow-inner">
                    <span className="text-5xl font-serif font-bold text-primary">{score}</span>
                    <Separator className="w-16 my-2 bg-primary/20" />
                    <span className="text-xl text-muted-foreground">{quizResult.questions.length} Correct</span>
                  </div>
                  
                  <p className="mt-8 text-muted-foreground max-w-md mx-auto leading-relaxed">
                    {score === quizResult.questions.length ? "Exemplary understanding of the subject matter. A true scholar." : 
                     score >= quizResult.questions.length / 2 ? "A solid foundation, though further reading may be beneficial." :
                     "This field warrants deeper study. Consider returning to the seminal texts."}
                  </p>
                </CardContent>
                <CardFooter className="justify-center">
                  <Button size="lg" onClick={handleRestart} className="font-serif text-lg px-8 py-6 shadow-md hover:shadow-lg transition-shadow">
                    <RotateCcw className="mr-2 h-5 w-5" />
                    Begin New Inquiry
                  </Button>
                </CardFooter>
              </Card>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-muted-foreground/60 pb-8">
          <p>Literary Theory Quiz Generator &copy; {new Date().getFullYear()}</p>
        </footer>
      </main>
    </div>
  );
}
