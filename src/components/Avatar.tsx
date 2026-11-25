export function Avatar({ name, photoURL, size = 32 }: { name: string; photoURL: string | null; size?: number }) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return photoURL ? (
    <img
      className="avatar"
      src={photoURL}
      alt=""
      width={size}
      height={size}
      referrerPolicy="no-referrer"
    />
  ) : (
    <span className="avatar avatar-initial" style={{ width: size, height: size }} aria-hidden="true">
      {initial}
    </span>
  );
}
