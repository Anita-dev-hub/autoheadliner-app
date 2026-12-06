
import React from "react";
import { View } from "react-native";

function AspectRatio({ ratio = 1, children, style, ...props }) {
  return (
    <View
      {...props}
      style={[
        {
          width: "100%",
          aspectRatio: ratio,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export { AspectRatio };
