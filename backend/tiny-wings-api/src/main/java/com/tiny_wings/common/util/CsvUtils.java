package com.tiny_wings.common.util;

import java.util.List;
import java.util.stream.Collectors;

public final class CsvUtils {

    private CsvUtils() {
    }

    /**
     * Escapes a CSV field according to RFC 4180 and neutralizes spreadsheet formula injection
     * (cells starting with =, +, -, @, tab, or carriage return).
     */
    public static String escapeCell(Object value) {
        if (value == null) {
            return "\"\"";
        }
        String raw = String.valueOf(value);
        if (!raw.isEmpty()) {
            char first = raw.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                raw = "'" + raw;
            }
        }
        String escaped = raw.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }

    public static String toCsvRow(List<?> cells) {
        return cells.stream().map(CsvUtils::escapeCell).collect(Collectors.joining(","));
    }
}
