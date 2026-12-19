// Chỉ dùng ở bản debug: trỏ app sang máy chủ khác và giả mã của máy để thử các loại lỗi.
import { useEffect, useState } from 'react';
import { allowedServer } from '../../services/serverRules.ts';
import { useServices } from '../../services/ServicesContext';

export function useConnection() {
  const { credentials } = useServices();
  const [server, setServer] = useState('');
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [codeSaved, setCodeSaved] = useState(false);
  const [badUrl, setBadUrl] = useState(false);

  useEffect(() => {
    credentials.getServerUrl().then(setServer);
  }, []);

  return {
    server,
    url,
    setUrl,
    code,
    setCode,
    codeSaved,
    badUrl,
    async saveServer() {
      const next = url.trim().replace(/\/+$/, '');
      if (!allowedServer(next)) return setBadUrl(true);
      setBadUrl(false);
      await credentials.setServerUrl(next);
      await credentials.setToken('');
      setServer(next);
      setUrl('');
    },
    async saveCode() {
      await credentials.setToken(code.trim());
      setCode('');
      setCodeSaved(true);
    },
  };
}
