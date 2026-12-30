import { useEffect, useRef, useState } from 'react';
import type { TransferOptions } from '@/api/upload';

/** Передача файлов на сервер с долей переданного. Уход с экрана её прерывает. */
export function useTransfer() {
  const [share, setShare] = useState(0);
  const abort = useRef<AbortController>(undefined);
  useEffect(() => () => abort.current?.abort(), []);

  const transfer = <T>(send: (options: TransferOptions) => Promise<T>) => {
    setShare(0);
    abort.current = new AbortController();
    return send({ signal: abort.current.signal, onProgress: setShare });
  };
  return { share, transfer };
}
