'use client';

import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import {
  FaBullseye,
  FaRocket,
  FaTrophy,
  FaBolt,
  FaGamepad,
  FaStar,
  FaFire,
  FaGem,
  FaPlay,
  FaDownload,
  FaCog,
  FaFlask,
  FaPalette,
  FaUsers,
  FaBriefcase,
  FaClipboardList,
  FaSpinner,
  FaTimes,
  FaCheck,
  FaCrown,
  FaShieldAlt,
  FaMedal
} from 'react-icons/fa';

interface Question {
  id: number;
  question_text: string;
  question_type: string;
  options: Array<{
    value: string;
    text: string;
  }>;
}

interface Response {
  questionId: number;
  answer: string;
  ratings?: Record<string, number>; // For 5-point rating scale
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export default function VocationalTest() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState<Response[]>([]);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substring(2)}`);
  const [isLoading, setIsLoading] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const [results, setResults] = useState<Record<string, number>>({});
  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'complete'>('lobby');
  const [playerLevel, setPlayerLevel] = useState(1);
  const [xpPoints, setXpPoints] = useState(0);
  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: 'starter', title: 'Explorador', description: 'Iniciaste tu aventura vocacional', icon: 'target', unlocked: false },
    { id: 'half_way', title: 'Aventurero', description: 'Completaste la mitad del test', icon: 'rocket', unlocked: false },
    { id: 'completionist', title: 'Maestro', description: 'Completaste todas las misiones', icon: 'trophy', unlocked: false }
  ]);
  const [showFeedback, setShowFeedback] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  // Icon mapping function
  const getIcon = (iconName: string, className = "w-6 h-6") => {
    const iconMap: { [key: string]: React.ReactElement } = {
      target: <FaBullseye className={className} />,
      rocket: <FaRocket className={className} />,
      trophy: <FaTrophy className={className} />,
      bolt: <FaBolt className={className} />,
      gamepad: <FaGamepad className={className} />,
      star: <FaStar className={className} />,
      fire: <FaFire className={className} />,
      gem: <FaGem className={className} />,
      play: <FaPlay className={className} />,
      download: <FaDownload className={className} />,
      cog: <FaCog className={className} />,
      flask: <FaFlask className={className} />,
      palette: <FaPalette className={className} />,
      users: <FaUsers className={className} />,
      briefcase: <FaBriefcase className={className} />,
      clipboard: <FaClipboardList className={className} />,
      spinner: <FaSpinner className={className} />,
      times: <FaTimes className={className} />,
      check: <FaCheck className={className} />,
      crown: <FaCrown className={className} />,
      shield: <FaShieldAlt className={className} />,
      medal: <FaMedal className={className} />
    };
    return iconMap[iconName] || <FaStar className={className} />;
  };

  useEffect(() => {
    initializeDatabase();
    fetchQuestions();
  }, []);

  const initializeDatabase = async () => {
    try {
      await fetch('/api/init-db', { method: 'POST' });
    } catch (error) {
      console.error('Failed to initialize database:', error);
    }
  };

  const fetchQuestions = async () => {
    try {
      const response = await fetch('/api/questions');
      const data = await response.json();

      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
      } else {
        // Fallback questions if database fails
        console.log('Using fallback questions');
        setQuestions([
          {
            id: 1,
            question_text: '¿Qué tipo de actividades prefieres realizar en tu tiempo libre?',
            question_type: 'rating',
            options: [
              { value: 'realistic', text: 'Actividades prácticas como reparar, construir o trabajar al aire libre' },
              { value: 'investigative', text: 'Resolver problemas complejos, investigar o experimentar' },
              { value: 'artistic', text: 'Actividades creativas como dibujar, escribir o tocar música' }
            ]
          },
          {
            id: 2,
            question_text: '¿En cuál de estas áreas te sientes más competente?',
            question_type: 'rating',
            options: [
              { value: 'realistic', text: 'Habilidades técnicas y manuales' },
              { value: 'investigative', text: 'Análisis y pensamiento crítico' },
              { value: 'artistic', text: 'Creatividad e imaginación' }
            ]
          },
          {
            id: 3,
            question_text: '¿Qué tipo de ambiente de trabajo prefieres?',
            question_type: 'rating',
            options: [
              { value: 'realistic', text: 'Lugares donde pueda trabajar con herramientas y máquinas' },
              { value: 'investigative', text: 'Laboratorios o lugares donde pueda investigar' },
              { value: 'artistic', text: 'Espacios creativos y con libertad de expresión' }
            ]
          }
        ]);
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to fetch questions:', error);
      // Use fallback questions in case of error
      console.log('Using fallback questions due to error');
      setQuestions([
        {
          id: 1,
          question_text: '¿Qué tipo de actividades prefieres realizar en tu tiempo libre?',
          question_type: 'rating',
          options: [
            { value: 'realistic', text: 'Actividades prácticas como reparar, construir o trabajar al aire libre' },
            { value: 'investigative', text: 'Resolver problemas complejos, investigar o experimentar' },
            { value: 'artistic', text: 'Actividades creativas como dibujar, escribir o tocar música' }
          ]
        },
        {
          id: 2,
          question_text: '¿En cuál de estas áreas te sientes más competente?',
          question_type: 'rating',
          options: [
            { value: 'realistic', text: 'Habilidades técnicas y manuales' },
            { value: 'investigative', text: 'Análisis y pensamiento crítico' },
            { value: 'artistic', text: 'Creatividad e imaginación' }
          ]
        },
        {
          id: 3,
          question_text: '¿Qué tipo de ambiente de trabajo prefieres?',
          question_type: 'rating',
          options: [
            { value: 'realistic', text: 'Lugares donde pueda trabajar con herramientas y máquinas' },
            { value: 'investigative', text: 'Laboratorios o lugares donde pueda investigar' },
            { value: 'artistic', text: 'Espacios creativos y con libertad de expresión' }
          ]
        }
      ]);
      setIsLoading(false);
    }
  };

  const saveResponse = async (questionId: number, answer: string, ratings?: Record<string, number>) => {
    try {
      await fetch('/api/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          questionId,
          answer: ratings ? JSON.stringify(ratings) : answer
        }),
      });
    } catch (error) {
      console.error('Failed to save response:', error);
    }
  };

  const startGame = () => {
    setGameState('playing');
    unlockAchievement('starter');
  };

  const unlockAchievement = (achievementId: string) => {
    setAchievements(prev => prev.map(achievement =>
      achievement.id === achievementId
        ? { ...achievement, unlocked: true }
        : achievement
    ));

    // Show confetti effect
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  };

  const gainXP = (points: number) => {
    setXpPoints(prev => {
      const newXP = prev + points;
      const newLevel = Math.floor(newXP / 100) + 1;
      if (newLevel > playerLevel) {
        setPlayerLevel(newLevel);
      }
      return newXP;
    });
  };

  const showAnswerFeedback = (message: string) => {
    setShowFeedback(message);
    setTimeout(() => setShowFeedback(''), 2000);
  };

  const [currentRatings, setCurrentRatings] = useState<Record<string, number>>({});

  const handleRatingChange = (optionValue: string, rating: number) => {
    setCurrentRatings(prev => ({
      ...prev,
      [optionValue]: rating
    }));
  };

  const handleRatingSubmit = async () => {
    const currentQuestion = questions[currentQuestionIndex];
    const questionId = currentQuestion.id;

    // Check if all options are rated
    const allRated = currentQuestion.options.every(opt => currentRatings[opt.value] !== undefined);
    if (!allRated) {
      showAnswerFeedback('¡Por favor califica todas las opciones!');
      return;
    }

    // Update local responses
    const newResponses = [...responses];
    const existingResponseIndex = newResponses.findIndex(r => r.questionId === questionId);

    if (existingResponseIndex >= 0) {
      newResponses[existingResponseIndex].ratings = currentRatings;
    } else {
      newResponses.push({ questionId, answer: '', ratings: currentRatings });
    }

    setResponses(newResponses);

    // Show feedback and gain XP
    const feedbackMessages = ['¡Excelente!', '¡Muy bien!', '¡Perfecto!', '¡Increíble!'];
    showAnswerFeedback(feedbackMessages[Math.floor(Math.random() * feedbackMessages.length)]);
    const totalRating = Object.values(currentRatings).reduce((a, b) => a + b, 0);
    gainXP(totalRating * 5); // 5 XP per rating point

    // Auto-save to database
    await saveResponse(questionId, '', currentRatings);

    // Check for half-way achievement
    if (currentQuestionIndex === Math.floor(questions.length / 2)) {
      unlockAchievement('half_way');
    }

    // Move to next question or complete test
    setTimeout(() => {
      setCurrentRatings({}); // Reset ratings for next question
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        completeTest(newResponses);
      }
    }, 1500);
  };

  const completeTest = (finalResponses: Response[]) => {
    // Calculate RIASEC results (only 3 types) - sum up ratings
    const riasecCounts: Record<string, number> = {
      realistic: 0,
      investigative: 0,
      artistic: 0
    };

    finalResponses.forEach(response => {
      if (response.ratings) {
        // Sum ratings for each type
        Object.entries(response.ratings).forEach(([type, rating]) => {
          if (riasecCounts.hasOwnProperty(type)) {
            riasecCounts[type] += rating;
          }
        });
      }
    });

    setResults(riasecCounts);
    setGameState('complete');
    setIsComplete(true);

    // Final achievement and XP boost
    unlockAchievement('completionist');
    gainXP(100);
  };

  const generatePDF = () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(20);
    doc.text('Reporte de Orientación Vocacional', 20, 30);

    // Session info
    doc.setFontSize(12);
    doc.text(`ID de Sesión: ${sessionId}`, 20, 50);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 20, 60);

    // Results section
    doc.setFontSize(16);
    doc.text('Resultados del Test RIASEC:', 20, 80);

    let yPos = 100;
    const riasecLabels: Record<string, string> = {
      realistic: 'Realista (R)',
      investigative: 'Investigativo (I)',
      artistic: 'Artístico (A)'
    };

    // Sort by score descending
    const filteredResults = Object.entries(results)
      .sort(([,a], [,b]) => b - a); // Sort by score descending

    doc.setFontSize(12);
    doc.text(`Número de preguntas respondidas: ${filteredResults.length}`, 20, yPos);
    yPos += 20;

    filteredResults.forEach(([key, value]) => {
      doc.setFontSize(12);
      doc.text(`${riasecLabels[key]}: ${value} puntos`, 20, yPos);
      yPos += 15;
    });

    // Find dominant type from filtered results
    const dominantType = filteredResults.length > 0 ? filteredResults[0][0] : 'realistic';

    doc.setFontSize(14);
    doc.text(`Tipo Dominante: ${riasecLabels[dominantType]}`, 20, yPos + 20);

    // Recommendations
    const recommendations: Record<string, string> = {
      realistic: 'Carreras recomendadas: Ingeniería, Arquitectura, Medicina Veterinaria',
      investigative: 'Carreras recomendadas: Ciencias, Investigación, Medicina',
      artistic: 'Carreras recomendadas: Artes, Diseño, Literatura, Música'
    };

    doc.setFontSize(12);
    doc.text('Recomendación:', 20, yPos + 40);
    doc.text(recommendations[dominantType], 20, yPos + 55);

    // Save PDF
    doc.save(`reporte_vocacional_${sessionId}.pdf`);
  };

  // Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f15_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f15_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

        {/* Floating particles */}
        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce opacity-20"
              style={{
                left: `${(i * 12) + 10}%`,
                top: `${(i % 2) * 50 + 20}%`,
                animationDelay: `${i * 0.2}s`,
                animationDuration: '3s'
              }}
            >
              {i % 4 === 0 && <FaStar className="text-2xl text-yellow-400" />}
              {i % 4 === 1 && <FaRocket className="text-2xl text-cyan-400" />}
              {i % 4 === 2 && <FaGem className="text-2xl text-purple-400" />}
              {i % 4 === 3 && <FaBolt className="text-2xl text-orange-400" />}
            </div>
          ))}
        </div>

        <div className="relative z-10 text-center slide-up">
          <div className="glass-dark rounded-3xl p-12 shadow-2xl border border-cyan-400/30 max-w-md">
            {/* Spinner with glow effect */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-cyan-400 rounded-full blur-xl opacity-50 pulse-glow"></div>
                <div className="relative p-6 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-full">
                  <FaSpinner className="animate-spin h-12 w-12 text-white" />
                </div>
              </div>
            </div>

            {/* Loading text */}
            <h2 className="text-3xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text mb-4">
              Iniciando Sistema
            </h2>
            <p className="text-xl text-cyan-100 mb-6">
              Cargando tu aventura vocacional...
            </p>

            {/* Progress bar */}
            <div className="w-full bg-slate-700/50 rounded-full h-2 mb-4 overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-full animate-pulse shimmer"></div>
            </div>

            {/* Loading icons */}
            <div className="flex justify-center items-center space-x-4 text-cyan-300">
              <FaBolt className="text-xl animate-pulse" style={{animationDelay: '0s'}} />
              <FaRocket className="text-xl animate-pulse" style={{animationDelay: '0.2s'}} />
              <FaTrophy className="text-xl animate-pulse" style={{animationDelay: '0.4s'}} />
              <FaGamepad className="text-xl animate-pulse" style={{animationDelay: '0.6s'}} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Lobby Screen
  if (gameState === 'lobby') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        {/* Animated background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f15_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f15_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

        {/* Floating orbs */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 opacity-20 float">
            <FaGamepad className="text-6xl text-purple-400" />
          </div>
          <div className="absolute top-40 right-20 opacity-30 float" style={{animationDelay: '1s'}}>
            <FaStar className="text-4xl text-yellow-400" />
          </div>
          <div className="absolute bottom-20 left-20 opacity-25 float" style={{animationDelay: '0.5s'}}>
            <FaRocket className="text-5xl text-cyan-400" />
          </div>
          <div className="absolute bottom-40 right-10 opacity-20 float" style={{animationDelay: '1.5s'}}>
            <FaGem className="text-3xl text-purple-400" />
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen p-8">
          <div className="max-w-3xl mx-auto text-center slide-up">
            <div className="glass-dark rounded-3xl p-10 shadow-2xl border border-purple-500/20">
              <div className="flex items-center justify-center space-x-4 mb-6">
                <div className="p-4 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-2xl pulse-glow">
                  <FaBullseye className="text-5xl text-white" />
                </div>
                <h1 className="text-7xl font-black neon-text text-white tracking-tight">
                  MISIÓN<br/>VOCACIONAL
                </h1>
              </div>

              <div className="flex items-center justify-center space-x-2 text-xl text-cyan-100 mb-10">
                <span className="text-2xl">¡Bienvenido, Explorador!</span>
                <FaRocket className="text-yellow-400 text-2xl" />
              </div>

              <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 rounded-2xl p-8 mb-10 border border-purple-400/20 backdrop-blur-sm">
                <div className="flex items-center justify-center space-x-3 mb-6">
                  <div className="w-1 h-8 bg-gradient-to-b from-yellow-400 to-orange-500 rounded-full"></div>
                  <h2 className="text-3xl font-bold text-yellow-400">OBJETIVOS DE LA MISIÓN</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center p-4 bg-black/20 rounded-xl border border-green-500/20 hover:border-green-500/40 transition-all">
                    <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl mr-4">
                      <FaBullseye className="text-2xl text-white" />
                    </div>
                    <span className="text-green-200 text-lg">Completa 3 desafíos vocacionales</span>
                  </div>
                  <div className="flex items-center p-4 bg-black/20 rounded-xl border border-blue-500/20 hover:border-blue-500/40 transition-all">
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl mr-4">
                      <FaBolt className="text-2xl text-white" />
                    </div>
                    <span className="text-blue-200 text-lg">Gana XP por cada respuesta</span>
                  </div>
                  <div className="flex items-center p-4 bg-black/20 rounded-xl border border-purple-500/20 hover:border-purple-500/40 transition-all">
                    <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl mr-4">
                      <FaTrophy className="text-2xl text-white" />
                    </div>
                    <span className="text-purple-200 text-lg">Desbloquea logros especiales</span>
                  </div>
                  <div className="flex items-center p-4 bg-black/20 rounded-xl border border-orange-500/20 hover:border-orange-500/40 transition-all">
                    <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl mr-4">
                      <FaClipboardList className="text-2xl text-white" />
                    </div>
                    <span className="text-orange-200 text-lg">Descubre tu perfil RIASEC</span>
                  </div>
                </div>
              </div>

              <button
                onClick={startGame}
                className="group relative bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-600 hover:from-cyan-400 hover:via-purple-500 hover:to-pink-500 text-white font-bold py-5 px-10 rounded-2xl text-2xl transition-all duration-300 transform hover:scale-105 shadow-2xl border border-white/20 flex items-center justify-center space-x-4 mx-auto overflow-hidden"
              >
                <div className="absolute inset-0 shimmer"></div>
                <FaRocket className="text-3xl relative z-10 group-hover:rotate-12 transition-transform" />
                <span className="relative z-10">INICIAR AVENTURA</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Achievement Unlock Screen (Final Results)
  if (gameState === 'complete') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="confetti-animation">
              {Array.from({ length: 50 }).map((_, i) => {
                const icons = [FaStar, FaTrophy, FaGem, FaCrown, FaMedal];
                const IconComponent = icons[Math.floor(Math.random() * icons.length)];
                const colors = ['text-yellow-400', 'text-purple-400', 'text-cyan-400', 'text-green-400', 'text-orange-400'];
                const color = colors[Math.floor(Math.random() * colors.length)];

                return (
                  <div
                    key={i}
                    className={`absolute animate-bounce text-2xl ${color}`}
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 2}s`,
                    }}
                  >
                    <IconComponent />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="relative z-10 p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-black/30 backdrop-blur-lg rounded-2xl p-8 border border-yellow-400/50 shadow-2xl">
              <div className="text-center mb-8">
                <div className="flex items-center justify-center space-x-4 mb-4">
                  <FaTrophy className="text-5xl text-yellow-400" />
                  <h1 className="text-5xl font-bold text-transparent bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text">
                    ¡MISIÓN COMPLETADA!
                  </h1>
                </div>
                <div className="flex items-center justify-center space-x-2 text-2xl text-green-400 mb-4">
                  <span>¡Logro desbloqueado! Tu perfil está listo</span>
                  <FaBullseye className="text-cyan-400" />
                </div>

                {/* Player Stats */}
                <div className="flex justify-center space-x-8 mb-6">
                  <div className="bg-purple-800/50 rounded-lg p-4 border border-purple-400/30">
                    <div className="text-purple-300 text-sm">NIVEL</div>
                    <div className="text-3xl font-bold text-white">{playerLevel}</div>
                  </div>
                  <div className="bg-blue-800/50 rounded-lg p-4 border border-blue-400/30">
                    <div className="text-blue-300 text-sm">XP TOTAL</div>
                    <div className="text-3xl font-bold text-white">{xpPoints}</div>
                  </div>
                </div>
              </div>

              {/* Achievements */}
              <div className="mb-10">
                <div className="flex items-center justify-center space-x-3 mb-6">
                  <div className="w-1 h-10 bg-gradient-to-b from-yellow-400 to-orange-500 rounded-full"></div>
                  <FaMedal className="text-3xl text-yellow-400" />
                  <h2 className="text-4xl font-bold text-transparent bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text">LOGROS DESBLOQUEADOS</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {achievements.map((achievement, index) => (
                    <div
                      key={achievement.id}
                      className={`group relative p-6 rounded-2xl border-2 transition-all duration-300 slide-up ${
                        achievement.unlocked
                          ? 'bg-gradient-to-br from-yellow-900/60 to-orange-900/60 border-yellow-400/60 shadow-2xl transform hover:scale-105'
                          : 'bg-gradient-to-br from-gray-800/40 to-gray-900/40 border-gray-600/30'
                      }`}
                      style={{animationDelay: `${index * 0.1}s`}}
                    >
                      {achievement.unlocked && (
                        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-yellow-400/10 via-orange-400/10 to-yellow-400/10 animate-pulse"></div>
                      )}
                      <div className="relative text-center">
                        <div className={`inline-flex justify-center items-center mb-4 p-4 rounded-2xl shadow-lg transition-all ${
                          achievement.unlocked
                            ? 'bg-gradient-to-br from-yellow-500 to-orange-600 pulse-glow'
                            : 'bg-gradient-to-br from-gray-700 to-gray-800'
                        }`}>
                          {getIcon(achievement.icon, `w-10 h-10 ${achievement.unlocked ? 'text-white' : 'text-gray-500'}`)}
                        </div>
                        <div className={`font-bold text-lg mb-2 ${achievement.unlocked ? 'text-yellow-100' : 'text-gray-500'}`}>
                          {achievement.title}
                        </div>
                        <div className={`text-sm ${achievement.unlocked ? 'text-yellow-200' : 'text-gray-600'}`}>
                          {achievement.description}
                        </div>
                        {achievement.unlocked && (
                          <div className="mt-3 inline-flex items-center space-x-2 bg-yellow-500/20 border border-yellow-400/40 rounded-full px-3 py-1">
                            <FaCheck className="w-3 h-3 text-yellow-300" />
                            <span className="text-xs text-yellow-200 font-bold">COMPLETADO</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RIASEC Results */}
              <div className="mb-10">
                <div className="flex items-center justify-center space-x-3 mb-8">
                  <div className="w-1 h-10 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></div>
                  <FaClipboardList className="text-3xl text-cyan-400" />
                  <h2 className="text-4xl font-bold text-transparent bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text">TU PERFIL VOCACIONAL</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries(results)
                    .sort(([,a], [,b]) => b - a)
                    .map(([type, score], index) => {
                    const labels: Record<string, { text: string; icon: string; color: string }> = {
                      realistic: { text: 'Realista', icon: 'cog', color: 'from-blue-500 to-cyan-500' },
                      investigative: { text: 'Investigativo', icon: 'flask', color: 'from-purple-500 to-pink-500' },
                      artistic: { text: 'Artístico', icon: 'palette', color: 'from-pink-500 to-rose-500' }
                    };
                    const maxScore = Math.max(...Object.values(results));
                    const isHighest = score === maxScore;
                    const percentage = (score / questions.length) * 100;

                    return (
                      <div
                        key={type}
                        className={`group relative p-6 rounded-2xl border-2 transition-all duration-300 slide-up ${
                          isHighest
                            ? 'bg-gradient-to-br from-green-900/60 to-emerald-900/60 border-green-400/60 transform scale-105 shadow-2xl'
                            : 'bg-gradient-to-br from-slate-800/60 to-slate-900/60 border-slate-600/40 hover:border-cyan-500/40'
                        }`}
                        style={{animationDelay: `${index * 0.1}s`}}
                      >
                        {isHighest && (
                          <div className="absolute -top-3 -right-3 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full p-2 shadow-lg pulse-glow">
                            <FaCrown className="w-5 h-5 text-white" />
                          </div>
                        )}
                        <div className="text-center">
                          <div className={`inline-flex justify-center items-center mb-4 p-4 bg-gradient-to-br ${labels[type].color} rounded-2xl shadow-lg`}>
                            {getIcon(labels[type].icon, "w-8 h-8 text-white")}
                          </div>
                          <div className={`text-xl font-bold mb-2 ${isHighest ? 'text-green-200' : 'text-white'}`}>
                            {labels[type].text}
                          </div>
                          <div className={`text-4xl font-black mb-3 ${isHighest ? 'text-green-300' : 'text-cyan-300'}`}>
                            {score}
                          </div>
                          {/* Progress bar */}
                          <div className="w-full bg-slate-700/50 rounded-full h-2 mb-2">
                            <div
                              className={`h-2 rounded-full bg-gradient-to-r ${labels[type].color} progress-animate`}
                              style={{width: `${percentage}%`}}
                            ></div>
                          </div>
                          <div className="text-sm text-gray-400">{percentage.toFixed(0)}% del total</div>
                          {isHighest && (
                            <div className="mt-3 inline-flex items-center space-x-2 bg-green-500/20 border border-green-400/30 rounded-full px-3 py-1">
                              <FaStar className="w-3 h-3 text-yellow-400" />
                              <span className="text-xs text-green-200 font-bold">¡TU FORTALEZA!</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="text-center">
                <button
                  onClick={generatePDF}
                  className="group relative bg-gradient-to-r from-green-500 via-emerald-600 to-cyan-600 hover:from-green-400 hover:via-emerald-500 hover:to-cyan-500 text-white font-bold py-5 px-10 rounded-2xl text-2xl transition-all duration-300 transform hover:scale-105 shadow-2xl border border-white/20 inline-flex items-center justify-center space-x-4 overflow-hidden"
                >
                  <div className="absolute inset-0 shimmer"></div>
                  <div className="relative z-10 p-3 bg-white/20 rounded-xl group-hover:rotate-12 transition-transform">
                    <FaDownload className="text-2xl" />
                  </div>
                  <span className="relative z-10">DESCARGAR CERTIFICADO</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Check if questions are loaded and current question exists
  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f15_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f15_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

        <div className="relative z-10 slide-up">
          <div className="glass-dark rounded-3xl p-10 shadow-2xl border border-cyan-400/30">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-2xl pulse-glow">
                <FaSpinner className="animate-spin h-8 w-8 text-white" />
              </div>
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <FaBolt className="text-2xl text-yellow-400" />
                  <span className="text-2xl font-bold text-white">Cargando misiones...</span>
                </div>
                <div className="text-cyan-200">Preparando desafíos vocacionales</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
        <div className="text-xl text-red-400 bg-black/30 backdrop-blur-sm p-8 rounded-xl border border-red-400 shadow-2xl">
          <div className="flex items-center space-x-3">
            <FaTimes className="text-red-400" />
            <span>Error al cargar la misión</span>
          </div>
        </div>
      </div>
    );
  }

  // Mission/Gameplay Screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 opacity-20 animate-pulse">
          <FaBolt className="text-3xl text-yellow-400" />
        </div>
        <div className="absolute top-32 right-16 opacity-30 animate-bounce">
          <FaBullseye className="text-2xl text-cyan-400" />
        </div>
        <div className="absolute bottom-32 left-16 opacity-25 animate-pulse">
          <FaRocket className="text-4xl text-purple-400" />
        </div>
        <div className="absolute bottom-10 right-10 opacity-20 animate-bounce">
          <FaStar className="text-2xl text-yellow-400" />
        </div>
      </div>

      {/* Feedback Animation */}
      {showFeedback && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
          <div className="text-4xl font-bold text-yellow-400 animate-bounce bg-black/50 backdrop-blur-sm px-6 py-3 rounded-xl border border-yellow-400/50">
            {showFeedback}
          </div>
        </div>
      )}

      <div className="relative z-10 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Gamer HUD */}
          <div className="bg-black/30 backdrop-blur-lg rounded-xl p-4 mb-6 border border-cyan-400/50">
            <div className="flex justify-between items-center">
              {/* Player Stats */}
              <div className="flex space-x-6">
                <div className="flex items-center space-x-2">
                  <span className="text-purple-300 text-sm">NIVEL</span>
                  <span className="text-2xl font-bold text-white">{playerLevel}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-300 text-sm">XP</span>
                  <span className="text-xl font-bold text-yellow-400">{xpPoints}</span>
                </div>
              </div>

              {/* Mission Progress */}
              <div className="text-center">
                <div className="text-cyan-300 text-sm mb-1">MISIÓN {currentQuestionIndex + 1}/{questions.length}</div>
                <div className="w-48 bg-gray-700 rounded-full h-3 border border-cyan-400/30">
                  <div
                    className="bg-gradient-to-r from-cyan-400 to-purple-500 h-3 rounded-full transition-all duration-500 relative overflow-hidden"
                    style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                  </div>
                </div>
              </div>

              {/* Achievements Indicator */}
              <div className="flex space-x-2">
                {achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`transition-all ${
                      achievement.unlocked ? 'opacity-100 animate-pulse' : 'opacity-30'
                    }`}
                  >
                    {getIcon(achievement.icon, "w-6 h-6")}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mission Card */}
          <div className="glass-dark rounded-3xl p-10 shadow-2xl border border-purple-500/30 slide-up">
            <div className="text-center mb-8">
              <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white font-bold px-6 py-3 rounded-full text-base mb-6 shadow-lg">
                <FaBullseye className="text-xl" />
                <span>MISIÓN {currentQuestionIndex + 1} / {questions.length}: DESCUBRIMIENTO VOCACIONAL</span>
              </div>

              <h2 className="text-4xl font-bold text-white mb-6 leading-tight px-4">
                {currentQuestion.question_text}
              </h2>

              <div className="inline-flex items-center space-x-3 bg-gradient-to-r from-blue-900/40 to-purple-900/40 px-6 py-3 rounded-full border border-cyan-400/30">
                <span className="text-cyan-200 text-lg">Califica cada opción de 1 a 5 estrellas</span>
                <FaBolt className="text-yellow-400 text-xl" />
              </div>
            </div>

            <div className="space-y-6 max-w-4xl mx-auto">
              {currentQuestion.options.map((option, index) => {
                const currentRating = currentRatings[option.value] || 0;
                return (
                  <div
                    key={index}
                    className="group relative p-6 bg-gradient-to-br from-slate-800/60 to-slate-900/60 border-2 border-slate-600/40 rounded-2xl hover:border-purple-400/60 transition-all duration-300 shadow-xl"
                  >
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="flex-shrink-0 bg-gradient-to-br from-cyan-500 to-purple-600 text-white font-bold w-12 h-12 rounded-xl flex items-center justify-center text-lg shadow-lg">
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="text-white text-lg font-medium leading-relaxed">
                          {option.text}
                        </span>
                      </div>

                      {/* 5-star rating */}
                      <div className="flex items-center space-x-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => handleRatingChange(option.value, star)}
                            disabled={!!showFeedback}
                            className={`text-3xl transition-all duration-200 transform hover:scale-125 disabled:cursor-not-allowed ${
                              star <= currentRating
                                ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]'
                                : 'text-gray-600 hover:text-yellow-300'
                            }`}
                          >
                            <FaStar />
                          </button>
                        ))}
                        <span className="ml-3 text-2xl font-bold text-cyan-300 min-w-[2rem]">
                          {currentRating > 0 ? currentRating : '-'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Submit button */}
            <div className="text-center mt-8">
              <button
                onClick={handleRatingSubmit}
                disabled={!!showFeedback}
                className="group relative bg-gradient-to-r from-green-500 via-emerald-600 to-cyan-600 hover:from-green-400 hover:via-emerald-500 hover:to-cyan-500 text-white font-bold py-4 px-12 rounded-2xl text-xl transition-all duration-300 transform hover:scale-105 shadow-2xl border border-white/20 inline-flex items-center justify-center space-x-4 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
              >
                <div className="absolute inset-0 shimmer"></div>
                <FaCheck className="text-2xl relative z-10" />
                <span className="relative z-10">CONTINUAR MISIÓN</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}