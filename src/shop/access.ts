import { useAuth } from '../AuthProvider';
import { OWNER_EMAILS, STORE_PUBLIC } from '../config';

// Mağazayı kim görebilir? STORE_PUBLIC true ise herkes, değilse sadece OWNER_EMAILS.
export function useStoreAccess(): boolean {
  const { user } = useAuth();
  if (STORE_PUBLIC) return true;
  const email = user && user.email ? user.email.toLowerCase() : '';
  return OWNER_EMAILS.some((e) => e.toLowerCase() === email);
}
