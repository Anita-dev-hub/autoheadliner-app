
import React, { useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";

const MONTHS = [
  "Януари",
  "Февруари",
  "Март",
  "Април",
  "Май",
  "Юни",
  "Юли",
  "Август",
  "Септември",
  "Октомври",
  "Ноември",
  "Декември",
];

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"];

function toDate(value) {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function dateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function sameDay(a, b) {
  return Boolean(
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function Calendar({
  mode = "single",
  selected,
  onSelect,
  defaultMonth,
  fromDate,
  toDate: maxDate,
  disabled,
  style,
}) {
  const initialDate =
    toDate(selected) ||
    toDate(defaultMonth) ||
    new Date();

  const [visibleMonth, setVisibleMonth] = useState(
    new Date(
      initialDate.getFullYear(),
      initialDate.getMonth(),
      1
    )
  );

  const selectedDate = toDate(selected);
  const minimumDate = toDate(fromDate);
  const maximumDate = toDate(maxDate);

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    // Monday = 0, Sunday = 6
    const startOffset = (firstDay.getDay() + 6) % 7;

    const totalCells = Math.ceil(
      (startOffset + lastDay.getDate()) / 7
    ) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - startOffset + 1;

      return new Date(year, month, dayNumber);
    });
  }, [visibleMonth]);

  const goToMonth = (offset) => {
    setVisibleMonth((current) =>
      new Date(
        current.getFullYear(),
        current.getMonth() + offset,
        1
      )
    );
  };

  const isDisabled = (date) => {
    if (minimumDate && date < startOfDay(minimumDate)) {
      return true;
    }

    if (maximumDate && date > endOfDay(maximumDate)) {
      return true;
    }

    if (typeof disabled === "function") {
      return disabled(date);
    }

    if (Array.isArray(disabled)) {
      return disabled.some((item) => {
        const disabledDate = toDate(item);
        return sameDay(date, disabledDate);
      });
    }

    return false;
  };

  const handleSelect = (date) => {
    if (isDisabled(date)) return;

    onSelect?.(date);
  };

  const today = new Date();

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => goToMonth(-1)}
          style={styles.navigationButton}
          accessibilityLabel="Предишен месец"
        >
          <ChevronLeft size={20} color="#FFFFFF" />
        </Pressable>

        <Text style={styles.monthTitle}>
          {MONTHS[visibleMonth.getMonth()]}{" "}
          {visibleMonth.getFullYear()}
        </Text>

        <Pressable
          onPress={() => goToMonth(1)}
          style={styles.navigationButton}
          accessibilityLabel="Следващ месец"
        >
          <ChevronRight size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      <View style={styles.weekdays}>
        {WEEKDAYS.map((day) => (
          <View key={day} style={styles.dayCell}>
            <Text style={styles.weekdayText}>{day}</Text>
          </View>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {calendarDays.map((date, index) => {
          const isCurrentMonth =
            date.getMonth() === visibleMonth.getMonth();

          const isSelected = sameDay(date, selectedDate);
          const isToday = sameDay(date, today);
          const isDateDisabled = isDisabled(date);

          return (
            <View
              key={`${dateKey(date)}-${index}`}
              style={styles.dayCell}
            >
              <Pressable
                disabled={isDateDisabled}
                onPress={() => handleSelect(date)}
                style={[
                  styles.dayButton,
                  isToday && styles.todayButton,
                  isSelected && styles.selectedButton,
                  isDateDisabled && styles.disabledButton,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    !isCurrentMonth && styles.outsideDayText,
                    isToday && styles.todayText,
                    isSelected && styles.selectedText,
                    isDateDisabled && styles.disabledText,
                  ]}
                >
                  {date.getDate()}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function startOfDay(date) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function endOfDay(date) {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    padding: 12,
    backgroundColor: "#17191D",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#30343B",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  monthTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  navigationButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#30343B",
  },
  weekdays: {
    flexDirection: "row",
    marginBottom: 8,
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: `${100 / 7}%`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  weekdayText: {
    color: "#858B95",
    fontSize: 12,
    fontWeight: "500",
  },
  dayButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  dayText: {
    color: "#FFFFFF",
    fontSize: 13,
  },
  outsideDayText: {
    color: "#555B65",
  },
  todayButton: {
    backgroundColor: "#30343B",
  },
  todayText: {
    color: "#D6A75C",
    fontWeight: "700",
  },
  selectedButton: {
    backgroundColor: "#D6A75C",
  },
  selectedText: {
    color: "#17191D",
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.3,
  },
  disabledText: {
    color: "#858B95",
  },
});

export { Calendar };
