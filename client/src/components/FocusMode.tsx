import { useState, useEffect, useRef } from "react";
import { X, Play, Pause, RotateCcw, Music, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Task } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface FocusModeProps {
  onClose: () => void;
  tasks: Task[];
}

const TIMER_PRESETS = {
  pomodoro: { label: "Pomodoro (25 min)", duration: 25 * 60 },
  short: { label: "Short Break (5 min)", duration: 5 * 60 },
  long: { label: "Long Break (15 min)", duration: 15 * 60 },
  custom30: { label: "30 minutes", duration: 30 * 60 },
  custom45: { label: "45 minutes", duration: 45 * 60 },
  custom60: { label: "1 hour", duration: 60 * 60 },
};

export function FocusMode({ onClose, tasks }: FocusModeProps) {
  const [selectedTask, setSelectedTask] = useState<string>("");
  const [timerPreset, setTimerPreset] = useState<keyof typeof TIMER_PRESETS>("pomodoro");
  const [timeLeft, setTimeLeft] = useState(TIMER_PRESETS.pomodoro.duration);
  const [isRunning, setIsRunning] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const incompleteTasks = tasks.filter(t => !t.completed);

  const createSessionMutation = useMutation({
    mutationFn: (data: { taskId: string | null; duration: number; musicEnabled: boolean }) =>
      apiRequest("/api/focus-sessions", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  });

  const completeSessionMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/api/focus-sessions/${id}/complete`, {
        method: "PATCH",
      }),
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            handleSessionComplete();
            playCompletionSound();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  useEffect(() => {
    if (musicEnabled && isRunning) {
      playFocusMusic();
    } else {
      stopFocusMusic();
    }

    return () => stopFocusMusic();
  }, [musicEnabled, isRunning]);

  const handleStart = async () => {
    if (!isRunning && !sessionId) {
      const session = await createSessionMutation.mutateAsync({
        taskId: selectedTask && selectedTask !== "none" ? selectedTask : null,
        duration: TIMER_PRESETS[timerPreset].duration,
        musicEnabled,
      });
      setSessionId(session.id);
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_PRESETS[timerPreset].duration);
    setSessionId(null);
  };

  const handleSessionComplete = async () => {
    if (sessionId) {
      await completeSessionMutation.mutateAsync(sessionId);
      setSessionId(null);
    }
  };

  const handlePresetChange = (preset: keyof typeof TIMER_PRESETS) => {
    setTimerPreset(preset);
    setTimeLeft(TIMER_PRESETS[preset].duration);
    setIsRunning(false);
    setSessionId(null);
  };

  const playFocusMusic = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.volume = 0.3;
      
      const frequencies = [261.63, 293.66, 329.63, 349.23, 392.00];
      const audioContext = new AudioContext();
      const destination = audioContext.createMediaStreamDestination();
      
      frequencies.forEach((freq, i) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.value = freq;
        gainNode.gain.value = 0.05 / frequencies.length;
        
        oscillator.connect(gainNode);
        gainNode.connect(destination);
        
        setTimeout(() => oscillator.start(), i * 200);
      });
      
      audioRef.current.srcObject = destination.stream;
    }
    
    audioRef.current.play().catch(e => console.log("Audio play failed:", e));
  };

  const stopFocusMusic = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const playCompletionSound = () => {
    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 523.25;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((TIMER_PRESETS[timerPreset].duration - timeLeft) / TIMER_PRESETS[timerPreset].duration) * 100;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="focus-mode-overlay">
      <Card className="w-full max-w-2xl p-8 bg-white dark:bg-zinc-900 shadow-2xl">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white">Focus Mode</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-focus"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 block">
              Task (Optional)
            </label>
            <Select value={selectedTask} onValueChange={setSelectedTask} disabled={isRunning}>
              <SelectTrigger data-testid="select-focus-task">
                <SelectValue placeholder="Select a task to focus on" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No specific task</SelectItem>
                {incompleteTasks.map(task => (
                  <SelectItem key={task.id} value={task.id}>
                    {task.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2 block">
              Timer Preset
            </label>
            <Select 
              value={timerPreset} 
              onValueChange={(val) => handlePresetChange(val as keyof typeof TIMER_PRESETS)}
              disabled={isRunning}
            >
              <SelectTrigger data-testid="select-timer-preset">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TIMER_PRESETS).map(([key, { label }]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col items-center py-8">
            <div className="relative w-64 h-64 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-zinc-200 dark:text-zinc-800"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 120}`}
                  strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                  className="text-blue-500 transition-all duration-1000"
                  strokeLinecap="round"
                />
              </svg>
              <div className="text-center">
                <div 
                  className="text-6xl font-mono font-bold text-zinc-900 dark:text-white"
                  data-testid="text-timer-display"
                >
                  {formatTime(timeLeft)}
                </div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
                  {timeLeft === 0 ? "Complete!" : isRunning ? "Focusing..." : "Ready to start"}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            {!isRunning ? (
              <Button
                size="lg"
                onClick={handleStart}
                disabled={timeLeft === 0}
                className="px-8"
                data-testid="button-start-focus"
              >
                <Play className="w-5 h-5 mr-2" />
                Start
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={handlePause}
                variant="secondary"
                className="px-8"
                data-testid="button-pause-focus"
              >
                <Pause className="w-5 h-5 mr-2" />
                Pause
              </Button>
            )}
            
            <Button
              size="lg"
              onClick={handleReset}
              variant="outline"
              data-testid="button-reset-focus"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Reset
            </Button>

            <Button
              size="lg"
              onClick={() => setMusicEnabled(!musicEnabled)}
              variant={musicEnabled ? "default" : "outline"}
              data-testid="button-toggle-music"
            >
              {musicEnabled ? (
                <>
                  <Music className="w-5 h-5 mr-2" />
                  Music On
                </>
              ) : (
                <>
                  <MicOff className="w-5 h-5 mr-2" />
                  Music Off
                </>
              )}
            </Button>
          </div>

          <div className="text-center text-sm text-zinc-500 dark:text-zinc-400">
            <p>Stay focused and avoid distractions. You've got this!</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
