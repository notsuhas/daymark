import { SETUP_GUIDES, type ISetupGuide } from "../content/setup";
import { FORM, SETUP } from "../content/strings";
import { Choice } from "../ui/choice";
import { CopyButton } from "../ui/copy-button";
import { Question } from "./questions";

type TPlatform = ISetupGuide["platform"];

interface ISetupGuideProps {
  platform: TPlatform;
  link: string | undefined;
  onPlatformChange: (platform: TPlatform) => void;
}

const PLATFORMS = SETUP_GUIDES.map(({ platform }) => ({
  value: platform,
  label: SETUP.platforms[platform],
}));

export function SetupGuide(props: ISetupGuideProps) {
  const { platform, link, onPlatformChange } = props;
  const guide = SETUP_GUIDES.find((candidate) => candidate.platform === platform);

  if (!guide) return null;

  return (
    <section id="setup" className="setup" aria-labelledby="setup-title">
      <div className="setup-intro">
        <h2 id="setup-title">{SETUP.title}</h2>
        <p className="setup-lead">{SETUP.lead(guide.app)}</p>
        <Choice
          label={FORM.phone}
          value={platform}
          options={PLATFORMS}
          onChange={onPlatformChange}
        />
      </div>
      <div key={platform} className="setup-guide">
        <ol className="setup-steps">
          {guide.steps.map(({ title, detail, copiesLink }) => (
            <li key={title} className="setup-step" data-current={copiesLink}>
              <h3 className="setup-step-title">{title}</h3>
              <p className="setup-step-detail">{detail}</p>
              {copiesLink && link && (
                <div className="setup-step-action">
                  <CopyButton text={link} />
                </div>
              )}
            </li>
          ))}
        </ol>
        <h3 className="setup-trouble-title">{SETUP.trouble}</h3>
        {guide.troubleshooting.map(({ problem, fix }) => (
          <Question key={problem} question={problem} answer={fix} />
        ))}
      </div>
    </section>
  );
}
