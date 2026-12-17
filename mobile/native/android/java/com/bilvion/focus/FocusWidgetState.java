package com.bilvion.focus;

import java.time.LocalDate;

/** Only small aggregates cross the native bridge. No titles, notes or student identifiers. */
public final class FocusWidgetState {
    public static final int MAX_METRIC = 1_000_000;
    public final boolean enabled;
    public final String day;
    public final int minutes, goal, sessions;

    private FocusWidgetState(boolean enabled, String day, int minutes, int goal, int sessions) {
        this.enabled = enabled;
        this.day = day;
        this.minutes = minutes;
        this.goal = goal;
        this.sessions = sessions;
    }

    public static FocusWidgetState disabled() { return new FocusWidgetState(false, "", 0, 120, 0); }

    public static FocusWidgetState of(boolean enabled, String day, int minutes, int goal, int sessions) {
        if (!enabled) return disabled();
        if (day == null || !day.matches("\\d{4}-\\d{2}-\\d{2}") || !LocalDate.parse(day).toString().equals(day)
            || minutes < 0 || minutes > MAX_METRIC || goal < 1 || goal > 1440
            || sessions < 0 || sessions > MAX_METRIC) {
            throw new IllegalArgumentException("Invalid widget snapshot");
        }
        return new FocusWidgetState(true, day, minutes, goal, sessions);
    }

    public boolean isCurrent(LocalDate today) { return enabled && today.toString().equals(day); }
    public int progress() { return Math.min(minutes, goal); }
}
