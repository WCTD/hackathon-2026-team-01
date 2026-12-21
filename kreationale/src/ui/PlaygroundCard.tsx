import { Icon } from "./Icon";
import map from "../assets/playground-map.webp";
import { useLang } from "../i18n";
import "./playground-card.css";

/** Shows what Math Playground is, so there is a reason to open it. */
export function PlaygroundCard() {
  const { t } = useLang();
  return (
    <a className="playground-card" href={`${import.meta.env.BASE_URL}playground/`}>
      <span className="playground-art"><img src={map} alt="" width={640} height={375} /></span>
      <span className="playground-copy">
        <strong>Math Playground</strong>
        <span>{t("6 worlds · 51 lessons")}<br />{t("Kindergarten to calculus")}</span>
        <span className="playground-go">{t("Start playing")} <Icon name="forward" size={16} /></span>
      </span>
    </a>
  );
}
