
import ToastMessage from "react-native-toast-message";

let toastId = 0;

function genId() {
  toastId = (toastId + 1) % Number.MAX_SAFE_INTEGER;
  return String(toastId);
}

function showToast({
  title,
  description,
  variant = "default",
  duration = 3500,
}) {
  const id = genId();

  const type =
    variant === "destructive"
      ? "error"
      : variant === "success"
        ? "success"
        : "info";

  ToastMessage.show({
    type,
    text1: title ? String(title) : undefined,
    text2: description ? String(description) : undefined,
    visibilityTime: duration,
  });

  return {
    id,
    dismiss: () => ToastMessage.hide(),
    update: (nextProps) => {
      ToastMessage.show({
        type,
        text1: nextProps.title
          ? String(nextProps.title)
          : undefined,
        text2: nextProps.description
          ? String(nextProps.description)
          : undefined,
        visibilityTime: nextProps.duration ?? duration,
      });
    },
  };
}

function toast(props = {}) {
  return showToast(props);
}

function useToast() {
  return {
    toasts: [],
    toast,
    dismiss: () => ToastMessage.hide(),
  };
}

export { useToast, toast };
