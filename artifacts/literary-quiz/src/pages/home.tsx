import { useState, useMemo } from "react";
import { useGetTopics, useGenerateQuiz } from "@workspace/api-client-react";
import type { QuizResult, QuizQuestion } from "@workspace/api-client-react";
import { BookOpen, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Mail, Send, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Phase = "setup" | "generating" | "quiz" | "results";

export default function Home() {
  const { toast } = useToast();
  const { data: topicsData, isLoading: isLoadingTopics } = useGetTopics();
  const generateQuiz = useGenerateQuiz();

  const [phase, setPhase] = useState<Phase>("setup");
  const [topic, setTopic] = useState("");
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<number, string>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Set<number>>(new Set());
  const [downloadEmail, setDownloadEmail] = useState("");
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [emailSent, setEmailSent] = useState(false);

  const handleGenerate = () => {
    if (!topic.trim()) {
      toast({ title: "Please enter a topic.", variant: "destructive" });
      return;
    }
    setPhase("generating");
    generateQuiz.mutate({ data: { topic: topic.trim(), count: 5 } }, {
      onSuccess: (data) => {
        setQuizResult(data);
        setCurrentQuestionIdx(0);
        setSelectedOptions({});
        setRevealedAnswers(new Set());
        setPhase("quiz");
      },
      onError: () => {
        toast({ title: "Failed to generate quiz. Please try again.", variant: "destructive" });
        setPhase("setup");
      }
    });
  };

  const currentQuestion: QuizQuestion | undefined = quizResult?.questions[currentQuestionIdx];
  const isRevealed = currentQuestion ? revealedAnswers.has(currentQuestion.id) : false;
  const currentSelectedOption = currentQuestion ? selectedOptions[currentQuestion.id] : undefined;

  const handleOptionSelect = (option: string) => {
    if (isRevealed || !currentQuestion) return;
    setSelectedOptions((prev) => ({ ...prev, [currentQuestion.id]: option }));
  };

  const handleReveal = () => {
    if (!currentQuestion) return;
    setRevealedAnswers((prev) => new Set([...prev, currentQuestion.id]));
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
    if (currentQuestionIdx > 0) setCurrentQuestionIdx((prev) => prev - 1);
  };

  const handleRestart = () => {
    setPhase("setup");
    setQuizResult(null);
    setTopic("");
  };

  const score = useMemo(() => {
    if (!quizResult) return 0;
    return quizResult.questions.filter((q) => selectedOptions[q.id] === q.answer).length;
  }, [quizResult, selectedOptions]);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!downloadEmail.trim()) return;
    setEmailSent(true);
    toast({ title: "Quiz questions sent to your inbox!" });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Message sent successfully!" });
    setContactForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-[#e8eaf6] flex flex-col text-[#1a1a2e]">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#1a237e] rounded flex items-center justify-center text-white font-bold text-sm">
            <BookOpen size={20} />
          </div>
          <span className="text-[#1a237e] font-semibold text-base md:text-lg leading-tight">
            74 Topics in Literary Theory: The Quiz Generator
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-6">
          <a href="https://www.phindia.com" target="_blank" rel="noopener noreferrer" className="text-[#1a237e] text-sm font-medium hover:text-[#283593] hover:underline transition-colors">About The Book</a>
          <a href="https://www.phindia.com" target="_blank" rel="noopener noreferrer" className="text-[#1a237e] text-sm font-medium hover:text-[#283593] hover:underline transition-colors">Our Website</a>
          <a href="#about" className="text-[#1a237e] text-sm font-medium hover:text-[#283593] hover:underline transition-colors">About Us</a>
          <a href="#contact" className="text-[#1a237e] text-sm font-medium hover:text-[#283593] hover:underline transition-colors">Get in Touch</a>
        </nav>
      </header>

      {/* Main two-column section */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="flex flex-col md:flex-row gap-6">

          {/* Left: Book card */}
          <div className="md:w-[38%] shrink-0">
            <div className="bg-white border border-[#c5cae9] rounded shadow-sm p-6 h-full">
              {/* Book cover placeholder */}
              <div className="flex justify-center mb-5">
                <div className="relative">
                  <div className="w-36 h-48 bg-gradient-to-br from-[#1a237e] to-[#3f51b5] rounded-sm shadow-lg flex flex-col items-center justify-center p-4 text-white text-center">
                    <p className="text-xs font-medium mb-2 opacity-80">74 TOPICS IN</p>
                    <p className="text-base font-bold leading-tight">LITERARY THEORY</p>
                    <p className="text-xs font-semibold mt-1 text-[#90caf9]">The Ultimate Guide</p>
                    <div className="mt-3 border-t border-white/30 pt-3 w-full">
                      <p className="text-[9px] opacity-70 leading-tight">The "Big Picture" of Literary Theory with a Complete Map of all the Core Topics</p>
                    </div>
                    <p className="text-[9px] mt-2 opacity-60">PHI LEARNING EDITORIAL TEAM</p>
                  </div>
                  {/* Thought bubble */}
                  <div className="absolute -top-8 -right-2 bg-white border border-[#c5cae9] rounded-lg shadow px-3 py-2 text-[10px] text-gray-600 max-w-[130px] leading-snug">
                    74 topics covered sequentially and concisely to provide a broad view of the whole field!
                  </div>
                </div>
              </div>

              <h2 className="text-lg font-bold text-[#1a1a2e] mt-3">
                <a href="https://www.phindia.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#1a237e] hover:underline transition-colors">
                  74 Topics in Literary Theory: The Ultimate Guide
                </a>
              </h2>
              <p className="text-sm text-gray-500 mt-1">Developed by PHI Learning Editorial Team</p>

              <p className="text-sm text-gray-700 mt-4 leading-relaxed">
                A structured introduction to 74 major schools of thought, delivered in a simple but sleek style.
              </p>
              <p className="text-sm text-gray-700 mt-3 leading-relaxed">
                From foundational movements such as Structuralism and Formalism to later developments, including
                Poststructuralism, Feminist Theory, Postcolonial Studies, Ecocriticism, and Digital Humanities,
                the book provides concise explanations of 74 key concepts.
              </p>

              <p className="text-sm text-gray-700 mt-3">Click here to see which 74 topics are in the book:</p>
              <div className="mt-2">
                <a href="https://www.phindia.com" target="_blank" rel="noopener noreferrer">
                  <button className="px-4 py-1.5 border-2 border-[#1a237e] text-[#1a237e] text-sm font-medium rounded hover:bg-[#1a237e] hover:text-white transition-colors">
                    Learn More
                  </button>
                </a>
              </div>

              <div className="mt-4 bg-[#e8eaf6] border border-[#c5cae9] rounded p-3 text-xs text-gray-600 leading-relaxed">
                Lecture-ready PowerPoint slides and the full PHI Learning Quiz App are available to institutions
                that adopt the book for teaching.
              </div>
            </div>
          </div>

          {/* Right: Quiz card */}
          <div className="flex-1">
            <div className="bg-white border border-[#c5cae9] rounded shadow-sm p-6 min-h-[480px] flex flex-col">

              {phase === "setup" && (
                <>
                  <h3 className="text-lg font-bold text-[#1a1a2e] mb-4">Generate a Literary Theory Quiz</h3>
                  <textarea
                    data-testid="input-topic"
                    className="w-full border border-gray-300 rounded px-4 py-3 text-sm resize-none focus:outline-none focus:border-[#1a237e] focus:ring-1 focus:ring-[#1a237e] transition-colors"
                    rows={4}
                    placeholder="Enter a literary theory topic (e.g. Structuralism, Postcolonialism, Deconstruction)"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  />

                  {/* Suggested topics */}
                  {!isLoadingTopics && topicsData?.topics && (
                    <div className="mt-3">
                      <p className="text-xs text-gray-500 mb-2">Suggested topics:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {topicsData.topics.map((t) => (
                          <button
                            key={t}
                            data-testid={`badge-topic-${t}`}
                            onClick={() => setTopic(t)}
                            className="text-xs px-2.5 py-1 border border-[#c5cae9] rounded bg-[#e8eaf6] text-[#1a237e] hover:bg-[#1a237e] hover:text-white transition-colors"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    data-testid="button-generate"
                    onClick={handleGenerate}
                    disabled={!topic.trim()}
                    className="mt-5 w-full bg-[#1a237e] text-white py-2.5 rounded font-semibold text-sm hover:bg-[#283593] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Generate Questions
                  </button>
                </>
              )}

              {phase === "generating" && (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-16 space-y-4">
                  <div className="w-14 h-14 border-4 border-[#1a237e] border-t-transparent rounded-full animate-spin" />
                  <p className="text-base font-semibold text-[#1a237e]">Generating questions...</p>
                  <p className="text-sm text-gray-500">Drafting quiz on "{topic}"</p>
                </div>
              )}

              {phase === "quiz" && quizResult && currentQuestion && (
                <div data-testid="quiz-area" className="flex flex-col flex-1 space-y-4">
                  {/* Progress */}
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Question {currentQuestionIdx + 1} of {quizResult.questions.length}</span>
                    <span className="font-medium text-[#1a237e]">{quizResult.topic}</span>
                  </div>
                  <div className="w-full h-1.5 bg-[#e8eaf6] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1a237e] rounded-full transition-all duration-300"
                      style={{ width: `${((currentQuestionIdx + 1) / quizResult.questions.length) * 100}%` }}
                    />
                  </div>

                  {/* Question */}
                  <p data-testid="text-question" className="text-base font-semibold text-[#1a1a2e] leading-relaxed pt-2">
                    {currentQuestion.question}
                  </p>

                  {/* Options */}
                  <ul data-testid="list-options" className="space-y-2">
                    {currentQuestion.options.map((opt, i) => {
                      const isSelected = currentSelectedOption === opt;
                      const isCorrect = isRevealed && opt === currentQuestion.answer;
                      const isWrong = isRevealed && isSelected && opt !== currentQuestion.answer;

                      let cls = "w-full text-left text-sm px-4 py-3 rounded border transition-all flex items-center gap-3 ";
                      if (isCorrect) cls += "border-green-600 bg-green-50 text-green-800 font-medium";
                      else if (isWrong) cls += "border-red-500 bg-red-50 text-red-700";
                      else if (isSelected && !isRevealed) cls += "border-[#1a237e] bg-[#e8eaf6] text-[#1a237e]";
                      else cls += "border-gray-200 bg-white text-gray-700 hover:border-[#9fa8da] hover:bg-[#f5f5ff]";
                      if (isRevealed && !isCorrect && !isWrong) cls += " opacity-50";

                      return (
                        <li key={i}>
                          <button
                            data-testid={`option-${i}`}
                            className={cls}
                            onClick={() => handleOptionSelect(opt)}
                            disabled={isRevealed}
                          >
                            <span className="font-semibold text-xs text-gray-400 shrink-0 w-5">
                              {String.fromCharCode(65 + i)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {isCorrect && <CheckCircle2 size={16} className="text-green-600 shrink-0" />}
                            {isWrong && <XCircle size={16} className="text-red-500 shrink-0" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Answer explanation */}
                  {isRevealed && (
                    <div className="bg-[#e8eaf6] border border-[#c5cae9] rounded p-4 text-sm text-gray-700 leading-relaxed animate-in fade-in duration-300">
                      <span className="font-semibold text-[#1a237e]">Answer: </span>
                      {currentQuestion.answer}
                      {currentQuestion.explanation && (
                        <p className="mt-1 text-gray-600">{currentQuestion.explanation}</p>
                      )}
                    </div>
                  )}

                  {/* Controls */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-auto">
                    <div className="flex gap-2">
                      <button
                        data-testid="button-show-answer"
                        onClick={handleReveal}
                        disabled={isRevealed || !currentSelectedOption}
                        className="px-4 py-1.5 border border-[#1a237e] text-[#1a237e] text-sm rounded hover:bg-[#e8eaf6] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Reveal Answer
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button
                        data-testid="button-prev"
                        onClick={handleBack}
                        disabled={currentQuestionIdx === 0}
                        className="px-3 py-1.5 border border-gray-300 text-sm rounded hover:border-[#1a237e] hover:text-[#1a237e] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                      >
                        <ChevronLeft size={15} /> Back
                      </button>
                      <button
                        data-testid="button-next"
                        onClick={handleNext}
                        className="px-3 py-1.5 bg-[#1a237e] text-white text-sm rounded hover:bg-[#283593] transition-colors flex items-center gap-1"
                      >
                        {currentQuestionIdx < quizResult.questions.length - 1 ? <>Next <ChevronRight size={15} /></> : "Finish"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {phase === "results" && quizResult && (
                <div data-testid="quiz-results" className="flex-1 flex flex-col items-center justify-center text-center py-8 space-y-5">
                  <div className="w-20 h-20 rounded-full bg-[#e8eaf6] border-4 border-[#1a237e] flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-[#1a237e]">{score}</span>
                    <span className="text-xs text-gray-500">/ {quizResult.questions.length}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[#1a1a2e]">Quiz Complete!</h3>
                    <p className="text-sm text-gray-500 mt-1">Topic: {quizResult.topic}</p>
                    <p className="text-sm text-gray-600 mt-3">
                      {score === quizResult.questions.length ? "Perfect score! Excellent knowledge." :
                        score >= quizResult.questions.length / 2 ? "Good work — solid understanding of the subject." :
                          "Keep studying — consider revisiting the key texts."}
                    </p>
                  </div>
                  <button
                    data-testid="button-restart"
                    onClick={handleRestart}
                    className="flex items-center gap-2 px-5 py-2 bg-[#1a237e] text-white text-sm rounded hover:bg-[#283593] transition-colors font-medium"
                  >
                    <RotateCcw size={15} /> Start New Quiz
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Download / Email section */}
        <div className="mt-6 bg-white border border-[#c5cae9] rounded shadow-sm p-6 relative">
          <span className="absolute -top-3 left-6 bg-[#1a237e] text-white text-xs font-bold px-3 py-0.5 rounded">
            FREE RESOURCE
          </span>
          <h3 className="text-lg font-bold text-[#1a1a2e] mb-2">Receive Quiz Questions</h3>
          <p className="text-sm text-gray-600 mb-1">Download the full set of quiz questions you just created.</p>
          <p className="text-sm text-gray-600 mb-1">
            After completing the quiz, enter your email below and we will send the questions directly to your inbox.
          </p>
          <p className="text-sm text-gray-500 italic mb-4">
            Institutions can unlock unlimited downloads without entering email ID when you place a bulk order for 74 Topics in Literary Theory!
          </p>
          {emailSent ? (
            <p className="text-sm text-green-700 font-medium flex items-center gap-2">
              <CheckCircle2 size={16} /> Questions sent — check your inbox!
            </p>
          ) : (
            <form onSubmit={handleEmailSubmit} className="flex gap-3 max-w-xl">
              <input
                data-testid="input-email-download"
                type="email"
                placeholder="Enter your email address"
                className="flex-1 border border-gray-300 rounded px-4 py-2 text-sm focus:outline-none focus:border-[#1a237e] focus:ring-1 focus:ring-[#1a237e]"
                value={downloadEmail}
                onChange={(e) => setDownloadEmail(e.target.value)}
                required
              />
              <button
                data-testid="button-email-questions"
                type="submit"
                className="bg-[#1a237e] text-white px-5 py-2 rounded text-sm font-semibold hover:bg-[#283593] transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <Mail size={15} /> Email Me the Questions
              </button>
            </form>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer id="about" className="bg-[#1a237e] text-white mt-8">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Left: About */}
          <div>
            <h4 className="font-bold text-base mb-3">PHI Learning</h4>
            <p className="text-sm text-blue-200 leading-relaxed mb-3">
              PHI Learning is one of India's leading academic publishers, producing high-quality textbooks and
              scholarly titles for universities, colleges, and professional institutions.
            </p>
            <p className="text-sm text-blue-200 leading-relaxed mb-3">
              For more than six decades, PHI Learning has published authoritative works across engineering,
              computer science, management, humanities, and social sciences.
            </p>
            <p className="text-sm text-blue-200">
              Explore our catalogue:{" "}
              <a href="https://www.phindia.com" target="_blank" rel="noopener noreferrer" className="text-white underline hover:text-blue-100">
                www.phindia.com
              </a>
            </p>
            <p className="text-sm text-blue-200 mt-1">
              This AI-powered quiz app has been developed by PHI Learning. Please contact us for any questions
              related to this app.
            </p>
          </div>

          {/* Right: Contact form */}
          <div id="contact">
            <h4 className="font-bold text-base mb-3">Contact Us</h4>
            <p className="text-sm text-blue-200 mb-4">How can we help? Send us a message and our team will be happy to assist.</p>
            <form onSubmit={handleContactSubmit} className="space-y-3">
              <input
                data-testid="input-contact-name"
                type="text"
                placeholder="Name"
                className="w-full bg-white/10 border border-white/20 rounded px-4 py-2 text-sm text-white placeholder-blue-300 focus:outline-none focus:border-white"
                value={contactForm.name}
                onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <input
                data-testid="input-contact-email"
                type="email"
                placeholder="Email"
                className="w-full bg-white/10 border border-white/20 rounded px-4 py-2 text-sm text-white placeholder-blue-300 focus:outline-none focus:border-white"
                value={contactForm.email}
                onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
              <textarea
                data-testid="input-contact-message"
                placeholder="Message"
                rows={3}
                className="w-full bg-white/10 border border-white/20 rounded px-4 py-2 text-sm text-white placeholder-blue-300 focus:outline-none focus:border-white resize-none"
                value={contactForm.message}
                onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                required
              />
              <button
                data-testid="button-send-message"
                type="submit"
                className="w-full bg-[#4fc3f7] text-[#1a237e] py-2 rounded font-semibold text-sm hover:bg-[#81d4fa] transition-colors flex items-center justify-center gap-2"
              >
                <Send size={14} /> Send Message
              </button>
            </form>
          </div>
        </div>
      </footer>
    </div>
  );
}
