import { MessageCircle } from 'lucide-react';
import { whatsapp } from '../site';

const WhatsAppLink = ({ children, message, className = 'button' }) => (
  <a className={className} href={whatsapp(message)} target="_blank" rel="noopener noreferrer">
    <MessageCircle size={18} strokeWidth={2} aria-hidden />
    {children}
  </a>
);

export default WhatsAppLink;
