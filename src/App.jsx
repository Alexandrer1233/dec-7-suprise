import { useState } from 'react'
import { CONFIG } from "./data/config";
import { Modal } from './components/modal'
import { StatsScreen } from './components/StatsStep';
import { QuestScreen } from './components/QuizStep';
import { WishesScreen } from './components/ScratchStep';
import "./modalCSS/styles/theme.css"
function App() {
  const [step, setStep] = useState("intro");
  const [modalContent, setModalContent] = useState(null);

  const handleOpen = () => {
    setModalContent({
      greeting: "Привет ципсинка 💜",
      title: "Готова зайка?",
      text: "Впереди немного цифр о нас, воспоминания и признаний",
      runawayLabel: "Не хочу",
      buttons: [
        {
          label: "Да, поехали ✨",
          variant: "primary",
          onClick: () => {
            setModalContent(null);
            setStep("stats");
          },
        },
      ],
    });
  };

  return (
    <div className="gradient">
      {step === "intro" && (
        <main className="center-screen">
          <button className="openModal" type="button" onClick={handleOpen}>
            Нажимай чтобы начать
          </button>
          <Modal content={modalContent} />
        </main>
      )}

      {step === "stats" && (
        <StatsScreen onNext={() => setStep("wishes")} />
      )}

      {step === "wishes" && (
        <WishesScreen onNext={() => setStep("quest")} />
      )}

      {step === "quest" && (
        <QuestScreen
          onRestart={() => {
            setStep("intro");
          }}
        />
      )}
    </div>
  );
}

export default App;
