import { useId, type CSSProperties, type ReactNode } from "react";
import { SiFigma } from "react-icons/si";

export type ProfileCardStat = {
  label: ReactNode;
  value: ReactNode;
};

export type ProfileCardLink = {
  href: string;
  label: ReactNode;
};

export type ProfileCardProps = {
  name: ReactNode;
  handle?: ReactNode;
  avatar?: ReactNode;
  bio?: ReactNode;
  stats?: ProfileCardStat[];
  link?: ProfileCardLink;
  accent?: string;
};

export function ProfileCard({
  name,
  handle,
  avatar,
  bio,
  stats,
  link,
  accent = "#7158d5",
}: ProfileCardProps) {
  const nameId = useId();

  return (
    <article
      className="showcase-bento__card showcase-bento__card--makers profile-card"
      aria-labelledby={nameId}
      style={{ "--profile-accent": accent } as CSSProperties}
    >
      <div className="profile-card__cover" aria-hidden="true">
        <span className="profile-card__cover-kicker">DESIGN / DIGITAL</span>
        <span className="profile-card__cover-orbit" />
        <span className="profile-card__cover-mark">
          <SiFigma />
        </span>
      </div>

      <div className="profile-card__body">
        <div className="profile-card__identity">
          <div className="profile-card__avatar" aria-hidden="true">
            {avatar ?? "SK"}
          </div>
          <div className="profile-card__identity-copy">
            <h3 id={nameId}>{name}</h3>
            {handle && <p>{handle}</p>}
          </div>
        </div>

        {bio && <p className="profile-card__bio">{bio}</p>}

        {stats && stats.length > 0 && (
          <dl className="profile-card__stats">
            {stats.map((stat, index) => (
              <div key={index}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {link && (
          <a className="profile-card__link" href={link.href}>
            <span>{link.label}</span>
            <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
    </article>
  );
}
