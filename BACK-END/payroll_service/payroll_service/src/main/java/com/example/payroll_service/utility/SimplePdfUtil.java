package com.example.payroll_service.utility;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class SimplePdfUtil {
    private static final int PAGE_WIDTH = 595;
    private static final int PAGE_HEIGHT = 842;
    private static final int LEFT = 42;
    private static final int RIGHT = 553;
    private static final int TABLE_WIDTH = RIGHT - LEFT;
    private static final int LABEL_X = 58;
    private static final int VALUE_X = 250;

    private SimplePdfUtil() {
    }

    public static byte[] createPdf(String title, List<String> lines) {
        StringBuilder content = new StringBuilder();

        drawRect(content, 0, 760, PAGE_WIDTH, 82, "0.08 0.17 0.31");
        drawText(content, title, LEFT, 808, 18, "F2", "1 1 1");
        drawText(content, "Dokumen payroll otomatis PaySlip Pro", LEFT, 787, 9, "F1", "0.88 0.93 1");
        drawText(content, "Dicetak: " + LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMMM yyyy", new Locale("id", "ID"))),
                408, 808, 9, "F1", "0.88 0.93 1");

        drawRect(content, LEFT, 716, TABLE_WIDTH, 30, "0.94 0.97 1");
        drawText(content, "Ringkasan Dokumen", LABEL_X, 727, 11, "F2", "0.08 0.17 0.31");

        int y = 688;
        int row = 0;

        for (String line : lines) {
            if (line == null) {
                continue;
            }

            if (line.isBlank()) {
                y -= 10;
                continue;
            }

            if (y < 74) {
                drawText(content, "Data lanjutan dipotong karena melebihi satu halaman.", LABEL_X, y, 8, "F1", "0.55 0.23 0.23");
                break;
            }

            if (line.contains(":")) {
                String[] parts = line.split(":", 2);
                String label = parts[0].trim();
                String value = parts.length > 1 ? parts[1].trim() : "";
                boolean highlight = isHighlight(label);
                drawKeyValueRow(content, label, value, y, row++, highlight);
                y -= highlight ? 28 : 22;
            } else {
                drawListRow(content, line, y, row++);
                y -= 20;
            }
        }

        drawRect(content, LEFT, 38, TABLE_WIDTH, 1, "0.82 0.86 0.91");
        drawText(content, "PaySlip Pro - dokumen ini dibuat otomatis oleh sistem.", LEFT, 22, 8, "F1", "0.39 0.45 0.55");

        byte[] stream = content.toString().getBytes(StandardCharsets.UTF_8);
        List<byte[]> objects = new ArrayList<>();
        objects.add("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n".getBytes(StandardCharsets.UTF_8));
        objects.add("2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n".getBytes(StandardCharsets.UTF_8));
        objects.add(("3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PAGE_WIDTH + " " + PAGE_HEIGHT
                + "] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj\n")
                .getBytes(StandardCharsets.UTF_8));
        objects.add("4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n".getBytes(StandardCharsets.UTF_8));
        objects.add("5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj\n".getBytes(StandardCharsets.UTF_8));
        objects.add(("6 0 obj << /Length " + stream.length + " >> stream\n" + content
                + "\nendstream endobj\n").getBytes(StandardCharsets.UTF_8));

        ByteArrayOutputStream output = new ByteArrayOutputStream();
        write(output, "%PDF-1.4\n");
        List<Integer> offsets = new ArrayList<>();
        for (byte[] object : objects) {
            offsets.add(output.size());
            output.writeBytes(object);
        }

        int xrefStart = output.size();
        write(output, "xref\n0 7\n0000000000 65535 f \n");
        for (Integer offset : offsets) {
            write(output, String.format("%010d 00000 n \n", offset));
        }
        write(output, "trailer << /Size 7 /Root 1 0 R >>\nstartxref\n" + xrefStart + "\n%%EOF");

        return output.toByteArray();
    }

    private static void drawKeyValueRow(StringBuilder content, String label, String value, int y, int row, boolean highlight) {
        String fill = highlight ? "0.91 0.98 0.94" : row % 2 == 0 ? "0.98 0.99 1" : "1 1 1";
        int height = highlight ? 24 : 18;
        drawRect(content, LEFT, y - 5, TABLE_WIDTH, height, fill);
        drawRect(content, LEFT, y - 5, TABLE_WIDTH, 0.5, "0.88 0.91 0.95");
        drawText(content, truncate(label, 34), LABEL_X, y + 1, highlight ? 10 : 9, "F2", "0.22 0.28 0.36");
        drawText(content, truncate(formatValue(value), 50), VALUE_X, y + 1, highlight ? 11 : 9, highlight ? "F2" : "F1",
                highlight ? "0.04 0.48 0.31" : "0.08 0.17 0.31");
    }

    private static void drawListRow(StringBuilder content, String line, int y, int row) {
        String fill = row % 2 == 0 ? "0.98 0.99 1" : "1 1 1";
        drawRect(content, LEFT, y - 5, TABLE_WIDTH, 18, fill);
        drawRect(content, LEFT, y - 5, TABLE_WIDTH, 0.5, "0.88 0.91 0.95");
        drawText(content, truncate(line, 92), LABEL_X, y + 1, 8, "F1", "0.22 0.28 0.36");
    }

    private static void drawText(StringBuilder content, String text, int x, int y, int size, String font, String color) {
        content.append("BT\n")
                .append(color).append(" rg\n/")
                .append(font).append(" ")
                .append(size).append(" Tf\n")
                .append(x).append(" ").append(y).append(" Td\n(")
                .append(escape(text))
                .append(") Tj\nET\n");
    }

    private static void drawRect(StringBuilder content, int x, int y, int width, int height, String color) {
        content.append("q\n")
                .append(color).append(" rg\n")
                .append(x).append(" ").append(y).append(" ")
                .append(width).append(" ").append(height)
                .append(" re f\nQ\n");
    }

    private static void drawRect(StringBuilder content, int x, int y, int width, double height, String color) {
        content.append("q\n")
                .append(color).append(" rg\n")
                .append(x).append(" ").append(y).append(" ")
                .append(width).append(" ").append(height)
                .append(" re f\nQ\n");
    }

    private static boolean isHighlight(String label) {
        String normalized = label.toLowerCase(Locale.ROOT);
        return normalized.contains("take home pay")
                || normalized.contains("thp")
                || normalized.contains("status pajak")
                || normalized.contains("total beban perusahaan");
    }

    private static String formatValue(String value) {
        if (value == null || value.isBlank()) {
            return "-";
        }
        return value;
    }

    private static String truncate(String value, int maxLength) {
        if (value == null) {
            return "";
        }
        if (value.length() <= maxLength) {
            return value;
        }
        return value.substring(0, Math.max(0, maxLength - 3)) + "...";
    }

    private static String escape(String value) {
        if (value == null) {
            return "";
        }
        return value.replace("\\", "\\\\")
                .replace("(", "\\(")
                .replace(")", "\\)");
    }

    private static void write(ByteArrayOutputStream output, String value) {
        output.writeBytes(value.getBytes(StandardCharsets.UTF_8));
    }
}
