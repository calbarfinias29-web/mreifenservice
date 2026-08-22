import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

interface CompanyInfo {
  [key: string]: string;
}

interface CompanyContextType {
  info: CompanyInfo;
  refresh: () => Promise<void>;
}

const CompanyContext = createContext<CompanyContextType>({
  info: {},
  refresh: async () => {},
});

export function CompanyProvider({ children }: { children: ReactNode }) {
  const [info, setInfo] = useState<CompanyInfo>({});

  const refresh = async () => {
    const { data } = await supabase.from('company_info').select('key, value');
    if (data) {
      const map: CompanyInfo = {};
      data.forEach((row) => { if (row.value) map[row.key] = row.value; });
      setInfo(map);
    }
  };

  useEffect(() => { refresh(); }, []);

  return (
    <CompanyContext.Provider value={{ info, refresh }}>
      {children}
    </CompanyContext.Provider>
  );
}

export const useCompany = () => useContext(CompanyContext);
