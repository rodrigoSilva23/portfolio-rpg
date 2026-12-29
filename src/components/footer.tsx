import { profile } from "@/lib/content";
import { Scene } from "./sprite";

export function Footer() {
  return (
    <footer>
      <Scene place="green-servicos" className="h-32 [--horizon:72%]" />
      <div className="border-t-4 border-[#160b28] bg-[#1b0f3a] text-white">
        <div className="label mx-auto flex max-w-6xl flex-col gap-x-8 gap-y-2 px-5 py-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:px-8">
          <p>
            {profile.name}, {profile.city}
          </p>
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <a href={`mailto:${profile.email}`} className="link inline-block py-1.5">{profile.email}</a>
            </li>
            {profile.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} rel="me noopener" target="_blank" className="link inline-block py-1.5">{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
