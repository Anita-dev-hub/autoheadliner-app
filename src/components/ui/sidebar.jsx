
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  PanelLeft,
  MoreHorizontal,
} from "lucide-react-native";

import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

const SIDEBAR_WIDTH = 280;
const SIDEBAR_WIDTH_ICON = 56;

const SidebarContext = createContext(null);

function useSidebar() {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }

  return context;
}

function SidebarProvider({
  children,
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  style,
}) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [openMobile, setOpenMobile] = useState(false);

  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : internalOpen;

  const setOpen = useCallback(
    (nextValue) => {
      const nextOpen =
        typeof nextValue === "function"
          ? nextValue(open)
          : nextValue;

      if (!isControlled) {
        setInternalOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, open, onOpenChange]
  );

  const toggleSidebar = useCallback(() => {
    setOpenMobile((current) => !current);
  }, []);

  const state = open ? "expanded" : "collapsed";

  const contextValue = useMemo(
    () => ({
      state,
      open,
      setOpen,
      isMobile: true,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, openMobile, toggleSidebar]
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <View style={[styles.provider, style]}>
        {children}
      </View>
    </SidebarContext.Provider>
  );
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  children,
  style,
}) {
  const { openMobile, setOpenMobile } = useSidebar();

  if (collapsible === "none") {
    return (
      <View style={[styles.permanentSidebar, style]}>
        {children}
      </View>
    );
  }

  return (
    <Sheet
      open={openMobile}
      onOpenChange={setOpenMobile}
    >
      <SheetContent
        side={side}
        style={[
          styles.drawer,
          variant === "floating" && styles.floatingDrawer,
          style,
        ]}
      >
        <View style={styles.drawerInner}>
          {children}
        </View>
      </SheetContent>
    </Sheet>
  );
}

function SidebarTrigger({
  onPress,
  style,
  iconColor = "#FFFFFF",
  iconSize = 22,
  ...props
}) {
  const { toggleSidebar } = useSidebar();

  return (
    <Pressable
      onPress={(event) => {
        onPress?.(event);
        toggleSidebar();
      }}
      accessibilityRole="button"
      accessibilityLabel="Отвори менюто"
      hitSlop={8}
      style={({ pressed }) => [
        styles.trigger,
        pressed && styles.pressed,
        style,
      ]}
      {...props}
    >
      <PanelLeft size={iconSize} color={iconColor} />
    </Pressable>
  );
}

function SidebarRail({
  onPress,
  style,
  ...props
}) {
  const { toggleSidebar } = useSidebar();

  return (
    <Pressable
      onPress={(event) => {
        onPress?.(event);
        toggleSidebar();
      }}
      accessibilityRole="button"
      accessibilityLabel="Превключи менюто"
      style={[styles.rail, style]}
      {...props}
    />
  );
}

function SidebarInset({ children, style, ...props }) {
  return (
    <View
      style={[styles.inset, style]}
      {...props}
    >
      {children}
    </View>
  );
}

function SidebarInput({
  style,
  placeholderTextColor = "#8B929C",
  ...props
}) {
  return (
    <TextInput
      placeholderTextColor={placeholderTextColor}
      style={[styles.input, style]}
      {...props}
    />
  );
}

function SidebarHeader({ children, style, ...props }) {
  return (
    <View style={[styles.header, style]} {...props}>
      {children}
    </View>
  );
}

function SidebarFooter({ children, style, ...props }) {
  return (
    <View style={[styles.footer, style]} {...props}>
      {children}
    </View>
  );
}

function SidebarSeparator({ style, ...props }) {
  return (
    <Separator
      orientation="horizontal"
      style={[styles.separator, style]}
      {...props}
    />
  );
}

function SidebarContent({ children, style, ...props }) {
  return (
    <ScrollView
      style={[styles.content, style]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      {...props}
    >
      {children}
    </ScrollView>
  );
}

function SidebarGroup({ children, style, ...props }) {
  return (
    <View style={[styles.group, style]} {...props}>
      {children}
    </View>
  );
}

function SidebarGroupLabel({
  children,
  style,
  ...props
}) {
  return (
    <Text style={[styles.groupLabel, style]} {...props}>
      {children}
    </Text>
  );
}

function SidebarGroupAction({
  children,
  onPress,
  style,
  ...props
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.groupAction, style]}
      {...props}
    >
      {children}
    </Pressable>
  );
}

function SidebarGroupContent({
  children,
  style,
  ...props
}) {
  return (
    <View style={[styles.groupContent, style]} {...props}>
      {children}
    </View>
  );
}

function SidebarMenu({ children, style, ...props }) {
  return (
    <View style={[styles.menu, style]} {...props}>
      {children}
    </View>
  );
}

function SidebarMenuItem({ children, style, ...props }) {
  return (
    <View style={[styles.menuItem, style]} {...props}>
      {children}
    </View>
  );
}

function SidebarMenuButton({
  children,
  onPress,
  isActive = false,
  disabled = false,
  variant = "default",
  size = "default",
  style,
  textStyle,
  accessibilityLabel,
  ...props
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        selected: isActive,
        disabled,
      }}
      style={({ pressed }) => [
        styles.menuButton,
        size === "sm" && styles.menuButtonSmall,
        size === "lg" && styles.menuButtonLarge,
        variant === "outline" && styles.menuButtonOutline,
        isActive && styles.menuButtonActive,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      {typeof children === "string" ? (
        <Text
          numberOfLines={1}
          style={[
            styles.menuButtonText,
            isActive && styles.menuButtonTextActive,
            textStyle,
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

function SidebarMenuAction({
  children,
  onPress,
  showOnHover,
  style,
  ...props
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={8}
      style={[styles.menuAction, style]}
      {...props}
    >
      {children}
    </Pressable>
  );
}

function SidebarMenuBadge({
  children,
  style,
  ...props
}) {
  return (
    <View style={[styles.menuBadge, style]} {...props}>
      {typeof children === "string" ? (
        <Text style={styles.menuBadgeText}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
}

function SidebarMenuSkeleton({
  showIcon = false,
  style,
}) {
  return (
    <View style={[styles.skeleton, style]}>
      {showIcon && <View style={styles.skeletonIcon} />}
      <View style={styles.skeletonText} />
    </View>
  );
}

function SidebarMenuSub({ children, style, ...props }) {
  return (
    <View style={[styles.subMenu, style]} {...props}>
      {children}
    </View>
  );
}

function SidebarMenuSubItem({ children, style, ...props }) {
  return (
    <View style={[styles.subMenuItem, style]} {...props}>
      {children}
    </View>
  );
}

function SidebarMenuSubButton({
  children,
  onPress,
  size = "md",
  isActive = false,
  disabled = false,
  style,
  ...props
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{
        selected: isActive,
        disabled,
      }}
      style={({ pressed }) => [
        styles.subMenuButton,
        size === "sm" && styles.subMenuButtonSmall,
        isActive && styles.menuButtonActive,
        pressed && styles.pressed,
        style,
      ]}
      {...props}
    >
      {typeof children === "string" ? (
        <Text style={styles.menuButtonText}>{children}</Text>
      ) : (
        children
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  provider: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#0D0F12",
  },
  permanentSidebar: {
    width: SIDEBAR_WIDTH,
    backgroundColor: "#171A1F",
    padding: 12,
  },
  drawer: {
    width: SIDEBAR_WIDTH,
    maxWidth: "88%",
    padding: 12,
    backgroundColor: "#171A1F",
    borderColor: "#34383F",
  },
  floatingDrawer: {
    margin: 8,
    borderRadius: 16,
  },
  drawerInner: {
    flex: 1,
    width: "100%",
  },
  trigger: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  rail: {
    width: 8,
    alignSelf: "stretch",
  },
  inset: {
    flex: 1,
    backgroundColor: "#0D0F12",
  },
  input: {
    height: 38,
    borderWidth: 1,
    borderColor: "#34383F",
    borderRadius: 8,
    paddingHorizontal: 10,
    color: "#FFFFFF",
    backgroundColor: "#0D0F12",
    fontSize: 14,
  },
  header: {
    gap: 8,
    padding: 8,
  },
  footer: {
    gap: 8,
    padding: 8,
  },
  separator: {
    marginHorizontal: 8,
    backgroundColor: "#34383F",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    gap: 8,
    paddingBottom: 16,
  },
  group: {
    position: "relative",
    padding: 8,
    gap: 6,
  },
  groupLabel: {
    color: "#A1A1AA",
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  groupAction: {
    position: "absolute",
    top: 10,
    right: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  groupContent: {
    gap: 4,
  },
  menu: {
    gap: 4,
  },
  menuItem: {
    position: "relative",
  },
  menuButton: {
    minHeight: 40,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  menuButtonSmall: {
    minHeight: 32,
  },
  menuButtonLarge: {
    minHeight: 48,
  },
  menuButtonOutline: {
    borderWidth: 1,
    borderColor: "#34383F",
  },
  menuButtonActive: {
    backgroundColor: "#30343B",
  },
  menuButtonText: {
    flexShrink: 1,
    color: "#E5E7EB",
    fontSize: 14,
  },
  menuButtonTextActive: {
    color: "#D6A75C",
    fontWeight: "600",
  },
  menuAction: {
    position: "absolute",
    right: 8,
    top: 8,
    zIndex: 1,
  },
  menuBadge: {
    marginLeft: "auto",
    minWidth: 20,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#30343B",
    alignItems: "center",
  },
  menuBadgeText: {
    color: "#E5E7EB",
    fontSize: 11,
  },
  skeleton: {
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
  },
  skeletonIcon: {
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: "#34383F",
  },
  skeletonText: {
    height: 12,
    width: "65%",
    borderRadius: 4,
    backgroundColor: "#34383F",
  },
  subMenu: {
    marginLeft: 16,
    paddingLeft: 12,
    borderLeftWidth: 1,
    borderLeftColor: "#34383F",
    gap: 4,
  },
  subMenuItem: {
    minHeight: 32,
  },
  subMenuButton: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  subMenuButtonSmall: {
    minHeight: 30,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.45,
  },
});

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
