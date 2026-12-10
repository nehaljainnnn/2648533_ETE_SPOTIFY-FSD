// Simple inline SVG icons (no icon library needed)
const Svg = ({ children, size = 20, className = "", filled = false, strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const HomeIcon = (p) => <Svg {...p}><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" /></Svg>;
export const SearchIcon = (p) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>;
export const LibraryIcon = (p) => <Svg {...p}><path d="M4 4v16M9 4v16M14 4l6 16" /></Svg>;
export const VideoIcon = (p) => <Svg {...p}><rect x="3" y="5" width="14" height="14" rx="2" /><path d="m17 10 4-2v8l-4-2" /></Svg>;
export const PlusIcon = (p) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>;
export const PlayIcon = (p) => <Svg {...p} filled><path d="M7 4.5v15l13-7.5z" stroke="none" /></Svg>;
export const PauseIcon = (p) => <Svg {...p} filled><rect x="6" y="4.5" width="4" height="15" rx="1" stroke="none" /><rect x="14" y="4.5" width="4" height="15" rx="1" stroke="none" /></Svg>;
export const NextIcon = (p) => <Svg {...p} filled><path d="M5 5v14l10-7z" stroke="none" /><rect x="16" y="5" width="3" height="14" rx="1" stroke="none" /></Svg>;
export const PrevIcon = (p) => <Svg {...p} filled><path d="M19 5v14L9 12z" stroke="none" /><rect x="5" y="5" width="3" height="14" rx="1" stroke="none" /></Svg>;
export const ShuffleIcon = (p) => <Svg {...p}><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></Svg>;
export const RepeatIcon = (p) => <Svg {...p}><path d="M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3" /></Svg>;
export const HeartIcon = ({ filled, ...p }) => <Svg {...p} filled={filled}><path d="M12 20s-7-4.4-9.3-8.6C1 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.2 5.4 3.2 1.9-2 3.3-3.2 5.4-3.2C21 4.5 23 8.2 21.3 11.4 19 15.6 12 20 12 20z" /></Svg>;
export const ThumbDownIcon = ({ filled, ...p }) => <Svg {...p} filled={filled}><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H6.7a2 2 0 0 0-2 1.7l-1.4 9A2 2 0 0 0 5.3 15zM17 2h3v11h-3" /></Svg>;
export const EyeOffIcon = (p) => <Svg {...p}><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7a13 13 0 0 1-3 4.1M6.3 6.3A13 13 0 0 0 2 12c1 2.5 5 7 10 7a9.7 9.7 0 0 0 4.6-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2" /></Svg>;
export const VolumeIcon = (p) => <Svg {...p}><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></Svg>;
export const MuteIcon = (p) => <Svg {...p}><path d="M4 9v6h4l5 4V5L8 9z" /><path d="m22 9-6 6M16 9l6 6" /></Svg>;
export const BackIcon = (p) => <Svg {...p}><path d="m15 18-6-6 6-6" /></Svg>;
export const ForwardIcon = (p) => <Svg {...p}><path d="m9 18 6-6-6-6" /></Svg>;
export const TrashIcon = (p) => <Svg {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></Svg>;
export const EditIcon = (p) => <Svg {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /></Svg>;
export const RefreshIcon = (p) => <Svg {...p}><path d="M20 11A8 8 0 0 0 5.3 6.3L3 9M4 13a8 8 0 0 0 14.7 4.7L21 15M3 4v5h5M21 20v-5h-5" /></Svg>;
export const CopyIcon = (p) => <Svg {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></Svg>;
export const SparkIcon = (p) => <Svg {...p}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 3v4M17 5h4" /></Svg>;
export const CloseIcon = (p) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
export const InfoIcon = (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Svg>;
export const ChartIcon = (p) => <Svg {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Svg>;
export const UserIcon = (p) => <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Svg>;
export const LogoutIcon = (p) => <Svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></Svg>;
export const QueueIcon = (p) => <Svg {...p}><path d="M3 6h13M3 12h13M3 18h8M18 14v7l4-3.5z" /></Svg>;
export const NowPlayingIcon = (p) => <Svg {...p}><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="12" cy="12" r="3.5" /></Svg>;
export const ExternalIcon = (p) => <Svg {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Svg>;
export const EyeIcon = (p) => <Svg {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Svg>;
export const CompassIcon = (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></Svg>;
export const ClockIcon = (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
export const CheckIcon = (p) => <Svg {...p}><path d="m5 12 5 5 9-10" /></Svg>;

export const Logo = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#1DB954" />
    <rect x="17" y="26" width="6" height="16" rx="3" fill="#000" />
    <rect x="29" y="18" width="6" height="28" rx="3" fill="#000" />
    <rect x="41" y="23" width="6" height="20" rx="3" fill="#000" />
  </svg>
);
