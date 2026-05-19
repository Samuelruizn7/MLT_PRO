import { useState, useEffect } from 'react'
import { useStudyStore } from '../../store/useStudyStore'
import { Button } from '../ui/Button'

export function ActiveSession({ subject, mode, onFinish }) {
  const [seconds, setSeconds] = useState(mode === 'pomodoro' ? 25 * 60 : 0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isCancelled, setIsCancelled] = useState(false)

  // Handle visibility change (Strict Cancellation)
  useEffect(() => {
    const handleCancel = () => {
      console.log('CANCELLING SESSION DUE TO VISIBILITY/FOCUS LOSS');
      setIsCancelled(true);
      onFinish({ cancelled: true });
    };

    const handleVisibilityChange = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        handleCancel();
      }
    };

    // Add event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleCancel);
    window.addEventListener('pagehide', handleCancel);
    
    // Check immediately in case it was hidden while mounting
    if (document.hidden || document.visibilityState === 'hidden') {
      handleCancel();
    }

    // Fallback: Interval polling to guarantee it catches hidden state
    // even if browser throttles/pauses background events
    const visibilityCheckInterval = setInterval(() => {
      if (document.hidden || document.visibilityState === 'hidden') {
        handleCancel();
      }
    }, 500);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleCancel);
      window.removeEventListener('pagehide', handleCancel);
      clearInterval(visibilityCheckInterval);
    };
  }, [onFinish]);

  if (isCancelled) return null;

  // Timer logic
  useEffect(() => {
    const interval = setInterval(() => {
      if (mode === 'libre') {
        setSeconds(s => s + 1)
        setElapsedSeconds(s => s + 1)
      } else if (mode === 'pomodoro') {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(interval)
            // Auto finish pomodoro
            onFinish({ subject, durationSeconds: 25 * 60, mode })
            return 0
          }
          return s - 1
        })
        setElapsedSeconds(s => s + 1)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [mode, onFinish, subject])

  const handleManualFinish = () => {
    onFinish({ subject, durationSeconds: elapsedSeconds, mode })
  }

  // Format MM:SS
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const timeString = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col p-6 pt-20">
      <div className="flex-1 flex flex-col items-center justify-center">
        <p className="text-body-lg text-on-surface-variant mb-2">Estudiando</p>
        <h2 className="text-headline-md font-bold text-primary mb-12 text-center text-balance">{subject}</h2>
        
        {/* Timer Circle */}
        <div className="w-64 h-64 rounded-full border-4 border-secondary flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(31,41,55,0.02)] bg-surface-container-lowest">
          <div className="flex flex-col items-center">
            <span className="text-[64px] font-bold text-primary tracking-tighter leading-none">{timeString}</span>
            {mode === 'pomodoro' && <span className="text-label-md text-secondary mt-2">Modo Pomodoro</span>}
            {mode === 'libre' && <span className="text-label-md text-secondary mt-2">Flujo Libre</span>}
          </div>
        </div>
        
      </div>

      <div className="pb-8">
        <Button 
          onClick={handleManualFinish}
          style={{ backgroundColor: '#de6d6d', color: 'white' }}
          className="w-full py-4 text-body-lg shadow-md hover:opacity-90"
        >
          Terminar Sesión
        </Button>
      </div>
    </div>
  )
}
