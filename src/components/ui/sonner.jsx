
import React from "react";
import Toast from "react-native-toast-message";

const Toaster = (props) => {
  return (
    <Toast
      position="top"
      visibilityTime={3500}
      topOffset={50}
      {...props}
    />
  );
};

export { Toaster };
