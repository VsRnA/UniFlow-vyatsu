import { useEffect, useRef, useState } from 'react';

export const ticketPattern = /^([1-9]\d*):([A-Za-z0-9_-]{43})$/;

export function AttendanceScanner({ onTicket, denied }: { onTicket: (value: string) => void; denied: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [message, setMessage] = useState('Разрешите доступ к камере');
  const submit = useRef(onTicket);
  useEffect(() => { submit.current = onTicket; }, [onTicket]);

  useEffect(() => {
    const player = video.current!;
    let stopped = false;
    let timer: number | undefined;
    let stream: MediaStream | undefined;
    function stop() {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach(track => track.stop());
      if (stream && player.srcObject === stream) player.srcObject = null;
    }
    function unavailable() {
      if (stopped) return;
      stop();
      denied();
    }
    async function start() {
      const { default: decode } = await import('jsqr');
      if (stopped) return;
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
      if (stopped) return stop();
      player.srcObject = stream;
      await player.play();
      if (stopped) return;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return unavailable();
      setMessage('Поместите QR-код в рамку');
      function scan() {
        if (stopped || !ctx) return;
        try {
          if (player.readyState >= 2 && player.videoWidth && player.videoHeight) {
            const scale = Math.min(1, 960 / Math.max(player.videoWidth, player.videoHeight));
            canvas.width = player.videoWidth * scale;
            canvas.height = player.videoHeight * scale;
            ctx.drawImage(player, 0, 0, canvas.width, canvas.height);
            const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const result = decode(frame.data, frame.width, frame.height);
            if (result && ticketPattern.test(result.data)) {
              stop();
              submit.current(result.data);
              return;
            }
            if (result) setMessage('Это не код занятия UniFlow. Попробуйте другой QR-код.');
          }
          timer = window.setTimeout(scan, 220);
        } catch {
          unavailable();
        }
      }
      scan();
    }
    void start().catch(unavailable);
    return stop;
  }, []);

  return <div className="student-qr__viewfinder">
    <video ref={video} muted playsInline aria-label="Камера для сканирования QR-кода" />
    <div className="student-qr__scan-frame"><i /><i /><i /><i /></div><p role="status"> {message}</p>
  </div>;
}

export async function readCode(file: File) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1500 / Math.max(image.width, image.height));
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const { default: decode } = await import('jsqr');
  const result = decode(
    ctx.getImageData(0, 0, canvas.width, canvas.height).data,
    canvas.width,
    canvas.height,
  );
  if (!result) throw Error('QR-код не распознан. Повторите снимок.');
  return result.data;
}
