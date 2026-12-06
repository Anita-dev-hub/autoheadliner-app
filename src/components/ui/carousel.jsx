
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ArrowLeft, ArrowRight } from "lucide-react-native";

const CarouselContext = createContext(null);

function useCarousel() {
  const context = useContext(CarouselContext);

  if (!context) {
    throw new Error("useCarousel must be used within a Carousel.");
  }

  return context;
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  children,
  style,
  ...props
}) {
  const scrollRef = useRef(null);

  const isHorizontal =
    orientation === "horizontal" && opts?.axis !== "y";

  const [viewportSize, setViewportSize] = useState(0);
  const [contentSize, setContentSize] = useState(0);
  const [offset, setOffset] = useState(0);

  const maxOffset = Math.max(0, contentSize - viewportSize);
  const canScrollPrev = offset > 2;
  const canScrollNext = offset < maxOffset - 2;

  const scrollTo = useCallback(
    (nextOffset, animated = true) => {
      const clampedOffset = Math.max(
        0,
        Math.min(nextOffset, maxOffset)
      );

      scrollRef.current?.scrollTo({
        x: isHorizontal ? clampedOffset : 0,
        y: isHorizontal ? 0 : clampedOffset,
        animated,
      });
    },
    [isHorizontal, maxOffset]
  );

  const scrollPrev = useCallback(() => {
    scrollTo(offset - viewportSize);
  }, [offset, viewportSize, scrollTo]);

  const scrollNext = useCallback(() => {
    scrollTo(offset + viewportSize);
  }, [offset, viewportSize, scrollTo]);

  const api = useMemo(
    () => ({
      scrollPrev,
      scrollNext,
      scrollTo,
      canScrollPrev: () => canScrollPrev,
      canScrollNext: () => canScrollNext,
      orientation: isHorizontal ? "horizontal" : "vertical",
    }),
    [
      scrollPrev,
      scrollNext,
      scrollTo,
      canScrollPrev,
      canScrollNext,
      isHorizontal,
    ]
  );

  useEffect(() => {
    if (typeof setApi === "function") {
      setApi(api);
    }
  }, [api, setApi]);

  const handleScroll = (event) => {
    const position = isHorizontal
      ? event.nativeEvent.contentOffset.x
      : event.nativeEvent.contentOffset.y;

    setOffset(position);
  };

  const handleViewportLayout = (event) => {
    const { width, height } = event.nativeEvent.layout;
    setViewportSize(isHorizontal ? width : height);
  };

  const handleContentSizeChange = (width, height) => {
    setContentSize(isHorizontal ? width : height);
  };

  const contextValue = useMemo(
    () => ({
      scrollRef,
      orientation: isHorizontal ? "horizontal" : "vertical",
      canScrollPrev,
      canScrollNext,
      scrollPrev,
      scrollNext,
      handleScroll,
      handleViewportLayout,
      handleContentSizeChange,
    }),
    [
      isHorizontal,
      canScrollPrev,
      canScrollNext,
      scrollPrev,
      scrollNext,
      viewportSize,
      contentSize,
    ]
  );

  return (
    <CarouselContext.Provider value={contextValue}>
      <View
        {...props}
        style={[styles.carousel, style]}
        accessibilityRole="scrollbar"
      >
        {children}
      </View>
    </CarouselContext.Provider>
  );
}

function CarouselContent({
  children,
  style,
  contentContainerStyle,
  showsScrollIndicator = false,
  ...props
}) {
  const {
    scrollRef,
    orientation,
    handleScroll,
    handleViewportLayout,
    handleContentSizeChange,
  } = useCarousel();

  const isHorizontal = orientation === "horizontal";

  return (
    <ScrollView
      {...props}
      ref={scrollRef}
      horizontal={isHorizontal}
      showsHorizontalScrollIndicator={
        isHorizontal && showsScrollIndicator
      }
      showsVerticalScrollIndicator={
        !isHorizontal && showsScrollIndicator
      }
      scrollEventThrottle={16}
      onScroll={handleScroll}
      onLayout={handleViewportLayout}
      onContentSizeChange={handleContentSizeChange}
      style={style}
      contentContainerStyle={[
        isHorizontal
          ? styles.horizontalContent
          : styles.verticalContent,
        contentContainerStyle,
      ]}
    >
      {children}
    </ScrollView>
  );
}

function CarouselItem({
  children,
  style,
  ...props
}) {
  const { orientation } = useCarousel();
  const isHorizontal = orientation === "horizontal";

  return (
    <View
      {...props}
      accessibilityRole="none"
      style={[
        styles.item,
        isHorizontal
          ? styles.horizontalItem
          : styles.verticalItem,
        style,
      ]}
    >
      {children}
    </View>
  );
}

function CarouselPrevious({
  variant = "outline",
  size = "icon",
  style,
  disabled = false,
  ...props
}) {
  const {
    orientation,
    scrollPrev,
    canScrollPrev,
  } = useCarousel();

  const isHorizontal = orientation === "horizontal";

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel="Предишен елемент"
      disabled={disabled || !canScrollPrev}
      onPress={scrollPrev}
      style={[
        styles.navigationButton,
        isHorizontal
          ? styles.previousHorizontal
          : styles.previousVertical,
        styles[variant],
        styles[size],
        (disabled || !canScrollPrev) && styles.disabled,
        style,
      ]}
    >
      <ArrowLeft
        size={18}
        color={variant === "default" ? "#17191D" : "#FFFFFF"}
      />
    </Pressable>
  );
}

function CarouselNext({
  variant = "outline",
  size = "icon",
  style,
  disabled = false,
  ...props
}) {
  const {
    orientation,
    scrollNext,
    canScrollNext,
  } = useCarousel();

  const isHorizontal = orientation === "horizontal";

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel="Следващ елемент"
      disabled={disabled || !canScrollNext}
      onPress={scrollNext}
      style={[
        styles.navigationButton,
        isHorizontal
          ? styles.nextHorizontal
          : styles.nextVertical,
        styles[variant],
        styles[size],
        (disabled || !canScrollNext) && styles.disabled,
        style,
      ]}
    >
      <ArrowRight
        size={18}
        color={variant === "default" ? "#17191D" : "#FFFFFF"}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carousel: {
    position: "relative",
    width: "100%",
  },
  horizontalContent: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  verticalContent: {
    flexDirection: "column",
  },
  item: {
    flexShrink: 0,
  },
  horizontalItem: {
    marginLeft: 16,
  },
  verticalItem: {
    marginTop: 16,
  },
  navigationButton: {
    position: "absolute",
    zIndex: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  previousHorizontal: {
    left: 4,
    top: "50%",
    marginTop: -20,
  },
  nextHorizontal: {
    right: 4,
    top: "50%",
    marginTop: -20,
  },
  previousVertical: {
    top: 4,
    left: "50%",
    marginLeft: -20,
  },
  nextVertical: {
    bottom: 4,
    left: "50%",
    marginLeft: -20,
  },
  default: {
    backgroundColor: "#D6A75C",
    borderColor: "#D6A75C",
  },
  outline: {
    backgroundColor: "#202329",
    borderColor: "#454951",
  },
  secondary: {
    backgroundColor: "#30343B",
    borderColor: "#30343B",
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: "transparent",
  },
  icon: {
    width: 40,
    height: 40,
  },
  sm: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  lg: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  disabled: {
    opacity: 0.3,
  },
});

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
};
