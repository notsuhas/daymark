import { QUESTIONS, type IQuestion } from "../content/questions";
import { QUESTIONS_TITLE } from "../content/strings";

/** One question that opens in place. The setup guide uses it for troubleshooting too. */
export function Question(props: IQuestion) {
  const { question, answer } = props;

  return (
    <details className="question">
      <summary className="question-summary">
        <span className="question-text">{question}</span>
      </summary>
      <p className="question-answer">{answer}</p>
    </details>
  );
}

export function Questions() {
  return (
    <section id="questions" className="question-section" aria-labelledby="questions-title">
      <h2 id="questions-title">{QUESTIONS_TITLE}</h2>
      <div className="question-list">
        {QUESTIONS.map((item) => (
          <Question key={item.question} {...item} />
        ))}
      </div>
    </section>
  );
}
