import { useState } from 'react';
import { hashColor, getInitials } from '../utils';

interface Props {
  school: string;
  logoUrl: string;
  size?: number;
}

export default function SchoolLogo({ school, logoUrl, size = 48 }: Props) {
  const [failed, setFailed] = useState(false);
  const bg = hashColor(school);
  const initials = getInitials(school);

  if (failed || !logoUrl) {
    return (
      <div
        className="rounded-full flex items-center justify-center flex-shrink-0 text-white font-semibold select-none"
        style={{ width: size, height: size, background: bg, fontSize: size * 0.33 }}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={school}
      className="rounded-full object-contain bg-white border border-gray-100 dark:border-gray-700 flex-shrink-0"
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );
}
