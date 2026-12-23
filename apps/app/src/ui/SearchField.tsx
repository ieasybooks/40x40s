import { fonts } from "@forties/design";
import { Search, X } from "lucide-react-native";
import { type ComponentRef, type RefObject, useRef, useState } from "react";
import { TextInput, View } from "react-native";
import { usePalette } from "../lib/session";
import { icon, IconButton, row, rtl } from "./common";
import { webPart } from "./motion";

type SearchProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  inputRef?: RefObject<ComponentRef<typeof TextInput> | null>;
};

export function SearchField({ label, placeholder = label, value, onChange, inputRef }: SearchProps) {
  const c = usePalette();
  const local = useRef<ComponentRef<typeof TextInput>>(null);
  const input = inputRef ?? local;
  const [focused, setFocused] = useState(false);
  return (
    <View
      {...webPart("search")}
      style={{
        ...row,
        backgroundColor: c.wash,
        borderWidth: 2,
        borderColor: focused ? c.ink : "transparent",
        borderRadius: 10,
        paddingStart: 12,
        gap: 8,
        minHeight: 48,
      }}
    >
      <Search {...icon} color={focused ? c.ink : c.muted} />
      <TextInput
        {...rtl}
        ref={input}
        value={value}
        onChangeText={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        returnKeyType="search"
        autoCorrect={false}
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 44,
          paddingVertical: 8,
          paddingHorizontal: 0,
          color: c.primary,
          fontFamily: fonts.ui,
          fontSize: 16,
          textAlign: "right",
          writingDirection: "rtl",
        }}
      />
      {!!value && (
        <IconButton
          icon={X}
          label="مسح البحث"
          onPress={() => {
            onChange("");
            input.current?.focus();
          }}
        />
      )}
    </View>
  );
}
