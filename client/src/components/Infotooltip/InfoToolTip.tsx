import Popup from "../Main/Popup/Popup";

interface InfoTooltipProps {
  isOpen: boolean;
  isSuccess: boolean;
  onClose: () => void;
}

export default function InfoTooltip({
  isOpen,
  isSuccess,
  onClose,
}: InfoTooltipProps) {
  return (
    <Popup isOpen={isOpen} onClose={onClose} variant="tooltip">
      <div
        className={`popup__tooltip-icon ${
          isSuccess
            ? "popup__tooltip-icon_success"
            : "popup__tooltip-icon_error"
        }`}
      />
      <h2 className="popup__tooltip-message">
        {isSuccess
          ? "¡Correcto! Ya estás registrado."
          : "Uy, algo salió mal. Por favor, inténtalo de nuevo."}
      </h2>
    </Popup>
  );
}
