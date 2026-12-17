// Khóa API, địa chỉ máy chủ và mã truy cập.
import { useEffect, useState } from 'react';
import { allowedServer } from '../../services/serverRules.ts';
import { useServices } from '../../services/ServicesContext';

export function useConnection() {
  const { credentials } = useServices();
  const [key, setKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [server, setServer] = useState(credentials.builtInServer);
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [hasCode, setHasCode] = useState(false);
  const [badUrl, setBadUrl] = useState(false);

  useEffect(() => {
    credentials.getApiKey().then((k) => setHasKey(Boolean(k)));
    credentials.getServerUrl().then(setServer);
    credentials.getAccessCode().then((k) => setHasCode(Boolean(k)));
  }, []);

  return {
    builtInServer: credentials.builtInServer,
    key,
    setKey,
    hasKey,
    server,
    url,
    setUrl,
    code,
    setCode,
    hasCode,
    badUrl,
    async saveServer() {
      const next = url.trim().replace(/\/+$/, '');
      if (!allowedServer(next)) return setBadUrl(true);
      setBadUrl(false);
      await credentials.setServerUrl(next);
      setServer(next);
      setUrl('');
    },
    async deleteServer() {
      await credentials.setServerUrl('');
      setServer('');
    },
    async saveCode() {
      await credentials.setAccessCode(code.trim());
      setCode('');
      setHasCode(true);
    },
    async deleteCode() {
      await credentials.setAccessCode('');
      setHasCode(false);
    },
    async saveKey() {
      await credentials.setApiKey(key.trim());
      setKey('');
      setHasKey(true);
    },
    async deleteKey() {
      await credentials.setApiKey('');
      setHasKey(false);
    },
  };
}
